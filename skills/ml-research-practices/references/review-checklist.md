# Review checklist

What to check when reviewing ML research: code, an experiment PR, a paper or a report. Go through the sections that apply. Report only the items that fail, most serious first, each with where it is (file:line, section, table or figure), why it changes the results or the claim, and the fix.

## Paper or report

- **Claim.** The main claim fits in one sentence, and each result claim points to a specific table or figure.
- **Lead.** The abstract and first figure say what was found and what it enables before the details.
- **Baselines.** Strong, recent, and tuned with the same budget as the method on the same data and evaluation; numbers copied from other papers are marked as such.
- **Ablations.** Each changes one component, so each component's contribution can be read off.
- **Test set.** Hyperparameters and checkpoints were chosen on validation; the test set was not used for any choice. Pretraining data was checked for test contamination where it matters.
- **Variance.** Results report several seeds with intervals and n; the claimed differences exceed that spread; many comparisons are corrected for.
- **Metrics.** Each is defined precisely (formula, macro or micro, direction) and measures what the claim is about.
- **Scope.** Claims stay within the data, scale and settings tested; per-slice results or failure cases are shown where an average could hide them.
- **Facts vs interpretation.** Results sections report; explanations are in the discussion and tied to numbers.
- **Reproducibility.** Data and splits, model and training setup, compute, and code are given in enough detail to rerun.

## Experiment PR

- **Description.** Leads with the result and links each number to the run it came from; the cited runs include failed and discarded ones, not a hand-picked set.
- **One purpose.** The diff is a refactor, a method, an experiment config or a fix, not a mix. A refactor shows the baseline still reproduces within seed noise.
- **Fair comparison.** Diffing the configs of the arms shows only the variable under study. A new method sits behind a flag that defaults to off, so the baseline path is unchanged.
- **Changed protocol.** Changes to the data pipeline, splits or evaluation are called out, since they invalidate earlier numbers.
- **Clean diff.** No outputs, checkpoints, data files, notebook outputs, debug code or unrelated changes.
- Then review the code with the section below.

## Training and evaluation code

### Data and splits
- Splits are made by the unit that must not cross (user, document, scene, time), and the test set is used only for the final numbers.
- Every preprocessing step (normalization, feature selection, augmentation, oversampling) is fitted after the split, on train only.
- No duplicates across splits; no feature that proxies the label or is unavailable at prediction time.
- Data copied from another pipeline keeps all examples and fields.

### What the model sees
- Augmentation changes labels along with inputs (e.g. horizontal flip with left/right labels or coordinates).
- Labels and inputs stay aligned after augmentation, shuffling or sorting.
- Pretrained weights get the input normalization they were trained with.
- No target leaks into the inputs (e.g. an off-by-one shift in sequence models).
- `view`/`reshape` is not used where `permute`/`transpose` was meant, so examples don't mix across the batch (backprop dependency test in `training-recipe.md`).

### Loss and optimization
- Loss reduction is right: mean vs sum, padding excluded from the average.
- No unintended broadcasting in the loss (e.g. `(N,)` against `(N, 1)` becoming `(N, N)`).
- Mask, padding and ignore index are applied in the loss.
- Gradients are clipped, not the loss.
- Gradient accumulation and loss scaling match the effective batch size.
- Mixed precision does not overflow or underflow (loss at `inf`/`NaN`, or stuck).

### Evaluation
- Train/eval mode is switched (dropout, batch norm statistics).
- No augmentation or random cropping at evaluation time.
- The metric covers the whole eval set (no `drop_last` on eval; a subsampled set is checked against the full one), with masks and padding applied.
- The eval loader does not shuffle where per-example matching matters.
- Baseline and method go through the same evaluation code, split and preprocessing.

### Comparison and reproducibility
- Only the variable under study differs between arms; other hyperparameters are fixed or re-tuned with the same budget for every arm.
- Runs log the resolved config, commit, data version and seed; the checkpoint and config come from the intended run.

Cheap guards to suggest: decode one batch back to human-readable form right before the model; score a known prediction with the eval code; add a shape or invariance test for any new function.
