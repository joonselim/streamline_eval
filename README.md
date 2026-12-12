# streamline_eval

**Evaluation as a decision instrument** — a small, runnable demo.

A security detection agent scores a replayed event stream. An eval harness —
not a human eyeballing outputs — decides whether a candidate version of the
agent may replace the shipped one. The harness is built around the four eval
levers (sets, templates, metrics, evaluators) and ends in a **release gate**
that says SHIP or BLOCK.

It deliberately surfaces the two things that separate a real eval from a
benchmark number:

1. **A release gate** that blocks a plausible-looking change because it
   regresses false-positive rate.
2. **Judge ↔ human disagreement.** The LLM-as-judge is only trusted to gate a
   release while its verdicts still track human reviewers; when agreement drops
   below the floor, the judge score is reported but excluded from the gate.

## The problem it solves

A live stream has no labels, so you can't evaluate a real-time agent on it. The
harness manufactures a stream where the answer is known: anomalies are injected
at known positions, and the injection site *is* the ground-truth label.

## Run it

```bash
# offline: deterministic stand-ins, no API key needed — the dashboard always has data
python -m harness.run --sim

# live: real Claude for both the agent and the judge
export ANTHROPIC_API_KEY=sk-...
python -m harness.run
```

Then open the dashboard:

```bash
# simplest: double-click dashboard/index.html
# or serve it (one link):
python -m http.server 8777 --directory dashboard   # then open http://127.0.0.1:8777
```

`harness/run.py` writes `results/results.json` (canonical) and
`dashboard/results.js` (what the page loads).

## The four levers, mapped to files

| Lever       | File                   | What it is here |
|-------------|------------------------|-----------------|
| **Set**     | `harness/data.py`      | Windows of a replayed stream with anomalies injected at known positions (brute-force, exfiltration, benign backup/deploy spikes, ambiguous cases). The injection is the label. |
| **Template**| `harness/levers.py`    | Versioned agent prompts (A = baseline, B = candidate) and a frozen judge rubric held constant across runs. |
| **Metric**  | `harness/metrics.py`   | Recall, precision, false-positive rate, MTTD proxy (detection latency in windows), judge score, judge↔human agreement. |
| **Evaluator**| `harness/evaluators.py`| LLM-as-judge grading explanation quality, audited against a hand-labeled slice. |

And the pieces that make it a *decision*:

| Piece        | File                | What it does |
|--------------|---------------------|--------------|
| **Agent**    | `harness/agent.py`  | The system under test: window → `{alert, severity, reason, action}`. Live Claude call, or a deterministic offline stand-in. |
| **Gate**     | `harness/gate.py`   | Pre-registered thresholds applied *before* the run. A regression in any guarded metric blocks the release. |

## Model choices (a design decision, not an accident)

- **Agent** → `claude-haiku-4-5`: a per-window, high-frequency classifier is a
  good fit for a fast, cheap model in production.
- **Judge** → `claude-opus-4-8`: grading nuanced free-text reasons is
  judgment-heavy, so it uses the strongest model.

Override with `STREAMLINE_AGENT_MODEL` / `STREAMLINE_JUDGE_MODEL`.

## What the default run shows

Candidate **B** ("err on the side of caution") keeps recall at 100% but its
false-positive rate jumps 0% → 29% — it alerts on the scheduled backup and on a
single fat-fingered MFA. The gate **BLOCKs**. Separately, B's judge↔human
agreement falls to 50% (below the 66% floor), so the judge's explanation score
is excluded from the gate for that run.
