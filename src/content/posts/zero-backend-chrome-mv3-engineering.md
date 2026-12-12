---
title: 零 API Key 纯 DOM 驱动：PromptQueue 与 HiddenFind 浏览器扩展工程实践
published: 2026-12-10
description: "探讨两个 Chrome Manifest V3 小而美扩展的设计哲学：Shadow DOM 侧边栏隔离、保守回复状态检测，以及可逆式隐藏 DOM 搜索。"
tags: ["Chrome MV3", "TypeScript", "DOM", "Productivity"]
category: "浏览器工程"
draft: false
---

开发面向网页的 AI 效率工具时，最容易走偏的一条路是“为了省事去抓用户 Cookie 或私有接口”。短期看似省了适配工作，长期却带来账号风控、隐私顾虑和维护脆性。

在我维护的两个 Chrome Manifest V3 扩展 **PromptQueue** 和 **HiddenFind** 中，我选择坚持同一套原则：**零后端、最小权限、只与可见/标准 DOM 交互、所有页面变更可预期且可还原。**

::github{repo="hanx-777/PromptQueue"}

::github{repo="hanx-777/HiddenFind"}

## 一、PromptQueue：在四大 AI 网页中建立稳定工作流队列

日常深度使用 ChatGPT、Gemini 或 Claude 时，我们经常需要按顺序输入多步提示词（例如：先审视上下文 → 再做结构化拆解 → 最后按规范润色输出），或者在模型还在生成时提前准备下一轮 **Steer** 指令。

PromptQueue 在架构上做了几个关键约束：

### 1. 零敏感权限设计

扩展不申请 `tabs`、`cookies`、`webRequest`、`scripting` 或 `activeTab` 等敏感权限，所有队列、工作流模板与设置全部保存在本地 `chrome.storage.local` 中，完全不调用私有 API。

### 2. Shadow DOM 侧边栏隔离

注入 `chatgpt.com`、`gemini.google.com` 与 `claude.ai` 时，宿主页面的全局 CSS 极易污染扩展 UI。通过 Shadow DOM 封装侧边栏根节点，扩展自身的浅色/深色/跟随页面主题切换和拖拽排序不会与宿主站点样式互相干扰。

### 3. 保守的回复完成判定

不同 AI 网页的流式输出、停止按钮和图片生成状态各不相同。PromptQueue 只观测**输入框、发送按钮、停止按钮与繁忙状态**的可见 DOM 信号，宁可采用更保守的完成判定等待窗口，也尽量避免在长回复或生图尚未结束时提前触发下一条队列消息。

## 二、HiddenFind：穿透 `Ctrl+F` 的折叠文本盲区

浏览器原生 `Ctrl+F` 只能命中当前渲染可见的文本。在阅读长技术文档、复杂后台设置页或折叠的 `<details>` 面板时，关键词明明就在 DOM 里，页面却显示 `0/0`。

HiddenFind 通过用户主动点击触发的 `activeTab` + `scripting` 临时注入运行时，解决“找得到、看得见、还能还原”三个问题：

1. **多形态隐藏状态识别**：覆盖关闭的 `<details>`、`hidden` 属性、`aria-hidden="true"`、`aria-expanded="false"`、`display: none`、`visibility: hidden/collapse`、`content-visibility: hidden`，以及开放的 Shadow Root 内部节点。
2. **绝不乱点网页控件**：它不会替用户自动点击页面上的“展开/加载更多”按钮（避免误触发业务副作用），而是只对已存在于 DOM 中的节点做属性级可逆覆盖。
3. **可逆还原与安全护栏**：在 `Vitest + jsdom` 中对 Unicode 大小写折叠偏移映射、组合祖先遍历、事务回滚与隐藏状态分类建立完整单测，确保点击 Restore 时只撤销 HiddenFind 自己写入的样式/属性覆盖。

## 小结

优秀的浏览器工具未必需要复杂的服务端。把 **权限面收窄到极致、把 DOM 变更做成可追踪的事务、把边界限制诚实地写进文档**，往往就已经能做出足够好用且让用户放心安装的开源小工具。
