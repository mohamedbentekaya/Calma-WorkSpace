# Calma WorkSpace Design

This guide describes the interface that exists today. The product should feel calm, focused, and trustworthy.

## Base and layout

- Font stack: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Text sizes: `--text-xs` 0.75rem, `--text-sm` 0.875rem, `--text-base` 1rem, `--text-lg` 1.125rem, `--text-xl` 1.5rem, `--text-2xl` 2rem.
- Spacing: `--space-1` 0.25rem, `--space-2` 0.5rem, `--space-3` 0.75rem, `--space-4` 1rem, `--space-6` 1.5rem, `--space-8` 2rem, `--space-12` 3rem.
- Radius: `--radius-sm` 0.25rem, `--radius-md` 0.5rem, `--radius-lg` 0.75rem, `--radius-pill` 999px.
- Shadow: `--shadow-soft: 0 2px 8px rgb(35 51 55 / 7%)`.

## Colors

- Page: `--color-page` `#f5f7f6`
- Surface: `--color-surface` `#ffffff`
- Soft surface: `--color-surface-soft` `#edf2f1`
- Main text: `--color-text` `#233337`
- Muted text: `--color-text-muted` `#526267`
- Border: `--color-border` `#d3dddc`
- Primary: `--color-primary` `#155765`
- Primary hover: `--color-primary-hover` `#104955`
- Focus: `--color-focus` `#14758a`
- Danger: `--color-danger` `#a52e32`
- Danger soft: `--color-danger-soft` `#fff1ef`
- Success: `--color-success` `#176b46`

## Chair states

- Available: `--chair-available` `#26734d`
- Reserved: `--chair-reserved` `#b2383b`
- Running now: `--chair-running` `#e9bd4c`

Green, red, and yellow are reserved for status only. Never use these colors for decoration or general emphasis.

Every chair state also needs a second signal besides color, such as the chair label, a clear legend item, text, an icon, or a pattern.

## Components and class names

### App shell

Use `.app-shell` for the full page. The header uses `.app-shell__header`, brand `.app-shell__brand`, primary navigation `.app-shell__nav` and `.app-shell__nav-link`, account area `.app-shell__account`, and content area `.app-shell__main`.

Use `.skip-link` for keyboard access to the main content. Use `.is-active` for the active navigation link.

### Page header

Use `<PageHeader>` with `.page-header`, `.page-header__copy`, and `.page-header__action`. The title is an `h1`, optional description is muted, and an optional action sits beside or below the copy.

### Buttons

Use `.button` for links and buttons. Minimum touch height is 2.75rem.

- Primary: `.button--primary`
- Secondary: `.button--secondary`
- Danger: `.button--danger`

Disabled buttons use reduced opacity. Icons use `.ui-icon`.

### Form fields and errors

Use `.auth-form` or a feature form, plus `.form-field` around each label and control. Use `.field-control`, or the existing input and select styles, for controls.

Use `.form-error` for one error and `.form-error-list` for validation details. `.form-error--global` gives an error a soft danger panel. Keep errors near the form and control that caused them.

### Table and stacked rows

Use `.table-scroll` around `.data-table`. Headers use `.data-table th`; cells use `.data-table td`.

On narrow screens, room tables use `.room-list .data-table` as stacked rows. Labels come from `data-label`, and the room name is shown as a heading-like full row.

### Badge

Use `.badge` with a status variant:

- Active: `.badge--active`
- Inactive: `.badge--inactive`

The dot is secondary; the text "Active" or "Inactive" must remain visible.

### Back link

Use `.back-link` with a back icon. It provides a calm text-style navigation action and a soft hover background.

### Action tile

Use `.action-tile` inside `.dashboard-tiles` for a dashboard action. It is a bordered surface with title and short description.

### Panel

Use `.auth-panel` for login, registration, and the manager room form panel. It is a white bordered surface with `--radius-lg` and `--shadow-soft`.

Use `.panel`-style surfaces sparingly; use `.auth-panel` or existing room/list classes rather than creating cards inside cards.

### Empty and loading states

Use `.state-message` or `.empty-state` for non-table states. Loading messages use `.state-message--loading`, centered in a bordered soft panel.

### Hero

Use `.home-hero` for the home introduction. `.home-actions` holds the register and login actions. `.home-steps`, `.steps-list`, and `.step-number` show the simple process. `.home-bookings` and `.booking-list` show the available purposes. `.home-footer` closes the page.

The home hero is left-aligned and direct; it is not a large decorative marketing banner.

## Rules for new pages

- Reuse existing classes first. Add names only when the existing components do not fit.
- Add styles only in the lane's own component files or in the lane-owned CSS area. Shared file changes need STOP B approval.
- Use plain CSS and class names. Do not add a UI library or new package.
- A restyle never changes logic, props, hooks, API calls, or routes.
