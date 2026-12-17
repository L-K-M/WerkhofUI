# WerkhofUI

> [!IMPORTANT]
> LLM disclosure: This codebase was written with substantial help from large language models: AI coding agents working from the [`AGENTS.md`](AGENTS.md) brief in this repo.

**Latest release:** v<!-- version -->0.1.0<!-- /version --> · [Download](https://github.com/L-K-M/WerkhofUI/releases/latest)

Werkhof UI provides controls for HTML, Svelte 5 and React 18 or 19. The [interactive example](demo/index.html) exercises a file form, action menu and confirmation dialog.

## Build and consume

Use the Node version in .nvmrc. Run these commands from the repository root.

```sh
npm ci
scripts/build.sh --clean
npx playwright install chromium firefox webkit
npm run test:browser
npm pack
```

Serve dist/ over HTTP to open the example. Keep the package private. Copy the packed archive into a consumer’s vendor directory, install it with npm or pnpm and commit the resulting lockfile. Copy vendor before the dependency install in container builds. Use the same archive across consumers. Roll back the archive and lockfile together.

## Design decision

The initial Svelte brief now includes other renderers. Standard controls stay in the light DOM so forms work before hydration, labels target real inputs and native events carry values. The CSS and small ES modules work without a framework. React and Svelte remain optional peers. Host applications supply translations, routing, icons, data and validation rules.

- For static pages, copy dist/werkhof.css and use wh-button, wh-input, wh-textarea, wh-select, wh-checkbox, wh-radio, wh-progress, wh-callout, wh-card and wh-badge classes on native elements. See demo/index.html. A separate [native stylesheet](static/native.css) is available directly from this repository for pages that already have their own appearance. Add wh-controls to a form or container to opt in. The host's unlayered CSS has priority.
- For React import Button, LinkButton, Input, Select, Option, Checkbox, Field, Card, Badge, Callout, ProgressBar, Spinner, Dropdown, DropdownItem, Dialog, TabGroup, Tab, TabPanel or CopyButton from `@lkmc/werkhof-ui/react`. Button defaults to type button. Set type submit explicitly and use LinkButton for navigation. Use loading for pending actions. Mount a Dialog when open and unmount onClose. Supply onOpened for application-specific focus. Name the safe action with autoFocus when confirming deletion.
- For Svelte import Button, Input or Field from `@lkmc/werkhof-ui/svelte/Button`, replacing the final name as needed. Bind value and element on Input, use busy on Button. Field supplies id, describedBy and invalid to its child snippet. Use styled={false} to preserve existing button or input styles.
- In bundled applications import `@lkmc/werkhof-ui/styles.css` once. Scope --wh-accent, --wh-on-accent, --wh-text, --wh-surface, --wh-border, --wh-edge, --wh-radius, --wh-focus, --wh-success, --wh-warning and --wh-danger to any container. Use data-tone for brand, neutral, success, warning or danger. Use data-appearance for outlined or plain actions.

## Composite controls

Import registerElements and registerIcons from the package root or copy elements.js and menu.js together. Register after the markup has been parsed. Call registerIcons once with a trusted name-to-URL dictionary including question-circle. Give icon-only actions an accessible name. Decorative wh-icon elements are hidden from assistive technology.

- wh-dropdown takes a button with slot="trigger" and sibling buttons with values. Arrow keys, Home, End and Escape navigate. The bubbling, non-cancelable wh-select event carries detail.value. React items use onClick.
- wh-split-panel takes start and end slots, an optional position-in-pixels attribute and a percentage position property. Use orientation="vertical" for stacked panes. Drag the separator or use arrows, Home and End.
- wh-color-picker exposes a value property. Add opacity to include a range input. Listen for bubbling input and change and read the host’s value. Submit that value explicitly when using a native form.

## License

WerkhofUI's own code is released under the [Unlicense](LICENSE).
