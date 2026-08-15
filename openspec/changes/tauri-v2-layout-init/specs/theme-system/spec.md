## Purpose

Provides a dynamic theme engine where all application styling derives from CSS custom properties defined in a user-editable `.seiri/theme.css` file, loaded at runtime.

## ADDED Requirements

### Requirement: Theme file as single source of truth
All visual styling (colors, spacing, typography, opacity) in the application SHALL be driven by CSS custom properties. The values of these properties SHALL be read from the file `.seiri/theme.css` located relative to the current vault root.

#### Scenario: Application reads theme on startup
- **WHEN** the application starts and a `.seiri/theme.css` file exists in the vault
- **THEN** the CSS custom properties defined in that file are loaded and applied to the entire application UI

#### Scenario: Theme file missing on startup
- **WHEN** the application starts and no `.seiri/theme.css` file exists
- **THEN** the application creates `.seiri/theme.css` with default dark-theme values and applies them

### Requirement: Dark theme defaults
The default theme values SHALL use deep, light-absorbing black tones for backgrounds (e.g., `#0a0a0a`, `#0f0f0f`, `#141414`), with high-contrast but low-saturation foreground colors for text and icons.

#### Scenario: Default theme appearance
- **WHEN** the application launches with a freshly generated default theme
- **THEN** the background colors are near-pure black, text is high-contrast off-white, and accent colors are desaturated

### Requirement: Runtime theme reload
The application SHALL support reloading the theme from `.seiri/theme.css` without restarting the application. When the theme file is written (e.g., via the Vault Settings modal), the new values SHALL take effect immediately.

#### Scenario: Theme updated via settings
- **WHEN** the user saves changes in the Theme editor tab of Vault Settings
- **THEN** the new CSS custom property values are written to `.seiri/theme.css` and applied to the UI without requiring an application restart

### Requirement: Tauri IPC for theme file I/O
The backend SHALL expose Tauri commands to read the contents of `.seiri/theme.css` and to write new contents to `.seiri/theme.css`.

#### Scenario: Frontend reads theme file
- **WHEN** the frontend invokes the read-theme command
- **THEN** the backend returns the raw text content of `.seiri/theme.css`

#### Scenario: Frontend writes theme file
- **WHEN** the frontend invokes the write-theme command with new CSS content
- **THEN** the backend writes the content to `.seiri/theme.css` and returns success
