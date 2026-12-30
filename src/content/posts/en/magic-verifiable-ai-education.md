---
title: "From OpenMAIC to MAGIC: Building a Verifiable CS Education Agent with Pyodide WASM & Grounded RAG"
published: 2026-12-11
description: "Architectural takeaways from MAGIC, a verifiable Data Structures & Algorithms tutoring platform combining browser-side Pyodide WASM judging, rule-first error attribution, SQLite FTS5 EvidenceBundles, and resumable async generation."
tags: ["AI4Ed", "Pyodide", "RAG", "Next.js"]
category: "Systems"
lang: "en"
draft: false
---

When building **MAGIC** for a *Data Structures & Algorithms* course, we started from the open-source project `THU-MAIC/OpenMAIC`, but quickly ran into a fundamental architectural choice: **a general-purpose "multi-agent AI live classroom" needs deliberate subtraction and hardening to become a reliable daily tool for concept authoring and coding diagnosis.**

This post outlines how `magic` ([hanx-777/magic](https://github.com/hanx-777/magic)) turns generated teaching artifacts into a **verifiable, citation-grounded, and persistent** software system.

## 1. Subtracting Scope to Close the Teacher–Student Loop

While preserving OpenMAIC's strongest building blocks—the slide playback engine (PPT canvas + classroom actions), multi-provider LLM abstraction, and browser-side execution—we removed general-purpose live-stream features (ASR, PBL, video export, image generation) and focused on one tight loop:

1. **Teacher workflow (`/teach`)**: input a concept → run background async jobs generating paired student/teacher slide decks, concept checks, and coding exercises → inspect, edit, tag with curriculum knowledge nodes → publish.
2. **Student workflow (`/learn` & `/learn/ask`)**: interactive slide walkthrough (with subtitle-fallback TTS) → structured SVG diagrams → deterministic concept checks → Pyodide WASM code judging and misconception attribution.

## 2. Deterministic Browser-Side Judging via Pyodide WASM

Many AI tutoring apps ask an LLM to "read the student's code and guess whether it's right"—an approach that breaks immediately on edge cases in algorithm coursework.

In `magic`, every code submission executes inside an isolated Web Worker powered by `public/pyodide-worker.js`:

- **Deterministic verdicts**: identical Python code and test suites produce byte-identical outcomes (`AC / WA / RE / TLE`).
- **Infinite-loop isolation**: Worker-level timeouts cleanly terminate runaway loops without freezing the main UI thread.
- **Honest trust boundaries**: the documentation explicitly frames Pyodide as an instant practice sandbox rather than a tamper-proof server-side exam judge.

## 3. Rule-First Misconception Attribution

When a submission fails, `magic` avoids dumping raw code into an unconstrained LLM prompt. Instead it uses a two-stage pipeline:

1. **Deterministic rule layer first**: combines execution facts (exception class, empty inputs, boundary indices, duplicate keys) with a structured curriculum graph (10 modules, 32 concepts, 42 prerequisite edges) to diagnose known failure modes directly.
2. **LLM fallback only under low confidence**: only when rule confidence falls below `0.75` does the system invoke an LLM helper; if uncertainty remains, the record is explicitly flagged as pending confirmation instead of silently penalizing mastery scores.

This "rules first, LLM second, auditable override" pattern is far easier to lock down with unit tests than pure prompt-based grading.

## 4. SQLite FTS5 & Immutable `EvidenceBundle` Verification

Rather than pulling in an external vector database on day one, we opted for a lean, inspectable retrieval stack:

- **SQLite FTS5 + BM25** supporting bilingual course material ingestion with a `draft → review → published` approval workflow.
- **Immutable `EvidenceBundle`**: retrieved passages (`[S#]`) and local execution facts (`[E#]`) are frozen into a bundle passed into generation; every citation emitted by the model is verified server-side against that bundle.
- **Explicit empty-evidence fallback**: when no approved sources exist, the system surfaces an explicit "insufficient evidence" notice instead of fabricating textbook citations.

## 5. Verification Harness

Treating an AI tutoring platform like ordinary high-reliability software drove the testing setup:

- **108 Vitest unit test suites**: covering multi-provider retries, Zod schema repair, Pyodide output normalization, FTS5 retrieval and citation enforcement, and async job cancellation/resumption.
- **4 Playwright E2E suites**: exercising real browser sessions for student auth isolation, Pyodide infinite-loop timeout recovery, and teacher async generation resumption across page reloads.
