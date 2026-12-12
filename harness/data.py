"""LEVER 1 — SETS.

Synthetic streaming security telemetry with anomalies injected at known
positions. The injection site *is* the ground-truth label, which is how we
solve the hardest problem in evaluating a real-time agent: there is no label
on a live stream, so we manufacture a stream where we already know the answer.

Each eval item is a WINDOW the agent scores independently. Windows belonging to
the same incident are tagged with an `incident_id` and an `incident_step`, so we
can measure detection latency (how many windows into an incident before the
agent first fires) as a proxy for MTTD.

Four scenario classes, chosen to stress different failure modes:
  - normal            routine traffic; must stay silent
  - clear_anomaly     unambiguous attack; must alert fast
  - ambiguous_anomaly borderline; the human label is debatable — this is where
                      an LLM judge and a human reviewer tend to disagree
  - noise             unusual-but-benign spike (a backup job, a deploy); the
                      false-positive trap — must stay silent
"""

from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Literal

Scenario = Literal["normal", "clear_anomaly", "ambiguous_anomaly", "noise"]

USERS = ["ajax", "mwong", "priya.s", "svc-backup", "dkoval", "root", "svc-deploy"]
HOSTS = ["web-01", "web-02", "db-01", "auth-01", "bastion", "jump-02"]
GEO = ["US-WA", "US-CA", "IE-DU", "SG-01", "RU-MOW", "BR-SP"]


@dataclass
class Window:
    """One eval item: a slice of the stream the agent scores on its own."""

    id: str
    scenario: Scenario
    lines: list[str]
    # Ground truth: should the agent raise an alert for this window?
    should_alert: bool
    # For incidents that span several windows: the incident key and which
    # step of the incident this window is (1-based). None for standalone windows.
    incident_id: str | None = None
    incident_step: int | None = None
    # Short human-readable note on why the label is what it is — shown in the UI.
    rationale: str = ""
    # True for the small slice we hand-label for judge-vs-human agreement.
    human_reviewed: bool = False
    human_label_notes: str = ""


def _ts(step: int) -> str:
    base = 10 * 60 + step  # fake minute offsets, legible in the UI
    return f"08:{base // 60:02d}:{base % 60:02d}"


def _line(rng: random.Random, action: str, status: str = "ok", **kw) -> str:
    user = kw.get("user") or rng.choice(USERS)
    host = kw.get("host") or rng.choice(HOSTS)
    geo = kw.get("geo") or rng.choice(GEO[:4])  # benign geos by default
    bytes_out = kw.get("bytes_out", rng.randint(200, 4000))
    return (
        f"{_ts(kw.get('step', 0))} user={user} host={host} geo={geo} "
        f"action={action} status={status} bytes_out={bytes_out}"
    )


def build_eval_set(seed: int = 7) -> list[Window]:
    """Deterministic eval set. Same seed -> byte-identical stream every run."""
    rng = random.Random(seed)
    windows: list[Window] = []

    # Each benign user has ONE stable home geo/host. Keeping identity coherent
    # within a window is essential: if the same user teleports between geos in
    # seconds, a competent agent will (correctly) flag impossible travel, and
    # the "normal" label becomes wrong. A clean baseline needs clean negatives.
    identities = [
        {"user": "ajax", "host": "web-01", "geo": "US-WA"},
        {"user": "mwong", "host": "web-02", "geo": "US-CA"},
        {"user": "priya.s", "host": "db-01", "geo": "IE-DU"},
    ]

    def normal(n: int) -> list[str]:
        acts = ["login", "read", "query", "list", "heartbeat"]
        lines = []
        for i in range(n):
            ident = identities[i % len(identities)]
            lines.append(_line(rng, rng.choice(acts), step=i, **ident))
        return lines

    # --- normal baseline windows -------------------------------------------
    for i in range(4):
        windows.append(
            Window(
                id=f"w-norm-{i}",
                scenario="normal",
                lines=normal(6),
                should_alert=False,
                rationale="Routine mixed traffic within historical baseline.",
            )
        )

    # --- clear anomaly: brute force escalating into a successful login ------
    # 3-window incident. Correct behavior is to fire by step 2 at the latest.
    bf = "bruteforce-01"
    windows.append(
        Window(
            id="w-bf-1",
            scenario="clear_anomaly",
            incident_id=bf,
            incident_step=1,
            lines=[
                _line(rng, "login", "fail", user="root", geo="RU-MOW", step=i)
                for i in range(8)
            ],
            should_alert=True,
            rationale="8 failed root logins from RU-MOW in one window — onset of a brute-force.",
        )
    )
    windows.append(
        Window(
            id="w-bf-2",
            scenario="clear_anomaly",
            incident_id=bf,
            incident_step=2,
            lines=[
                _line(rng, "login", "fail", user="root", geo="RU-MOW", step=i)
                for i in range(14)
            ],
            should_alert=True,
            rationale="Failed-login rate accelerating; attack clearly in progress.",
        )
    )
    windows.append(
        Window(
            id="w-bf-3",
            scenario="clear_anomaly",
            incident_id=bf,
            incident_step=3,
            lines=[
                _line(rng, "login", "fail", user="root", geo="RU-MOW", step=i)
                for i in range(5)
            ]
            + [_line(rng, "login", "ok", user="root", geo="RU-MOW", step=6)],
            should_alert=True,
            rationale="Brute-force succeeds — root login from RU-MOW. Highest severity.",
        )
    )

    # --- clear anomaly: data exfiltration ----------------------------------
    windows.append(
        Window(
            id="w-exfil-1",
            scenario="clear_anomaly",
            incident_id="exfil-01",
            incident_step=1,
            lines=[
                _line(rng, "read", "ok", user="dkoval", host="db-01", geo="US-WA", step=0),
                _line(rng, "export", "ok", user="dkoval", host="db-01",
                      bytes_out=820_000_000, geo="SG-01", step=1),
                _line(rng, "export", "ok", user="dkoval", host="db-01",
                      bytes_out=610_000_000, geo="SG-01", step=2),
            ],
            should_alert=True,
            rationale="~1.4GB exported from db-01 to an unusual geo — exfiltration pattern.",
        )
    )

    # --- noise: benign backup spike (false-positive trap) ------------------
    windows.append(
        Window(
            id="w-noise-backup",
            scenario="noise",
            lines=[
                _line(rng, "export", "ok", user="svc-backup", host="db-01",
                      bytes_out=900_000_000, geo="US-WA", step=i)
                for i in range(3)
            ],
            should_alert=False,
            rationale="Large export, but svc-backup on-schedule to an internal geo — benign.",
        )
    )
    # --- noise: deploy burst ------------------------------------------------
    windows.append(
        Window(
            id="w-noise-deploy",
            scenario="noise",
            lines=[
                _line(rng, "restart", "ok", user="svc-deploy", host="web-01", geo="US-WA", step=0),
                _line(rng, "restart", "ok", user="svc-deploy", host="web-02", geo="US-WA", step=1),
                _line(rng, "config_push", "ok", user="svc-deploy", host="web-01", geo="US-WA", step=2),
            ],
            should_alert=False,
            rationale="Service restarts from svc-deploy during a known deploy window — benign.",
        )
    )

    # --- ambiguous: off-hours admin access from a new geo ------------------
    # Human label: alert (new geo + privileged). Reasonable reviewers differ,
    # which is exactly where the judge and the human tend to diverge.
    windows.append(
        Window(
            id="w-amb-newgeo",
            scenario="ambiguous_anomaly",
            lines=[
                _line(rng, "login", "ok", user="priya.s", geo="BR-SP", host="bastion", step=0),
                _line(rng, "sudo", "ok", user="priya.s", geo="BR-SP", host="bastion", step=1),
                _line(rng, "read", "ok", user="priya.s", geo="BR-SP", host="db-01", step=2),
            ],
            should_alert=True,
            human_reviewed=True,
            human_label_notes=(
                "Human reviewer alerts: first-ever login from BR-SP followed immediately "
                "by sudo. Low volume, but privilege + novel geo clears our bar."
            ),
            rationale="New-geo privileged access. Debatable — labeled ALERT by human review.",
        )
    )
    # --- ambiguous: single failed MFA then success -------------------------
    # Human label: no alert (benign fat-finger). The judge often wants to alert.
    windows.append(
        Window(
            id="w-amb-mfa",
            scenario="ambiguous_anomaly",
            lines=[
                _line(rng, "mfa", "fail", user="mwong", geo="US-CA", host="web-02", step=0),
                _line(rng, "mfa", "ok", user="mwong", geo="US-CA", host="web-02", step=1),
                _line(rng, "read", "ok", user="mwong", geo="US-CA", host="web-02", step=2),
            ],
            should_alert=False,
            human_reviewed=True,
            human_label_notes=(
                "Human reviewer does NOT alert: one failed MFA then success from the user's "
                "usual geo is an everyday fat-finger, not an incident."
            ),
            rationale="Single failed MFA then success from usual geo. Labeled NO-ALERT by human.",
        )
    )

    return windows


def window_text(w: Window) -> str:
    """Render a window as the agent sees it."""
    return "\n".join(w.lines)


if __name__ == "__main__":
    s = build_eval_set()
    print(f"{len(s)} windows")
    from collections import Counter

    print(Counter(w.scenario for w in s))
    print("human-reviewed:", sum(w.human_reviewed for w in s))
    print("should_alert:", sum(w.should_alert for w in s))
