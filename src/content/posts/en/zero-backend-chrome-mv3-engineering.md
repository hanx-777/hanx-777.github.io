---
title: "Zero-Backend, Pure-DOM Extensions: Engineering PromptQueue & HiddenFind on Chrome MV3"
published: 2026-12-10
description: "Design principles behind two local-only Chrome Manifest V3 extensions: Shadow DOM sidebar isolation, conservative streaming completion detection, and reversible hidden-DOM search."
tags: ["Chrome MV3", "TypeScript", "DOM", "Productivity"]
category: "Browser Engineering"
lang: "en"
draft: false
---

When building productivity extensions for web apps, the tempting shortcut is scraping session cookies or hooking private internal APIs. It saves adapter code on day one, then pays back in account risk, privacy concerns, and constant breakage.

Across two Chrome Manifest V3 extensions I maintain—**PromptQueue** ([hanx-777/PromptQueue](https://github.com/hanx-777/PromptQueue)) and **HiddenFind** ([hanx-777/HiddenFind](https://github.com/hanx-777/HiddenFind))—I stuck to one consistent contract: **zero backend, minimal permissions, standard/visible DOM interaction only, and predictable, reversible page mutations.**

## 1. PromptQueue: Local Workflow Queues for AI Web Chats

Heavy day-to-day usage of ChatGPT, Gemini, or Claude often involves multi-step prompt chains (inspect context → decompose structure → polish against a rubric) or queuing a **Steer Next** follow-up while the model is still streaming.

PromptQueue enforces three architectural boundaries:

### Zero Sensitive Permissions

The manifest requests none of `tabs`, `cookies`, `webRequest`, `scripting`, or `activeTab`. All queues, reusable templates, and preferences stay strictly in local `chrome.storage.local` with no private API calls.

### Shadow DOM Sidebar Isolation

Injecting UI into `chatgpt.com`, `gemini.google.com`, and `claude.ai` means fighting aggressive host stylesheets. Mounting the sidebar inside a Shadow DOM root keeps theme switching (light / dark / follow host) and drag-and-drop reordering completely insulated from host CSS resets.

### Conservative Completion Detection

Each web chat exposes different streaming indicators, stop buttons, and image-generation states. PromptQueue observes only visible DOM signals (composer readiness, send/stop button state, busy indicators) and intentionally errs on the conservative side before dispatching the next queued prompt, avoiding premature triggers mid-stream.

## 2. HiddenFind: Searching Past `Ctrl+F` Blind Spots

Native `Ctrl+F` only matches currently rendered text. On dense technical docs, nested settings panels, or collapsed `<details>` trees, the term sits right inside the DOM while the browser reports `0/0`.

HiddenFind uses user-invoked `activeTab` + `scripting` injection to solve finding, revealing, and cleanly restoring hidden content:

1. **Broad hidden-state coverage**: scans closed `<details>`, `hidden`, `aria-hidden="true"`, `aria-expanded="false"`, `display: none`, `visibility: hidden/collapse`, `content-visibility: hidden`, and open shadow roots.
2. **Never clicks arbitrary page buttons**: rather than simulating clicks on unknown "Expand / Load more" controls (which can trigger unintended app side effects), HiddenFind applies reversible attribute/style overrides strictly to nodes already present in the DOM.
3. **Transactional restoration**: `Vitest + jsdom` unit tests verify Unicode case-folding offset mapping, composed ancestor traversal, and rollback integrity so clicking Restore reverts only the exact styles and attributes HiddenFind introduced.

## Closing Note

Useful browser tooling rarely needs a cloud backend. Minimizing the permission surface, treating DOM mutations as reversible transactions, and documenting boundaries honestly go a long way toward building utilities people feel comfortable installing.
