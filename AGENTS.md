# AGENTS.md - cinetixx-manager

Guidance for AI coding agents (Cursor, Claude Code, etc.) working in this
repository.

## Stack

- Angular 22.2 SPA, bootstrapped from `src/main.ts`. Node `^22.22.3` or `^24.15.0`. CI installs Node 24.22.3.
- UI primitives come from the published NPM package
  `@cinetixx/cinetixx-ui` (source of truth for components, directives, pipes,
  services, validators, tokens and interfaces used across the app).

## Using @cinetixx/cinetixx-ui

Before proposing UI code that uses a Cinetixx symbol, consult the AI docs
bundled with the installed package:

- `node_modules/@cinetixx/cinetixx-ui/AGENTS.md` - master index grouped by
  category.
- `node_modules/@cinetixx/cinetixx-ui/ai-docs/INDEX.md` - flat index of all
  docs.
- `node_modules/@cinetixx/cinetixx-ui/ai-docs/<kind>.<name>.md` - per-symbol
  doc with selector, module, inputs, outputs, content/view queries, public
  methods and usage snippet.
- `node_modules/@cinetixx/cinetixx-ui/ai-docs/by-category/<kind>s.md` -
  per-category listings.

File naming: `ai-docs/<kind>.<kebab-name>.md`, e.g.
`ai-docs/component.modal.md`, `ai-docs/pipe.translate.md`,
`ai-docs/service.notification.md`.

### Rules

- Use selectors, module names, input/output names, aliases and types **exactly
  as documented** in the matching `ai-docs/*.md` file.
- Import from the package root: `import { X } from '@cinetixx/cinetixx-ui';`.
  Do not deep-import from internal paths.
- When a component is used, import the Angular module listed in the doc's
  frontmatter (`module:`) in the feature module.
- Honor `required` inputs - treat them as mandatory.
- Many `ai-docs/*.md` files end with a `## Real-world usage` section: how
  cinetixx-admin and cinetixx-manager use the symbol today (common inputs,
  form binding, layout, conventions). Follow those conventions when adding a
  new usage, and pick the documented common pattern over a rare one.
- Prefer existing Cinetixx components over hand-rolled equivalents when a
  matching selector exists.
- For the root app module, bootstrap `CinetixxUiLibModule.forRoot({ ... })` as
  shown in `AGENTS.md` (`## Bootstrap`).

### Abstract base classes

Classes under `ai-docs/abstract.*.md` (e.g. `AbstractBaseComponent`,
`AbstractBaseForm`, `AbstractBaseTable`) are not meant to be instantiated.
Extend them in app-level components; the doc lists inherited inputs/outputs
and public methods.

### Screens from Figma

When a task links a Figma frame or node (a `figma.com/design/...` URL), follow
"Building a screen from Figma" in `node_modules/@cinetixx/cinetixx-ui/AGENTS.md`
step by step before writing any markup. It is the one source for how to read
the frame, use the Code Connect snippets, record gaps and decide when the
screen is done. It needs `@cinetixx/cinetixx-ui` 0.33.56 or newer: in an
older install that section is incomplete, so say so and ask to bump it.

Rules for this app on top of that checklist:

- A Figma element with no `cx-*` counterpart is built from the closest
  library component. Do not add a one-off shared component in this app; new
  components belong in `cinetixx-ui`.
- Run the app with the API the task allows (`yarn start:local` or the dev
  API) to compare the screens; when the backend has no endpoint yet, use a
  local mock service that is easy to swap for REST.

### Loading and cancel

Cancel belongs on a read whose inputs the user can still change (search, filters, date, cinema, page, sort). A fixed read (route id, `getOne`, `getAll` filtered on the client) and any write do not get a cancel button. A background refresh stays silent. No overlay, no cancel.

Tables cancel through `AbstractBaseTable` and `cx-table`. Every other screen uses `CancelScope` and `<cx-loader [cxCancelScope]="scope">`.

`cx-loader` is an overlay, not a layout parent. The flex or grid container stays where it is, and its cards stay its direct children. Moving a `d-flex flex-wrap` block inside the loader, or moving the cards inside the loader so the loader is the only flex item, stacks the grid into one column. Keep the existing skeleton. Place the loader as a sibling, `position: absolute; inset: 0`, on a `position: relative` parent. While idle the loader host carries `pointer-events-none`, so the content stays clickable; bind it to `!scope.isLoading() && !scope.isCancelled()` so the cancel button and the "Search cancelled" panel take clicks. Do not reach into the loader with `::ng-deep`.

The search field and the search button stay disabled for the whole load.

### Local Angular + backend .NET (`localhost:5001`)

- Run `yarn start:local` (`ng serve --configuration=local --port 4300`) to use
  `src/environments/environment.local.ts`: REST + SignalR → `http://localhost:5001`, Manager SPA
  → `http://localhost:4300`, link do Admin → `http://localhost:4200` gdy oba fronty lokalnie.
- Details: **`README.md`** → „Lokalny backend API”.

### When the doc is missing or stale

If a public symbol is not documented, either it is not part of the public API
(do not use it), or the library's doc generator needs to be re-run in the
`cinetixx-ui` repo (`yarn ai-docs:generate`).
