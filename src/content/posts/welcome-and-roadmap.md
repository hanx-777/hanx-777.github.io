---
title: Hello World：我的技术主线、开源项目与工程写作计划
published: 2026-12-12
description: "梳理我在可验证 AI4Education 智能体与 Chrome MV3 浏览器工具链上的探索主线，以及后续博客写作计划。"
tags: ["Roadmap", "AI Agents", "Open Source"]
category: "随笔与规划"
draft: false
---

欢迎来到我的技术博客。

过去一段时间里，我把主要精力放在两类很有趣、也很讲究“工程落地边界”的问题上：**怎么让大模型在教育场景里不再只是“看起来会讲题”**，以及**怎么用最小权限、零后端的方式改造每天高频使用的浏览器工作流**。

这个站点基于 Astro 与 Fuwari 搭建，配合 GitHub Pages 与 RSS 自动同步机制，将长期记录我的系统架构思考、踩坑复盘与开源项目进展。

## 两条核心技术主线

### 1. 可验证 AI4Education 智能体平台

在教育与编程学习场景中，大模型最容易出现的问题有两个：**幻觉式代码判题**和**无依据的知识引用**。我在两个开源项目里持续探索更稳健的解法：

::github{repo="hanx-777/magic"}

- **浏览器端真实执行**：在 `magic` 中通过 Web Worker 隔离运行 Pyodide（WebAssembly Python），用真实执行结果取代模型猜测，保证同一代码与用例多次运行结果逐字节一致。
- **可追溯引用与规则优先归因**：结合 SQLite FTS5 + BM25 检索与 `EvidenceBundle` 引用校验（`[S#]` / `[E#]`），在判题失败时先由确定性规则定位特征，仅在置信度不足时才引入 LLM 辅助解释。

::github{repo="hanx-777/STEMotion"}

- **学科 Skill 隔离与多 Agent 可视化**：在 `STEMotion` 中通过独立的 `skill.yaml`、本地知识库切片检索与多 Agent HTML/SVG/Canvas 生成，把物理力学等问题转化为可交互的实验演示。

### 2. 零 API Key 的纯本地浏览器扩展

AI 工具不一定要把你的聊天记录或 Cookie 发往第三方服务器。我更偏爱 **Local-First、最小权限、可观察且可逆** 的浏览器工程实践：

::github{repo="hanx-777/PromptQueue"}

- **PromptQueue**：基于 Manifest V3 与 Shadow DOM 侧边栏，只通过可见页面 DOM 状态驱动 ChatGPT、Gemini、Claude 网页端的提示词排队、工作流复用与下一步引导（Steer）。

::github{repo="hanx-777/HiddenFind"}

- **HiddenFind**：用 `activeTab` 按需扫描关闭的 `<details>`、`hidden`、`aria-hidden`、`display: none` 与开放 Shadow Root 中的隐藏文本，并在高亮定位后支持一键可逆还原 DOM。

## 接下来的写作计划

后面我会陆续围绕以下几个主题更新深度拆解文章：

1. **教育智能体工程化**：Pyodide 沙箱超时恢复、异步备课任务状态机、以及确定性优先的错因归因流水线设计。
2. **RAG 引用诚实性**：为什么中小规模垂类教学场景里，SQLite FTS5 + 严格证据边界比“盲目上向量库”更容易做可信。
3. **浏览器扩展实战**：Shadow DOM 样式隔离、跨平台 DOM 状态机容错，以及最小权限清单的设计原则。

如果你也对 **AI Agents、EdTech 或前端/浏览器工程化** 感兴趣，欢迎在 [GitHub](https://github.com/hanx-777) 上关注与交流。
