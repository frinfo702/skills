# Tuning

Only when hyperparameters are being tuned.

- **Start simple.** A well-established architecture, the closest paper's optimizer settings (if none, Adam with learning rate 3e-4), a constant learning rate, a small model, a run that finishes fast. Reproduce a close paper first if one exists.
- **Name each hyperparameter's role per experiment:** scientific (under study), nuisance (re-tuned for every arm with the same budget; usually learning rate and regularization strength), or fixed. Never fix one that interacts strongly with the scientific one.
- **Search** with random or quasi-random sampling; grid only in one or two dimensions.
- **Check the search space boundary.** Plot the metric against each tuned hyperparameter; if the best trials sit at an edge, widen the space before concluding.
- **Read the training curves** of the best trials. Validation rising: fix overfitting before comparing. Still improving at the end: undertrained. Training loss rising: suspect a pipeline bug.
- **Fix instability first** (spikes, divergence): warmup, gradient clipping (threshold near the 90th percentile of gradient norms), normalization inside residual branches; lowering the learning rate is the last resort.
- **Pick checkpoints on validation** by a rule fixed in advance; the last checkpoint is often not the best. Train long enough and select afterwards rather than early stopping, unless compute is tight.
- **Adopt a change** only if it beats the baseline by more than rerun variance and is worth the complexity it adds.
- **Batch size** is not a hyperparameter for validation performance: use the largest that fits, and re-tune learning rate and regularization when it changes.
