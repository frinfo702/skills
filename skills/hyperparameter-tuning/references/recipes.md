# Recipes

## Learning-rate warmup

1. Find the learning rate where training becomes unstable (`unstable_lr`).
2. Keep the base learning rate at `unstable_lr`, ramp linearly from `0` (or at least 10× below the base learning rate) over `warmup_steps`, and then hold it constant for about `2 × warmup_steps` before any decay so you can see whether training stays stable.
3. Sweep `warmup_steps` across orders of magnitude (for example, `10` to `10^5`) and keep the shortest value that prevents blow-ups. If `warmup_steps` exceeds 5% of `max_train_steps`, increase `max_train_steps`; warmup should stay under 10% of total steps.
4. When comparing against a baseline without warmup, add the same warmup steps to the baseline's budget (for example, `10,000 + 1,000 = 11,000` steps) so both arms get the same compute.

The right warmup length varies widely: small workloads may need around 100 steps, while large transformers can need tens of thousands.

## Gradient clipping

Log the gradient norm and plot it both over training steps and as a histogram. Set the clipping threshold just above typical values, starting around the 90th percentile. If more than roughly half of the updates are being clipped, lower the learning rate instead of relying on clipping to suppress it.

## Learning-rate schedule

Use some form of decay and tune it; linear decay and cosine decay are strong defaults. Prefer an automated, reproducible schedule over manually dropping the learning rate while watching validation curves. Avoid copying complicated ad hoc schedules, especially epoch-based ones taken from a different dataset size.

## Adam by trial budget

| Trials | What to tune |
|---|---|
| < 10 | learning rate only |
| 10–25 | learning rate, `β1` |
| ≥ 25 | learning rate, `β1`, `ε` |
| well above 25 | also `β2` |

Search `lr` and `ε` on a log scale, and search `1 - β1` and `1 - β2` on a log scale so values near 1 (like `0.9`, `0.99`, `0.999`) are spaced evenly. Keep in mind that hyperparameters with the same name under different optimizers (such as learning rate for Adam vs. momentum SGD) behave differently and can require ranges that differ by orders of magnitude.

## Changing batch size

When you change batch size, retune at least the learning rate, regularization strength, and learning-rate schedule. Larger batches have less gradient noise, so they typically need a larger learning rate and fewer steps; changes that add gradient noise (smaller batches, stronger augmentation, more dropout) typically need more steps. Choose the batch size at the start of a tuning round and do not change it mid-comparison.

## Scaling up the model

Under standard parameterization, the optimal learning rate shifts as model width grows, so you need to retune after scaling up. If your architecture uses a parameterization designed for transfer (such as μP), learning rate and initialization tuned on a narrow model transfer to wider models; still verify the transfer on at least one intermediate width.

## Stopping bad trials early

Methods like successive halving, Hyperband, and ASHA stop poorly performing trials after a fraction of the budget and reallocate compute to promising ones. They help when compute is tight, but early rankings often disagree with final rankings—especially for learning rates and schedules—so verify that the surviving configurations still win at the full step budget.

## Input pipeline throughput

Always profile before optimizing. The most common bottlenecks are remote data I/O latency, expensive online preprocessing (move it offline when possible), and synchronization barriers that block prefetching. Prefetch batches, drop unused fields early in the pipeline, and scale out data-loading workers.

## Batch norm and multiple hosts

LayerNorm can often replace BatchNorm and avoids cross-example coupling. If you do use BatchNorm across multiple hosts, synchronize its running statistics before evaluation and checkpointing. In multi-host training, log and checkpoint from a single host, and use the same seed for model initialization across all hosts. For data shuffling, use different seeds per host if data files are already sharded across hosts; if all hosts share the same dataset through a distributed sampler (such as PyTorch's `DistributedSampler`), use the same seed across hosts so ranks do not read duplicate examples.
