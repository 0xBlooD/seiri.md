## 1. Project Setup & Cleanup

- [ ] 1.1 Install project dependencies with `bun install`
- [ ] 1.2 Remove the default scaffold files: delete `src/App.css` content, replace `src/App.tsx` with a minimal shell, remove `src/assets/react.svg`
- [ ] 1.3 Create the directory structure for the new component architecture:
  - `src/components/Sidebar/`
  - `src/components/MainContent/`
  - `src/components/StatusBar/`
  - `src/components/VaultSettings/`
  - `src/hooks/`
  - `src/theme/`

## 2. Theme System — Backend (Rust)

- [ ] 2.1 Add the `glob` crate dependency to `src-tauri/Cargo.toml` for ignore pattern matching
- [ ] 2.2 Create the Tauri command `read_theme` in `src-tauri/src/lib.rs`: accepts a vault root path string, reads `.seiri/theme.css` relative to it, returns the file content as a string (or empty string if not found)
- [ ] 2.3 Create the Tauri command `write_theme`: accepts a vault root path and CSS content string, writes to `.seiri/theme.css` (creating `.seiri/` directory if needed), returns success
- [ ] 2.4 Register `read_theme` and `write_theme` in the `tauri::generate_handler![]` macro and remove the old `greet` command

## 3. Theme System — Frontend

- [ ] 3.1 Create `src/theme/defaults.ts`: export a string constant `DEFAULT_THEME_CSS` containing the default `:root { }` block with all CSS custom properties (use deep blacks `#0a0a0a`, `#0f0f0f`, `#141414`, `#161616` for the four background tiers, off-white text colors, desaturated accents, typography scale, spacing scale)
- [ ] 3.2 Create `src/theme/inject.ts`: export a function `injectThemeCSS(css: string)` that creates or updates a `<style id="seiri-theme">` element in `<head>` with the given CSS content
- [ ] 3.3 Create `src/hooks/useTheme.ts`: custom hook that on mount invokes the `read_theme` Tauri command, falls back to `DEFAULT_THEME_CSS` if empty/missing (and calls `write_theme` to persist the default), calls `injectThemeCSS`, and exposes a `reloadTheme()` function for later use
- [ ] 3.4 Wire `useTheme` into `App.tsx` so the theme loads on app startup before any components render

## 4. App Shell Layout

- [ ] 4.1 Create `src/App.css`: define CSS Grid on `#root` with `grid-template-columns: var(--sidebar-width, 260px) 1fr` and `grid-template-rows: 1fr auto`. Set `height: 100vh`, `overflow: hidden`, and apply `var(--bg-base)` as background. Ensure `html, body, #root` have zero margin/padding. Import a Google Font (e.g., Inter) and set it as default
- [ ] 4.2 Update `src/App.tsx`: render the three-region layout — `<Sidebar />` (grid-row: 1 / -1, grid-column: 1), `<MainContent />` (grid-column: 2, grid-row: 1), `<StatusBar />` (grid-column: 2, grid-row: 2)
- [ ] 4.3 Create `src/components/Sidebar/Sidebar.tsx` and `Sidebar.css`: implement the Sidebar container as a flex column with `background: var(--bg-surface)`. It contains `<IconToolbar />` at top, `<ExplorerPanel />` filling the middle (flex: 1, overflow-y: auto), and `<SidebarFooter />` pinned at bottom. Zero borders anywhere
- [ ] 4.4 Create `src/components/Sidebar/IconToolbar.tsx`: horizontal row of icon buttons (Explorer, Search as SVG icons or unicode). Active icon uses `var(--bg-elevated)` background, inactive uses transparent. No borders — differentiation via background shade and opacity
- [ ] 4.5 Create `src/components/MainContent/MainContent.tsx` and `MainContent.css`: placeholder component with `background: var(--bg-base)`, a centered subtle text "Open a file to start editing", and flex: 1 to fill available space
- [ ] 4.6 Create `src/components/StatusBar/StatusBar.tsx` and `StatusBar.css`: fixed-height bar (~24px) with `background: var(--bg-surface)`, display placeholder text items (line/col info, encoding, file type). Text at `var(--text-muted)` color, small font size. No top border — separation via background shade difference from Main Content

## 5. Sidebar Resize Handle

- [ ] 5.1 Add a 4px-wide invisible div at the right edge of the Sidebar, styled with `cursor: col-resize`, transparent background, and `position: absolute; right: 0; top: 0; bottom: 0`
- [ ] 5.2 Implement mouse drag logic: on `mousedown`, attach `mousemove` and `mouseup` listeners to `document`. On move, compute new width, clamp to min (180px) and max (50% of window), update `--sidebar-width` on the root element
- [ ] 5.3 Persist the sidebar width to `localStorage` on drag end, and restore it on app load (default to 260px)

## 6. Explorer — Backend (Rust)

- [ ] 6.1 Create the Tauri command `read_ignore`: accepts vault root path, reads `ignore.md`, returns content as string (empty if not found)
- [ ] 6.2 Create the Tauri command `write_ignore`: accepts vault root path and content string, writes to `ignore.md`, returns success
- [ ] 6.3 Create the Tauri command `list_directory`: accepts vault root path and a relative directory path. Reads `ignore.md`, parses each non-empty line as a pattern. Reads the directory, filters out entries matching ignore patterns and always filters `.seiri`. Returns a JSON-serializable Vec of structs `{ name: String, entry_type: String ("file"|"directory"), path: String }`
- [ ] 6.4 Register `read_ignore`, `write_ignore`, and `list_directory` in `tauri::generate_handler![]`

## 7. Explorer — Frontend

- [ ] 7.1 Create `src/hooks/useExplorer.ts`: custom hook that invokes `list_directory` for a given path, returns the entries array, an `expandedDirs` state set, a `toggleDir(path)` function, and a `refresh()` function
- [ ] 7.2 Create `src/components/Sidebar/ExplorerPanel.tsx` and co-located CSS: render a recursive tree. Each directory entry is clickable to expand/collapse (fetching children via `list_directory`). Indent children with left padding. File entries are styled differently from directories (icon or font weight). Use `var(--bg-elevated)` for hover states, no borders
- [ ] 7.3 Create `src/hooks/useIgnore.ts`: custom hook that invokes `read_ignore` and `write_ignore`, exposes `ignoreContent`, `saveIgnore(content)`, and a callback to trigger explorer refresh after save

## 8. Vault Settings Modal

- [ ] 8.1 Create `src/components/Sidebar/SidebarFooter.tsx`: render the "Current Vault" button with the vault directory basename. Style with `var(--bg-elevated)` on hover, `var(--text-secondary)` color. On click, open the Vault Settings modal
- [ ] 8.2 Create `src/components/VaultSettings/VaultSettingsModal.tsx` and `VaultSettingsModal.css`: modal overlay with `var(--bg-overlay)` backdrop, centered panel with `var(--bg-elevated)` background, smooth fade-in animation. Close on backdrop click or Escape key. Tab bar at top with "Theme" and "Ignore" labels — active tab uses `var(--bg-surface)` background or bolder font weight, no borders
- [ ] 8.3 Create `src/components/VaultSettings/ThemeTab.tsx`: on mount, invoke `read_theme` and parse the CSS to extract `--property: value;` pairs. Render each property as a labeled row. For color values (detected by `#` prefix or `rgb`/`hsl` prefix), render a native `<input type="color">`. For other values, render a text input. "Save" button serializes all properties back to `:root { ... }` format, calls `write_theme`, then calls `reloadTheme()` from the theme hook
- [ ] 8.4 Create `src/components/VaultSettings/IgnoreTab.tsx`: on mount, load ignore content via `useIgnore`. Render a multi-line `<textarea>` pre-filled with the content. "Save" button calls `saveIgnore()` and triggers explorer refresh

## 9. Vault Context & Wiring

- [ ] 9.1 Create a `VaultContext` (React Context) that resolves the vault root path at startup (via a Tauri command or environment variable) and provides it to all child components
- [ ] 9.2 Wire all Tauri command invocations to use the vault root from `VaultContext`
- [ ] 9.3 Ensure the modal's save actions trigger the appropriate refreshes: Theme save → `reloadTheme()`, Ignore save → explorer `refresh()`

## 10. No-Line Rule Audit & Polish

- [ ] 10.1 Audit every `.css` file in the project: search for `border`, `outline`, `border-top`, `border-bottom`, `border-left`, `border-right` and remove any instances. Ensure all separation is done via background shading, padding, and typography
- [ ] 10.2 Verify the 4 background tiers (`--bg-base`, `--bg-surface`, `--bg-elevated`, `--bg-overlay`) create sufficient visual separation between all regions
- [ ] 10.3 Add subtle CSS transitions (`transition: background-color 150ms ease`) to interactive elements for micro-animation polish
- [ ] 10.4 Test the complete layout: Sidebar full height, Status Bar only under Main Content, resize handle works, theme loads, explorer lists files, modal opens/closes with tabs functional
