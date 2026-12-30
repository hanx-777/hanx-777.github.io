---
title: CovRA (ICLR 2027)：用条件边际增益解决 LoRA 秩分配中的响应重叠
published: 2026-12-30
description: "介绍被 ICLR 2027 主会录用的工作 CovRA：为什么参数空间正交不等于样本响应独立，以及如何通过投影残差能量完成预算受限的 LoRA 秩分配与初始化。"
tags: ["ICLR 2027", "LoRA", "PEFT", "LLM", "Paper"]
category: "论文解读"
draft: false
---

很高兴分享我们的新工作 **CovRA: LoRA Rank Allocation via Conditional Marginal Gain**，已被 **ICLR 2027 主会**录用。

- **论文页面**：[OpenReview #3484](https://openreview.net/forum?id=Cmoq84uVjS)
- **开源代码**：将在正式发表时于 GitHub 公开（目前正在做终稿与复现脚本核对）

这篇文章按一线研究博客的习惯，去掉冗长铺垫，直接讲清楚 **我们发现了什么被忽视的问题、CovRA 的数学直觉、核心实验结论，以及为什么这比独立打分更有效**。

---

## 一、核心痛点：参数空间正交 ≠ 样本响应独立

标准 LoRA 给所有目标模块分配相同的秩 $r$，但不同深度和功能的投影层（如 $q/k/v/o$ 与 $up/gate/down$）对下游任务的适配需求差异很大。在固定总参数预算 $B^\star$ 下：

$$
c_m = d_{m,\mathrm{in}} + d_{m,\mathrm{out}}, \qquad \sum_{m \in \mathcal{M}} c_m r_m = B^\star, \qquad r_{\min} \le r_m \le r_{\max}
$$

近年来出现了一类“微调前一次性分配”的方法（如 GoRA、EVA、GeLoRA）：在冻结预训练权重上用少量校准样本算一遍重要性分数，一次性分配完各模块的秩，再按标准 LoRA 流程训练。

但这类方法普遍有一个隐含假设：**候选 rank-one 更新的价值是静态且彼此独立的**——分数只算一次，不会随着已经选入的候选方向动态更新。

我们发现这会带来一个系统性偏差：**即便两个候选方向在参数空间或奇异向量空间中彼此正交，它们在具体校准样本上产生的一阶损失下降模式仍可能高度重叠。** 如果独立打分，那些与已选方向“响应高度相似”的后续候选就会把同一份响应能量重复计数，高估某些模块的真实边际收益，挤占其他更需要容量的模块预算。

---

## 二、CovRA 方法核心：条件边际增益（Conditional Marginal Gain）

CovRA 的出发点很直接：**一个候选 rank-one 更新的真实价值，取决于在已经选中的候选集合 $S$ 之外，它还能带来多少尚未被覆盖的新样本响应。**

### 1. 构建候选 rank-one 更新与样本响应向量

对单个模块，我们在冻结模型上通过两趟流式扫描（结合全局与分组随机草图，默认 $C=4, \lambda=1$）构建 $K$ 个候选 rank-one 更新 $\Delta W_k = u_k v_k^\top$。对于第 $i$ 个校准样本（梯度为 $\bar G_i = \nabla_W L_i$），定义候选 $k$ 的**单样本一阶响应**：

$$
\pi_{ik} = \langle \bar G_i, \Delta W_k \rangle_F = u_k^\top \bar G_i v_k = \left.\frac{d}{d\eta} L_i(W + \eta \Delta W_k)\right|_{\eta=0}
$$

并统一定向使 $\sum_i \pi_{ik} \ge 0$。于是每个候选对应一个跨 $N$ 个校准样本的响应向量 $\boldsymbol\pi_k \in \mathbb{R}^N$。

### 2. 符号拆分编码与子空间投影残差

我们只希望把**同一校准样本上同方向的响应**算作重叠（正负反向响应不应互相抵消或算作重复覆盖）。因此对响应向量做正负拆分编码：

$$
\phi_k = \begin{bmatrix} [\boldsymbol\pi_k]_+ \\ [-\boldsymbol\pi_k]_+ \end{bmatrix} \in \mathbb{R}^{2N}
$$

设当前已选候选集合为 $S$，$P_S$ 为已选响应张成子空间 $\operatorname{span}\{\phi_{k'} : k' \in S\}$ 的正交投影算子。则任意未选候选 $k \notin S$ 的**条件边际增益**定义为投影后的残差平均能量：

$$
\delta_k(S) = \frac{1}{N} \left\| (I - P_S) \phi_k \right\|_2^2
$$

在每个模块内部，CovRA 从 $S = \varnothing$ 开始贪心迭代：每一步挑出 $\delta_k(S)$ 最大的候选加入 $S$，并**立即重新计算所有剩余候选的条件边际增益**。因为已覆盖子空间单调扩张，得到的增益序列自然满足单调非增 $\delta_1 \ge \delta_2 \ge \cdots \ge \delta_K$。

### 3. 跨模块稳健标准化、软配额整数分配与 SelInit

不同类型投影层的增益量级不可直接比较，单位秩成本 $c_m$ 也不同。CovRA 先对增益做对数压缩，并在同类型模块内用中位数与 MAD 标准化后过 $\operatorname{softplus}$ 得到候选得分 $w_{m,j}$：

$$
w_{m,j} = \operatorname{softplus}\!\left( \frac{\log(\delta_{m,j} + \varepsilon_\delta) - \mu_{\tau(m)}}{\operatorname{MAD}_{\tau(m)} + \varepsilon_{\mathrm{MAD}}} \right)
$$

随后把模块需求 $D_m = \sum_j w_{m,j}$ 做平方根压缩得到预算占比与软配额 $\bar r_m$，在严格满足总预算 $\sum_m c_m r_m = B^\star$ 与秩上下界 $[r_{\min}, r_{\max}]$ 的前提下迭代分配整数秩。最后，**SelInit** 可选地将分配阶段保留下来的输入方向正交化并做范数匹配，用于初始化 LoRA 的 $A_{m,0}$（$B_{m,0} = 0$），保证训练初始更新为零且复用校准梯度信息。

---

## 三、主要实验结果与机理验证

### 1. 主实验：严格同预算下的性能对比

在默认参考秩 $r_{\mathrm{ref}} = 8$（Llama-3.1-8B-Base 上对应 $B^\star = 6{,}815{,}744$ 可训练参数）下，CovRA 在两个基础模型、三类任务（MT-Bench、GSM8K、HumanEval）上全部超越标准 LoRA：

| Method | Llama-3.1 GSM8K (%) | Llama-3.1 HumanEval (%) | Llama-2 GSM8K (%) | Llama-2 HumanEval (%) |
| :-- | :--: | :--: | :--: | :--: |
| Standard LoRA | $67.78 \pm 1.19$ | $42.89 \pm 0.35$ | $42.08 \pm 0.08$ | $15.04 \pm 0.35$ |
| AdaLoRA | $70.48 \pm 0.82$ | $42.07 \pm 3.23$ | $50.54 \pm 1.28$ | $17.89 \pm 0.70$ |
| DoRA | $69.35 \pm 0.94$ | $44.11 \pm 1.53$ | $53.37 \pm 0.75$ | $19.51 \pm 0.61$ |
| LoRA-GA | $71.22 \pm 0.84$ | $43.70 \pm 0.70$ | $53.58 \pm 0.42$ | $20.33 \pm 0.93$ |
| GoRA | $72.71 \pm 0.68$ | $48.78 \pm 1.83$ | $54.03 \pm 0.34$ | $24.39 \pm 1.22$ |
| **CovRA (Ours)** | **$72.93 \pm 0.50$** | **$48.98 \pm 1.96$** | **$54.21 \pm 0.65$** | **$24.80 \pm 1.27$** |

- 在 **Llama-3.1-8B-Base** 上，CovRA 相对标准 LoRA 在 GSM8K 上提升 **+5.16 个百分点**，在 HumanEval 上提升 **+6.10 个百分点**。
- 在严格匹配 `6,815,744` 参数预算的同框对比中，CovRA 在 GSM8K 上分别超出 GoRA（`+0.50 pp`）、EVA（`+0.68 pp`）与 GeLoRA（`+0.73 pp`），95% 配对置信区间全部严格大于零。
- 在 **Qwen2.5-7B-Base**（`5,046,272` 同参数预算）上，CovRA 相比 GoRA 在 GSM8K 和 HumanEval 上平均再分别提升 **+2.73 pp** 与 **+1.42 pp**。

### 2. 消融与诊断：增益真的来自“条件去冗余”吗？

为了避免把“初始化”或“缩放差异”混作“秩分配”的功劳，我们做了严格控制变量的五随机种子对比（全部使用随机初始化，并固定有效缩放 $\alpha_m / r_m = 2$）：

| 对照设置（Random Init） | 相对独立估值 (`CovRA-I-RI`) 增益 | 95% 配对置信区间 |
| :-- | :--: | :--: |
| Llama-3.1-8B / GSM8K | **+1.23 pp** | `[0.89, 1.56]` |
| Llama-3.1-8B / HumanEval | **+1.71 pp** | `[0.46, 2.95]` |
| Llama-2-7B / GSM8K | **+1.02 pp** | `[0.12, 1.92]` |

此外，在默认候选池的响应重叠诊断中，**128 个目标模块里有 125 个**的实际累积响应冗余 $\rho(k)$ 显著高于同编码置换零假设（例如 $\rho(8)$ 中位数为 `0.241` vs 零假设 `0.132`），直接印证了“参数正交但样本响应重叠”是普遍现象而非个别特例。

---

## 四、引用与后续计划

我们正在完成 ICLR 2027 Camera-Ready 终稿整理与开源代码核对，届时会在 [论文与开源页面](/research/) 和 [GitHub 主页](https://github.com/hanx-777) 同步放出官方代码仓库与复现指南。

```bibtex
@inproceedings{covra2027,
  title     = {CovRA: LoRA Rank Allocation via Conditional Marginal Gain},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://openreview.net/forum?id=Cmoq84uVjS}
}
```
