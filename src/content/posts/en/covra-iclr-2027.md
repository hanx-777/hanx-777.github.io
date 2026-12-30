---
title: "CovRA (ICLR 2027) Deep Dive: Response Overlap, the α/r Scaling Confounder, and Conditional Marginal Gain"
published: 2026-12-30
description: "A first-principles technical breakdown of CovRA (ICLR 2027): why parameter-space orthogonality does not imply sample-response independence, Schur complements & column-pivoted Gram-Schmidt, the α/r effective scaling trap in PEFT ablations, core implementation, and honest boundaries."
tags: ["ICLR 2027", "LoRA", "PEFT", "LLM", "Deep Dive"]
category: "Paper Deep Dive"
lang: "en"
draft: false
---

**CovRA: LoRA Rank Allocation via Conditional Marginal Gain** has been accepted to **ICLR 2027 (Main Conference)** ([OpenReview #3484](https://openreview.net/forum?id=Cmoq84uVjS)).

Rather than writing a promotional release, this post breaks down from the author's perspective the hardest methodological traps we hit while studying pre-fine-tuning LoRA rank allocation: the core mathematical intuition, exact implementation details, **which gains survive strict controlled ablations, and where conclusions must remain conservative**.

---

## 1. Why One-Shot Scoring Systematically Overvalues Redundant Directions

Under a fixed trainable parameter budget $B^\star$, assigning integer ranks $\{r_m\}$ across target Transformer modules $\mathcal{M}$ (e.g., $q/k/v/o$ and $up/gate/down$) must satisfy:

$$
c_m = d_{m,\mathrm{in}} + d_{m,\mathrm{out}}, \qquad \sum_{m \in \mathcal{M}} c_m r_m = B^\star, \qquad r_{\min} \le r_m \le r_{\max}
$$

Recent pre-fine-tuning allocation methods (GoRA, EVA, GeLoRA, etc.) compute a static importance score for each module or candidate rank-one update on a frozen model using a small calibration set, then allocate ranks in one shot. Embedded in that pipeline is a rarely tested assumption: **if two candidate directions are orthogonal in parameter space, are their marginal loss contributions across calibration samples independent?**

The answer is **no**. Expand a LoRA adapter into $r_m$ rank-one updates $B_m A_m = \sum_{j=1}^{r_m} b_{m,j} a_{m,j}^\top$. For a given module and calibration example $i$ with per-sample gradient $\bar G_i = \nabla_W L_i$, the **per-sample first-order loss response** of candidate $\Delta W_k = u_k v_k^\top$ is the directional derivative:

$$
\pi_{ik} = \langle \bar G_i, \Delta W_k \rangle_F = u_k^\top \bar G_i v_k = \left.\frac{d}{d\eta} L_i(W + \eta \Delta W_k)\right|_{\eta=0}
$$

Even when two candidates $\Delta W_a, \Delta W_b$ come from distinct singular vectors of an SVD (strictly orthogonal in parameter space, $\langle \Delta W_a, \Delta W_b \rangle_F = 0$), their induced sample-response vectors $\boldsymbol\pi_a, \boldsymbol\pi_b \in \mathbb{R}^N$ across $N$ calibration examples can still overlap heavily—meaning both directions reduce loss on the exact same subset of examples.

When candidates are scored independently, each candidate's response energy $\frac{1}{N}\|\boldsymbol\pi_k\|_2^2$ corresponds to the empirical Fisher quadratic form along that direction. Summing independent scores **double-counts response energy already explained by earlier candidates on the same examples**, inflating the apparent total value of redundant modules and starving modules that genuinely need capacity.

### A Counterintuitive Minimal Example: Why Sign-Separated Encoding?

Consider just two calibration samples and two oriented candidates ($\sum_i \pi_{ik} \ge 0$) with response vectors:

$$
\boldsymbol\pi_a = \begin{bmatrix} 1 \\ 1 \end{bmatrix}, \qquad \boldsymbol\pi_b = \begin{bmatrix} 1 \\ -1 \end{bmatrix}
$$

- **Raw inner product**: $\boldsymbol\pi_a^\top \boldsymbol\pi_b = 0$ looks completely orthogonal—yet on sample 1 both move the loss in the same direction! The opposite sign on sample 2 cancels out the overlap.
- **Absolute values**: $|\boldsymbol\pi_a| = |\boldsymbol\pi_b| = (1, 1)^\top$ makes the opposite mistake, treating conflicting directions on sample 2 as 100% redundant.

CovRA uses **Sign-Separated Encoding**, splitting positive and negative responses into disjoint $2N$-dimensional coordinates:

$$
\phi_k = \begin{bmatrix} [\boldsymbol\pi_k]_+ \\ [-\boldsymbol\pi_k]_+ \end{bmatrix} \in \mathbb{R}^{2N}
$$

This representation satisfies three clean invariants simultaneously:
1. **Exact energy conservation**: $\|\phi_k\|_2^2 = \|\boldsymbol\pi_k^+\|_2^2 + \|\boldsymbol\pi_k^-\|_2^2 = \|\boldsymbol\pi_k\|_2^2$.
2. **Entrywise non-negative Gram matrix**: $\phi_a^\top \phi_b = (\boldsymbol\pi_a^+)^\top \boldsymbol\pi_b^+ + (\boldsymbol\pi_a^-)^\top \boldsymbol\pi_b^- \ge 0$, capturing overlap **only when two candidates act on the same sample with the same sign**. In the example above, $\phi_a^\top \phi_b = 1$, counting only sample 1.
3. **Monotonically non-increasing residual energy**: diminishing returns emerge naturally from projection geometry rather than hand-tuned decay curves.

---

## 2. Conditional Marginal Gain: Schur Complement & Column-Pivoted Gram-Schmidt

Let $S$ be the set of already-selected candidates inside a module, and let $P_S$ denote the orthogonal projector onto $\operatorname{span}\{\phi_{k'} : k' \in S\}$. For any unselected candidate $k \notin S$, its **conditional marginal gain** is the mean residual energy left after projecting out the subspace already covered by $S$:

$$
\delta_k(S) = \frac{1}{N} \left\| (I - P_S) \phi_k \right\|_2^2 = \frac{1}{N} \left[ G_{kk} - G_{kS} G_{SS}^{+} G_{Sk} \right]
$$

where $G$ is the Gram matrix of sign-separated responses. From a linear-algebraic viewpoint:
- $\delta_k(S)$ is exactly the **Schur complement** of $G_{SS}$ in $G$ (normalized by $N$).
- Greedily picking $\arg\max_{k \notin S} \delta_k(S)$ and updating the orthonormal basis is algorithmically equivalent to **column-pivoted Gram-Schmidt / QR factorization** on the encoded response matrix.
- Whenever $G_{SS}$ is nonsingular, $\det G_{S \cup \{j\}} = \det G_{SS} \cdot (G_{jj} - G_{jS} G_{SS}^{-1} G_{Sj})$, giving the pre-standardization log-gain sum a direct **log-determinant (volume / diversity coverage)** interpretation.

### Implementation Detail: Why Two-Pass Modified Gram-Schmidt Matters

On real LLM calibration gradients, nearly collinear candidate responses are common. Single-pass classical Gram-Schmidt rapidly loses orthogonality under floating-point rounding, causing late-step residual energies to drift. Below is the core ordering routine (corresponding to Eq. 7 in the paper; note that the denominator is the number of calibration samples `N`, not the encoded dimension `2N`):

```python
import numpy as np

def encode_sign_split(responses: np.ndarray) -> np.ndarray:
    """responses: (N, K) -> encoded: (2*N, K)"""
    pos = np.maximum(responses, 0.0)
    neg = np.maximum(-responses, 0.0)
    return np.concatenate([pos, neg], axis=0)

def conditional_marginal_order(encoded: np.ndarray, n_samples: int, eps: float = 1e-12):
    """Greedy column-pivoted MGS with two-pass re-orthogonalization."""
    phi = np.asarray(encoded, dtype=np.float64)
    remaining = set(range(phi.shape[1]))
    basis: list[np.ndarray] = []
    selected: list[int] = []
    gains: list[float] = []

    while remaining:
        best_gain, best_idx, best_res = -1.0, -1, None
        for idx in sorted(remaining):
            res = phi[:, idx].copy()
            # Two-pass MGS prevents loss of orthogonality on nearly dependent columns
            for _ in range(2):
                for q in basis:
                    res -= np.dot(q, res) * q
            gain = max(0.0, float(np.dot(res, res) / n_samples))
            if gain > best_gain:
                best_gain, best_idx, best_res = gain, idx, res

        remaining.remove(best_idx)
        selected.append(best_idx)
        gains.append(best_gain)
        norm = float(np.linalg.norm(best_res))
        if norm > eps:
            basis.append(best_res / norm)

    return selected, gains
```

### Why Raw Conditional Gains Cannot Be Pooled Directly Across Modules

Feeding raw $\delta_{m,j}$ from all modules into one global greedy priority queue breaks down in two ways:
1. **Scale mismatch**: gradient energies across projection families (e.g., $v/o$ vs. $q/k$, or smaller $k/v$ projections under GQA) span orders of magnitude, and per-rank parameter costs $c_m = d_{m,\mathrm{in}} + d_{m,\mathrm{out}}$ differ across modules.
2. **Heavy-tail collapse**: a handful of dominant modules absorb almost the entire budget, crushing other layers down to $r_{\min}$.

CovRA handles cross-module allocation in three stages:
1. **Projection-type log-MAD robust standardization** grouped by projection type $\tau(m)$, passed through $\operatorname{softplus}$ to preserve order and non-negativity:
   $$w_{m,j} = \operatorname{softplus}\!\left(\frac{\log(\delta_{m,j} + \varepsilon_\delta) - \mu_{\tau(m)}}{\operatorname{MAD}_{\tau(m)} + \varepsilon_{\mathrm{MAD}}}\right)$$
2. **Square-root soft-quota allocation**: define $D_m = \sum_j w_{m,j}$, derive soft quotas $\bar r_m \propto \sqrt{D_m}$, and increment integer ranks using the dynamic priority $P_{m,k} = \frac{w_{m,k}}{c_m^{0.5}(1 + \psi_m^2)}$ (where $\psi_m$ is the fraction of soft quota already consumed), followed by an exact budget repair step enforcing $\sum_m c_m r_m = B^\star$.
3. **Two-pass streaming sketch pool**: candidate directions are constructed on the frozen model via global plus group-level ($C=4, \lambda=1$) randomized gradient sketches $\widehat Y$ and $\widehat Z_k$, retaining both globally consistent dominant directions and directions that activate strongly only on specific subsets of examples.

---

## 3. The Most Misleading Trap in PEFT Ablations: The α/r Scaling Confounder

There is a subtle experimental confounder lurking in many non-uniform LoRA rank allocation comparisons:

> Standard LoRA typically sets $\alpha$ to a single global constant (e.g., $\alpha = 16$), making the effective update scale $\alpha / r_m$.
> Once different modules receive different ranks $r_m$, **holding global $\alpha$ constant amplifies the effective learning rate of low-rank modules and damps high-rank modules**!
> Comparing a non-uniform rank layout against uniform LoRA under a fixed global $\alpha$ therefore conflates **putting capacity in the right modules** with **implicitly rescaling per-module learning rates**.

To completely isolate this confounder, we ran a dedicated **strictly controlled ablation** (5 seeds `42–46`, **random initialization for every variant**, exact parameter budget `6,815,744`, and constant effective scaling $\alpha_m / r_m = 2$ on every module):

| Controlled Variant (Llama-3.1-8B / GSM8K, fixed $\alpha_m / r_m = 2$, random init) | Accuracy (%) | `CovRA-RI` Gain & 95% Paired CI |
| :-- | :--: | :--: |
| `Uniform` (standard uniform-rank LoRA, seeds 42–44) | $67.78 \pm 1.19$ | **+4.55 pp** `[1.61, 7.48]` |
| `Shuffled ranks` (**exact same rank multiset**, randomly permuted within equal-cost groups) | $71.29 \pm 0.56$ | **+1.04 pp** `[0.64, 1.43]` |
| `CovRA-I-RI` (conditional projection removed → independent static scoring) | $71.07 \pm 0.58$ | **+1.23 pp** `[0.89, 1.56]` |
| `CovRA-SD-RI` (no conditional projection; shared rank-position decay across modules) | $71.65 \pm 0.44$ | **+0.65 pp** `[0.48, 0.82]` |
| `GoRA-rank-RI` (GoRA rank layout transplanted with matched random init & scaling) | $72.02 \pm 0.23$ | `+0.27 pp` `[-0.24, 0.78]` |
| **`CovRA-RI` (pure CovRA rank allocation, without SelInit)** | **$72.30 \pm 0.34$** | — |

This single table cleanly separates three distinct effects:
1. **Non-uniformity alone helps (`Shuffled ranks` beats `Uniform`)**, yet `CovRA-RI` still outperforms equal-cost shuffled ranks by **+1.04 pp** (95% CI strictly positive), confirming genuine module-level placement value.
2. **Conditional marginal valuation is not merely a disguised decay curve**: it beats independent static scoring by **+1.23 pp** and beats shared rank-position decay (`CovRA-SD-RI`) by **+0.65 pp**. Across 8 independently resampled 256-example calibration subsets, conditional valuation consistently outperforms independent scoring by **+0.9 pp `[0.2, 1.6]`**.
3. **Cross-task and cross-backbone consistency**: under the same fixed-scaling random-init protocol, `CovRA-RI` outperforms independent scoring by **+1.71 pp `[0.46, 2.95]`** on Llama-3.1-8B / HumanEval and **+1.02 pp `[0.12, 1.92]`** on Llama-2-7B / GSM8K.

---

## 4. Main Results, Redundancy Diagnostics, and Real Overhead

### 4.1 Matched-Budget Benchmarks (Reference Rank r = 8)

| Method | Param Budget (Llama-3.1) | Llama-3.1 GSM8K | Llama-3.1 HumanEval | Llama-2 GSM8K | Llama-2 HumanEval |
| :-- | :--: | :--: | :--: | :--: | :--: |
| Standard LoRA | `6.82M` (100%) | $67.78 \pm 1.19$ | $42.89 \pm 0.35$ | $42.08 \pm 0.08$ | $15.04 \pm 0.35$ |
| AdaLoRA | `10.24M` (150%) | $70.48 \pm 0.82$ | $42.07 \pm 3.23$ | $50.54 \pm 1.28$ | $17.89 \pm 0.70$ |
| DoRA | `~7.14M` (105%) | $69.35 \pm 0.94$ | $44.11 \pm 1.53$ | $53.37 \pm 0.75$ | $19.51 \pm 0.61$ |
| LoRA-GA | `~6.82M` (100%) | $71.22 \pm 0.84$ | $43.70 \pm 0.70$ | $53.58 \pm 0.42$ | $20.33 \pm 0.93$ |
| GoRA | `7.00M` (103%) | $72.71 \pm 0.68$ | $48.78 \pm 1.83$ | $54.03 \pm 0.34$ | $24.39 \pm 1.22$ |
| **CovRA (Ours)** | **`6.82M` (100%)** | **$72.93 \pm 0.50$** | **$48.98 \pm 1.96$** | **$54.21 \pm 0.65$** | **$24.80 \pm 1.27$** |

- **Strict exact-budget (`6,815,744` params) head-to-head**: on Llama-3.1/GSM8K, CovRA beats GoRA, EVA, and GeLoRA by **+0.50 pp `[0.22, 0.79]`**, **+0.68 pp `[0.31, 1.06]`**, and **+0.73 pp `[0.26, 1.21]`**, respectively.
- **Cross-architecture transfer (Qwen2.5-7B-Base, exact `5,046,272` params)**: CovRA outperforms GoRA by **+2.73 pp** on GSM8K and **+1.42 pp** on HumanEval.
- **Scaling to higher budgets**: raising $r_{\mathrm{ref}}$ to `32` and `128` pushes Llama-3.1 GSM8K to **$75.66\%$** and **$75.82\%$** (exceeding Full FT at $73.54\%$).

### 4.2 Redundancy Diagnostic: How Widespread Is Sample-Response Overlap?

We constructed an **encoding-matched permutation null**: independently permute sample indices per candidate column, preserving every candidate's marginal distribution, norm, and positive/negative ratio while destroying cross-candidate sample alignment.

Across all **128 modules** in the default Llama-3.1-8B / GSM8K candidate pool ($N=256, K=16$):

| Cumulative Redundancy | Observed Pool Median `[Q1, Q3]` | Permutation Null Median `[Q1, Q3]` | Paired Excess (Observed − Null) |
| :-- | :--: | :--: | :--: |
| $\rho(4)$ | `0.205 [0.151, 0.259]` | `0.108 [0.075, 0.143]` | **`+0.093 [0.064, 0.120]`** |
| $\rho(8)$ | `0.241 [0.179, 0.292]` | `0.132 [0.091, 0.169]` | **`+0.104 [0.074, 0.130]`** |
| $\rho(16)$ | `0.254 [0.188, 0.311]` | `0.143 [0.101, 0.181]` | **`+0.108 [0.078, 0.134]`** |

**125 out of 128 modules** exhibit observed cumulative response redundancy significantly above the permutation null. Moreover, allocated rank profiles are highly stable across calibration seeds on the same task (Spearman $\rho = 0.911 \pm 0.008$, mean rank delta `0.82`), while dropping to $\rho = 0.55$ (mean rank delta `1.84`) between GSM8K and HumanEval—confirming that CovRA adapts to downstream task geometry rather than memorizing a fixed architectural prior.

### 4.3 Practical Compute & Memory Overhead

- **One-time pre-fine-tuning allocation**: `1011 ± 1 s`, roughly **10.57%** of a single fine-tuning run (`9565 ± 74 s`), for **+11.3%** total end-to-end wall-clock time (`10,576 s` vs. `9,500 s`).
- **Peak VRAM**: `52.1 GiB` vs. `49.6 GiB` for standard LoRA (**+2.5 GiB**).

---

## 5. SelInit and Honest Boundaries

Looking back at the completed paper, it is worth being explicit about **what carries the load** and **what should be interpreted carefully**:

1. **Where SelInit actually sits**:
   SelInit reuses the top selected input directions from the allocation phase with two-pass orthogonalization, fills any remaining rank slots with random orthogonal directions, scales rows by $\sigma = 1/\sqrt{3}$ to match KaimingUniform row norms, and sets $B_0 = 0$ so the initial adapter delta is strictly zero.
   - Relative to standard random initialization, SelInit lifts uniform-rank GSM8K from `67.78` to `70.81` (`+3.03 pp`) and CovRA-rank HumanEval from `46.95` to `48.98` (`+2.03 pp`).
   - **However, against a norm-matched random orthogonal initialization baseline, both paired 95% CIs cross zero.** Much of SelInit's gain comes from well-conditioned row orthogonality and norm matching. It is a zero-extra-collection optional reuse component, whereas CovRA's core ablation-backed contribution is **conditional marginal valuation for rank allocation**.
2. **Pure-rank comparison against `GoRA-rank-RI`**: under random init and fixed effective scaling, the mean difference between `CovRA-RI` and `GoRA-rank-RI` is `+0.27 pp [-0.24, 0.78]` (CI crosses zero). While the full method achieves clear matched-budget gains (`+0.50` to `+2.73 pp`), a single zero-crossing ablation should be reported plainly rather than overstated.
3. **Scope & next steps**: current validation focuses on dense backbones (Llama and Qwen). Extending conditional marginal gain to MoE architectures requires constructing expert-specific sample responses conditioned on routed tokens and balancing coverage across experts—an interesting direction for follow-up work.

---

## 6. BibTeX

```bibtex
@inproceedings{covra2027,
  title     = {CovRA: LoRA Rank Allocation via Conditional Marginal Gain},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://openreview.net/forum?id=Cmoq84uVjS}
}
```
