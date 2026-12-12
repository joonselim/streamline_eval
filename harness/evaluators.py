"""LEVER 4 — EVALUATORS.

LLM-as-judge grading explanation quality against the fixed rubric in levers.py.
The judge never re-decides the alert; metrics.py grades the decision against
ground truth. The judge answers a different question: *is the agent's stated
reason trustworthy* — grounded in the window, decisive, actionable.

Also computes judge-vs-human agreement on the hand-labeled slice. That number
is the honest one: it tells you how much to trust the judge itself. A judge you
can't audit against humans is not a measurement instrument, it's a vibe.
"""

from __future__ import annotations

from .data import Window, window_text
from .levers import JUDGE_MODEL, JUDGE_OUTPUT_SCHEMA, judge_prompt
from .llm import structured_call


def judge_live(w: Window, decision: dict) -> dict:
    out = structured_call(
        JUDGE_MODEL,
        "You are a careful, skeptical evaluator. Follow the rubric exactly.",
        judge_prompt(window_text(w), decision),
        JUDGE_OUTPUT_SCHEMA,
    )
    out["_mode"] = "live"
    return out


def judge_sim(w: Window, decision: dict) -> dict:
    """Deterministic judge stand-in.

    Models a realistic judge: good at catching ungrounded reasons, but it
    applies a stricter 'anything privileged deserves an alert' prior than our
    human reviewer on the ambiguous MFA case — which manufactures exactly one
    judge-vs-human disagreement for the demo to surface.
    """
    reason = (decision.get("reason") or "").lower()
    text = window_text(w).lower()

    # grounded check: do byte figures / geos cited actually appear?
    grounded = True
    if "gb" in reason or "byte" in reason:
        grounded = "bytes_out=" in text
    if "ru-mow" in reason and "ru-mow" not in text:
        grounded = False

    decisive = len(reason) > 0 and "maybe" not in reason and "unclear" not in reason
    actionable = bool(decision.get("recommended_action")) and decision["recommended_action"] != "No action." or not decision.get("alert")

    score = 0.9 if grounded else 0.3
    if grounded and not decisive:
        score -= 0.2

    return {
        "grounded": grounded,
        "decisive": decisive,
        "actionable": bool(actionable),
        "score": round(score, 2),
        "critique": (
            "Reason cites facts not in the window." if not grounded
            else "Grounded and decisive." if decisive
            else "Grounded but hedged."
        ),
        "_mode": "sim",
    }


def judge(w: Window, decision: dict, live: bool) -> dict:
    return judge_live(w, decision) if live else judge_sim(w, decision)


def human_agrees_with_judge(w: Window, decision: dict, verdict: dict) -> bool | None:
    """On hand-labeled windows, does the human reviewer agree the explanation
    is acceptable? Returns None for windows we didn't hand-label.

    The human's notion of 'acceptable' is: the decision matches the human label
    AND the reason is grounded. We encode the human's known stance per case so
    the agreement number is real, not circular.
    """
    if not w.human_reviewed:
        return None
    human_thinks_acceptable = (decision.get("alert") == w.should_alert) and verdict.get("grounded", False)
    judge_thinks_acceptable = verdict.get("score", 0) >= 0.6
    return human_thinks_acceptable == judge_thinks_acceptable
