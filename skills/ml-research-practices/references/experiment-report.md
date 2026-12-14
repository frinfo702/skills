# Experiment report

Write from abstract to concrete, like a clear paper or model release post: start with what you found and what it means, then explain how you got it. A reader who stops after the first section should still walk away with the answer.

```markdown
## Result
<!-- The question, the one-line answer, and one headline figure or table. -->

## Setup
<!-- What was compared at a high level, plus the metrics used. -->

## Details
<!-- Full tables and plots. Facts only. -->

## Discussion
<!-- Interpretation: why it turned out this way, threats to validity, and next steps. -->
```

- **Result:** state the finding plainly, e.g. "Adding X raises Macro-F1 on Z by 2.1 ± 0.4 pt (mean ± SD, 5 seeds) but doubles inference time." Include at most one figure or a compact table of up to three rows.
- **Setup:** describe the models, dataset and splits, training setup, and the single variable that differs between arms. Leave full hyperparameter lists in linked config files. Define every metric with its formula, which direction is better, and its granularity (such as macro vs. micro, or per-sample vs. corpus-level).
- **Details:** include units and ↑/↓ arrows in table headers, and report mean ± SD or CI (stating which one, along with `n`). Avoid causal or judgmental words such as "because", "suggests", or "effective": if a sentence remains true even when a reader disagrees with your explanation, it belongs in Details; otherwise, put it in Discussion.
- **Discussion:** tie every claim back to a specific number above, and keep conclusions scoped to the data and conditions tested.
- Link every reported number to the run that produced it, and avoid long walkthroughs of background theory or boilerplate settings.
