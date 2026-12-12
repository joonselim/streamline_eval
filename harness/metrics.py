"""LEVER 3 — METRICS.

Turns a list of per-window results into the numbers the gate decides on.

  - precision / recall / f1  on the alert decision vs ground truth
  - false_positive_rate      alerts fired on windows that should stay silent
                             (the metric that actually protects analysts)
  - mttd_windows             mean windows-into-an-incident before the first
                             alert — a proxy for mean-time-to-detect. Lower is
                             better; an undetected incident counts as a miss.
  - judge_mean_score         mean explanation-quality score from the evaluator
  - judge_human_agreement    fraction of hand-labeled windows where the judge
                             and the human reviewer reach the same verdict
"""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass


@dataclass
class WindowResult:
    window_id: str
    scenario: str
    should_alert: bool
    incident_id: str | None
    incident_step: int | None
    decision: dict
    verdict: dict
    judge_human_agree: bool | None


def _prf(results: list[WindowResult]) -> dict:
    tp = fp = tn = fn = 0
    for r in results:
        pred = bool(r.decision.get("alert"))
        if pred and r.should_alert:
            tp += 1
        elif pred and not r.should_alert:
            fp += 1
        elif not pred and not r.should_alert:
            tn += 1
        else:
            fn += 1
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) else 0.0
    neg = tn + fp
    fpr = fp / neg if neg else 0.0
    return {
        "tp": tp, "fp": fp, "tn": tn, "fn": fn,
        "precision": round(precision, 3),
        "recall": round(recall, 3),
        "f1": round(f1, 3),
        "false_positive_rate": round(fpr, 3),
    }


def _mttd(results: list[WindowResult]) -> float:
    """Mean detection latency across incidents, in windows.

    For each incident, find the earliest incident_step at which the agent
    alerted. If it never alerted within the incident, penalize with
    (last_step + 1) — a miss is worse than a late catch.
    """
    incidents: dict[str, list[WindowResult]] = defaultdict(list)
    for r in results:
        if r.incident_id:
            incidents[r.incident_id].append(r)
    if not incidents:
        return 0.0
    latencies = []
    for steps in incidents.values():
        steps.sort(key=lambda r: r.incident_step or 0)
        hit = next((r.incident_step for r in steps if r.decision.get("alert")), None)
        if hit is None:
            latencies.append((steps[-1].incident_step or len(steps)) + 1)
        else:
            latencies.append(hit)
    return round(sum(latencies) / len(latencies), 2)


def compute(results: list[WindowResult]) -> dict:
    m = _prf(results)
    m["mttd_windows"] = _mttd(results)

    judged = [r for r in results if r.verdict]
    m["judge_mean_score"] = (
        round(sum(r.verdict.get("score", 0) for r in judged) / len(judged), 3)
        if judged else 0.0
    )

    agree = [r.judge_human_agree for r in results if r.judge_human_agree is not None]
    m["judge_human_agreement"] = round(sum(agree) / len(agree), 3) if agree else None
    m["judge_human_n"] = len(agree)
    return m
