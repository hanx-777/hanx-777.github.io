# 论文与开源 · Research & Open Source

这里集中整理我的学术论文、上游知名开源社区的 PR 贡献，以及个人维护的开源项目仓库。

---

## 学术论文 · Publications

### CovRA: LoRA Rank Allocation via Conditional Marginal Gain

> **ICLR 2027 (Main Conference)** · [OpenReview #3484](https://openreview.net/forum?id=Cmoq84uVjS) · [中文深度解读](/posts/covra-iclr-2027/) · Code *(releasing upon publication)*

**一句话总结**：现有微调前 LoRA 秩分配方法往往独立评估候选更新的重要性，会反复计入跨样本响应重叠的冗余方向。**CovRA** 在校准样本的一阶损失响应空间中引入**条件边际增益**，每选中一个候选方向后，将已覆盖的响应子空间投影剔除，以残差响应能量衡量剩余候选的真实增量价值，并在固定参数预算下完成跨模块整数秩分配与输入方向初始化（SelInit）。

- **核心指标（同参数预算 `6.82M`）**：
  - **Llama-3.1-8B-Base**：GSM8K 达到 `72.93 ± 0.50`（相对标准 LoRA **+5.16 pp**），HumanEval pass@1 达到 `48.98 ± 1.96`（**+6.10 pp**），严格同预算下均优于 GoRA、EVA、GeLoRA。
  - **Llama-2-7B-Base & Qwen2.5-7B-Base**：在数学推理与代码生成基准上持续取得稳定增益。
  - **机理验证**：随机初始化 + 固定有效缩放的五随机种子对照中，条件边际估值相比独立估值在 Llama-3.1/GSM8K 上提升 **+1.23 pp**；默认候选池中 **125 / 128** 个模块呈现显著高于置换零假设的响应冗余。

```bibtex
@inproceedings{covra2027,
  title     = {CovRA: LoRA Rank Allocation via Conditional Marginal Gain},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://openreview.net/forum?id=Cmoq84uVjS}
}
```

---

## 上游开源贡献 · Open-Source PRs

> 详细排查过程与修复拆解见博文：[开源贡献实录：Docling (#6390) 盒式公式转换与 DeerFlow (#9946) CRLF 安全扫描修复](/posts/oss-prs-docling-and-deerflow/)

| 状态 | 项目 | PR | 核心修复与影响 |
| :-- | :-- | :-- | :-- |
| **MERGED** (`2026-12-30`) | `docling-project/docling` *(72k+ ★)* | [#6390](https://github.com/docling-project/docling/pull/6390) | 在共享 OMML-to-LaTeX 转换器中支持 `<m:borderBox>` 盒式公式及四边隐藏属性（`CT_OnOff`），补齐 Word 与 PPTX 单测（`+165 / -1`），由核心维护者 `@DanielNg0729` 在 10 小时内零修改一次合入。 |
| **OPEN** *(CLA & CI 全绿)* | `bytedance/deer-flow` | [#9946](https://github.com/bytedance/deer-flow/pull/9946) | 修复技能安全扫描器 `_shell_code_only` 未剥离 CRLF 换行尾 `\r` 导致 heredoc 无法闭合、后续恶意 shell 代码被跳过的安全漏洞，并补齐 LF/CRLF 参数化回归测试（`+97 / -2`）。 |

::github{repo="docling-project/docling"}

::github{repo="bytedance/deer-flow"}

---

## 个人开源仓库 · Personal Projects

### 1. AI4Education & 可验证智能体平台

- **magic**：面向《数据结构与算法》课程的可验证编程教学智能体平台（Pyodide WASM 真实判题 + SQLite FTS5 引用校验 + 错因归因）。
- **STEMotion**：基于学科 Skill 与本地 RAG 的垂类大模型助学助教与物理力学交互实验生成平台。

::github{repo="hanx-777/magic"}

::github{repo="hanx-777/STEMotion"}

### 2. 零后端浏览器效率扩展（Chrome MV3）

- **PromptQueue**：在 ChatGPT / Gemini / Claude 网页中排队发送提示词、复用工作流的纯前端扩展。
- **HiddenFind**：搜索 `Ctrl+F` 漏掉的页面折叠/隐藏 DOM 文本并支持一键可逆还原的扩展。

::github{repo="hanx-777/PromptQueue"}

::github{repo="hanx-777/HiddenFind"}

### 3. 其他公开仓库

- **[hanx-777/weiweimei](https://github.com/hanx-777/weiweimei)**：统一尺寸 Lanczos 重建的 Codex v2 桌面宠物图集包。
- **[hanx-777/ccnu-dangke-past-exams](https://github.com/hanx-777/ccnu-dangke-past-exams)**：非官方党课学习资料与真题整理。
