---
title: 开源贡献实录：Docling (#6390) 盒式公式转换与 DeerFlow (#9946) CRLF 安全扫描修复
published: 2026-12-30
description: "记录 2026 年底给两个热门 AI 开源项目提交硬核修复 PR 的完整过程：docling-project/docling #6390 零修改 10 小时秒合，以及 bytedance/deer-flow #9946 的安全扫描边界修复。"
tags: ["Open Source", "Pull Request", "Docling", "DeerFlow", "Python"]
category: "开源贡献"
draft: false
---

除了维护自己的开源项目，给一线大型社区提 PR 是检验代码品味和工程边界感的最好方式。2026 年 12 月底，我围绕自己日常高频使用的两个 AI 基础设施项目提交了两个高精准度的 Bugfix PR，记录一下背后的问题定位、补丁设计与工程复盘。

---

## PR #1：`docling-project/docling` [#6390](https://github.com/docling-project/docling/pull/6390) — 已合并（MERGED）

::github{repo="docling-project/docling"}

- **状态**：**MERGED**（`2026-12-30 00:02:43 CST` / `UTC 2026-12-29 16:02:43`）
- **审核与合入**：核心维护者 `@DanielNg0729`（Nguyen Hoang Duong）直接 Approve 并合入主分支
- **节奏**：从提交到合并仅用 **10 小时 4 分钟**，**零修改意见一次性通过**
- **变更规模**：3 个文件，`+165 / -1` 行（核心逻辑 41 行 + Word/PPTX 单元测试 125 行）

### 问题出在哪里？

在 Word（`.docx`）和 PowerPoint（`.pptx`）文档的 Office Math Markup Language（OMML）中，带方框强调的公式（例如论文或讲义里常见的 `\boxed{E = mc^2}`）会以 `<m:borderBox>` 元素编码。

Docling 共享的 OMML-to-LaTeX 转换器（`docling/backend/docx/latex/omml.py`）此前没有显式处理 `<m:borderBox>`，导致遇到盒式公式时内容会被静默丢弃或无法正确还原成 LaTeX。

### 修复思路与细节

补丁不只是简单把 `<m:borderBox>` 包一层 `\boxed{...}`，还仔细核对了 OOXML 规范中的边界属性：

1. **正确解析 `CT_OnOff` 语义**：新增 `_is_omml_on(elm)` 辅助函数处理 OOXML 开关属性（当元素存在且 `m:val` 缺失，或值为 `"1"` / `"true"` / `"on"` 时视为开启，而非粗暴判断属性字符串）。
2. **兼容四边隐藏标记**：检查 `hideTop`、`hideBot`、`hideLeft`、`hideRight` 四个隐藏边属性，在保留公式主体内容的同时，只在确实绘制边框时套用盒式语法，避免错误包裹仅用于逻辑分组的无边框容器。
3. **双端测试全覆盖**：分别在 `tests/test_backend_msword.py`（`+95` 行）与 `tests/test_backend_pptx_math.py`（`+30` 行）补齐端到端与边界用例，覆盖默认全框、隐藏边、嵌套公式等场景。

干净的规范对齐 + 扎实的双端回归测试，让这个 PR 在 10 小时内零返工直接合入。

---

## PR #2：`bytedance/deer-flow` [#9946](https://github.com/bytedance/deer-flow/pull/9946) — OPEN（CI 全绿，审核中）

::github{repo="bytedance/deer-flow"}

- **状态**：**OPEN / MERGEABLE**（无冲突，CLA 与全部 CI 检查已通过，等待维护者 Review）
- **变更规模**：2 个文件，`+97 / -2` 行（核心修复 5 行 + 回归测试 94 行）

### 问题出在哪里？

DeerFlow 的技能安全扫描模块（`deerflow/skills/skillscan/orchestrator.py`）里有一个 `_shell_code_only(text)` 函数，用来剥离 shell 脚本中的 heredoc 文本块（避免把纯文本误报成危险命令），再扫描后续真正的 shell 代码。

原本的逻辑是直接按 `\n` 切行：

```python
for raw in text.split("\n"):
    if pending:
        delimiter, strip_tabs = pending[0]
        if (raw.lstrip("\t") if strip_tabs else raw) == delimiter:
            pending.pop(0)
        lines.append("")
        continue
```

一旦待扫描的脚本文件采用 Windows **CRLF（`\r\n`）** 换行，切分出来的结束行实际是 `"EOF\r"`，永远无法与解析出来的 `delimiter`（`"EOF"`）相等！结果是：**扫描器会误以为直到文件末尾都在 heredoc 体内，直接跳过 heredoc 之后的所有真实 shell 代码**——这是一个非常隐蔽的静态安全检查绕过边界。

### 修复思路

核心改动极其克制，只在逐行处理入口剥离尾随 `\r`：

```python
for raw in text.split("\n"):
    line = raw.removesuffix("\r")
    if pending:
        delimiter, strip_tabs = pending[0]
        if (line.lstrip("\t") if strip_tabs else line) == delimiter:
            pending.pop(0)
        lines.append("")
        continue
    code, heredocs = _split_shell_line(line)
```

配套在 `backend/tests/test_skillscan_native.py` 新增了 `pytest.mark.parametrize` 参数化测试，覆盖 LF 与 CRLF 下普通 heredoc、带缩进 `<<-` heredoc 以及 heredoc 之后紧跟危险命令的检测行为，确保不再漏报。

---

## 小结：如何写出让维护者秒合的 PR

复盘这两个 PR，有三条很实用的经验：

1. **只改最小根因，不夹带顺手重构**：核心修复越聚焦（`omml.py` 41 行、`orchestrator.py` 5 行），维护者心智负担越低，Review 越快。
2. **测试行数大于等于业务改动行数**：把规范里的边角情况（`CT_OnOff` 省略值、`\r\n` 与 `<<-` 组合）写成可读的单元测试，直接证明你理解上下文。
3. **PR 描述按“Why → What → Verification”写清楚**：把复现路径与验证结果放在第一屏，省去来回追问的时间。

更多论文与开源贡献记录，可以查看我的 **[论文与开源](/research/)** 页面。
