# Recipes

## Learning-rate warmup

1. Find the learning rate where training becomes unstable (`unstable_lr`).
2. Set the base learning rate at least 10× higher, ramp up linearly from 0 over `warmup_steps`, then hold it constant for about `2 × warmup_steps` before any decay.
3. Sweep `warmup_steps` over orders of magnitude (10 to 10^5) and keep the shortest that avoids blow-ups. If it exceeds 5% of `max_train_steps`, raise `max_train_steps`; it should not exceed 10%.
4. In a comparison, add the warmup steps to the baseline's budget too (e.g. 10,000 + 1,000 = 11,000 steps).

Needed warmup varies widely: some workloads need about 100 steps, large transformers tens of thousands.

## Gradient clipping

Log the gradient norm (plot over steps and as a histogram). Set the threshold just above typical norms, starting around the 90th percentile. If more than about half of the updates get clipped, lower the learning rate instead.

## Learning-rate schedule

Use some decay and tune it; linear or cosine decay are good defaults. Prefer an automated, reproducible schedule to one adjusted by hand from validation curves. Don't copy complicated ad hoc schedules, especially epoch-based ones from another dataset size.

## Adam by trial budget

| Trials | Tune |
|---|---|
| < 10 | learning rate only |
| 10–25 | learning rate, β1 |
| ≥ 25 | learning rate, β1, ε |
| well above 25 | also β2 |

The same name under different optimizers (e.g. learning rate for Adam vs momentum SGD) is a different hyperparameter; ranges can differ by orders of magnitude.

## Changing batch size

Retune at least the learning rate, the regularization strength and the schedule. A larger batch has less gradient noise, so it usually needs a larger learning rate and fewer steps; things that add gradient noise (small batches, augmentation, dropout) need more steps. Use the batch size from the start of the tuning round; don't switch it mid-comparison.

## Scaling up the model

With standard parameterization the best learning rate shifts as width grows, so retune after scaling. If the architecture supports a parameterization designed for transfer (μP), learning rate and initialization tuned on a small width carry over to larger widths; verify on one intermediate size.

## Stopping bad trials early

Successive halving / Hyperband / ASHA stop poor trials after a fraction of the budget and spend the rest on promising ones. Useful when the budget is tight, but early rankings can differ from final ones, especially for the learning rate and schedule; check that the survivors still win at the full budget.

## Input pipeline throughput

Profile before optimizing. Usual causes: remote data (I/O latency), expensive online preprocessing (precompute it offline), and synchronization that blocks prefetching. Prefetch, drop unused fields early, and scale out data loading.

## Batch norm and multiple hosts

LayerNorm can often replace batch norm. With batch norm, synchronize its statistics before evaluation and checkpointing. On multiple hosts, log and checkpoint from one host, use the same seed for initialization but different seeds for data shuffling, and shard data files across hosts.
