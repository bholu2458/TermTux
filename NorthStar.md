# NorthStar — TermTux

## Product Intent
- **Description:** Zero-dependency static Linux commands reference portal and interactive command generator PWA styled after Ubuntu's Yaru theme (`https://termtux.pages.dev`).
- **Goals:** Fast offline-capable lookup, one-click command copying, deep-linkable chapters/entries, accessible keyboard navigation, and client-side builders (`chmod`, `crontab`, `tar`, `systemd`, `ssh`).
- **Target User & Vibe:** Ubuntu/Linux beginners and developers who want clean, direct, scannable commands without bloat or tracking.
- **Anti-Goals:** No build step, bundler, backend, analytics, or runtime npm dependencies.

## Technical Execution
- **Architecture:** Vanilla HTML entry points (`index.html`, `category.html`, `tools.html`, `404.html`), ES modules (`js/categories.js` registry, `js/app.js` router/search/theme, `js/markdown-renderer.js` parser), Yaru CSS layers (`css/`), 78 Markdown guides (`content/`), and Service Worker (`sw.js`).
- **Invariants:**
  - Every `content/*.md` file must be registered in `js/categories.js`, precached in `sw.js`, listed in `sitemap.xml`, and match numeric frontmatter `section`/`category` IDs.
  - Bump `CACHE_NAME` in `sw.js` whenever cached shell, CSS, JS, or content assets change.
  - Use `category.html?cat=<id>` for internal chapter links (matching `sitemap.xml` and canonical tags) while keeping `#<id>` numeric-only fallback compatible; never use `parseInt` without `/^\d+$/` so numbered heading anchors stay in-page.
  - Extract fenced code blocks before escaping HTML in `js/markdown-renderer.js`, deduplicate heading slug IDs in single-pass document order, and avoid unescaped `innerHTML` for user inputs in `tools.html`.
- **Decisions Log:**
  - 2026-12-20: Unified internal links to `?cat=<id>`, deduplicated heading slugs in document order across renderer and entry index, fixed `tools.html` container/label classes + SW registration + neutral systemd defaults + safe DOM updates, wired clickable tag pills and keyboard Enter on entry hits, removed unused `buildEntrySearchCache`/`hay` and invalid JSON-LD `SearchAction`, aligned command counts to verified `880+` shell commands (`533` code blocks / `889` non-comment shell lines), and bumped SW cache to `termtux-cache-v12`.
