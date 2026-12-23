# Sprintline

![Sprintline hero](assets/hero.svg)

**Plan at sprint speed.** A local-first issue & project studio — board, triage,
list, insights and roadmap, with dependencies, checklists, saved views and
bulk actions, in **one HTML file**. No server, no account, no tracking, no bill.

![Sprintline logo](assets/logo.svg)

## Why Sprintline

Hosted trackers are powerful but rent you your own backlog: seats, sync,
notifications and integrations all live on someone else's server. Sprintline
keeps the parts teams actually feel every day — a fast board, a ruthless
triage queue, dependencies you can see, cycle forecasting — and drops the
rent. It works on a plane, in a café, or in an air-gapped room.

## Quick start (30 seconds)

1. Download or clone this repository.
2. Open `index.html` in any modern browser (double-click works; any static host works too).
3. Press **N** to create an issue, drag cards between columns, click any card
   to edit it, add a checklist, mark what blocks it, and comment.
4. Press **Ctrl/⌘+K** for the command palette, **T** for triage, **Ctrl/⌘+Z** to undo.

## Features

### Plan
- Drag-and-drop board (Todo / In Progress / In Review / Done) with **WIP limits** per column — over-limit columns get a red outline
- **Triage queue**: urgent, overdue, unassigned or blocked issues in one ruthless list; "triage zero" when clear
- **Dependencies**: *blocked by* another issue, blocked badges everywhere, a warning if you close blocked work
- **Checklists** per issue (`[x]` lines) with progress on the card
- Projects with goals, cycles with dates, estimates, due dates, labels, assignees, priorities
- **Roadmap** per project with progress and next item

### Execute
- **Bulk actions** in list view: select many, set status / archive / delete at once
- **Saved views**: capture filters + sort + project + view, re-apply in one click
- **Command palette** (Ctrl/⌘+K): jump to issues, projects and actions by typing
- Archive done issues (and unarchive), duplicate issues, full activity history per issue
- **Undo** (Ctrl/⌘+Z) for moves, deletes, bulk edits, imports and resets
- Comments, search across titles/descriptions/labels/checklists, 5 sort modes, 4 filters

### Measure
- **Insights**: breakdowns by status / priority / workload / project, throughput
- **Cycle forecast**: points remaining, days left, points/day needed to finish on time
- Average time-to-done and stale-issue detection (>7 days untouched)
- **Risk radar**: every open issue scored 0–100 (priority, overdue/due-soon,
  blocked, blocks-others, unassigned, staleness, size) with plain-language
  reasons; triage is sorted by risk and cards carry a risk badge
- **Critical path**: the longest dependency chain by points, plus
  **near-duplicate title detection** (token similarity)
- **Cycle burndown** chart (actual vs ideal pace) rebuilt from completion history

### Own your data
- JSON import/export (versioned wrapper, sanitised, size-capped,
  confirm-before-replace; older plain exports still import), CSV export of
  the filtered view and **CSV import** (`title,status,priority,project,
  assignee,labels,estimate,due` — quoted fields, undoable)
- **Installable PWA**: `manifest.webmanifest` + `sw.js` service worker cache
  the shell for offline use when served over http(s); opening the file
  directly still works without it
- Keyboard-first: `N` new · `/` search · `B/L/I/T/R` views · `J/K` move between cards · `Ctrl/⌘+K` palette · `Ctrl/⌘+Z` undo · `Esc` close
- Mobile: content first, navigation behind an accessible ☰ Menu toggle
- Responsive, accessible (skip link, ARIA labels, focus rings, reduced-motion support)

## Architecture

State is a single object (`projects`, `cycle`, `issues`, `savedViews`, `wip`)
— dependency cycles are refused in the editor and broken on import, and
deleting a blocker clears dangling references instead of leaving issues
blocked forever.
persisted to `localStorage` under `sprintline.v1`. Rendering is vanilla DOM
with escaped interpolation; drag-and-drop uses the native HTML5 API. Every
load and import runs through `normalizeState()`, so old or hostile data is
repaired instead of trusted. Undo keeps up to 30 JSON snapshots in memory.

## Security & privacy

- **Local-first by construction:** no network calls, no analytics, no cookies, no account. A strict Content-Security-Policy (`connect-src 'none'`) is baked into the page.
- **Untrusted input is sanitised:** imported JSON (and anything found in `localStorage`) passes through a normaliser that whitelists enums, validates ids/colours/dates, caps sizes and drops unknown fields — a crafted export cannot inject markup or script.
- **CSV exports neutralise spreadsheet formulas** (cells starting with `=`, `+`, `-`, `@` are quoted defensively).
- All user text is HTML-escaped before rendering; links in previews only allow `http(s)`.
- Your data lives in `localStorage` (~5 MB typical quota). If storage fills up the app warns you — export a JSON backup regularly. Clearing browser site data deletes the workspace.

## Testing

```bash
node tests/test.mjs
```

Dependency-free: the suite loads the real app script in a DOM stub and exercises the actual logic (not just string matching), checks every asset exists and is a valid PNG with the right dimensions, and scans the shipped files for personal data / credential patterns.

## Parity & honest limits

See [docs/PARITY_AND_LIMITS.md](docs/PARITY_AND_LIMITS.md) for a capability-by-capability comparison with the hosted category leaders, the complaint fixes shipped in this version, and what this tool deliberately does not do.

## Contributing

Issues and pull requests welcome. Keep the constraints: one self-contained `index.html`, no build step, no dependencies, no network, original branding only. Add a test for every behaviour change.

## Licence

MIT — free to use, modify and redistribute. See [LICENSE](LICENSE).
