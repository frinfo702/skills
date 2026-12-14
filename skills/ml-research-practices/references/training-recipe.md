# Training recipe

Neural network training fails silently: buggy code usually still trains, it just finishes with slightly worse numbers. Because of that, build from simple to complex one verified step at a time, and predict what each change should do before running it. Avoid adding multiple unverified pieces at once.

## 1. Know the data (train and validation only)

- Inspect plenty of raw examples before writing model code. Look for duplicates, corrupted inputs or labels, class imbalance, spurious cues, and how much natural variation exists, and let what you find guide the architecture.
- Write quick scripts to search, filter, and sort examples and to plot distributions. Outliers often expose data or preprocessing bugs right away.
- Later, inspect the model's mistakes the same way: a prediction that makes no sense given the input usually points to a bug in the data or pipeline.

## 2. Skeleton and simple baselines

- Start with a model that is hard to get wrong, such as a linear model or a tiny network. Plot the loss and metrics, and look at actual predictions.
- Fix the random seed while building and debugging so repeated runs give identical results. (Comparing arms is different: vary seeds there to measure rerun variance.)
- Turn off extras—especially data augmentation—until the basic pipeline works cleanly.
- Evaluate on the full validation set rather than relying on smoothed mini-batch losses in a dashboard.
- Check the loss at initialization against theory (for example, `ln(C)` for C-class cross-entropy with uniform logits). If your targets are skewed, initialize the final layer's bias to match the data—the target mean for regression, or log class frequencies for imbalanced classification—and confirm the initial loss drops to the expected baseline (the target variance or class entropy).
- Run an input-independent baseline by zeroing out the inputs. It should perform clearly worse than real inputs; if not, the model is not extracting signal from the inputs.
- Estimate a human baseline when labels are subjective or noisy: have a second person label a sample of validation examples and score one set of labels against the other. Their agreement gives a practical ceiling and reveals label noise.
- Overfit a single tiny batch (even two examples) down to near-zero loss, and verify that the predictions match the labels. Then increase model capacity slightly and confirm training loss drops further.
- Inspect or visualize the exact tensors right before they enter the model. That is the only reliable ground truth for what the model actually sees.
- Plot predictions on a fixed validation batch throughout training. Heavy jitter suggests training instability or a learning rate that is too high or too low.
- Run a backprop dependency check: set the loss to the sum of outputs for a single example `i`, backpropagate, and verify that only input `i` receives a nonzero gradient. (If the model uses BatchNorm, switch to `eval()` mode or temporarily disable BatchNorm first, since batch statistics couple examples.) This catches bugs that mix examples across a batch, and for autoregressive models verifies that step `t` depends only on steps before `t`.
- Write the simple, explicit version first (such as plain loops), then vectorize or generalize one step at a time while checking that the outputs stay identical.

## 3. Overfit the training set

- First get a model large enough to fit the training set well. If nothing reaches low training loss, suspect a bug before blaming the model.
- Do not reinvent the wheel: start with the simplest architecture that works in the closest paper, then customize it.
- Use the closest paper's optimizer settings; if none exists, Adam or AdamW with a learning rate of `3e-4` is a reliable starting point.
- Add model complexity one piece at a time and check that each piece produces the gain you predicted.
- Be wary of copying learning-rate decay schedules from other projects, since many are tied to epochs and therefore to dataset size. Start with a constant learning rate and tune the schedule later.

## 4. Regularize

Once the model fits the training set, trade some training fit for better validation performance, roughly in order of reliability:

- Add more real training data.
- Add data augmentation, then stronger or more creative augmentation (including simulation or synthetic data).
- Start from a pretrained model if a strong one exists for your domain.
- Simplify the input (drop features that may carry spurious signal, or lower input resolution if fine detail does not matter) or shrink the model using domain knowledge.
- Add dropout (use it sparingly alongside BatchNorm) and weight decay.
- Train long enough and select the best checkpoint afterwards on validation, instead of relying on prospective early stopping. A larger model paired with retrospective checkpoint selection often beats a smaller model.
- Inspect first-layer weights and internal activations: unstructured noise or strange artifacts often point to bugs.

Do not use batch size as a regularizer here; see the `hyperparameter-tuning` skill for how to set it.

## 5. Tune

Use the `hyperparameter-tuning` skill.

## 6. Final performance

Apply these only when final numbers matter, and apply them identically to every arm: ensembling (gains usually taper off after about five models; distill into a single model if inference cost matters) and training longer than initially seems necessary.
