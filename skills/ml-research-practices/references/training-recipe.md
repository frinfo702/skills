# Training recipe

Neural net training fails silently: wrong code usually still trains and just ends up a little worse. So go from simple to complex one verified step at a time, and before each step predict what it should do. Don't add several unverified pieces at once.

## 1. Know the data (train and validation only)

- Scan many examples before writing model code: duplicates, corrupted inputs or labels, imbalance, spurious cues, how much variation there is. Let what you see guide the architecture.
- Write small code to search, filter and sort examples and to plot distributions. Outliers often reveal data or preprocessing bugs.
- Later, read the model's mispredictions the same way: a prediction inconsistent with the data means something is off.

## 2. Skeleton and dumb baselines

- Start with a model you cannot get wrong (a linear model, a tiny net). Plot loss and metrics, look at predictions.
- Fix the seed while building and debugging, so two runs give identical results. (Comparisons are a different scene: they vary seeds, practice 8.)
- Turn off extras, especially augmentation, until the skeleton works.
- Evaluate on the full validation set, not on batch losses smoothed in a dashboard.
- Verify the loss at init, and initialize the final layer to the data: bias to the target mean for regression, logit bias matching the class ratio for imbalanced classification.
- Input-independent baseline: train with inputs zeroed. It must do worse than with real inputs; if not, the model uses no information from the input.
- Human baseline: have a second person label the same validation examples and score one labeling against the other. The agreement is a practical ceiling and shows how noisy the labels are.
- Overfit one batch (as few as two examples) to near-zero loss, with predictions matching labels. Then increase capacity a little and confirm training loss goes down.
- Visualize the exact tensors right before the model call; this is the only source of truth for what the model sees.
- Plot predictions on a fixed validation batch during training. Jitter means instability or a learning rate that is too high or low.
- Check dependencies with backprop: set the loss to the sum of outputs for example i and check that only input i gets a nonzero gradient. This catches examples mixed across the batch, and for autoregressive models checks that step t depends only on steps before t.
- Write the specific, simple version first (e.g. explicit loops), then generalize or vectorize one step at a time and check that outputs stay identical.

## 3. Overfit

- First get a model large enough to fit the training set. If nothing reaches low training loss, suspect a bug.
- Don't be a hero: copy the simplest architecture that works in the closest paper, then customize.
- Optimizer: the closest paper's settings; if there is none, Adam with learning rate 3e-4.
- Add complexity one piece at a time and check that each gives the gain you predicted.
- Don't trust learning rate decay defaults copied from elsewhere: they are often tied to epochs, so to dataset size. Use a constant learning rate first and tune the schedule last.

## 4. Regularize

Trade some training fit for validation performance, roughly in order of reliability:

- More real data.
- Augmentation, then more aggressive or creative augmentation (simulation, synthetic data).
- A pretrained model, if a large, strong one exists for the domain.
- Smaller input (drop features that may carry spurious signal; lower resolution if fine detail doesn't matter) and a smaller model guided by domain knowledge.
- Dropout (sparingly with batch norm) and weight decay.
- Train long enough and select the checkpoint afterwards on validation instead of early stopping. A larger model with this selection often beats a smaller one.
- Look at first-layer weights and internal activations: noise or odd artifacts point to bugs.

Batch size is not a regularizer here (see the `hyperparameter-tuning` skill).

## 5. Tune

Use the `hyperparameter-tuning` skill.

## 6. Final performance

Only when final numbers matter, and applied the same way to every arm: ensembles (gains taper off after about five models; distill into one model if inference cost matters), and training longer than seems necessary.
