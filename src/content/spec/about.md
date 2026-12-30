# 关于我 · About

你好，我是 **lxw**（GitHub: [@hanx-777](https://github.com/hanx-777)）。

我的研究与工程实践主要围绕三条主线展开：

### 1. 大模型高效微调研究（PEFT / LoRA）
- 关注参数高效微调中的容量分配与初始化机理。
- **CovRA: LoRA Rank Allocation via Conditional Marginal Gain** 被 **ICLR 2027** 主会录用（[OpenReview #3484](https://openreview.net/forum?id=Cmoq84uVjS) · [中文解读](/posts/covra-iclr-2027/)）。

### 2. 上游开源基础设施贡献
- **[docling-project/docling](https://github.com/docling-project/docling)**（72k+ ★）官方 Contributor：[#6390](https://github.com/docling-project/docling/pull/6390) 修复 Word/PPTX `<m:borderBox>` 盒式公式转 LaTeX 丢失问题（已合入）。
- **[bytedance/deer-flow](https://github.com/bytedance/deer-flow)**：[#9946](https://github.com/bytedance/deer-flow/pull/9946) 修复安全扫描器在 CRLF 换行下 heredoc 闭合失效的问题（CI 全绿，审核中）。

### 3. 自研开源项目
- **AI4Education 可验证智能体**：[`magic`](https://github.com/hanx-777/magic)、[`STEMotion`](https://github.com/hanx-777/STEMotion)
- **零后端 Chrome MV3 工具**：[`PromptQueue`](https://github.com/hanx-777/PromptQueue)、[`HiddenFind`](https://github.com/hanx-777/HiddenFind)

> 完整论文详情、开源 PR 列表与项目卡片请见 **[论文与开源](/research/)** 页面。

---

这个博客基于 Astro + Fuwari 搭建，用于记录论文解读、开源社区 PR 排查实录与系统架构笔记，并通过 GitHub Actions 每日自动同步至我的 [GitHub 主页](https://github.com/hanx-777)。
