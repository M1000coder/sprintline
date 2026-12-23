# Sprintline — parity & limits

An original, local-first issue tracker inspired by the category. It is not
affiliated with any existing product and copies no branding, assets or code.

| Capability | Sprintline | Typical hosted tracker |
|---|---|---|
| Board / list / insights / roadmap | ✅ | ✅ |
| Triage queue (urgent/overdue/unassigned/blocked) | ✅ | ✅ (paid tiers) |
| Dependencies (blocked-by) + warnings | ✅ | ✅ |
| Checklists / sub-tasks with progress | ✅ | ✅ |
| Saved views, command palette, bulk actions | ✅ | ✅ |
| WIP limits, cycle forecast, stale detection | ✅ | ⚠️ partial |
| Risk scoring with reasons, risk-sorted triage | ✅ | ⚠️ paid add-ons |
| Critical path + duplicate detection + burndown | ✅ | ⚠️ partial |
| CSV import (round-trips the CSV export) | ✅ | ✅ |
| Installable offline PWA (manifest + service worker) | ✅ | ❌ |
| Undo, archive, duplicate, activity history | ✅ | ⚠️ partial |
| Comments | ✅ local | ✅ realtime |
| Import/export JSON + CSV | ✅ | ✅ |
| Multi-user realtime sync, permissions | ❌ single browser | ✅ |
| Notifications, integrations, API, git linking | ❌ | ✅ |
| Attachments | ❌ | ✅ |
| Works offline, zero cost, private by default | ✅ | ❌ |

## Complaint fixes shipped in this version

- "No triage / everything looks equally important" → triage queue + badges.
- "Can't see what's blocked" → blocked-by dependencies with warnings.
- "No sub-tasks" → per-issue checklists with card progress.
- "Re-filtering all day" → saved views + command palette.
- "Editing one by one" → bulk status/archive/delete.
- "Deleted by accident" → undo everywhere, archive instead of delete.
- "Board overload is invisible" → WIP limits + cycle forecast.
- "Everything is urgent, nothing is prioritised" → risk radar with reasons.
- "Dependencies can deadlock / block forever" → cycle refusal + dangling cleanup.
- "Mobile shows the sidebar, not my work" → content-first layout, ☰ menu.
- "Hero banner text was unreadable" → cropped art, readable overlay.
- "Import could break/exploit the app" → sanitised, capped, confirmed imports;
  CSV formula-injection defence; strict CSP.

## Honest limits

- Single-user, single-browser: no accounts, sync, permissions, notifications.
- Data lives in `localStorage` (~5 MB typical quota); export JSON for backups.
- No attachments, automations, or external integrations — by design.
- Dependencies are one blocker per issue (chains and critical path are computed
  over them), not a many-to-many graph.
- Risk score is a transparent heuristic, not a prediction model.
- The service worker needs http(s) hosting; `file://` use stays fully functional
  but without the offline cache/install prompt.
