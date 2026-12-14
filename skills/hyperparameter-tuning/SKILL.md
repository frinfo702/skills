---
name: hyperparameter-tuning
description: >-
  Tune deep learning hyperparameters systematically: start from a simple, fast baseline; run
  incremental rounds with one narrow goal each; separate scientific, nuisance, and fixed
  hyperparameters; use quasi-random search; check search-space boundaries and training curves
  before drawing conclusions; adopt a change only when it beats retrain variance; choose batch
  size and training length carefully; and fix training instability with warmup and clipping. Use
  when choosing initial hyperparameters, designing or reading a sweep, deciding whether a change
  really helps, changing batch size, deciding how long to train, debugging divergence or loss
  spikes, or reviewing the tuning in a plan, config, or PR, even if the skill is not named.
  Trigger e.g. "ハイパラ調整", "学習率どうする？", "sweepを設計して", "この探索範囲で大丈夫？",
  "lossが発散する", "batch sizeを変えたい", "何step学習すればいい？", "この改善は本物？",
  "/hyperparameter-tuning".
---

# Hyperparameter Tuning

Most of hyperparameter tuning is about understanding the problem: which knobs matter, how they interact, and where gains flatten out. Greedily squeezing down validation error comes last.

- **When designing a sweep:** write the study plan (using the template at the end) before launching anything, and confirm compute budget with the user before starting a large sweep.
- **When reading results:** run every check in "Before concluding" before naming a winning configuration.
- **When reviewing** a plan, config, or PR: check against "Before concluding" and "Common failures" below, and report only what fails, with evidence and a concrete fix.
- **In every reply:** state the outcome first (the best configuration, the decision, or the root cause), then give the details.

Write in the user's language, and do not mention this skill unless asked. For detailed guidance on warmup, clipping, Adam, schedules, scaling up, and input pipeline throughput, see `references/recipes.md`.

## 1. Starting point

- **Architecture:** start with a well-established architecture, reproducing the closest paper's setup first if one exists.
- **Optimizer:** pick the standard optimizer for the problem type using the closest paper's settings; if there is none, Adam or AdamW with a learning rate of `3e-4` is a solid default. Keep secondary optimizer hyperparameters (`betas`, `epsilon`) fixed early on.
- **Batch size:** do not treat batch size as a knob for improving validation accuracy. Up to the critical batch size, different batch sizes reach similar results once the other hyperparameters are retuned and enough steps are run. Pick a large batch size that still speeds up time to target performance: while the hardware is underutilized, doubling the batch size keeps time per step roughly flat and increases throughput (samples/sec). If throughput stops improving before the GPU is compute-bound, inspect the input pipeline first. Avoid pushing far past the critical batch size where extra samples per step stop reducing the steps needed. Gradient accumulation does not increase throughput, so use it only when you need a larger effective batch size than fits in memory. Whenever you change batch size, retune at least the learning rate, regularization, and schedule.
- **Initial configuration:** keep it simple, fast, and cheap, while still clearly beating chance—a small model, a constant learning rate, and no extra tricks. Set the step budget as a trade-off between better results per run and more experiments per day.

## 2. The incremental loop

Repeat this cycle: pick **one narrow goal** for the round → design and run studies → learn from the results → adopt a change only when the evidence is strong. Each adopted change becomes the new baseline for the next round.

### Assign a role to each hyperparameter

- **Scientific:** the hyperparameter whose effect you are trying to measure in this round.
- **Nuisance:** hyperparameters tuned separately for every scientific value, with the same budget, so the comparison stays fair (typically the learning rate, optimizer settings, and regularization strength).
- **Fixed:** hyperparameters held constant; your conclusions hold only at these fixed values.

Treat every non-scientific hyperparameter as a nuisance by default. Fix one only when the cost of tuning it outweighs the caveat it introduces, and never fix a hyperparameter that interacts strongly with the scientific variable (for example, holding weight decay fixed when comparing model sizes). Whether to use a regularizer, which optimizer to use, and model size are usually scientific or fixed; their strengths and learning rates are usually nuisance. A hyperparameter's role can change from round to round.

### Designing studies

- **Few scientific values:** run one study per value, tuning the nuisance hyperparameters in each, and compare the best trial from each study. **Many scientific values:** run a single study that samples the scientific values uniformly alongside the nuisances.
- **Search method:** use quasi-random search (such as scrambled Halton) or random search while exploring; use grid search only in one or two dimensions. Search learning rate, weight decay, and `epsilon` on a log scale (and if you tune Adam's `β1` or `β2`, search `1 - β1` and `1 - β2` on a log scale).
- **Trial budget:** the needed budget scales with `(number of scientific values) × (width of the nuisance space) × (sampling density)`. Widening one dimension takes trials away from the others. Give every arm the exact same budget.
- **Training steps:** use the same `max_train_steps` for every trial in a study, and never tune `max_train_steps` inside a study.

### Before concluding

Check all five items before declaring a winner:

1. **Search-space boundaries.** Plot each trial's best validation metric against each tuned hyperparameter. If the best trials sit near an edge of the range, expand the range in that direction and rerun.
2. **Sampling density.** Check how many trials landed in the good region. If only a few did, the best result may just be luck.
3. **Infeasible trials.** A high fraction of diverged or `NaN` trials points to a bug or training instability. If the best trials sit right next to the divergence boundary, address instability first (Section 5).
4. **Training curves** of the top few trials:
   - Validation metric getting worse during training means overfitting; add or retune regularization before comparing arms.
   - Noisy validation curves late in training point to batch noise, a small validation set, or a learning rate that is still too high (fix with a larger batch, more validation data, learning-rate decay, or weight averaging).
   - Metrics still improving at the end mean the run is compute-bound and should train longer; curves that flatten out long before the end mean fewer steps would suffice.
   - Training loss rising over time points to a bug in the training pipeline or instability.
5. **Isolation plot.** Plot the best trial at each scientific value with nuisance hyperparameters optimized away. Base your comparison on this view.

Be careful with picking the single best validation score blindly: it can accidentally reward a broken setting that acts like a regularizer (such as a learning rate too small to fit). Always check that the winning trial actually trained properly.

### Adopting a change

Results vary across random seeds (trial variance), across different search samples (study variance), and across data splits. Rerun the winning configuration several times to estimate retrain variance, and re-estimate it after major pipeline changes. Adopt a change only when its gain clearly exceeds the retrain variance of both configurations and justifies any added complexity.

## 3. After exploration

Once you understand which hyperparameters matter, narrow the search space so it comfortably surrounds the good region, and spend the largest affordable budget there. If a good Bayesian optimization tool is available (one that properly treats diverged trials as infeasible), this is the stage to use it. Evaluate on the test set once, at the very end.

## 4. How long to train

- **Not compute-bound:** pick one step budget for all trials and choose the best checkpoint afterwards on validation. If the best checkpoint consistently falls in the first 10% of steps, the budget is larger than needed; if it consistently falls in the last 25%, train longer and retune the decay schedule. To get a first estimate of the step budget, run a constant-learning-rate sweep without augmentation or regularization and see how many steps the fastest trial needs to fit the training set.
- **Compute-bound:** train for as many steps as you can afford. Tune with shorter runs first (round 1), then run a few full-length runs of the best configuration (round 2). Warmup, initialization, and architecture usually transfer from short runs to long runs, whereas the learning-rate schedule usually does not—re-fit the schedule to the new step count so the extra steps do not spend their time at a tiny learning rate.
- **Checkpoints:** save the best few checkpoints by validation score and select retrospectively. Prospective early stopping is usually unnecessary unless compute is tight.
- **Evaluation:** evaluate at fixed step intervals (not wall-clock time) on the full validation set (or a subset verified once against the full set), and save per-example predictions for error analysis.

## 5. Instability

Fix training instability before tuning anything else. Common signs include sudden loss spikes, divergence as soon as the learning rate increases slightly, or every trial above a certain learning rate failing.

- **Diagnose:** run a learning-rate sweep and plot training loss for rates just above the best stable one. Run about 500 steps at roughly twice the best rate, logging the training loss at every step (sparse logging hides early spikes that recover) and tracking the gradient norm.
- **Fix, in roughly this order:** add learning-rate warmup (for early instability); add gradient clipping (for early or mid-training spikes); try a different optimizer; use pre-norm residual blocks (`x + f(Norm(x))`); or zero-initialize residual branches. Lowering the learning rate is the last resort.

## Study plan template

```text
Goal:        <one narrow question>
Scientific:  <name: values>
Nuisance:    <name: range, scale>   tuned per scientific value, same budget each
Fixed:       <name: value>          conclusions hold only at these values
Search:      quasi-random | grid (≤2 dims), <trials per study>
Steps:       <max_train_steps>, same for every trial
Checks:      axis plots, infeasible fraction, best trials' curves, isolation plot
Adopt if:    gain > retrain variance of both, and worth the added complexity
```

## Common failures

- Tuning the proposed method while leaving the baseline untuned, or giving the baseline fewer trials or a narrower search space.
- Concluding when the best trial sits on the boundary of the search space.
- Selecting hyperparameters or checkpoints using the test set.
- Tuning `max_train_steps` inside a study, or comparing arms with different step budgets.
- Changing batch size without retuning the learning rate, regularization, and schedule.
- Copying a complicated learning-rate schedule from another project, especially one tied to epochs and therefore to a different dataset size.
- Adopting a change based on a single run without checking retrain variance.
- Searching learning rate on a linear scale or a coarse grid, or using grid search in high dimensions.
- "Fixing" instability only by lowering the learning rate before trying warmup or gradient clipping.
