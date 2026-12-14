---
name: ml-research-practices
description: >-
  Baseline practices for empirical ML research that hold in almost any project: write the question
  and decision rule first, freeze a leak-free test set, inspect the data, build a simple baseline
  and sanity-checked pipeline before the method, change one thing at a time under equal conditions,
  count only differences beyond rerun variance, suspect bugs before stories, track every run, and
  report the result before the details. Use when planning, implementing, running, interpreting, or
  writing up an ML experiment, reviewing training or evaluation code or an experiment PR, comparing
  a method with a baseline, or when results look too good or too noisy, even if the skill is not
  named. Trigger e.g. "実験の基本", "まず何をすべき？", "この実験設定大丈夫？",
  "比較がフェアか見て", "リークしてない？", "学習コードをレビューして",
  "実験PRをレビューして", "この結果どう読む？", "結果まとめて", "/ml-research-practices".
---

# ML Research Practices

These practices are the floor, not the method. Each one is cheap and applies to almost every empirical ML project. Following them will not make a weak idea good, but skipping them can easily make a good idea look bad or a bad idea look good.

- **When doing the work:** apply the practices for the current stage automatically. If the project already violates one, point it out in one sentence and keep going; do not rewrite the user's setup unless asked.
- **When reviewing** a plan, code, an experiment PR, or results: report only what fails, with concrete evidence (`file:line` or the specific number) and a suggested fix. For code and PRs, walk through `references/review-checklist.md`.
- **In every reply after a piece of work:** state the outcome first in a sentence or a small figure/table, then give the details.

Write in the user's language. Do not mention practice numbers or this skill unless asked.

## Before the experiment

1. **Write the question and decision rule first.** State what you are testing, which metric decides the outcome, what you expect to happen, and what you will do next under each result. If every outcome leads to the same next step, skip the experiment.
2. **Fix the splits first and freeze the test set.** Split by the unit that must not leak across splits (user, document, scene, or time). For temporal data, train on the past and test on the future. Make all modeling and tuning choices on validation. Touch the test set once at the very end, and do not inspect individual test examples.
3. **Look at the data yourself (train and validation only).** Inspect raw examples, label distributions, duplicates, and the actual inputs produced after preprocessing.
4. **Rule out data leakage.** Fit stateful preprocessing (normalization, imputation, vocabulary, feature selection) after splitting, on the training set only, and apply it to validation and test. Apply data augmentation and oversampling after splitting, on the training set only (never on validation or test). Check for duplicates across splits, features that indirectly encode the label or will not exist at prediction time, and test examples overlapping with pretraining corpora.

## Pipeline before method

5. **Build simple baselines and an end-to-end skeleton first.** Start with a majority-class predictor, a linear model, and an input-zeroed model. If a trivial baseline scores surprisingly well, suspect leakage. When citing prior work, ground it in papers you actually retrieved and read rather than memory (search with `cito` if available).
6. **Grow from simple to complex, verifying each step.** Add one component at a time and predict its effect before running it. Before any real training run, check three things: the initial loss matches theory (for example, `ln(C)` for C-class cross-entropy with uniform logits, or the class entropy if you initialize biases to class frequencies), the model can overfit a single tiny batch, and you have inspected the exact batch tensors fed into the model. For a step-by-step workflow, see `references/training-recipe.md`.

## Comparing

7. **Change one thing at a time and compare all arms under equal conditions.** Before running, decide for every other hyperparameter whether it stays fixed or gets retuned with the same budget for every arm. Never tune or adjust an extra knob in only one arm. For tuning itself, use the `hyperparameter-tuning` skill.
8. **Only trust differences larger than rerun variance.** Rerun the same configuration with multiple seeds to measure how much it varies. Report intervals rather than the single best seed, and account for multiple comparisons when testing many variants.

## Reading results

9. **Look past the headline number.** Inspect train and validation curves, per-slice metrics, raw model outputs, and failure cases grouped by hand. Actively look for shortcuts the model might be exploiting.
10. **When a result surprises you, suspect a bug first.** Before building a story around an unexpected result, check whether the code, the experiment design, or the hypothesis is at fault. Be especially skeptical of results that look too good.

## Recording and reporting

11. **Track every run, including failed ones.** Record the resolved config, git commit, data version, random seed, and the exact command needed to reproduce each run.
12. **Report from abstract to concrete.** Put the takeaway first in one sentence with a compact figure or table, then give the setup and details. Keep facts separate from interpretation, and do not claim anything beyond the data you tested. See `references/experiment-report.md` for the template.
