"""Orchestrator: run both agent versions over the eval set, judge every
explanation, compute metrics, apply the release gate, and write
results/results.json for the dashboard.

Live mode (ANTHROPIC_API_KEY set) calls real Claude for both the agent and the
judge. Offline mode uses the deterministic stand-ins so the dashboard always
has data. Mode is recorded in the output and surfaced in the UI.

    python -m harness.run            # auto: live if key present, else sim
    python -m harness.run --sim      # force offline sim
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from . import evaluators, metrics
from .agent import run_agent
from .data import build_eval_set, window_text
from .gate import evaluate_gate
from .levers import (
    AGENT_MODEL,
    AGENT_SYSTEM,
    AGENT_VARIANT_LABEL,
    AGENT_VARIANTS,
    JUDGE_MODEL,
    JUDGE_RUBRIC,
)
from .llm import have_api_key

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "results" / "results.json"
# Mirror for the dashboard: a <script src> works under file:// where fetch() is
# blocked, so the page opens with a double-click, no local server needed.
OUT_JS = ROOT / "dashboard" / "results.js"


def run_variant(variant: str, windows, live: bool) -> tuple[dict, list[dict]]:
    results: list[metrics.WindowResult] = []
    rows: list[dict] = []
    for w in windows:
        decision = run_agent(variant, w, live)
        verdict = evaluators.judge(w, decision, live)
        agree = evaluators.human_agrees_with_judge(w, decision, verdict)
        results.append(
            metrics.WindowResult(
                window_id=w.id,
                scenario=w.scenario,
                should_alert=w.should_alert,
                incident_id=w.incident_id,
                incident_step=w.incident_step,
                decision=decision,
                verdict=verdict,
                judge_human_agree=agree,
            )
        )
        rows.append(
            {
                "window_id": w.id,
                "scenario": w.scenario,
                "should_alert": w.should_alert,
                "incident_id": w.incident_id,
                "incident_step": w.incident_step,
                "rationale": w.rationale,
                "human_reviewed": w.human_reviewed,
                "human_label_notes": w.human_label_notes,
                "window_text": window_text(w),
                "decision": decision,
                "verdict": verdict,
                "judge_human_agree": agree,
            }
        )
    return metrics.compute(results), rows


def main(argv: list[str]) -> int:
    force_sim = "--sim" in argv
    live = have_api_key() and not force_sim
    mode = "live" if live else "sim"

    windows = build_eval_set()
    print(f"[streamline_eval] mode={mode}  windows={len(windows)}")
    if live:
        print(f"[streamline_eval] agent={AGENT_MODEL}  judge={JUDGE_MODEL}")
    else:
        print("[streamline_eval] no API key -> deterministic offline stand-ins")

    per_variant = {}
    for v in AGENT_VARIANTS:
        print(f"[streamline_eval] running variant {v} ...")
        m, rows = run_variant(v, windows, live)
        per_variant[v] = {"metrics": m, "rows": rows, "label": AGENT_VARIANT_LABEL[v]}

    gate = evaluate_gate(per_variant["A"]["metrics"], per_variant["B"]["metrics"])
    print(f"[streamline_eval] GATE: {gate['decision']}")

    payload = {
        "mode": mode,
        "models": {"agent": AGENT_MODEL, "judge": JUDGE_MODEL} if live else None,
        "agent_prompts": AGENT_SYSTEM,
        "judge_rubric": JUDGE_RUBRIC,
        "variants": per_variant,
        "gate": gate,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2))
    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    OUT_JS.write_text("window.RESULTS = " + json.dumps(payload, indent=2) + ";")
    print(f"[streamline_eval] wrote {OUT.relative_to(ROOT)} and {OUT_JS.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
