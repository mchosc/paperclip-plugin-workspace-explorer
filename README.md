# Workspace Explorer Plugin for Paperclip

Browse files, view diffs, and inspect agent workspaces with multi-language syntax highlighting and git integration for [Paperclip](https://github.com/paperclipai/paperclip).

## What it does

Adds a file browser to project and agent detail pages so you can visually inspect what agents are doing in their workspaces — without SSH-ing into containers.

## Features

- **File tree** with expand/collapse, search, and smart filtering (.git, node_modules hidden by default)
- **Multi-language syntax highlighting** — 15 languages via CodeMirror (JS/TS, Python, JSON, HTML, CSS, Markdown, YAML, Rust, C++, Java, XML, SQL, Shell, Go, PHP)
- **Git integration** — status indicators (modified/added/deleted), branch display, inline diff viewer
- **Image preview** — renders PNG/JPG/SVG/etc inline
- **Binary/size protection** — detects binary files, enforces configurable file size limit
- **Code editing** — CodeMirror editor with Cmd+S save
- **Agent home directories** — browse any agent's workspace files
- **Responsive layout** — two-pane desktop, single-pane mobile

## UI Slots

- **Explorer** tab on project detail pages
- **Workspaces** tab on agent detail pages (shows agent home + lead project workspaces)
- **Explorer** link in project sidebar

## Installation

```bash
cd /path/to/paperclip/.paperclip/plugins
npm install @animusystems/paperclip-plugin-workspace-explorer
```

## Configuration

| Setting | Default | Description |
| --- | --- | --- |
| `showFilesInSidebar` | `true` | Show Explorer link in project sidebar |
| `maxFileSizeBytes` | `1048576` (1MB) | Files larger than this show "too large" |
| `defaultIgnorePatterns` | `true` | Hide .git, node_modules, etc. by default |

## Required capabilities

```
projects.read, project.workspaces.read, agents.read,
plugin.state.read, plugin.state.write,
ui.sidebar.register, ui.detailTab.register
```

## License

MIT
