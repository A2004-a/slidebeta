<div align="center">

<img src="desktop/electron/icon.png" width="96" alt="SlideBeta icon">

# SlideBeta

**A free presentation editor for Windows, Mac, Linux, Android and the browser.**<br>Opens and saves PowerPoint files. No account needed.

[![Tests](https://github.com/A2004-a/slidebeta/actions/workflows/ci.yml/badge.svg)](https://github.com/A2004-a/slidebeta/actions/workflows/ci.yml) [![Version](https://img.shields.io/github/v/release/A2004-a/slidebeta?label=version)](https://github.com/A2004-a/slidebeta/releases/latest) [![License](https://img.shields.io/github/license/A2004-a/slidebeta)](LICENSE)

[Download](#download) · [Tour](#tour) · [Features](#features) · [Agents](#use-it-with-claude-code-codex-or-opencode) · [Files](#file-formats) · [Shortcuts](#keyboard-shortcuts) · [Development](#development) · [Changelog](#changelog)

</div>

## Download

Version 0.1.1. Pick your device; the download starts right away.

| Device | Download | Size | Works on |
|---|---|---|---|
| **Windows** | [**Download .exe**](https://github.com/A2004-a/slidebeta/releases/latest/download/SlideBeta-Windows-Setup.exe) | 117 MB | Windows 10 and 11, 64-bit |
| **Mac** | [**Download .dmg**](https://github.com/A2004-a/slidebeta/releases/latest/download/SlideBeta-Mac.dmg) | 5 MB | macOS 12 or newer, Apple Silicon and Intel |
| **Android** | [**Download .apk**](https://github.com/A2004-a/slidebeta/releases/latest/download/SlideBeta-Android.apk) | 2.7 MB | Android 8 or newer, phones and tablets |
| **Ubuntu, Debian** | [**Download .deb**](https://github.com/A2004-a/slidebeta/releases/latest/download/SlideBeta-Linux.deb) | 103 MB | 64-bit Intel or AMD |
| **Other Linux** | [**Download .AppImage**](https://github.com/A2004-a/slidebeta/releases/latest/download/SlideBeta-Linux.AppImage) | 128 MB | 64-bit Intel or AMD |
| **Any browser** | [**Download .zip**](https://github.com/A2004-a/slidebeta/releases/latest/download/SlideBeta-Web.zip) | 1.6 MB | Unzip it and open `index.html` |

There is no iPhone or iPad app. [All versions and checksums](https://github.com/A2004-a/slidebeta/releases)

> [!NOTE]
> Your device shows a warning the first time, because the apps are not signed with a paid certificate.

<details>
<summary><b>How to install and get past the warning</b></summary>

| Device | What to do |
|---|---|
| **Windows** | Open the file, choose **More info**, then **Run anyway**. |
| **Mac** | Drag SlideBeta to Applications and open it. When macOS blocks it, go to **System Settings → Privacy & Security** and choose **Open Anyway**. |
| **Android** | Open the file, allow your browser to install apps when it asks, then install. |
| **Ubuntu, Debian** | In the download folder, run `sudo apt install ./SlideBeta-Linux.deb`. |
| **Other Linux** | Run `chmod +x SlideBeta-Linux.AppImage`, then open the file. |

</details>

![The SlideBeta editor with a chart slide open](docs/images/editor.jpg)

## Why SlideBeta

- **Familiar:** a PowerPoint-style ribbon, slide masters, animations, 35 transitions and a presenter view.
- **PowerPoint files stay editable:** text, charts, tables, notes and animations are saved as real PowerPoint objects.
- **Works offline:** editing, presenting and exporting need no internet, and your slides are saved on your device.
- **Search built in:** 27 sources for photos, icons, art, research papers and facts, placed with their credit.
- **Open to agents:** Claude Code, Codex and OpenCode can build slides in the window you have open. There is no built-in AI and no API key to set up.

## Tour

| Tables and charts | Shapes and connectors |
|---|---|
| ![A budget table beside a doughnut chart](docs/images/table-and-chart.jpg) | ![A flowchart whose arrows stay attached to its shapes](docs/images/flowchart.jpg) |
| **All slides at once** | **Dark mode** |
| ![The slide sorter showing twelve slides](docs/images/sorter.jpg) | ![The editor in dark mode with the Animations tab open](docs/images/editor-dark.jpg) |

The deck in these pictures is [`docs/sample/solar.slidebeta`](docs/sample/solar.slidebeta). Its figures are made up.

## Features

| Area | What you can do |
|---|---|
| **Writing** | Fonts, colours, highlights, lists, columns, spacing, Format Painter, Find & Replace, spellcheck |
| **Inserting** | Shapes, connectors that stay attached, pictures with crop and filters, audio, video, equations, WordArt, links |
| **Tables** | Styles, merged and split cells, borders, shading, sorting |
| **Charts** | Column, bar, line, area, pie, doughnut, scatter, bubble, radar, histogram, waterfall, combo and heatmap, with error bars, trend lines and log axes |
| **Design** | Themes, gradients, patterns, Slide Master, 9 layouts, and a checker for overflow, overlap and contrast |
| **Animation** | Entrance, emphasis, exit and motion paths with a timeline; transitions such as Fade, Push, Wipe and Morph |
| **Presenting** | Full screen, presenter view with notes and timer, laser, pen, slide grid, rehearsal timings, custom shows |
| **Reviewing** | Comments, accessibility checker, reading order, alt text, slide sorter, outline, notes pages |

[docs/AUDIT.md](docs/AUDIT.md) compares SlideBeta with PowerPoint, Google Slides and others, and lists what is still missing.

## Use it with Claude Code, Codex or OpenCode

![The Agents window, where you turn agent access on](docs/images/agents.jpg)

**Easiest way:** press **Agents** at the top of the window, turn on *Let agents work in this window*, and press **Add to Claude Code**, **Codex** or **OpenCode**. Restart that agent and ask for slides.

| Where you run SlideBeta | What agents need |
|---|---|
| Windows app, Linux `.deb` | Nothing else |
| Mac app | Node.js 20 or newer |
| Browser | [Run the server from the code](#run-it-from-the-code) |
| Linux AppImage, Android | Agents are not supported |

The agent works on the deck you have open. You see each change as it happens, `Undo` covers it, and changes you make at the same time are kept.

There are 141 MCP tools:

| An agent can | Tools |
|---|---|
| See what you see | `get_editor_status`, `capture_slides`, `read_editor_window` |
| Use any menu command, dialog or deck action | `list_editor_commands`, `run_editor_command`, `fill_editor_dialog`, `run_editor_action` |
| Build and edit slides as JSON | `create_slides_from_json`, `get_presentation_json`, `patch_presentation_json`, `validate_presentation_json`, `get_json_schema` |
| Present, undo, search and insert | `control_slideshow`, `undo_in_editor`, `search_media`, `insert_media` |
| Open, save and export | `open_presentation_file`, `save_presentation_file`, `export_from_editor` (pptx, pdf, png, jpg, svg, html, odp, json, markdown) |
| Shapes, icons, connectors, diagrams, charts, media | `add_shape` (140 shapes), `style_object`, `add_connector`, `insert_icon`, `insert_diagram`, `create_chart`, `format_chart`, `insert_media_file` |
| Comments, sections, animations | `add_comment`, `update_comment`, `update_slide_section`, `add_animation`, `list_effects` |
| Work without a window | The deck tools also edit saved decks directly |

`find_tools` searches the full list. Add `--tools core` to start with 59 tools; the Codex and OpenCode buttons do this.

<details>
<summary><b>Set it up by hand</b></summary>

Replace `<REPO>` with the full path to this folder.

```bash
claude mcp add -s user presentation-app -- node "<REPO>/mcp-server/src/bin.js" --stdio --client claude-code
```

```toml
# Codex: ~/.codex/config.toml
[mcp_servers.presentation_app]
command = "node"
args = ["<REPO>/mcp-server/src/bin.js", "--stdio", "--client", "codex", "--tools", "core"]
```

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "presentation-app": {
      "type": "local",
      "command": ["node", "<REPO>/mcp-server/src/bin.js", "--stdio", "--client", "opencode", "--tools", "core"],
      "enabled": true
    }
  }
}
```

HTTP clients use `http://127.0.0.1:4318/mcp` with an access key from **Agents › Settings**. The server listens on this computer only and refuses requests from other web sites.

</details>

## File formats

| Format | Import | Export | Notes |
|---|---|---|---|
| **PPTX** | Yes | Yes | Text, charts, tables, animations, notes, masters and themes stay editable. |
| **POTX / PPSX / PPTM** | Yes | POTX, PPSX | Same reader as PPTX. Macros are ignored. |
| **DOCX / RTF** | Text | Yes | Handouts with notes or blank lines, or the outline. |
| **ODP** | Yes | Yes | Text, lists, tables, colours, pictures and notes stay editable; charts and shapes are saved as pictures. |
| **SlideBeta JSON** | Yes | Yes | SlideBeta's own project format; keeps everything. |
| **PDF / Print** | — | Yes | Exact slides with searchable text. |
| **PNG / JPG / SVG** | Yes | Yes | One slide or the whole deck, up to double size. |
| **Standalone HTML** | — | Yes | One file that plays in any browser. |

If something in a file is not supported, a warning lists what changed.

## Keyboard shortcuts

On a Mac, use `Cmd` where this says `Ctrl`.

| Shortcut | Action |
|---|---|
| `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`) | Undo / Redo |
| `Ctrl+F` / `Ctrl+H` | Find & Replace |
| `Ctrl+K` | Find a command (Command Palette) |
| `Ctrl+A` / `Delete` | Select all / Delete selected objects |
| `Ctrl+D` | Duplicate selected object |
| `Ctrl+]` / `Ctrl+[` | Bring forward / Send backward. While typing: bigger / smaller text |
| `Tab` / `F2` / `Ctrl+1` | Next object / Edit its text / Format shape |
| `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | Zoom in / Zoom out / Fit to window |
| `Space` + Drag | Pan canvas |
| `Alt+F10` | Toggle Selection Pane |
| `Shift+P` | Open Power Studio (50+ tools) |
| `Ctrl+S` / `Ctrl+Shift+S` | Save / Save As |
| `Ctrl+Shift+E` | Search photos, icons, papers and facts |
| `F5` / `Alt+P` | Start Slideshow |
| `B` / `W` / `L` / `N` / `G` | Presenting: Blackout / Whiteout / Laser / Notes / Slide Grid |
| `?` / `F1` | Open searchable keyboard shortcuts sheet |

## Privacy and security

- **Your files stay with you:** decks are saved on your device, not on a server.
- **What goes online:** web search sends your search words to the sources you pick. Translate sends the text to mymemory.translated.net. Dictation and captions may use your browser's online speech service.
- **Visit counting:** the apps have none. A copy of the editor hosted on a public website loads Google Analytics, unless the visitor's browser asks not to be tracked. Android 0.1.0 did too, so update it to 0.1.1.
- **Imported files are cleaned:** scripts and unsafe links are removed, macros never run, and oversized archives are refused.
- **Agents ask first:** they connect only when you turn that on, work from this computer only, and must confirm before deleting or overwriting. They cannot run shell commands, and what they do is logged.

## Known limits

- **Android:** the layout is simpler than on a computer, agents cannot connect, and it has been tested on an emulated phone only.
- **PowerPoint:** files are checked with python-pptx and by reopening them here, not in Microsoft PowerPoint.
- **Importing:** SmartArt opens as ordinary shapes; macros, ActiveX and EMF/WMF pictures are left out. Charts keep up to 12 series and 40 points, and an object keeps one effect plus one motion path.
- **Working together:** windows on the same computer stay in step. Editing with others over the internet needs a separate sync server.

## Development

SlideBeta is plain HTML, CSS and JavaScript with no build step. The MCP server is a small Node.js program.

### Run it from the code

```bash
git clone https://github.com/A2004-a/slidebeta.git
```

Open `index.html` in Chrome, Edge, Brave or Firefox to edit, present and export. To let agents connect, install Node.js 20 or newer, run these in the `slidebeta` folder, then open `http://127.0.0.1:4318`:

```bash
npm install --prefix mcp-server
npm start
```

### Build the apps

| App | Commands |
|---|---|
| Mac (on a Mac) | `desktop/build_dmg.sh` |
| Windows, Linux | `npm ci --omit=dev` in `mcp-server`, then `npm ci` and `npm run dist` in `desktop/electron` |
| Android | `gradle -p android assembleDebug` |

### More

<details>
<summary><b>How it works</b></summary>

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

</details>

<details>
<summary><b>Folders</b></summary>

| Folder | What is in it |
|---|---|
| `index.html`, `scripts/`, `styles/` | The editor |
| `mcp-server/` | The server agents connect to |
| `desktop/` | Mac app (`mac/`), Windows and Linux app (`electron/`) |
| `android/` | Android app, its test and its signing script |
| `tests/` | Test suites |
| `docs/` | Comparison with other software, pictures and a sample deck |

</details>

<details>
<summary><b>Run the tests</b></summary>

Requires **Node.js `>=20`** and **Python `>=3.10`** with `playwright` (`pip install playwright && playwright install chromium`).

```bash
# Unit (U1–U16) & Integration (I1–I8)
python tests/run_unit_and_integration.py

# Studio UI, PPTX, Dialogs, Ribbon, Contrast & Mobile checks (V4_1–V4_9)
python tests/verify_v4_studio.py

# Scientific charts, Zoom, Selection Pane, Equations & CRDT checks (V3_1–V3_12)
python tests/verify_v3_features.py

# PowerPoint file import, animation export, Format Shape, media, AutoCorrect, Word export
# (also needs: pip install python-pptx python-docx)
python tests/verify_depth.py
python tests/verify_controls.py

# Modern ribbon, dragging, files, search & export checks (M1–M7)
python tests/verify_modern.py

# Mac app: builds a test copy and drives it (macOS only)
tests/mac/run.sh

# End-to-End Parity & 500-slide Stress Benchmark (Tests A–E)
python tests/e2e_powerpoint_parity.py

# MCP Server & Security Suite
node --test tests/mcp/test_mcp_ecosystem.mjs

# Real CLI & Browser SSE Integration Checks
python tests/mcp/test_mcp_browser_and_clis.py
```

</details>

<details>
<summary><b>Test results</b></summary>

Run on this version on a Mac. GitHub runs the syntax, MCP and main browser tests on every pull request, and builds and tests the apps when they change.

| Suite | Result | Notes |
|---|---|---|
| JS Syntax (`node --check`) | `119 / 119` | Zero syntax errors across `scripts/` |
| Studio UI & Parity (`verify_v4_studio.py`) | `10 / 10` | Ribbon fit, typography, 9 layouts, crop, radius, Presenter, Equation Builder, PPTX charts/tables/timing, mobile `390×844` |
| V3 Suite (`verify_v3_features.py`) | `12 / 12` | Scientific charts, LaTeX equations, scrubber, CRDT, `500`-chart perf `0.24s` |
| Unit & Integration (`run_unit_and_integration.py`) | `16 / 16` · `8 / 8` | Doc model, sanitizer, undo, geometry, themes, ODP, collab broadcast |
| End-to-End Parity (`e2e_powerpoint_parity.py`) | `5 / 5` | 10-slide deck, PPTX roundtrip, slideshow, crash recovery, 500-slide stress (`renderMs 507.6ms`, `goMidMs 142.8ms`, `heapMB 42.12MB`, `wallSec 1.14s`) |
| MCP tools (`test_mcp_ecosystem.mjs`) | Pass | Both transports, access keys, permissions, rollback, restart |
| Live control (`test_live_editor.py`) | Pass | An agent driving a real open window, two agents at once, blocked web sites |
| Every agent tool (`npm run test:agent`) | `996 / 996` | Each tool against a real window: the slide has to change, wrong input is refused without touching the deck, all 514 menu commands and 94 deck actions run |
| Every gallery item (`npm run test:galleries`) | `1,701 / 1,701` | Every theme, shape, diagram, animation and transition on its own |
| Save to PowerPoint and reopen (`npm run test:roundtrip`) | `114 / 114` | All 19 chart types, lists, mixed text, links and 20 transitions; numbers edited elsewhere win |
| A real presentation through MCP (`npm run test:project`) | `40 / 40` | Built with and without a window, exported to PowerPoint, ODP, SVG and pictures, reopened |
| Agents window (`test_mcp_browser_and_clis.py`) | Pass | The real Claude Code and OpenCode programs connect; Codex reads its settings |
| Windows and Linux app (`desktop/electron/test.js`) | All pass | The installed program on GitHub's Windows and Ubuntu machines: files, PowerPoint export, presenting, agents, closing without losing work |
| Android app (`android/test.mjs`) | `19 / 19` | On an emulated Android 15 phone: saving, PowerPoint export, turning, the Back button |
| Editor (`verify_editor.py`) | Pass | JSON, outline view, lossless saving, SVG and PDF export, dialog contrast |
| PowerPoint parity (`verify_parity.py`) | Pass | Every new command, 35 transitions, drawing, kiosk and zooms, passwords, translate, `.ppsx`/`.potx`, GIF |
| Undo, dialogs, layouts, wide charts, all shapes (`verify_controls.py`) | Pass | Six hard charts there and back, all 182 shapes python-pptx can make, text poured into 1 in 6 layouts |
| PowerPoint files and formatting (`verify_depth.py`) | Pass | Opens python-pptx decks, 69 animation effects there and back, Word and package files, typing, media, show keys |
| Visual / Contrast / Drag Audit | Pass | Light & Dark WCAG AA `0` issues, `61 fps` drag (`p50: 16.7ms`, `p95: 20.9ms`), `0` overflow at `1280×720`, `1024×768`, `390×844` |

</details>

Run `npm run screenshots` to retake the pictures in this file.

## Changelog

### 0.1.1 (26 December 2026)

- The Android app no longer loads Google Analytics. Version 0.1.0 did when the phone was online; the other apps never did.
- Shorter README with the downloads first.

### 0.1.0 (26 December 2026)

- PowerPoint files open with layouts, bullets, groups, connectors, SmartArt, tables, video, transitions and animations. Animations are saved as PowerPoint's own effects.
- Format Shape pane, shape and picture styles, text shapes, AutoCorrect, playback options, camera on the slide, drawn tables, log axis, Word handouts, package for sharing, and a White slides button.
- Removed the AI assistant and every AI provider setting.
- Agents can control the whole editor. New Agents window with one-click setup; the Mac app includes the server.
- New JSON window, JSON outlines, patches and schemas.
- New start screen and right-click menu. All dialogs share one design and follow light and dark mode.
- PDF export with exact slides and searchable text. SVG export is made of real shapes and text.
- Outline View changes only what you edit; nested bullets, charts and tables are kept.
- Projects keep every deck setting when saved.
- Added a native Mac app and `.dmg`, a 27-source search hub, and a new icon ribbon with a single bottom bar.
- Objects can be dragged by their body; lines are drawn at their real thickness; text near the top of an object can be selected.
- Reopening a project restores the slide master, sections and custom shows; Save writes to the same file.
- Video export is 1080p with real slide timings; exports work in Safari/WebKit.
- See [docs/AUDIT.md](./docs/AUDIT.md) for the full list.
- Decks an agent builds without a window open with complete charts, and short arrows line up with their shapes.
- New apps for Windows, Linux and Android, with a download table.
- New README with pictures and a sample deck.

<details>
<summary><b>0.0.1</b></summary>

- Rebranded all visible and internal product identifiers, filenames, package metadata, env vars (`SLIDEBETA_MCP_*`), and token prefixes (`sb_mcp_*`) to **SlideBeta** (`SB` mobile mark).
- Renamed primary application entry point to **`index.html`** and updated MCP static routing and automated test suites.
- Unified version numbering to **`0.0.1`** across `index.html`, Power Studio badge, `doc-v3-assets.js`, `mcp-server/package.json`, `mcp-server/src/bin.js`, `create-server.js`, and `README.md`.
- Upgraded MCP Ecosystem to **101 tools**, **10 resources**, and **9 prompts**: added atomic `batch_execute` with rollback, `find_and_replace` (`dryRun`), `get_deck_health` (`0–100` score), server-side snapshot `undo_last_change`/`redo_last_change`/`get_change_history`, `clone_object_to_slide`, `export_deck_markdown`, HTTP `/api/mcp/health|history|undo|redo` endpoints, dark-mode dialog contrast, live health badge, least-privilege token scope checkboxes, and undo/redo buttons inside the MCP Agents UI.
- Replaced concatenated legacy markdown dumps with a single organized, concise technical README.
- Includes all verified Round-2 bug fixes and Studio UX upgrades: Equation Builder fix, real editable PPTX `<c:chart>`/`<a:tbl>`/`<p:timing>` export, deterministic immediate & atomic drag undo, non-blocking toasts, clean single-accent header, `390×844` mobile header fix, Ribbon scroll chevrons & priority order, editable font size combobox, theme-aware color popovers, undo history dropdown, collapsible slide rail, theme-tinted 9-layout picker, and zero Light/Dark WCAG AA contrast failures.

</details>

## License

[MIT](LICENSE). Interface icons are from [Lucide](https://lucide.dev) (ISC License).
