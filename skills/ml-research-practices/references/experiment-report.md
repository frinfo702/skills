# Experiment report

Abstract to concrete, like a model release post or a paper: first what was found and what it means, then how. A reader who stops after the first section must still have the answer.

```markdown
## Result
<!-- The question and the one-line answer, plus the headline figure or table. -->

## Setup
<!-- What was compared with what, at architecture level; the metrics. -->

## Details
<!-- Full tables and plots. Facts only. -->

## Discussion
<!-- Interpretation: why it came out this way, threats to validity, next step. -->
```

- **Result:** e.g. "Adding X raises Macro-F1 on Z by 2.1 ± 0.4 pt (5 seeds) but doubles inference time." One figure or table at most three rows wide.
- **Setup:** models, data and splits, training paradigm, the one thing that differs between arms. Not hyperparameter values; those live in the config, linked. Define each metric with a formula, its better direction, and its granularity (macro vs micro, per-sample vs corpus).
- **Details:** units and ↑/↓ in headers, mean ± spread with n. No words of cause or judgment ("because", "suggests", "effective"): if a sentence stays true when the reader rejects your explanation, it belongs here; otherwise in Discussion.
- **Discussion:** each claim tied to a number above, scoped to the data tested.
- Every number links to the run it came from. No long walkthroughs of theory or settings.
