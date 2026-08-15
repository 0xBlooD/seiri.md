## Purpose

Provides a file explorer panel within the Sidebar that lists the vault's directory contents and hides entries matching patterns defined in an `ignore.md` file.

## ADDED Requirements

### Requirement: Directory listing display
The Explorer panel SHALL display the files and directories of the current vault root as a hierarchical tree. Directories SHALL be expandable/collapsible. The listing SHALL update when the vault contents change.

#### Scenario: Vault directory is listed
- **WHEN** the Explorer panel is active in the Sidebar
- **THEN** all files and directories at the vault root are displayed in a tree structure

#### Scenario: Directory expand/collapse
- **WHEN** the user clicks on a directory entry in the Explorer
- **THEN** the directory expands to show its children, or collapses if already expanded

### Requirement: Ignore-based file occlusion
The Explorer SHALL read the `ignore.md` file at the vault root. Any file or directory whose name or path matches an entry listed in `ignore.md` SHALL be hidden from the Explorer listing. The `.seiri` directory SHALL always be hidden regardless of `ignore.md` content.

#### Scenario: File hidden by ignore rule
- **WHEN** `ignore.md` contains the entry `node_modules` and the vault root contains a `node_modules` directory
- **THEN** the `node_modules` directory does not appear in the Explorer listing

#### Scenario: Ignore file missing
- **WHEN** no `ignore.md` file exists in the vault root
- **THEN** all files and directories are shown (except `.seiri` which is always hidden)

#### Scenario: Ignore file updated
- **WHEN** the user updates the ignore list via the Vault Settings Ignore tab
- **THEN** the Explorer listing refreshes and newly-matching entries are hidden

### Requirement: Tauri IPC for directory listing
The backend SHALL expose a Tauri command that accepts a directory path and returns a structured list of its children (name, type, path). The listing SHALL respect the ignore rules.

#### Scenario: Frontend requests directory listing
- **WHEN** the frontend invokes the list-directory command with a path
- **THEN** the backend returns a JSON array of entries with name, type (file or directory), and relative path

### Requirement: Tauri IPC for ignore file I/O
The backend SHALL expose commands to read and write `ignore.md` at the vault root.

#### Scenario: Frontend reads ignore file
- **WHEN** the frontend invokes the read-ignore command
- **THEN** the backend returns the raw text content of `ignore.md`, or an empty string if the file does not exist

#### Scenario: Frontend writes ignore file
- **WHEN** the frontend invokes the write-ignore command with new content
- **THEN** the backend writes the content to `ignore.md` and returns success
