---
title: "Running Claude Code, Codex and Gemini in one chat with a shared memory"
slug: "onebrain-shared-memory-for-coding-agents"
date: 2026-11-29
excerpt: "Why I built OneBrain Rooms, a Mac app where coding agents from different vendors share one git-tracked memory and read only the messages they have not seen."
tags: ["ai-agents", "developer-tools", "rust", "token-optimization"]
category: "Engineering"
featured: true
status: "published"
homepageOrder: 1
project: "onebrain"
---

I often give the same task to more than one coding agent. Claude Code writes the change, Codex reviews it, and Gemini checks something else. Doing that in three terminals had two costs I could measure and one I could only feel.

The measurable ones: every agent reread the whole conversation on every turn, and every second opinion meant copying the request, the diff and the last answer by hand. The one I felt was memory. Each vendor keeps its own, so a decision Claude learned was news to Codex the next day.

[OneBrain Rooms](https://github.com/0xTaoZ/onebrain-rooms) is the Mac app I built to fix that. It puts the agents in one group chat and gives them one shared memory. You mention one agent with `@`, everyone with `@all`, or nobody and the best fit answers.

## Send each agent only what is new

The runner keeps a read cursor for every agent session. On each turn it finds the messages after the last one that agent saw and sends only those, behind a stable prefix that the provider can cache.

To check that this matters, I wrote a fixed replay: three agents, one mention per turn, input tokens counted with cl100k from the app's own prompt builder. At 100 turns, rereading the full history costs 649,322 input tokens. With read cursors it costs 123,829, which is 80.9% less. A reviewer who joins at turn 100 starts with 1,775 tokens instead of 11,528.

The honest comparison is smaller. Against a baseline that sends only the prompt without any history, the saving at 100 turns is 22.8%. Both numbers are in the README, because the first one alone would overstate the result. They are benchmark counts, not provider bills.

## One memory in plain files

The shared memory is a folder, `~/OneBrain/brain`, that follows the `AGENTS.md` convention. Agents read its index, open only the files a task needs, and write down decisions, rules and handoffs while they work. Collecting memory needs no extra model call.

The folder is a git repository. After each run the app commits the changes with the agent as the author, so every line traces back to an agent and a run, and any older version can be restored. The idea of keeping team memory in files that agents edit themselves came from Lauren Tan's [brainmaxxing](https://github.com/poteto/brainmaxxing).

## Making it safe to leave running

Agents that can write files need a way back. Every run gets a git checkpoint, so the files it touched can be rolled back. If I edited those files afterwards, undo checks for the conflict before it writes anything.

Commands that write outside the project or rewrite history show up flagged on the approval card and can never be allowed permanently. Scheduled tasks go through the same chat path, so they get the same approvals.

## What it is built on

The backend is Rust with Axum, SQLx and SQLite. The interface is React and TypeScript in a Tauri shell. OneBrain started from OpenTeams, which is also Apache-2.0 licensed.

It runs the CLIs that are already installed and signed in, on the subscriptions you already pay for, and never handles API keys.

## Try it

Version 0.1.7 is available for Apple Silicon Macs on the [releases page](https://github.com/0xTaoZ/onebrain-rooms/releases/latest). The build is ad-hoc signed without Apple notarization, so macOS may ask you to confirm the first launch. You need at least one of Claude Code, Codex or Gemini CLI.

The architecture notes and the benchmark method are in the [project write-up](/projects/onebrain/). Bug reports and first impressions are welcome on [GitHub Issues](https://github.com/0xTaoZ/onebrain-rooms/issues).
