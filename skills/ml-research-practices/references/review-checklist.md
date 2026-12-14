# Review checklist

Use this checklist when reviewing ML research code or an experiment PR. Go through every section that applies, and report only the items that fail, ordered from most serious to least serious. For each issue, state where it is (`file:line` or the relevant part of the PR description), why it affects the results, and how to fix it.

## Experiment PR

- **Description:** leads with the headline result and links each number to the run that produced it. The reported runs reflect the full set of attempts (including failed or discarded runs in the tracker) rather than a cherry-picked subset.
- **Single purpose:** the diff does one thing—a refactor, a new method, an experiment config, or a bug fix—not a mix. If it is a refactor, it confirms that the baseline still reproduces within normal seed noise.
- **Fair comparison:** diffing the configs across arms shows only the intended variable under study. Any new method sits behind a flag that defaults to off so the baseline code path stays untouched.
- **Protocol changes called out:** any change to the data pipeline, splits, or evaluation code is stated explicitly, since it invalidates comparisons with earlier numbers.
- **Clean diff:** no generated outputs, checkpoints, raw data files, notebook outputs, leftover debug code, or unrelated edits.
- After checking the PR itself, review the code using the sections below.

## Training and evaluation code

### Data and splits
- Splits are grouped by the unit that must not cross splits (user, document, scene, or time), and the test set is touched only for the final numbers.
- Stateful preprocessing (normalization, imputation, feature selection, vocabulary) is fitted after the split, on the training set only. Augmentation and oversampling are applied after the split, on the training set only (never on validation or test).
- There are no duplicates across splits, and no features that indirectly leak the label or are unavailable at prediction time.
- When data is copied or converted from another pipeline, no examples or fields are silently dropped or altered.

### What the model sees
- Data augmentation transforms labels consistently with inputs (for example, updating left/right labels or bounding-box coordinates after a horizontal flip).
- Inputs and labels stay aligned after augmentation, shuffling, batching, or sorting.
- Pretrained weights receive the same input normalization and formatting they were trained with.
- Target values do not leak into the inputs (for example, through an off-by-one shift in a sequence model).
- `view` or `reshape` is not used where `permute` or `transpose` is needed, which silently mixes values across examples or dimensions (verify with the backprop dependency test in `references/training-recipe.md`).

### Loss and optimization
- Loss reduction matches the intent (mean vs. sum), and padded positions are excluded from the average.
- There is no accidental broadcasting in the loss (for example, comparing shape `(N,)` with `(N, 1)` to produce `(N, N)`).
- Masks, padding, and `ignore_index` are applied properly in the loss calculation.
- Clipping is applied to gradients, not to the loss value.
- Gradient accumulation and loss scaling match the intended effective batch size.
- Mixed precision does not silently overflow or underflow (causing `inf`/`NaN` losses or stalled updates).

### Evaluation
- The model switches cleanly between train and eval modes (controlling dropout and batch-norm statistics).
- No training augmentation or random cropping runs during evaluation.
- Metrics cover the entire evaluation set (no `drop_last=True` on eval; if a subset is used for speed, it has been checked against the full set) with masks and padding respected.
- The evaluation data loader does not shuffle when order matters for matching predictions back to examples.
- Baseline and method run through the exact same evaluation code, splits, and preprocessing.

### Comparison and reproducibility
- Only the variable under study differs between arms; other hyperparameters are either held fixed or retuned with the same budget for every arm.
- Every run logs its resolved config, git commit, data version, and seed, and the evaluated checkpoint actually comes from the intended run.

Useful low-cost checks to suggest during review: decode one batch back into human-readable form right before it enters the model, score a hand-crafted prediction through the eval code to verify the metric, and add a small shape or invariance test for any new function.
