# Options

## Events folder

Events are stored as Markdown notes inside the vault. The **Events notes folder** setting controls where new event notes are created.

Default: `Lindar/`

### `Lindar/` convention

The default `Lindar/` folder sits at your vault root. You can change it to any path — nest it, rename it, point it at an existing folder. All event notes are created inside this folder using the `YYYY-MM-DD-title-slug.md` naming pattern.

### Migration from `yearly-events/`

If you have existing events in `yearly-events/`:

1. Move the folder: `yearly-events/` → `Lindar/` (using your file system or Obsidian file explorer)
2. Update the setting to `Lindar`
3. Reload the calendar

Existing event notes remain fully compatible — only the folder location changes.

## Day highlights

Lindar provides visual highlights for weekends and Wednesdays to help you navigate the calendar at a glance.

### Toggles

Both highlights are enabled by default. You can disable them in **Settings → Community plugins → Lindar**:

| Setting | Default | Description |
|---|---|---|
| Highlight Wednesdays | On | Applies a muted highlight to Wednesday cells |
| Highlight weekends | On | Applies weekend styling to Saturday and Sunday cells |

### Location

- **Settings → Community plugins → Lindar**
- Located after the **Motto** field and before **Expand months to fit events**
