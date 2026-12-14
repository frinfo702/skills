# Silent bugs

Bugs that let training run and produce plausible numbers. Check every item when reviewing training or evaluation code, and report each one found with file:line and why it changes results.

- Train/eval mode not switched (dropout, batch norm statistics).
- Augmentation that changes the input but not the label (e.g. horizontal flip with left/right labels or coordinates).
- Loss clipped instead of gradients.
- Pretrained weights used with a different input normalization than they were trained with.
- `view`/`reshape` used where `permute`/`transpose` was meant, mixing examples across the batch (check with the backprop dependency test in `training-recipe.md`).
- Target leaking into the inputs, e.g. an off-by-one shift in sequence models.
- Loss reduction wrong: mean vs sum, or averaging over padding.
- Broadcasting in the loss (e.g. `(N,)` against `(N, 1)` silently becomes `(N, N)`).
- Mask or padding / ignore index not applied in the loss or the metric.
- Augmentation or random cropping applied at evaluation time.
- Labels and inputs misaligned after augmentation, shuffling or sorting; the eval loader shuffles where per-example matching matters.
- Metric computed on a subset (last batch dropped, `drop_last=True` on eval, a subsampled eval set never checked against the full one).
- Gradient accumulation or loss scaling not matching the effective batch size.
- Mixed-precision overflow or underflow (loss goes to `inf`/`NaN` or stops moving).
- Checkpoint or config loaded from the wrong run.
- Baseline and method evaluated by different code paths, splits or preprocessing.
- Data copied from another pipeline silently drops examples or fields.

Cheap guards: decode one batch back to human-readable form right before the model; score a known prediction with the eval code; add a shape or invariance test for any new function.
