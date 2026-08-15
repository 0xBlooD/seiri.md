## Purpose

Defines the core application shell — the spatial layout of Sidebar, Main Content, and Status Bar — and how these regions behave across window states.

## ADDED Requirements

### Requirement: Three-region shell layout
The application window SHALL render exactly three top-level regions: a Sidebar on the left, a Main Content area to its right, and a Status Bar at the bottom of the Main Content area. The Sidebar SHALL span the full height of the window (from top to bottom edge). The Status Bar SHALL span only the width of the Main Content area.

#### Scenario: Initial window render
- **WHEN** the application window opens
- **THEN** the Sidebar is visible on the left spanning full window height, the Main Content area fills the remaining horizontal space, and the Status Bar is visible below the Main Content area

### Requirement: Sidebar structure
The Sidebar SHALL contain three vertically stacked sections: a horizontal icon toolbar at the top, a scrollable body panel in the middle, and a "Current Vault" button fixed at the bottom.

#### Scenario: Sidebar sections visible
- **WHEN** the user views the Sidebar
- **THEN** the icon toolbar appears at the top, the body panel fills the vertical middle, and the "Current Vault" button is pinned at the bottom

### Requirement: No-border separation rule
The application SHALL NOT use CSS `border`, `border-top`, `border-bottom`, `border-left`, `border-right`, or `outline` properties to visually separate any layout regions or components. Visual separation SHALL be achieved exclusively through differences in background color/shade, padding, margin, and typography (font size, weight, opacity).

#### Scenario: No borders present in layout
- **WHEN** the application renders any component
- **THEN** no visible border lines separate layout regions; separation is achieved through background shade variation, spacing, and typographic contrast

### Requirement: Sidebar resizability
The Sidebar SHALL have a draggable edge on its right side that allows the user to resize its width. The resize handle SHALL NOT render as a visible border line.

#### Scenario: User resizes Sidebar
- **WHEN** the user drags the right edge of the Sidebar horizontally
- **THEN** the Sidebar width changes proportionally and the Main Content area adjusts to fill the remaining space

#### Scenario: Minimum width constraint
- **WHEN** the user drags the Sidebar edge below the minimum width
- **THEN** the Sidebar width stops decreasing and does not collapse below the minimum

### Requirement: Status Bar content area
The Status Bar SHALL display contextual information about the current state (e.g., cursor position, file type, encoding). It SHALL be fixed to the bottom of the Main Content area, not the bottom of the window.

#### Scenario: Status Bar positioning
- **WHEN** the window is resized
- **THEN** the Status Bar remains fixed at the bottom of the Main Content area, while the Sidebar extends past it to the window bottom edge
