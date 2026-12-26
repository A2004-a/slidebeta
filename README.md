# SlideBeta

**Version:** `0.0.1` · **Entry Point:** [index.html](./index.html) · **Runtime:** Zero-build HTML/CSS/JS + Node.js MCP Server (`>=20`)

SlideBeta is an offline-first, browser-based presentation studio engineered for fast slide authoring, rich graphics and scientific visualization, deterministic animations, PowerPoint (`.pptx`) interoperability, and standardized multi-agent control via the **Model Context Protocol (MCP)**.

---

## Table of Contents

- [Highlights](#highlights)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Features Overview](#features-overview)
- [File Compatibility](#file-compatibility)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [MCP Multi-Agent Integrations](#mcp-multi-agent-integrations)
- [Security & Offline-First](#security--offline-first)
- [Testing & Performance](#testing--performance)
- [Known Limitations](#known-limitations)
- [Changelog](#changelog)

---

## Highlights

- **Zero-Build & Offline-First** — Open `index.html` directly in a browser or serve locally; core authoring, editing, presenting, and exporting work without an internet connection or backend.
- **Professional Ribbon Studio** — Compact 9-tab Ribbon (`File`, `Home`, `Insert`, `Design`, `Transitions`, `Animations`, `Slide Show`, `Review`, `View`) with scroll chevrons, Light & Dark UI (WCAG AA `≥ 4.5:1`), collapsible slide rail, editable font size combobox, theme-aware color swatch popovers, and undo history dropdown.
- **9 Non-Destructive Slide Layouts** — Theme-tinted visual layout picker (`Title`, `Title & Content`, `Section Header`, `Two Content`, `Comparison`, `Title Only`, `Blank`, `Picture & Caption`, `Big Number / KPI`) with content reflow or new-slide insertion.
- **Direct Canvas Manipulation** — Smooth `61 fps` drag/resize/rotate via `rAF` coalescing, top-center rotation stem, corner radius diamond, double-click image crop L-bars, smart snap & equal-spacing guides, universal eyedropper, and Selection Pane Pro (`Alt+F10`).
- **Scientific & Data Tools** — Editable multi-series charts (Column, Bar, Line, Area, Pie, Doughnut, Scatter, Bubble, Radar, Histogram, Waterfall, Combo, Heatmap), error bars, OLS linear regression (`R²`), Log₁₀ Y-axis, scientific notation, and a live LaTeX-style equation builder.
- **Editable OOXML Export** — Exports real editable PowerPoint `.pptx` slides with text boxes, `<c:chart>` charts, `<a:tbl>` tables, `<p:timing>` entrance animations, speaker notes, slide masters/layouts, and themes.
- **Live Presenter Experience** — Fullscreen slideshow, inline dual-pane Docked Presenter View (current/next slide, timer, resizable notes), `W` whiteout, `B` blackout, `G` slide grid navigator, glowing laser trail, pen/highlighter, and rehearsal timings.
- **MCP Ecosystem** — Official `@modelcontextprotocol/sdk` STDIO & Streamable HTTP server exposing **101 tools**, **10 resources**, and **9 prompts** (including atomic `batch_execute` transactions, `find_and_replace`, `get_deck_health`, server-side undo/redo history, `clone_object_to_slide`, and Markdown handout export) for Claude Code, OpenAI Codex, OpenCode, and custom MCP clients.

---

## Quick Start

### 1. Open the Editor

- **Direct browser launch:** Open [index.html](./index.html) in Chrome, Edge, Brave, or Firefox.
- **Via local HTTP server (recommended for MCP live bridge & fonts):**

  ```bash
  node mcp-server/src/bin.js --http --port 4318
  ```

  Then visit `http://127.0.0.1:4318/` (automatically serves `index.html`).

### 2. Run the MCP Server (STDIO)

```bash
node mcp-server/src/bin.js --stdio
```

### 3. Run Automated Tests

Requires **Node.js `>=20`** and **Python `>=3.10`** with `playwright` (`pip install playwright && playwright install chromium`).

```bash
# Unit (U1–U16) & Integration (I1–I8)
python tests/run_unit_and_integration.py

# Studio UI, PPTX, Dialogs, Ribbon, Contrast & Mobile checks (V4_1–V4_9)
python tests/verify_v4_studio.py

# Scientific charts, Zoom, Selection Pane, Equations & CRDT checks (V3_1–V3_12)
python tests/verify_v3_features.py

# End-to-End Parity & 500-slide Stress Benchmark (Tests A–E)
python tests/e2e_powerpoint_parity.py

# MCP Server & Security Suite
node --test tests/mcp/test_mcp_ecosystem.mjs

# Real CLI & Browser SSE Integration Checks
python tests/mcp/test_mcp_browser_and_clis.py
```

---

## Project Structure

```text
slidebeta/
├── .github/workflows/ci.yml      # GitHub Actions CI (syntax, MCP & Chromium E2E)
├── .gitattributes                # Cross-platform LF/binary rules
├── .gitignore                    # Excludes node_modules, logs, runtime state & secrets
├── LICENSE                       # MIT License
├── package.json                  # Root convenience scripts
├── index.html                    # Main application entry point (SlideBeta v0.0.1)
├── README.md                     # Project documentation (single consolidated guide)
├── styles/
│   ├── base.css                  # Core tokens, themes, slide canvas & layout
│   ├── assistant.css             # AI Assistant panel styles
│   ├── editor-features.css       # Feature panels, dialogs & overlays
│   ├── layout-overrides.css      # Responsive grid, toolbar & accessibility rules
│   ├── plan-tools.css            # Review, links, sections & shortcut sheet styles
│   ├── power-suite.css           # Power Studio (50+ presentation tools) modal styles
│   ├── ribbon-and-polish.css     # Compact Ribbon & tab bar layout
│   └── studio-v4.css             # Studio polish, contrast, mobile, chevrons & overlays
├── scripts/
│   ├── core/                     # Boot, perf runtime, virtualizer, document model & undo
│   ├── data/                     # Templates, starter decks, greetings & spellcheck dict
│   ├── editor/                   # Ribbon, direct manipulation, Selection Pane, layouts,
│   │                             #   Slide Master, tables, shapes, images, animations & views
│   ├── charts/                   # Editable SVG charts, interactive data & scientific suite
│   ├── export/                   # PPTX core, editable OOXML post-processor, ODP & interop
│   ├── ai/                       # Optional multi-provider AI assistant & doc ingestion
│   ├── features/                 # Design studio, presenter tools, review & tour/self-check
│   ├── media/                    # Web image insertion helpers
│   ├── power-suite/              # Power Studio engine
│   └── mcp/                      # Application service layer & MCP Connection Manager UI
├── mcp-server/
│   ├── package.json              # SlideBeta MCP server package (v0.0.1)
│   └── src/bin.js                # Official SDK STDIO + Streamable HTTP gateway
└── tests/
    ├── run_unit_and_integration.py
    ├── verify_v3_features.py
    ├── verify_v4_studio.py
    ├── e2e_powerpoint_parity.py
    └── mcp/
        ├── test_mcp_ecosystem.mjs
        └── test_mcp_browser_and_clis.py
```

---

## Architecture

```mermaid
flowchart LR
  U["User / Canvas / Ribbon"] --> S["State & Undo History"]
  A["MCP Clients (Claude Code, Codex, OpenCode)"] --> G["MCP Gateway (STDIO / HTTP)"]
  G --> SVC["Validated App Services"]
  SVC --> S
  S --> D["Structured Document Model (v3 Schema)"]
  D --> R["960×540 Slide Rendering Engine"]
  D --> P["LocalStorage + IndexedDB + Recovery"]
  D --> E["OOXML PPTX / ODP / PDF / PNG / HTML"]
```

- **Document Model:** Slides, masters, layouts, sections, themes, assets, object IDs (`data-sfid`), rich text runs, charts, tables, connectors, animations, transitions, and speaker notes.
- **Undo / Redo:** Snapshot-based history (`hpush`, `sfUndoStep`, `sfUndoJump`) with immediate initial baseline seeding, drag-end atomic commits, and a live Ribbon dropdown.
- **Autosave & Recovery:** Debounced `localStorage` + `IndexedDB` persistence with crash-recovery snapshots so unsaved edits survive unexpected refreshes or crashes.

---

## Features Overview

| Area | Key Capabilities |
|---|---|
| **Home & Editing** | Cut/copy/paste, Format Painter, New/Duplicate/Delete/Hide slides, Reset slide, Sections, Font family/size (editable numeric combobox), Color & Highlight theme-aware popovers, Bold/Italic/Underline/Strikethrough, Sub/Superscript, Change Case, Bullets/Numbering, Line & Character Spacing, Indentation, Columns, Find & Replace (`Ctrl+F`/`Ctrl+H`), Selection Pane Pro (`Alt+F10`). |
| **Insert & Media** | Text boxes, WordArt, Headers/Footers, Slide numbers, Date/Time, Symbols, LaTeX-style Equations, Hyperlinks, Action buttons, Shapes/Arrows/Flowcharts/Callouts, attached Connectors, Shape Merge, Images (local, drag-drop, paste, double-click crop, filters, border/shadow, compression), Audio/Video playback & narration. |
| **Tables & Charts** | Full Table Design & Layout Ribbon (styles, banded rows/cols, merge/split, borders, cell shading, margins, sort, AutoFit). Editable charts: Column, Bar, Line, Area, Pie, Doughnut, Scatter, Bubble, Radar, Histogram, Waterfall, Combo, Heatmap + error bars, OLS regression (`R²`), Log₁₀ Y-axis, and scientific notation. |
| **Design & Intelligence** | Built-in & custom themes, gradients/images/patterns, Slide Master & placeholders, Design Intelligence Advisor (overflow, overlap, contrast, font consistency, curated font pairings & palettes), non-destructive 9-layout picker. |
| **Animations & Transitions** | Entrance, Emphasis, Exit & Motion Path animations; timeline scrubber & Animation Painter; Click/With/After Previous timing, duration, delay & repeat. Slide transitions including Fade, Push, Wipe, Split, Reveal, Uncover, Cover, Flash & Morph-style. |
| **Slideshow & Presenter** | Fullscreen playback (`F5`), Docked Presenter View (current/next previews, timer, notes `A-`/`A+`), `B` blackout, `W` whiteout, `G` slide grid navigator, glowing laser trail, pen/highlighter, rehearsal timings, custom shows, loop/auto-advance. |
| **Review & Views** | Spellcheck, comments, accessibility checker, reading order, alt text, Normal, Slide Sorter, Reading, Slide Master, Notes Page, Outline, Rulers, Gridlines, Smart & Equal-Spacing Guides, Zoom (`25%–400%` + Fit), Hi-DPI PNG export (`2×`). |
| **Optional AI Studio** | Configurable providers (Ollama, LM Studio, OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter, or offline-only), document ingestion, slide generation/rewrite/summarize, speaker notes, layout/theme suggestions, and translation. |

---

## File Compatibility

| Format | Import | Export | Notes |
|---|---|---|---|
| **PPTX** | Yes | Yes | Real OOXML text boxes, `<c:chart>` charts, `<a:tbl>` tables, `<p:timing>` animations, images, notes, masters, layouts & themes. |
| **POTX / PPSX** | Yes | — | Parsed through the same safe OOXML reader. |
| **ODP** | Yes | Yes | Basic OpenDocument presentation pipeline. |
| **SlideBeta JSON** | Yes | Yes | Native lossless project format (backward-compatible with legacy saved decks). |
| **PDF / Print** | — | Yes | Browser print-to-PDF layout. |
| **PNG / JPG / SVG** | Yes | Yes | Includes `2×` Hi-DPI slide export and `.zip` deck export. |
| **Standalone HTML** | — | Yes | Self-contained web deck preserving themes, transitions & animations. |

Unsupported structures emit compatibility warnings rather than silently discarding content.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`) | Undo / Redo |
| `Ctrl+F` / `Ctrl+H` | Find & Replace |
| `Ctrl+K` | Find a command (Command Palette) |
| `Ctrl+A` / `Delete` | Select all / Delete selected objects |
| `Ctrl+D` | Duplicate selected object |
| `Ctrl+]` / `Ctrl+[` | Bring forward / Send backward |
| `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | Zoom in / Zoom out / Fit to window |
| `Space` + Drag | Pan canvas |
| `Alt+A` / `Ctrl+J` | Toggle AI Assistant panel |
| `Alt+F10` | Toggle Selection Pane |
| `Shift+P` | Open Power Studio (50+ tools) |
| `F5` / `Alt+P` | Start Slideshow |
| `B` / `W` / `L` / `N` / `G` | Presenting: Blackout / Whiteout / Laser / Notes / Slide Grid |
| `?` / `F1` | Open searchable keyboard shortcuts sheet |

---

## MCP Multi-Agent Integrations

SlideBeta ships an official `@modelcontextprotocol/sdk` server (`mcp-server/src/bin.js`) with **101 tools** (presentations, slides, text, objects, images, tables, charts, themes, animations, export/validation, atomic `batch_execute`, `find_and_replace`, `get_deck_health`, `clone_object_to_slide`, `export_deck_markdown`, and server undo/redo), **10 read-only resources** (`presentation://current`, `.../metadata`, `.../slides`, `.../outline`, `.../theme`, `.../objects`, `.../notes`, `.../health`, `.../history`, `.../slides/{slide_id}`), and **9 reusable prompts** (including `deck_from_outline` and `fix_deck_health`).

HTTP endpoints also include `/api/mcp/health`, `/api/mcp/history`, `/api/mcp/undo`, and `/api/mcp/redo`. The **MCP Agents** dialog features least-privilege scope checkboxes (`READ`, `EDIT`, `CREATE`, `EXPORT`, `DELETE`) when minting `sb_mcp_*` tokens, a live deck health badge, undo/redo controls, and an audit log tail.

> Replace `<PATH_TO_REPO>` with your absolute path (for example `C:/Users/you/Desktop/slidebeta`).

### Claude Code (`.mcp.json`)

```json
{
  "mcpServers": {
    "slidebeta": {
      "command": "node",
      "args": ["<PATH_TO_REPO>/mcp-server/src/bin.js", "--stdio"]
    }
  }
}
```

### OpenAI Codex (`~/.codex/config.toml`)

```toml
[mcp_servers.slidebeta]
command = "node"
args = ["<PATH_TO_REPO>/mcp-server/src/bin.js", "--stdio"]
```

### OpenCode (`opencode.json`)

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "slidebeta": {
      "type": "local",
      "command": ["node", "<PATH_TO_REPO>/mcp-server/src/bin.js", "--stdio"],
      "enabled": true
    }
  }
}
```

HTTP transport is also supported via `node mcp-server/src/bin.js --http --port 4318` (endpoint: `http://127.0.0.1:4318/mcp`) with token authentication, Origin validation, rate limiting, and RBAC permission policies.

---

## Security & Offline-First

- **Untrusted Import Sanitization:** Imported HTML/SVG and archives are sanitized via `sfClean`, stripping executable tags, event handlers, and `javascript:`/`vbscript:`/`data:text/html` URIs; VBA macros (`vbaProject.bin`) are ignored and never executed.
- **Zip-Bomb Guards:** Bounded archive entry count (`4,000`), single-entry size (`25 MB`), and total uncompressed budget (`120 MB`).
- **MCP Safety:** No arbitrary filesystem or shell execution tools; bearer token auth & strict Origin checks on HTTP; audit logging to `mcp-server/.state/audit.jsonl`; configurable destructive-operation policy.
- **Optional AI:** Core editing requires zero API keys or network access.

---

## Testing & Performance

Verified on headless Chromium against `index.html`:

| Suite | Result | Notes |
|---|---|---|
| JS Syntax (`node --check`) | `78 / 78` | Zero syntax errors across `scripts/` |
| Studio UI & Parity (`verify_v4_studio.py`) | `10 / 10` | Ribbon fit, typography, 9 layouts, crop, radius, Presenter, Equation Builder, PPTX charts/tables/timing, mobile `390×844` |
| V3 Suite (`verify_v3_features.py`) | `12 / 12` | Scientific charts, LaTeX equations, scrubber, CRDT, `500`-chart perf `0.24s` |
| Unit & Integration (`run_unit_and_integration.py`) | `16 / 16` · `8 / 8` | Doc model, sanitizer, undo, geometry, themes, ODP, collab broadcast |
| End-to-End Parity (`e2e_powerpoint_parity.py`) | `5 / 5` | 10-slide deck, PPTX roundtrip, slideshow, crash recovery, 500-slide stress (`renderMs 507.6ms`, `goMidMs 142.8ms`, `heapMB 42.12MB`, `wallSec 1.14s`) |
| MCP Ecosystem (`test_mcp_ecosystem.mjs`) | `6 / 6` | STDIO, Streamable HTTP, auth, RBAC, tables/charts/themes, restart persistence, `batch_execute` rollback, `find_and_replace`, health, undo/redo, clone & Markdown export |
| MCP CLIs & Browser SSE (`test_mcp_browser_and_clis.py`) | `6 / 6` | Claude Code, Codex, OpenCode CLI handshakes (`101 tools · 10 resources · 9 prompts`) |
| Visual / Contrast / Drag Audit | Pass | Light & Dark WCAG AA `0` issues, `61 fps` drag (`p50: 16.7ms`, `p95: 20.9ms`), `0` overflow at `1280×720`, `1024×768`, `390×844` |

---

## Known Limitations

- **Local Storage:** Browser decks are persisted under `slidebeta-deck` (and MCP library files under `*.slidebeta.json`).
- **OOXML Edge Cases:** Complex PowerPoint SmartArt, embedded ActiveX/macros, merged-row tables, and advanced multi-axis trendline styling may fall back to raster previews with compatibility warnings rather than lossless vector round-tripping.
- **Offline Console Notice:** Running over `http://` without internet logs a benign `ERR_NAME_NOT_RESOLVED` if optional external resources are unreachable.
- **Collaboration:** Cross-tab CRDT sync operates locally via `BroadcastChannel`; multi-user internet collaboration requires an external sync server.

---

## Changelog

### `0.0.1` (Initial SlideBeta Release)

- Rebranded all visible and internal product identifiers, filenames, package metadata, env vars (`SLIDEBETA_MCP_*`), and token prefixes (`sb_mcp_*`) to **SlideBeta** (`SB` mobile mark).
- Renamed primary application entry point to **`index.html`** and updated MCP static routing and automated test suites.
- Unified version numbering to **`0.0.1`** across `index.html`, Power Studio badge, `doc-v3-assets.js`, `mcp-server/package.json`, `mcp-server/src/bin.js`, `create-server.js`, and `README.md`.
- Upgraded MCP Ecosystem to **101 tools**, **10 resources**, and **9 prompts**: added atomic `batch_execute` with rollback, `find_and_replace` (`dryRun`), `get_deck_health` (`0–100` score), server-side snapshot `undo_last_change`/`redo_last_change`/`get_change_history`, `clone_object_to_slide`, `export_deck_markdown`, HTTP `/api/mcp/health|history|undo|redo` endpoints, dark-mode dialog contrast, live health badge, least-privilege token scope checkboxes, and undo/redo buttons inside the MCP Agents UI.
- Replaced concatenated legacy markdown dumps with a single organized, concise technical README.
- Includes all verified Round-2 bug fixes and Studio UX upgrades: Equation Builder fix, real editable PPTX `<c:chart>`/`<a:tbl>`/`<p:timing>` export, deterministic immediate & atomic drag undo, non-blocking toasts, clean single-accent header, `390×844` mobile header fix, Ribbon scroll chevrons & priority order, editable font size combobox, theme-aware color popovers, undo history dropdown, collapsible slide rail, theme-tinted 9-layout picker, and zero Light/Dark WCAG AA contrast failures.
