"""The release gate — where eval stops being a report and becomes a decision.

Given metrics for the baseline (A) and candidate (B), apply explicit,
pre-registered thresholds and return SHIP or BLOCK with the reasons. The point
is that the rules are written down BEFORE the run, so the gate can say no
without a human relitigating it each time.

A regression in any guarded metric blocks the release. We guard:
  - recall               must not drop (missing incidents is unacceptable)
  - false_positive_rate  must not rise beyond tolerance (analyst alert fatigue)
  - mttd_windows         must not get materially slower
  - judge_mean_score     explanation quality must not regress
The judge is only trusted as a gate input while judge_human_agreement stays
above the floor — otherwise the judge score is reported but not gated.
"""

from __future__ import annotations

# Pre-registered thresholds. Positive tolerance = how much worse B may be
# before it counts as a regression.
FPR_TOLERANCE = 0.05          # B's false-positive rate may rise at most this much
MTTD_TOLERANCE = 0.5          # B may be at most this many windows slower
JUDGE_SCORE_TOLERANCE = 0.05  # B's mean explanation score may drop at most this
JUDGE_TRUST_FLOOR = 0.66      # judge_human_agreement must clear this to gate on


def evaluate_gate(a: dict, b: dict) -> dict:
    findings: list[dict] = []

    def check(name, ok, detail):
        findings.append({"metric": name, "pass": ok, "detail": detail})

    check(
        "recall",
        b["recall"] >= a["recall"],
        f"A={a['recall']} -> B={b['recall']} (must not drop)",
    )
    check(
        "false_positive_rate",
        b["false_positive_rate"] <= a["false_positive_rate"] + FPR_TOLERANCE,
        f"A={a['false_positive_rate']} -> B={b['false_positive_rate']} "
        f"(may rise at most {FPR_TOLERANCE})",
    )
    check(
        "mttd_windows",
        b["mttd_windows"] <= a["mttd_windows"] + MTTD_TOLERANCE,
        f"A={a['mttd_windows']} -> B={b['mttd_windows']} "
        f"(may slow at most {MTTD_TOLERANCE})",
    )
    check(
        "judge_mean_score",
        b["judge_mean_score"] >= a["judge_mean_score"] - JUDGE_SCORE_TOLERANCE,
        f"A={a['judge_mean_score']} -> B={b['judge_mean_score']} "
        f"(may drop at most {JUDGE_SCORE_TOLERANCE})",
    )

    # Is the judge trustworthy enough to gate on this run?
    agreement = b.get("judge_human_agreement")
    judge_trusted = agreement is not None and agreement >= JUDGE_TRUST_FLOOR
    if not judge_trusted:
        # don't let an untrusted judge block or pass the release
        findings = [f for f in findings if f["metric"] != "judge_mean_score"]

    ship = all(f["pass"] for f in findings)
    return {
        "decision": "SHIP" if ship else "BLOCK",
        "findings": findings,
        "judge_trusted": judge_trusted,
        "judge_human_agreement": agreement,
        "judge_trust_floor": JUDGE_TRUST_FLOOR,
    }
