# Component library

React 19 + TypeScript components with CSS modules. No Tailwind, and no Next.js needed. The Next.js app in `src/app` is only the demo gallery.

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the gallery.

| Folder | What | License |
|---|---|---|
| `packages/ui` | The library, `@local/ui` (placeholder name) | |
| `packages/ui/src/own` | 14 original components, blocks and screens; all in the library | Yours |
| `packages/ui/src/arc` | Arc UI's free set, 139 items; 30 are in the library, the rest are there to copy | MIT, keep `arc/LICENSE` |
| `packages/ui/src/theme/brand.css` | Accent, fonts and corner radius | Yours |

## Install the library in another project

Build a package file here:

```bash
npm run build:ui && npm pack -w @local/ui
```

Then in the other project, with the path to that file:

```bash
npm install /path/to/local-ui-0.1.0.tgz
```

```tsx
import { AgentSteps, Button, TaskBoard } from "@local/ui";
import "@local/ui/styles.css"; // once, at the root
import "@local/ui/fonts.css";  // optional: the brand fonts
```

Set `data-theme="dark"` on `<html>` for dark mode. To change the look in one project, set tokens such as `--link-accent` or `--radius-control` on `:root` after importing the styles. `styles.css` also sets global focus styles and a small page reset (box sizing, body font and colours) that your own rules override.

## Change the library

- **Add an Arc item:** add one `export` line to `packages/ui/src/index.ts`.
- **Rename it:** change `name` in `packages/ui/package.json`, and `@local/ui` in the root `package.json` and `src/app`.
- **Publishing:** `"private": true` blocks accidental publishing to npm. Remove it only when you mean to publish.

## Copy a single piece instead

Copy its folder, `arc/foundation.css` and `theme/brand.css`. An original also needs `own/base.module.css`; an Arc item also needs `arc/lib`, `arc/LICENSE` and any sibling folder it imports. Install the packages it imports.
