# Review checklist

Check every item when reviewing training or evaluation code. Report only the items that fail, each with file:line, why it changes results, and the fix. Most of these let training run and produce plausible numbers, so they are only found by reading the code.

## Data and splits
- Splits are made by the unit that must not cross (user, document, scene, time), and the test set is used only for the final numbers.
- Every preprocessing step (normalization, feature selection, augmentation, oversampling) is fitted after the split, on train only.
- No duplicates across splits; no feature that proxies the label or is unavailable at prediction time.
- Data copied from another pipeline keeps all examples and fields.

## What the model sees
- Augmentation changes labels along with inputs (e.g. horizontal flip with left/right labels or coordinates).
- Labels and inputs stay aligned after augmentation, shuffling or sorting.
- Pretrained weights get the input normalization they were trained with.
- No target leaks into the inputs (e.g. an off-by-one shift in sequence models).
- `view`/`reshape` is not used where `permute`/`transpose` was meant, so examples don't mix across the batch (backprop dependency test in `training-recipe.md`).

## Loss and optimization
- Loss reduction is right: mean vs sum, padding excluded from the average.
- No unintended broadcasting in the loss (e.g. `(N,)` against `(N, 1)` becoming `(N, N)`).
- Mask, padding and ignore index are applied in the loss.
- Gradients are clipped, not the loss.
- Gradient accumulation and loss scaling match the effective batch size.
- Mixed precision does not overflow or underflow (loss at `inf`/`NaN`, or stuck).

## Evaluation
- Train/eval mode is switched (dropout, batch norm statistics).
- No augmentation or random cropping at evaluation time.
- The metric covers the whole eval set (no `drop_last` on eval; a subsampled set is checked against the full one), with masks and padding applied.
- The eval loader does not shuffle where per-example matching matters.
- Baseline and method go through the same evaluation code, split and preprocessing.

## Comparison and reproducibility
- Only the variable under study differs between arms; other hyperparameters are fixed or re-tuned with the same budget for every arm.
- Runs log the resolved config, commit, data version and seed; the checkpoint and config come from the intended run.

Cheap guards to suggest: decode one batch back to human-readable form right before the model; score a known prediction with the eval code; add a shape or invariance test for any new function.
