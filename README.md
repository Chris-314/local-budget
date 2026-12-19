# Budget local

An offline-first personal budget application built with React, TypeScript, Redux Toolkit, and Vite. The production build is a single self-contained HTML file, so the application can run without a server after it has been built.

The interface supports French and English, light and dark themes, configurable categories and transaction types, label rules, CSV/OFX/JSON imports, transaction drag and drop, and local browser persistence.

## Features

- Monthly dashboard with summary cards, expense charts, budget panels, and an operations table.
- Local persistence through browser storage; no account or remote backend is required.
- Add, edit, delete, filter, and drag transactions into category/tag groups.
- Import CSV, OFX, or a complete JSON budget backup.
- Export transactions, rules, categories, and types as a JSON backup.
- Configurable categories, transaction types, colors, and ordered label rules.
- Rule editor with regex validation, drag reordering, draft editing, and impacted-operation preview.
- Main-screen reordering for summary cards and budget category panels; presentation order is persisted locally.
- French/English UI language switch with browser-language detection and saved preference.
- Light/dark theme switch with saved preference and system-theme fallback.

User-defined category, type, tag, and rule labels are stored as entered and are not automatically translated when the interface language changes.

## Requirements

- Node.js with npm.
- A modern browser for the development server or generated HTML file.

## Development

Install dependencies:

```shell
npm install
```

Start the Vite development server:

```shell
npm run dev
```

Run the test suite:

```shell
npm test
```

Run the type-check and production build:

```shell
npm run build
```

The generated application is `dist/index.html`. It contains the bundled JavaScript and CSS and can be opened offline.

## Starter backups

Two generic, empty starter backups are available in [`docs/`](./docs/):

- [`budget-starter-fr.json`](./docs/budget-starter-fr.json): French categories, types, and generic rules.
- [`budget-starter-en.json`](./docs/budget-starter-en.json): English categories, types, and generic rules.

They contain no personal transactions. To use one, open the application, choose **Import**, and select the corresponding JSON file. Importing a backup replaces the current transactions, rules, types, and categories, so export an existing budget first if it needs to be preserved.

## Data and persistence

The application stores the current budget in the browser under `budget-state-v1`. Theme and language preferences are stored separately. The budget state includes:

- Transactions and their manual categorization.
- Configured transaction types and categories.
- Ordered label rules.
- Dashboard presentation order.
- Selected month and selected chart category.

The JSON backup format intentionally contains domain data only: transactions, rules, types, and categories. Presentation preferences are kept in local storage and are not included in exported backups.

## Imports and rules

CSV imports support common French bank formats with semicolon-separated fields, French dates, amount columns, and debit/credit columns. OFX imports read statement transactions and use `FITID` when available for stable IDs.

Label rules are evaluated from top to bottom. The first matching rule wins. Rules can set a display tag, category, and transaction type. Invalid or incomplete rules are rejected when settings are saved.

## Architecture

```text
src/
  components/   React UI components and component styles
  models/       Transaction and settings types
  store/        Redux Toolkit state, actions, selectors, and persistence
  usecases/     Domain logic, parsing, formatting, matching, and validation
  utils/        Browser storage and import helpers
  i18n.tsx      Typed French/English UI dictionary and language context
  theme.tsx     Theme context, persistence, and system-theme fallback
```

The project uses native CSS custom properties for the visual system, container queries for responsive layouts, and `@dnd-kit` for sortable settings, dashboard blocks, and transaction drag and drop. Shared controls such as buttons, toggles, autocomplete inputs, and confirmation dialogs are implemented as reusable React components.

## Safety and backups

All data is local to the browser. Export JSON backups regularly, especially before importing another backup or resetting the budget. The **Reset all** action requires confirmation and clears transactions, custom settings, rules, selected state, and dashboard order while retaining the reserved uncategorized type and category.
