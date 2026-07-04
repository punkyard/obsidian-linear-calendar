# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and this project follows Semantic Versioning.

## [0.3.1] - 2026-07-04

### Fixed
- Lint warnings: `void` return in task callback, `window.requestAnimationFrame` for popout window compatibility (#64)

## [0.3.0] - 2026-07-04

### Added
- Task bars: vault-wide scan of `- [ ]` lines matching configurable tag + Tasks-plugin emoji date → rendered as bordered outline bars on calendar grid (#62)
- Range bars: tasks with both `🛫` (start) and `📅` (due) dates span across columns (#62)
- Task creation modal: type `/` at line start (EditorSuggest) or Command Palette → modal with title, START/DUE date+time pickers, color picker (#62)
- Fenced code blocks skipped during task scan (#62)
- Configurable task tag in settings (default `#lindar`) (#62)
- `endDate` field on `LindarTask` for range rendering (#62)
- Task date priority: `🛫` (start) → `📅` (due) → `⏳` (scheduled) — bar shows on start date when both start and due are present (#62)
- Event modal buttons: Save/Cancel/Delete left-aligned, Open note right-aligned (#62)

## [0.2.2] - 2026-07-03

### Fixed
- Edit modal now reloads event from disk — picks up external note edits to participants, description, etc. (#58 #59)

## [0.2.1] - 2026-07-03

### Added
- Category enable/disable toggle in settings (#56 #57)
- Move up/down arrows to reorder categories in settings (#56 #57)
- Migration: old categories default to enabled (#56)

### Changed
- Categories combobox only shows enabled categories (#56 #57)
- Settings row layout: left [↑][↓][name][color] | right [toggle][trash] (#56 #57)

## [0.2.0] - 2026-07-03

### Added
- Default events folder changed from `yearly-events` to `Lindar/` (#52)
- Open category system with per-color defaults and per-event color override (#53)
- Custom combobox for category selector — click shows all options, type filters, keyboard navigable

### Fixed
- Description read from note body instead of frontmatter — re-opening modal shows saved description (#54 #55)

### Changed
- Breaking: `date`/`endDate` frontmatter renamed to `start`/`end` (legacy fallback kept)
- Breaking: TYPE label renamed to CATEGORY in event modal

## [0.1.12] - 2026-07-03

### Added
- Weekend and Wednesday highlight toggles in settings (#50 #51)

## [0.1.11] - 2026-06-24

### Fixed
- Command name stripped to "Open" — plugin name no longer included per community guidelines (#48 #49)

### Changed
- Quick start step 3 now mentions hotkey as an open method

## [0.1.10] - 2026-06-24

### Added
- Participants auto-wrapped as `[[wikilinks]]` on save, stripped for clean display in modal (#46 #47)
- Command renamed from "Open year view" to "Open Lindar" (#44 #45)

## [0.1.9] - 2026-06-24

### Added
- Open note button in event modal
- cmd+click on calendar event opens note file

### Fixed
- Open note button alignment (grouped right after Delete, not far-right)
- Notes/description field renamed from `notes` to `description` (frontmatter + type)

### Changed
- UI polish: weekend bg visibility, Wednesday highlight, header rounding, mobile labels, hover fix
- Version bumped to 0.1.9 (manifest, package, versions.json)

## [0.1.8] - 2026-06-13

### Fixed
- Replace deprecated `display()` with `ColorComponent.setValue()` (#22 #23)

## [0.1.7] - 2026-06-13

### Added
- Artifact attestation for `styles.css` in release workflow (#20 #21)

## [0.1.6] - 2026-06-13

### Changed
- Default events folder renamed from `linDar-events` to `yearly-events` (#18 #19)

## [0.1.5] - 2026-06-13

### Added
- Assets folder (`hero.png`, `event-details.png`) tracked in git (#9 #10)

### Fixed
- Address review errors and warnings from Obsidian community review (#11 #12 #13 #14 #16)

## [0.1.4] - 2026-06-13

### Changed
- License replaced from GPL-3.0 to MIT (#7 #8)
- Plugin name set to **Lindar** (#5 #6)

## [0.1.3] - 2026-06-13

### Fixed
- Manifest `id` set to `lindar` (#3 #4)
- Plugin `id` renamed from `linear-calendar` to `lindar` (#1 #2)

### Added
- Release workflow (`.github/workflows/release.yml`)

## [0.1.2] - 2026-04-30

### Changed
- Plugin renamed from **linDar** to **Linear Calendar** across all source files, CSS classes, identifiers, assets, and documentation.

## [0.1.1] - 2026-04-23

### Added
- Event metadata schema fields: `event: true`, optional `type`, optional `participants`
- Event modal inputs for free-text `type` and line-based `participants`
- Storage and loading support for `type` and `participants` in frontmatter

### Changed
- Year view create/edit flow now preserves and persists event metadata
- README and contributor notes refined

### Compatibility
- Older event notes without `event`, `type`, or `participants` remain supported
- Notes with `event: false` are intentionally skipped

## [0.1.0] - 2026-04-21

### Added
- Phase 1 scaffold: plugin entry, settings, types, bundling, manifest
- Phase 2 base calendar view: yearly grid, month rows, sticky headers, day offsets
- Phase 3 event creation: click popup, date range, color picker, markdown storage
- Event editing and deletion from calendar
- Multi-day event rendering with cross-month continuity
- Event metadata schema foundations
- UI polish: event bars, year dropdown, color contrast, wheel capture, scroll behavior
