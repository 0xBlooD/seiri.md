## Purpose

Provides a modal dialog for vault-level settings, accessible from the Sidebar footer, with tabs for theme customization and ignore-rule management.

## ADDED Requirements

### Requirement: Modal triggered from Sidebar footer
The Vault Settings modal SHALL open when the user clicks the "Current Vault" button in the Sidebar footer. The modal SHALL render as an overlay centered on the application window with a dimmed backdrop.

#### Scenario: Open Vault Settings
- **WHEN** the user clicks the "Current Vault" button in the Sidebar footer
- **THEN** a modal overlay appears centered on screen with a dimmed backdrop behind it

#### Scenario: Close Vault Settings
- **WHEN** the modal is open and the user clicks outside the modal or presses Escape
- **THEN** the modal closes and the backdrop disappears

### Requirement: Two-tab interface
The modal SHALL contain exactly two tabs: "Theme" and "Ignore". The user SHALL be able to switch between them. The active tab SHALL be visually distinguished without using borders (via background shade or typography weight/opacity).

#### Scenario: Switch between tabs
- **WHEN** the user clicks the "Ignore" tab while "Theme" is active
- **THEN** the modal body displays the Ignore tab content and the "Ignore" tab label is visually active

### Requirement: Theme editor tab
The Theme tab SHALL display the current CSS custom property names and their values from `.seiri/theme.css`. The user SHALL be able to edit values (e.g., color pickers for color properties, text inputs for other values). A "Save" action SHALL write the modified properties back to `.seiri/theme.css` and trigger a runtime theme reload.

#### Scenario: User edits a theme color
- **WHEN** the user changes a color property value in the Theme tab and clicks Save
- **THEN** the new value is written to `.seiri/theme.css` and the application theme updates immediately

### Requirement: Ignore editor tab
The Ignore tab SHALL display a multi-line text input pre-filled with the current contents of `ignore.md`. A "Save" action SHALL write the text content to `ignore.md` and trigger the Explorer to refresh its listing.

#### Scenario: User adds an ignore rule
- **WHEN** the user types a new filename pattern on a new line in the Ignore tab and clicks Save
- **THEN** the content is written to `ignore.md` and matching entries disappear from the Explorer listing
