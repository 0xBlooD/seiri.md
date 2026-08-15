## Context

The project is a fresh Tauri v2 + React + TypeScript scaffold (see proposal.md — Why). The current codebase contains the default `App.tsx` with a greeting form and `App.css` with demo styles. The Rust backend has a single `greet` command. There is no layout, no theming, and no filesystem interaction beyond the scaffold's opener plugin.

Tech stack: Tauri v2, React 19, TypeScript, Vite 7, Rust. Package manager: bun. Dev port: 1420.

## Goals / Non-Goals

**Goals:**
- Establish the pixel-perfect three-region layout shell (Sidebar, Main Content, Status Bar) using CSS Grid at the root and Flexbox within regions.
- Implement the theme engine: CSS custom properties loaded from `.seiri/theme.css`, with Tauri commands for file I/O and runtime injection.
- Build the Explorer panel with Tauri-backed recursive directory listing and `ignore.md` filtering.
- Build the Vault Settings modal with Theme and Ignore tabs.
- Enforce the "no-line rule" across all components (zero `border` or `outline` properties).

**Non-Goals:**
- Full markdown editor implementation (the Main Content area will be an empty placeholder).
- Advanced file operations (rename, delete, create, move).
- Multi-vault management or vault switching (only the current vault footer button and its settings modal).
- Plugin system or extension architecture.
- Syntax highlighting or code-specific features.

## Decisions

### Decision 1: CSS Grid for root layout, Flexbox for inner regions

**Choice:** Use a single CSS Grid on `#root` with `grid-template-columns: var(--sidebar-width) 1fr` and `grid-template-rows: 1fr auto`. The Sidebar is `grid-row: 1 / -1` (spanning all rows). The Main Content occupies column 2 row 1, and the Status Bar occupies column 2 row 2.

**Rationale:** CSS Grid naturally handles the asymmetric layout where the Sidebar spans the full height while the Status Bar sits only below the Main Content. Flexbox alone would require nesting wrappers to achieve this.

**Alternative considered:** Nested Flexbox layout — rejected because it requires an extra wrapper div and more complex `flex-grow`/`flex-shrink` logic.

### Decision 2: Inject theme CSS as a `<style>` element, not a `<link>`

**Choice:** Read `.seiri/theme.css` content via Tauri IPC, then inject it into a `<style id="seiri-theme">` element in `<head>`. On theme reload, replace the `textContent` of this element.

**Rationale:** A `<link>` element to a local file path cannot be cache-busted reliably across OS webview implementations. Injecting the text content gives us full control over when styles update. It also avoids needing Tauri's asset protocol for a user-editable file outside the bundle.

**Alternative considered:** Using Tauri's asset protocol to serve `.seiri/theme.css` as a URL — rejected because the file lives outside the app bundle (in the vault) and the asset protocol requires explicit scope configuration that changes per vault.

### Decision 3: Theme file format — plain CSS `:root` block

**Choice:** `.seiri/theme.css` will contain a single `:root { }` block with CSS custom properties. The frontend parses this to extract property names and values for the Theme editor, and serializes edits back to this format.

**Rationale:** This is the simplest format that is both machine-readable and human-editable. No YAML/JSON/TOML parsing needed — just regex extraction of `--property: value;` pairs. Users who want to hand-edit the file can do so.

**Alternative considered:** JSON config file — rejected because it adds a serialization layer and cannot be directly consumed as CSS.

### Decision 4: Rust backend commands for all filesystem I/O

**Choice:** Implement five Tauri commands in Rust: `read_theme`, `write_theme`, `read_ignore`, `write_ignore`, `list_directory`. These commands take the vault root path (resolved at app startup) and operate relative to it.

**Rationale:** Tauri v2's security model requires explicit command registration. Using Rust commands (vs. `tauri-plugin-fs`) gives us precise control over path validation and ensures the frontend can only access the vault directory. It also lets us apply ignore filtering server-side in `list_directory`.

**Alternative considered:** `tauri-plugin-fs` with scoped permissions — viable but gives the frontend broader file access than needed, and filtering must happen client-side.

### Decision 5: Ignore filtering applied server-side in `list_directory`

**Choice:** The `list_directory` Rust command reads `ignore.md`, parses each line as a simple name/glob, and excludes matching entries from the returned listing. The `.seiri` directory is hardcoded as always-ignored.

**Rationale:** Applying the filter in Rust avoids sending hidden entries to the frontend only to filter them in JS. It also prevents briefly flashing hidden items in the UI.

**Alternative considered:** Client-side filtering — simpler implementation but leaks hidden filenames to the renderer process and causes a flicker.

### Decision 6: No-border separation via background shade tiers

**Choice:** Define 4 background tiers in the theme as CSS custom properties:
- `--bg-base`: deepest black (e.g., `#0a0a0a`) — Main Content background
- `--bg-surface`: slightly lighter (e.g., `#0f0f0f`) — Sidebar background
- `--bg-elevated`: one step up (e.g., `#161616`) — modal panels, hover states
- `--bg-overlay`: for dimmed backdrop (e.g., `rgba(0,0,0,0.6)`)

Separation between regions comes from the contrast between these tiers, combined with padding. No `border` properties are used anywhere.

**Rationale:** This is how Obsidian and Cursor achieve their "borderless" aesthetic. The human eye detects region boundaries from luminance difference without needing drawn lines. Four tiers provide enough variation for all depth levels.

### Decision 7: Sidebar resize via invisible drag handle

**Choice:** Place a 4px-wide invisible `<div>` along the Sidebar's right edge, styled with `cursor: col-resize`. On drag, update the `--sidebar-width` CSS custom property. Persist the width to localStorage.

**Rationale:** Avoids a visible border/separator while still giving users a clear resize affordance via cursor change. Persisting to localStorage ensures the width survives page reloads.

### Decision 8: Component architecture — flat, co-located

**Choice:** Organize React components in `src/components/` with flat structure:
```
src/
  components/
    Sidebar/
      Sidebar.tsx
      Sidebar.css
      IconToolbar.tsx
      ExplorerPanel.tsx
      SidebarFooter.tsx
    MainContent/
      MainContent.tsx
      MainContent.css
    StatusBar/
      StatusBar.tsx
      StatusBar.css
    VaultSettings/
      VaultSettingsModal.tsx
      VaultSettingsModal.css
      ThemeTab.tsx
      IgnoreTab.tsx
  hooks/
    useTheme.ts
    useExplorer.ts
    useIgnore.ts
  App.tsx
  App.css
  theme/
    defaults.ts       # Default CSS custom properties
    inject.ts         # Style injection logic
```

**Rationale:** Grouping by feature (Sidebar, VaultSettings) keeps related code close. Co-located `.css` files avoid a monolithic stylesheet. Custom hooks encapsulate Tauri IPC logic.

### Decision 9: Vault root resolution

**Choice:** At startup, the app determines the vault root from the current working directory (or a CLI argument passed to the Tauri process). This is stored in React context (`VaultContext`) and passed to all Tauri commands. For this initial change, the vault root is simply the directory from which the Tauri app is launched.

**Rationale:** Keeps the initial implementation simple. The "Current Vault" button in the footer will display the vault name (directory basename) but vault switching is a non-goal.

## Risks / Trade-offs

- **[Risk] Webview CSS custom property performance**: Injecting a large `:root` block and replacing it at runtime could cause a full style recalculation. → **Mitigation**: Keep the property count small (<50 properties) for the initial theme. Profile in WebKit/WebView2 if sluggish.

- **[Risk] Ignore pattern complexity**: Simple line-by-line name matching may be insufficient for users expecting glob or regex support. → **Mitigation**: Start with exact name and basic glob matching (using Rust's `glob` crate). Document supported patterns.

- **[Risk] Cross-platform path handling**: `.seiri/theme.css` and `ignore.md` paths must work on Windows (backslash) and macOS/Linux (forward slash). → **Mitigation**: Use Rust's `std::path::PathBuf` for all path construction. Never hardcode separators.

- **[Trade-off] Server-side ignore filtering**: Means the frontend cannot show a "hidden files" toggle without a new command variant. → **Accepted**: A toggle is a non-goal for this change.
