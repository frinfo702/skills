---
name: hyperparameter-tuning
description: >-
  Tune deep learning hyperparameters systematically: a simple, fast starting configuration;
  incremental rounds with one narrow goal each; scientific, nuisance and fixed hyperparameters;
  quasi-random search; checking search-space boundaries and training curves before concluding;
  adopting a change only when it beats retrain variance; deciding batch size and training length;
  fixing training instability with warmup and clipping. Use when choosing initial hyperparameters,
  designing or reading a sweep, deciding whether a change really helps, changing batch size,
  deciding how long to train, debugging divergence or loss spikes, or reviewing the tuning in a
  plan, config or PR, even if the skill is not named. Trigger e.g. "ハイパラ調整", "学習率どうする？",
  "sweepを設計して", "この探索範囲で大丈夫？", "lossが発散する", "batch sizeを変えたい",
  "何step学習すればいい？", "この改善は本物？", "/hyperparameter-tuning".
---

# Hyperparameter Tuning

Tuning is mostly for learning about the problem: which hyperparameters matter, how they interact, where gains saturate. Greedily minimizing validation error comes last.

- **Designing:** write the study plan (template at the end) before launching anything. Confirm compute with the user before a large sweep.
- **Reading results:** run the checks in "Before concluding" before naming a best configuration.
- **Reviewing** a plan, config or PR: report only what fails ("Common failures" at the end), with evidence and a fix.
- **Every reply:** the outcome first (the best configuration, the decision, the cause), details after.

Write in the user's language. Details for warmup, clipping, Adam, schedules, scaling up and pipeline throughput: `references/recipes.md`.

## 1. Starting point

- **Architecture:** a well-established one; reproduce the closest paper's setup first if one exists.
- **Optimizer:** the most common one for the problem type, with the closest paper's settings; if there is none, Adam with learning rate 3e-4. Early on, fix its secondary hyperparameters (betas, epsilon).
- **Batch size** is not tuned for validation performance: with everything else tuned, any batch size reaches the same result given enough steps. Use the largest that fits and still speeds up training (double it until memory runs out; time per step should stay roughly flat, otherwise fix the input pipeline first). Gradient accumulation adds no throughput. Changing batch size means re-tuning learning rate and regularization.
- **Initial configuration:** simple, fast and cheap, but clearly better than chance. A small model, a constant learning rate, no extras. Choose the step budget as a trade-off between better results per run and more runs per day.

## 2. The incremental loop

Repeat: pick **one narrow goal** for the round → design and run studies → learn from the results → adopt a change only on strong evidence. Each adopted change becomes the new baseline.

### Roles for this round's goal

- **Scientific:** the hyperparameter whose effect is being measured.
- **Nuisance:** tuned separately for every scientific value, with the same budget, so the comparison is fair. Usually the learning rate, optimizer hyperparameters and regularization strength.
- **Fixed:** held constant; conclusions hold only at these values.

Treat everything non-scientific as nuisance by default. Fix one only when tuning it costs more than the caveat it adds, and never fix one that interacts strongly with the scientific one (e.g. weight decay when comparing model sizes). Whether to use a regularizer, which optimizer, and architecture size are usually scientific or fixed; their strengths and learning rates are nuisance. A hyperparameter's role can change from round to round.

### Designing studies

- **Few scientific values:** one study per value, each tuning the nuisances; compare the best trial of each. **Many values:** one search space where they are sampled uniformly.
- **Search:** quasi-random (scrambled Halton) or random while exploring; grid only in one or two dimensions. Log scale for learning rate, weight decay and epsilon.
- **Budget:** number of scientific values × width of the nuisance space × sampling density. Widening one costs trials elsewhere. Every arm gets the same budget.
- **Training steps:** the same `max_train_steps` for every trial in a study; never tune it inside a study.

### Before concluding

1. **Search space boundary.** Plot each trial's best validation metric against each tuned hyperparameter. Best trials near an edge: expand the space that way and rerun.
2. **Sampling density.** Count trials in the good region; few means the best is luck.
3. **Infeasible trials.** Many diverged or NaN trials point to a bug or instability; best trials right next to the divergence region point to instability (section 5).
4. **Training curves** of the best few trials:
   - validation rising during training: overfitting; add or retune regularization before comparing;
   - noisy late in training: batch noise, a small validation set, or a late learning rate too high (larger batch, more validation data, decay, weight averaging);
   - still improving at the end: compute-bound, train longer; flat long before the end: fewer steps would do;
   - training loss rising: suspect a pipeline bug.
5. **Isolation plot.** The best trial at each scientific value, nuisances optimized away. That is the comparison.

Picking the single best trial can reward accidental regularizers (e.g. a learning rate too small to fit). Check that the winner trains properly.

### Adopting a change

Results vary by seed (trial variance), by search (study variance) and by data sampling. Rerun the best configuration several times to estimate retrain variance, and re-estimate after major pipeline changes. Adopt a change only if its gain exceeds the retrain variance of both configurations and is worth the complexity it adds.

## 3. After exploration

Narrow the space to comfortably contain the good region, then spend the largest affordable budget there, with Bayesian optimization if a good tool is available (one that treats diverged trials as infeasible). Check the test set once, at the end.

## 4. How long to train

- **Not compute-bound:** pick one step budget for all trials and find the best step afterwards from checkpoints. Best step always in the first 10%: the budget is too large. Consistently in the last 25%: train longer and retune the decay. First estimate: a constant-learning-rate sweep without augmentation or regularization, and the steps the fastest trial needs to fit the training set.
- **Compute-bound:** train as long as affordable. Tune with shorter runs (round 1), then do a few long runs of the best configuration (round 2). Warmup, initialization and architecture transfer from short to long runs; the learning-rate schedule mostly does not. Don't let the extra steps run at a tiny learning rate.
- **Checkpoints:** keep the best few by validation and select afterwards; prospective early stopping is unnecessary unless compute is tight.
- **Evaluation:** at fixed step intervals, not time; on the full validation set (or a subset checked against it once); save per-example predictions.

## 5. Instability

Fix it before anything else. Signs: loss spikes, divergence at slightly higher learning rates, every trial above some learning rate infeasible.

- **Diagnose:** run a learning-rate sweep and plot training loss for rates just above the best; run ~500 steps at twice the best rate, evaluating every step (sparse evaluation hides early spikes that recover); log the gradient norm.
- **Fix, in this order:** warmup (early instability); gradient clipping (early or mid training); another optimizer; residual connections with normalization inside the branch, `x + f(Norm(x))`; zero-initialized residual branches. Lowering the learning rate is the last resort.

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

- The method is tuned and the baseline is not, or with fewer trials or a narrower space.
- The best trial sits at the edge of the search space.
- Hyperparameters or checkpoints chosen on the test set.
- `max_train_steps` tuned inside a study, or different step budgets across arms.
- Batch size changed without retuning the learning rate and regularization.
- A complicated learning-rate schedule copied from another setup, tied to epochs and so to dataset size.
- A change adopted from a single run.
- Learning rate searched on a linear scale or a coarse grid; grid search in many dimensions.
- Instability "fixed" only by lowering the learning rate, before trying warmup or clipping.
