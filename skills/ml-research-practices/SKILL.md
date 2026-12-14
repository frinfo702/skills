---
name: ml-research-practices
description: >-
  Twelve baseline practices for empirical ML research that hold in almost any project and make it
  better just by doing them: write the question and decision rule first, freeze a leak-free test
  set, look at the data, build a dumb baseline and a sanity-checked pipeline before the method,
  change one thing at a time under equal conditions, count only differences beyond rerun variance,
  suspect bugs before stories, track every run, and report result first, details after.
  Use when planning, implementing, running, interpreting or writing up an ML experiment, reviewing
  training or evaluation code, an experiment PR or a paper, comparing a method with a baseline, or when results look too good or
  too noisy, even if the skill is not named. Trigger e.g. "実験の基本", "まず何をすべき？",
  "この実験設定大丈夫？", "比較がフェアか見て", "リークしてない？", "学習コードをレビューして",
  "実験PRをレビューして", "この論文の実験おかしくない？",
  "この結果どう読む？", "結果まとめて", "/ml-research-practices".
---

# ML Research Practices

The floor, not the method. Each practice is cheap and applies to nearly every empirical ML project. None makes an idea good; skipping one can make a good idea look bad or a bad one look good.

- **Doing the work:** apply the practices for the current stage without being asked. If the project already breaks one, say so in one line and go on; do not rewrite the user's setup unasked.
- **Reviewing** a plan, code, an experiment PR, a paper or results: report only what fails, each with evidence (file:line, section or the number) and a fix. For code, PRs and papers, go through `references/review-checklist.md`.
- **Every reply after a piece of work:** the outcome first, in a sentence or a figure; details after.

Write in the user's language. Do not mention practice numbers or this skill unless asked.

## Before the experiment

1. **Write the question and decision rule first.** What is tested, which metric decides, the prediction, and what you will do next for each outcome. If every outcome leads to the same next step, don't run it.
2. **Fix the splits first; freeze the test set.** Split by the unit that must not cross (user, document, scene, time); for temporal data, train on the past and test on the future. Make every choice on validation. Use test once, at the end, and don't look inside it.
3. **Look at the data yourself, train and validation only.** Raw examples, label distribution, duplicates, and inputs after preprocessing.
4. **Rule out leakage.** Fit every preprocessing step (normalization, feature selection, augmentation, oversampling) after the split, on train only. Check for duplicates across splits, features that proxy the label or are unavailable at prediction time, and test data in pretraining corpora.

## Pipeline before method

5. **Dumb baselines and an end-to-end skeleton first.** Majority class, a linear model, an input-zeroed model. A dumb model that does too well means a leak. Ground prior work in papers you retrieved and read, never in memory (search with cito if available).
6. **Grow from simple to complex, verifying each step.** Add one piece at a time and predict what it should do before checking. Before any real run: loss at init matches theory (e.g. `ln(C)` for C-class cross-entropy), the model overfits one batch, and you have looked at the exact batch fed to the model. Stage by stage: `references/training-recipe.md`.

## Comparing

7. **Change one thing; compare all arms under equal conditions.** Decide up front, for every hyperparameter other than the one under study, whether it is fixed or re-tuned with the same budget for every arm. Never compensate in one arm only. Tuning: `references/tuning.md`.
8. **Count only differences beyond rerun variance.** Rerun the same config with different seeds to see how much it moves; report intervals, never the best seed; correct for multiple comparisons when there are many.

## Reading results

9. **Look past the final number.** Train and validation curves, per-slice results, failures sorted by hand into types, the raw outputs. Look for shortcuts.
10. **When a result surprises you, suspect a bug first.** Decide whether the hypothesis, the design or the code is wrong before acting. Too-good results most of all.

## Recording and reporting

11. **Track every run,** failed ones included: resolved config, commit, data version, seed, the command that reproduces it.
12. **Report abstract to concrete.** The result first, in a sentence plus a figure or table; then setup and details. Keep facts and interpretation apart; claim nothing beyond the data tested. Template: `references/experiment-report.md`.
