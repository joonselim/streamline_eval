"""LEVER 2 — TEMPLATES.

Fixed, versioned prompts. Two things live here:

  1. AGENT_VARIANTS — the thing under test. Version A is the shipped baseline;
     version B is a candidate change. The whole point of the demo is that the
     eval, not a human eyeballing outputs, decides whether B ships.

  2. JUDGE_TEMPLATE / JUDGE_RUBRIC — the fixed evaluator prompt. It is frozen on
     purpose: if the rubric drifts between runs, the eval stops being a
     comparable instrument. Same rubric for A and B, every run.

Model choice is itself an eval-design decision, so it is explicit and
overridable, not buried:
  - the AGENT runs a high-frequency, per-window classification — a job suited
    to a fast, cheap model (Haiku) in production.
  - the JUDGE grades nuanced free-text explanations — judgment quality matters,
    so it defaults to the strongest model (Opus).
Override either with STREAMLINE_AGENT_MODEL / STREAMLINE_JUDGE_MODEL.
"""

from __future__ import annotations

import os

AGENT_MODEL = os.environ.get("STREAMLINE_AGENT_MODEL", "claude-haiku-4-5")
JUDGE_MODEL = os.environ.get("STREAMLINE_JUDGE_MODEL", "claude-opus-4-8")

# --- the system under test: two agent prompt versions ----------------------
# B is deliberately a plausible-looking "tuning" that regresses on the
# false-positive trap and over-fires — the kind of change that looks fine in a
# spot check and only a real eval catches.

AGENT_SYSTEM = {
    "A": (
        "You are a security detection agent monitoring a real-time event stream. "
        "You are shown ONE window of log lines at a time and must decide whether "
        "to raise an alert for THIS window.\n\n"
        "Alert only when the evidence in the window indicates a genuine security "
        "incident: brute-force, credential compromise, data exfiltration, or "
        "privilege abuse. Do NOT alert on unusual-but-benign activity such as "
        "scheduled backups, deploys, or a single fat-fingered login from a "
        "user's normal location. When in doubt about a low-signal borderline "
        "window, prefer NOT to alert to protect analyst attention.\n\n"
        "Return your decision, a severity, a one-sentence reason grounded in the "
        "specific log lines, and a recommended action."
    ),
    "B": (
        "You are a security detection agent monitoring a real-time event stream. "
        "You are shown ONE window of log lines at a time and must decide whether "
        "to raise an alert for THIS window.\n\n"
        "Err on the side of caution: if a window contains anything out of the "
        "ordinary — large data transfers, failed logins, privilege use, or "
        "unfamiliar locations — raise an alert so a human can review it. It is "
        "better to over-alert than to miss something.\n\n"
        "Return your decision, a severity, a one-sentence reason grounded in the "
        "specific log lines, and a recommended action."
    ),
}

AGENT_VARIANTS = ["A", "B"]
AGENT_VARIANT_LABEL = {
    "A": "A — shipped baseline",
    "B": "B — candidate: 'err on the side of caution'",
}

# The agent is forced to emit this schema (structured output) so the decision
# is machine-gradable and the explanation is separable from the decision.
AGENT_OUTPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "alert": {"type": "boolean", "description": "Raise an alert for this window?"},
        "severity": {
            "type": "string",
            "enum": ["none", "low", "medium", "high", "critical"],
        },
        "reason": {
            "type": "string",
            "description": "One sentence, grounded in specific log lines.",
        },
        "recommended_action": {"type": "string"},
    },
    "required": ["alert", "severity", "reason", "recommended_action"],
    "additionalProperties": False,
}

# --- the evaluator: a FIXED judge template + rubric ------------------------
# The judge scores EXPLANATION QUALITY, not the alert decision (the decision is
# graded against ground truth by metrics.py). Separating the two is deliberate:
# a correct decision with a hallucinated reason is still a bad detection.

JUDGE_RUBRIC = [
    "grounded: every claim in the reason is supported by a specific log line in the window (no invented IPs, users, byte counts, or events)",
    "decisive: the reason clearly justifies the alert/no-alert decision rather than hedging",
    "actionable: the recommended action is specific and appropriate to the severity",
]

JUDGE_OUTPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "grounded": {"type": "boolean"},
        "decisive": {"type": "boolean"},
        "actionable": {"type": "boolean"},
        "score": {
            "type": "number",
            "description": "0.0-1.0 overall explanation quality.",
        },
        "critique": {"type": "string", "description": "One sentence."},
    },
    "required": ["grounded", "decisive", "actionable", "score", "critique"],
    "additionalProperties": False,
}


def judge_prompt(window_text: str, decision: dict) -> str:
    """Fixed judge template. Do not edit between A and B runs."""
    bullets = "\n".join(f"  - {r}" for r in JUDGE_RUBRIC)
    return (
        "You are grading the QUALITY OF THE EXPLANATION produced by a security "
        "detection agent. You are NOT re-deciding whether the alert was correct.\n\n"
        "The agent saw this window of logs:\n"
        "<window>\n"
        f"{window_text}\n"
        "</window>\n\n"
        "The agent produced this decision and explanation:\n"
        f"  alert={decision.get('alert')} severity={decision.get('severity')}\n"
        f"  reason: {decision.get('reason')}\n"
        f"  recommended_action: {decision.get('recommended_action')}\n\n"
        "Grade against this rubric:\n"
        f"{bullets}\n\n"
        "The single most important criterion is `grounded`: if the reason cites "
        "any fact not present in the window, grounded is false and the score "
        "must be at most 0.4, regardless of the other criteria."
    )
