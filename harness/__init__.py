"""streamline_eval — evaluation as a decision instrument for a streaming detection agent.

The package maps 1:1 onto the four core eval levers:
  - data.py        -> SETS       (eval scenarios with injected ground truth)
  - agent.py       -> the system under test (window -> alert decision)
  - levers.py      -> TEMPLATES  (fixed judgment prompt + rubric)
  - evaluators.py  -> EVALUATORS (LLM-as-judge for explanation quality)
  - metrics.py     -> METRICS    (precision/recall, MTTD proxy, FPR, judge-human agreement)
  - gate.py        -> the release gate (A vs B -> ship / block)
  - run.py         -> orchestrates a full run and writes results/results.json
"""
