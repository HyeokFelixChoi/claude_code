# Notes

## Decisions
- Arc's free items are copied unchanged from its public registry (December 2026). Nothing from Arc Pro is in this repo.
- Originals are written from the general idea only. Don't open Arc Pro source or trace its previews when adding more.
- Originals use their own names, layouts and APIs.
- The shadcn CLI needs `ui.shadcn.com`, which the cloud environment blocks. Files were fetched from `https://uiarc.dev/r/<name>.json` instead.

- `packages/ui` is a standalone React library: the originals plus 30 Arc basics. Checked in a Vite app without Next.js.
- The library is private with a placeholder name until the owner chooses to publish.

## Done: originals
- AI: agent-steps, tool-run, context-meter, voice-note, source-list, model-cost, code-change
- Data: sheet-grid, conversion-steps
- Blocks: chat-panel, decision-queue, member-list
- App blocks: app-nav, key-manager, billing-summary, alert-preferences, two-step-setup, csv-import
- Screens: agent-workspace, task-board

## Next, in suggested order
1. AI: prompt box with attachments, model picker, answer feedback, image generation frame, prompt library, evaluation results
2. App blocks: profile settings, plan picker, activity log, onboarding checklist, webhooks, support widget
3. Charts: radar, sankey, sunburst, retention table, revenue waterfall, live stream
4. Screens: inbox, contacts, invoice editor, product listing, analytics overview
5. Showpiece motion: only the ones a real page needs

## Known gaps
- The gallery shows a sample of the Arc set live; the rest is listed with links to its docs.
- voice-note: only the permission-denied path was tested, not a real recording.
- two-step-setup takes a QR image from your app; it doesn't generate one.
- csv-import reads comma-separated files only, not semicolon or tab.
