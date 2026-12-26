# Component library

React 19 + TypeScript components with CSS modules. No Tailwind.

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the gallery.

| Folder | What | License |
|---|---|---|
| `src/components/own` | Original components, blocks and screens | Yours |
| `src/components/arc` | Arc UI's free set: 124 components, 15 blocks | MIT, keep `arc/LICENSE` |
| `src/theme/brand.css` | Accent, fonts and corner radius | Yours |

## Use a piece in another project

1. Install the packages: `npm i motion lucide-react`. Many Arc items also need `@hugeicons/react @hugeicons/core-free-icons` or a `@radix-ui` package; check the imports at the top of the file.
2. Copy `src/components/arc/foundation.css` and `src/theme/brand.css`, and import them once at the root, in that order.
3. For an **original**, copy its folder from `own/` plus `own/base.module.css`, keeping them side by side. `agent-workspace` also needs `agent-steps`, `chat-panel`, `context-meter` and `decision-queue`.
4. For an **Arc** item, copy its folder plus `arc/lib` and `arc/LICENSE`, and any sibling folder it imports.

The brand fonts come from `@fontsource-variable/bricolage-grotesque` and `@fontsource-variable/instrument-sans`. Set `data-theme="dark"` on `<html>` for dark mode.

To restyle everything, edit `src/theme/brand.css` rather than the files in `arc/`.
