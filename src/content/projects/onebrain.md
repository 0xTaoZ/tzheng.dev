---
title: "OneBrain Rooms"
slug: "onebrain"
date: "2026-11-29"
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
  - label: "Privacy"
    text: "No analytics, no crash reporting, no API keys. Runs on your own subscriptions."
stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite"]
github: "https://github.com/0xTaoZ/onebrain-rooms"
excerpt: "One memory for all your coding agents. A Mac app that puts Claude Code, Codex and Gemini CLI in one group chat with a shared, git-tracked memory, and sends each agent only what is new to it."
outcome: "v0.1.8 released November 29, 2026 for Apple Silicon under Apache 2.0. 41 GitHub stars in its first week."
release:
  version: "v0.1.8"
  date: "2026-11-29"
  url: "https://github.com/0xTaoZ/onebrain-rooms/releases/latest"
  os: "macOS (Apple Silicon)"
  license: "Apache-2.0"
media:
  - kind: "video"
    src: "/media/onebrain/promo.mp4"
    poster: "/media/onebrain/promo.webp"
    width: 1600
    height: 900
    alt: "OneBrain Rooms in 38 seconds: Claude builds a login feature, Codex reviews it, Gemini records the decision, and DeepSeek joins late and answers from the shared memory instead of rereading the thread."
    caption: "38 seconds: Claude builds, Codex reviews, Gemini records the decision, and an agent that joins late answers from the shared memory. Turn on sound in the player."
    controls: true
  - kind: "video"
    src: "/media/onebrain/work.mp4"
    poster: "/media/onebrain/work.webp"
    width: 1280
    height: 900
    alt: "Work mode: the lead agent drafts a plan, the user approves it, steps run and another vendor reviews them."
    caption: "Work mode. The lead plans who does what, Codex reviews, you give the final OK."
  - kind: "video"
    src: "/media/onebrain/brain.mp4"
    poster: "/media/onebrain/brain.webp"
    width: 1280
    height: 900
    alt: "Team memory page with decisions, the agent that wrote each one, older versions and full-text search."
    caption: "The team memory. Every change shows which agent made it; old versions restore in one click."
  - kind: "video"
    src: "/media/onebrain/members.mp4"
    poster: "/media/onebrain/members.webp"
    width: 1280
    height: 900
    alt: "Members panel with each agent's model, the remaining Codex quota and a six-month activity heatmap."
    caption: "Who is busy, on which model, with how much Codex quota left."
---

## Why it exists

Coding agents from different vendors do not talk to each other. Using Claude Code to write a change and Codex to review it meant copying the request, the diff and the last answer between terminals. Each agent also reread the whole conversation on every turn, and each vendor kept its own memory, so what Claude learned about a project was news to Codex the next day.

OneBrain Rooms puts them in one chat with one memory. `@` one agent, `@all` for everyone, or no mention and the best fit answers.

## The numbers

The runner keeps a read cursor for every agent session and sends only the messages that agent has not seen. A fixed three-agent replay, counted with cl100k from the app's own prompt builder:

| Turns | Reread full history | OneBrain | Saved |
| ---: | ---: | ---: | ---: |
| 10 | 20,369 | 13,349 | 34.5% |
| 30 | 90,014 | 37,594 | 58.2% |
| 60 | 268,112 | 73,399 | 72.6% |
| 100 | 649,322 | 123,829 | 80.9% |

![Cumulative input tokens over 100 turns: 649,322 when rereading history, 123,829 with OneBrain.](/media/onebrain/token-chart.svg)

A reviewer who joins at turn 100 starts with 1,775 input tokens instead of 11,528. Against a baseline that sends only the prompt without history, the saving at 100 turns is 22.8%. Both numbers are published because the first alone would overstate the result. These are benchmark counts, not provider bills, and the replay is in the repository so anyone can rerun it.

## How it works

```text
Claude Code   Codex   Gemini CLI      your own CLIs and subscriptions
      \         |         /
       OneBrain Rooms (one group chat on the Mac)
         read cursor per agent
         git checkpoint per run
                 |
      ~/OneBrain/brain  (Markdown in git)
```

- **Team memory.** `~/OneBrain/brain` is a folder of Markdown that follows the `AGENTS.md` convention. Agents read the index, open only the files a task needs, and write down decisions, rules and handoffs as they work. After each run the app commits the changes with the agent as author, so every line traces back to an agent and a run.
- **Undo for every run.** Each run gets a git checkpoint. Undo rolls back the files it touched and checks for conflicts first if they changed afterwards.
- **Approvals that cannot be bypassed.** Commands that write outside the project or rewrite history are flagged on the approval card and can never be allowed permanently. Scheduled tasks go through the same path.
- **Per-member models.** Each member's model and thinking effort come from what the installed agents actually offer.
- **Nothing leaves the Mac.** The product-analytics and crash-reporting clients and the upstream cloud services were removed. GitHub access uses the local `gh` sign-in or a token that stays encrypted on the Mac.

## Stack

Rust with Axum, SQLx and SQLite for the backend, React and TypeScript for the interface, Tauri for the desktop shell. OneBrain Rooms extends the open-source OpenTeams codebase (Apache-2.0). The per-agent read cursors, the team memory, the run checkpoints, the scheduler and the token benchmark were added on top of OpenTeams 1.0.28.

## Try it

Download the DMG from the [latest release](https://github.com/0xTaoZ/onebrain-rooms/releases/latest), verify it with `SHA256SUMS.txt` and drag OneBrain to Applications. It needs an Apple Silicon Mac and at least one of Claude Code, Codex or Gemini CLI, signed in. The build is ad-hoc signed without Apple notarization; the DMG's "Read Me First" guide shows how to open it the first time.

The design story and the benchmark method are in the article [Running Claude Code, Codex and Gemini in one chat with a shared memory](/articles/onebrain-shared-memory-for-coding-agents/). Issues and first impressions are welcome on [GitHub](https://github.com/0xTaoZ/onebrain-rooms/issues).
