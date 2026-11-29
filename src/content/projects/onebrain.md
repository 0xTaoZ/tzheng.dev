---
title: "OneBrain Rooms"
slug: "onebrain"
date: "2026-11-25"
status: "open-source"
type: "Desktop app for coding agents"
featured: true
priority: 0
homepageOrder: 1
homepageFacts:
  - label: "Product"
    text: "Claude Code, Codex and Gemini CLI in one Mac group chat."
  - label: "Memory"
    text: "One Markdown team memory in git, each change signed by its agent."
  - label: "Tokens"
    text: "80.9% fewer input tokens at 100 turns in a fixed replay benchmark."
  - label: "Safety"
    text: "Every agent run can be undone; risky commands need approval."
stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite"]
github: "https://github.com/0xTaoZ/onebrain-rooms"
excerpt: "A Mac app that puts Claude Code, Codex and Gemini CLI in one group chat with a shared, git-tracked memory. Each agent reads only what is new to it."
outcome: "Released as v0.1.7 for Apple Silicon on November 27, 2026, under the Apache 2.0 license."
---

## The problem

I use several coding agents on the same task. Two costs kept coming back. Each agent reread the whole conversation every turn, and a second opinion meant copying the request, the diff and the last answer from one terminal to another.

Each vendor also keeps its own memory. What Claude learns about a project, Codex never sees, so decisions had to be explained again for every agent.

## How it works

OneBrain Rooms runs the coding CLIs that are already installed and signed in on the Mac, on the user's own subscriptions. It never handles API keys.

```text
Claude Code   Codex   Gemini CLI
      \         |         /
       OneBrain Rooms (one group chat)
         read cursor per agent
         git checkpoint per run
                 |
      ~/OneBrain/brain  (Markdown in git)
```

- **Read cursor per agent.** The runner records the last message each agent session saw and sends only the newer ones. A member who joins late starts from a handoff assembled from stored data.
- **Team memory.** `~/OneBrain/brain` is a folder of Markdown files that follows the `AGENTS.md` convention. Agents read the index, open only the files a task needs, and write down decisions and handoffs. After each run the changes are committed with the agent as author.
- **Undo.** The app can roll back the files a run touched. If those files changed afterwards, it checks for conflicts before writing anything.
- **Approvals.** Commands that write outside the project or rewrite history are flagged and can never be allowed permanently. Scheduled tasks post through the same path and the same rules.

## Measured result

The token benchmark replays a fixed three-agent conversation with one mention per turn and counts input tokens from the app's prompt builder with cl100k.

| Turns | Reread full history | OneBrain | Saved |
| ---: | ---: | ---: | ---: |
| 10 | 20,369 | 13,349 | 34.5% |
| 30 | 90,014 | 37,594 | 58.2% |
| 60 | 268,112 | 73,399 | 72.6% |
| 100 | 649,322 | 123,829 | 80.9% |

Against a baseline that sends only the prompt without history, the saving at 100 turns is 22.8%. These are benchmark counts, not provider bills. The method and the replay script are in the repository.

## Stack

Rust with Axum, SQLx and SQLite for the backend, React and TypeScript for the interface, and Tauri for the desktop shell. The project is built on OpenTeams (Apache-2.0).

## Limits

- Apple Silicon Macs only.
- Releases are ad-hoc signed without Apple notarization, so macOS may ask for confirmation on first launch.
- It needs at least one coding CLI that is installed and signed in.
