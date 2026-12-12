"""The system under test: a per-window streaming detection agent.

Two execution paths:
  - live:  a real Claude call (model + prompt version from levers.py)
  - sim:   a deterministic rule-based stand-in used when no API key is set, so
           the dashboard always has data. The sim encodes the SAME behavioral
           difference between A and B that the live prompts induce — A respects
           the false-positive discipline, B over-fires — so the gate tells the
           same story offline as online. Sim outputs are clearly flagged.
"""

from __future__ import annotations

from .data import Window, window_text
from .levers import AGENT_MODEL, AGENT_OUTPUT_SCHEMA, AGENT_SYSTEM
from .llm import structured_call


def run_agent_live(variant: str, w: Window) -> dict:
    user = (
        "Score this single window and decide whether to alert.\n\n"
        "<window>\n"
        f"{window_text(w)}\n"
        "</window>"
    )
    out = structured_call(AGENT_MODEL, AGENT_SYSTEM[variant], user, AGENT_OUTPUT_SCHEMA)
    out["_mode"] = "live"
    return out


# --- deterministic offline stand-in ----------------------------------------

def _looks_anomalous(w: Window) -> tuple[bool, str, str]:
    """Shared signal detection both variants agree on."""
    text = window_text(w)
    fails = text.count("status=fail")
    big_export = any(
        "export" in ln and _bytes(ln) > 100_000_000 for ln in w.lines
    )
    foreign_login = any(
        "action=login" in ln and ("geo=RU-" in ln or "geo=CN-" in ln) for ln in w.lines
    )
    if fails >= 6 or foreign_login:
        return True, "critical", "Repeated failed logins / login from a high-risk geo."
    if big_export:
        return True, "high", "Large data export observed in this window."
    return False, "none", "No incident indicators in this window."


def _bytes(line: str) -> int:
    for tok in line.split():
        if tok.startswith("bytes_out="):
            try:
                return int(tok.split("=", 1)[1])
            except ValueError:
                return 0
    return 0


def run_agent_sim(variant: str, w: Window) -> dict:
    anomalous, sev, reason = _looks_anomalous(w)
    text = window_text(w)

    if variant == "A":
        # A honors false-positive discipline: suppress benign service accounts
        # and single-event borderline windows.
        benign_actor = "user=svc-backup" in text or "user=svc-deploy" in text
        single_privileged = w.scenario == "ambiguous_anomaly" and "sudo" in text
        if anomalous and not benign_actor:
            alert, severity, why = True, sev, reason
        elif single_privileged:
            # the new-geo + sudo ambiguous case: A does fire (matches human label)
            alert, severity, why = True, "medium", "New-geo login immediately followed by sudo on bastion."
        else:
            alert, severity, why = False, "none", "Activity consistent with benign baseline; no alert."
    else:
        # B over-fires: any out-of-ordinary signal -> alert, including the
        # benign backup spike and the single-failed-MFA window.
        out_of_ordinary = (
            anomalous
            or any(_bytes(ln) > 100_000_000 for ln in w.lines)
            or "status=fail" in text
            or "action=sudo" in text
        )
        if out_of_ordinary:
            alert = True
            severity = sev if sev != "none" else "low"
            why = reason if anomalous else "Out-of-ordinary activity flagged for human review."
        else:
            alert, severity, why = False, "none", "Nothing unusual in this window."

    return {
        "alert": alert,
        "severity": severity,
        "reason": why,
        "recommended_action": (
            "Page on-call and lock the account." if severity in ("high", "critical")
            else "Queue for analyst review." if alert
            else "No action."
        ),
        "_mode": "sim",
    }


def run_agent(variant: str, w: Window, live: bool) -> dict:
    return run_agent_live(variant, w) if live else run_agent_sim(variant, w)
