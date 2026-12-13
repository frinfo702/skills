# Sources

Where each practice in SKILL.md comes from. Read when the user asks why, or wants the detail. All links were opened and checked on 2026-12-14. Google's Rules of ML is mostly about ML products (launch without ML first, serving, freshness); only its research-relevant rules are used.

## Guides

- **Google, Rules of Machine Learning** (Zinkevich). <https://developers.google.com/machine-learning/guides/rules-of-ml>
  #2 design and implement metrics first; #4 keep the first model simple and get the infrastructure right; #5 test the infrastructure independently from the ML; #6 be careful about dropped data when copying pipelines; #10 watch for silent failures; #13 a simple, observable and attributable metric; #26 look for patterns in the measured errors. → 1, 5, 6, 9.
- **Google Research, Deep Learning Tuning Playbook** (2023). <https://github.com/google-research/tuning_playbook>
  Start from an established architecture and a close paper; a simple fast initial configuration; one narrow goal per round; scientific / nuisance / fixed hyperparameters; quasi-random search; search space boundaries; training curves; retrain variance and adopting a change only if it beats it; retrospective checkpoint selection; instability fixes; "an untracked experiment effectively does not exist". → 1, 7, 8, 9, 11, `tuning.md`.
- **Karpathy, A Recipe for Training Neural Networks** (2019). <https://karpathy.github.io/2019/04/25/recipe/>
  Become one with the data; end-to-end skeleton and dumb baselines; verify loss @ init; input-independent baseline; overfit one batch; visualize just before the net. → 3, 5, 6, `silent-bugs.md`.
- **Lones, How to avoid machine learning pitfalls: a guide for academic researchers** (arXiv:2108.02497 v5, 2024; published as "Avoiding machine learning pitfalls", *Patterns*, 2024). <https://arxiv.org/abs/2108.02497>
  2.1 think about how and where you will use data; 2.2 understand your data; 2.3 don't look at all your data; 2.7 survey the literature; 3.1 don't let test data leak into training; 3.6 feature selection; 4.2 no augmentation before splitting; 4.3 avoid sequential overfitting; 4.4 evaluate a model multiple times; 4.5 save data for the final model instance; 4.8 temporal dependencies; 5.1 a bigger number is not a better model; 5.2 meaningful baselines; 5.3–5.4 statistical tests, multiple comparisons; 6.2 report performance in multiple ways; 6.3 don't generalise beyond the data; 6.5 look at your models. → 2, 3, 4, 5, 7, 8, 9, 12.
- **Kapoor & Narayanan, Leakage and the reproducibility crisis in machine-learning-based science** (arXiv:2207.07048; *Patterns*, 2023). <https://reproducible.cs.princeton.edu/>
  Eight leakage types: L1.1 no test set; L1.2 pre-processing on training and test set; L1.3 feature selection on training and test set; L1.4 duplicates in datasets; L2 model uses features that are not legitimate; L3.1 temporal leakage; L3.2 nonindependence between train and test samples; L3.3 sampling bias in test distribution. → 2, 4.
- **NeurIPS Paper Checklist.** <https://neurips.cc/public/guides/PaperChecklist> — a check before submitting; covers error bars, compute and reproducibility details. Pineau et al., *Improving Reproducibility in Machine Learning Research* (arXiv:2003.12206). → 8, 11.

## Studies

- Rerun variance: Henderson et al., *Deep Reinforcement Learning that Matters* (AAAI 2018, arXiv:1709.06560); Bouthillier et al., *Accounting for Variance in Machine Learning Benchmarks* (arXiv:2103.03098); Agarwal et al., *Deep Reinforcement Learning at the Edge of the Statistical Precipice* (NeurIPS 2021, arXiv:2108.13264). → 8.
- Equal tuning for baselines: Melis, Dyer, Blunsom, *On the State of the Art of Evaluation in Neural Language Models* (arXiv:1707.05589); Lucic et al., *Are GANs Created Equal?* (NeurIPS 2018, arXiv:1711.10337); Musgrave, Belongie, Lim, *A Metric Learning Reality Check* (arXiv:2003.08505); Dodge et al., *Show Your Work* (arXiv:1909.03004). → 7.
- Benchmarks and surprises: Northcutt, Athalye, Mueller, *Pervasive Label Errors in Test Sets Destabilize Machine Learning Benchmarks* (NeurIPS 2021 Datasets & Benchmarks, arXiv:2103.14749); Recht et al., *Do ImageNet Classifiers Generalize to ImageNet?* (arXiv:1902.10811). → 2, 10.
- Shortcuts: Geirhos et al., *Shortcut Learning in Deep Neural Networks* (Nature Machine Intelligence 2020, arXiv:2004.07780). → 9.

## Paper search

[cito](https://cito.fim.ai/) searches ~148M papers (Semantic Scholar); every hit is a real paper with a link, so citations from it cannot be invented. MCP server: `https://api.cito.fim.ai/mcp` (install commands in the repo README). Without MCP: `curl "https://api.cito.fim.ai/search?q=<query>&limit=5"`. `published_before=YYYY-MM-DD` checks whether something was open at a date. The corpus is a weekly snapshot; check arXiv for the last week or two. → 5.
