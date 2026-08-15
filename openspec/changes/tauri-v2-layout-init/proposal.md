## Why

The project is a fresh Tauri v2 + React scaffold with no application layout. We need to establish the foundational UI shell — sidebar, main content area, and status bar — with a strict dark-theme design system driven by a user-configurable theme file (`.seiri/theme.css`). This creates the architectural base that all future features (editor, file navigation, plugins) will build on.

## What Changes

- Replace the default Tauri scaffold UI with a full application shell layout (Sidebar + Main Content + Status Bar).
- Implement a CSS custom-properties-based theme system that reads from `.seiri/theme.css` at runtime.
- Build a Sidebar component with icon-based navigation tabs (Explorer, Search), a file/folder listing body, and a "Current Vault" footer button.
- Build an Explorer panel that reads an `ignore.md` file and hides matching files/folders from the listing.
- Build a Vault Settings modal (triggered from the Sidebar footer) with two tabs: Theme (visual editor for `.seiri/theme.css` rules) and Ignore (text input for `ignore.md` rules).
- Add a Status Bar component fixed below the Main Content area.
- Enforce the "no-line rule": zero borders anywhere; separation via typography, padding, and subtle background-shade variation only.
- Add Tauri v2 Rust commands for filesystem operations: reading/writing `.seiri/theme.css`, reading/writing `ignore.md`, and listing vault directory contents.

## Capabilities

### New Capabilities
- `app-layout`: Core application shell structure (Sidebar, Main Content, Status Bar) and the CSS grid/flexbox architecture.
- `theme-system`: Dynamic theme engine based on CSS custom properties loaded from `.seiri/theme.css`, including runtime read/write via Tauri IPC.
- `explorer`: Sidebar file explorer panel with directory listing and `ignore.md`-based file occlusion.
- `vault-settings`: Modal dialog with Theme editor and Ignore editor tabs, triggered from the Sidebar footer.

### Modified Capabilities
<!-- No existing capabilities to modify — this is a greenfield layout. -->

## Impact

- **Frontend (`src/`)**: Complete replacement of the default `App.tsx` and `App.css` with the new layout system and component tree.
- **Backend (`src-tauri/src/`)**: New Tauri commands for filesystem I/O (`read_theme`, `write_theme`, `read_ignore`, `write_ignore`, `list_directory`).
- **Dependencies**: May add `tauri-plugin-fs` (Rust) for scoped filesystem access. No new frontend npm dependencies required.
- **Configuration files**: New `.seiri/theme.css` default file created on first launch if absent. New `ignore.md` at vault root.
