# Docs site

The library's usage docs, built with [Fumadocs](https://fumadocs.dev) on Next.js as a static
export and deployed to GitHub Pages by `.github/workflows/docs.yml`. It is its own Bun project with
its own lockfile, outside the root workspaces: run `bun install` here, not at the root.

- Pages are `content/docs/*.mdx`. The sidebar order and its section labels are `content/docs/meta.json`.
- Link to another page as `/docs/<page>#<heading-slug>`. Next adds the base path.
- Plain fetches do not get the base path. Prefix them with `basePath` from `lib/shared.ts`.
- MDX parses `<` and `{` outside code as JSX. Keep them in code spans or fences.
- The README keeps Requirements, the install command, Quick start and a list of these pages for the
  npm page. Edit them in both places.
- Use the terms in the root `GLOSSARY.md`.
- `bun run build` needs `node` on the PATH. Without it Bun runs Next itself, and the build fails with
  "Node.js subprocess crashed while evaluating loaders".

Fumadocs' APIs may differ from your training data. Check its docs:

- Writing pages: https://fumadocs.dev/docs/next/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/next/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/next/guides/customize-ui.md
- Theme and colors: https://fumadocs.dev/docs/ui/theme.md
- Every docs page: https://fumadocs.dev/llms.txt

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
