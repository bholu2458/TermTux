# NorthStar — TermTux

## Product Intent
- **Description:** Zero-dependency static Linux commands reference portal and interactive command generator PWA styled after Ubuntu's Yaru theme (`https://termtux.pages.dev`).
- **Goals:** Fast offline-capable lookup, one-click command copying, deep-linkable chapters/entries, accessible keyboard navigation, and client-side builders (`chmod`, `crontab`, `tar`, `systemd`, `ssh`).
- **Target User & Vibe:** Ubuntu/Linux beginners and developers who want clean, direct, scannable commands without bloat or tracking.
- **Anti-Goals:** No build step, bundler, backend, analytics, or runtime npm dependencies.

## Technical Execution
- **Architecture:** Vanilla HTML entry points (`index.html`, `category.html`, `tools.html`, `404.html`), ES modules (`js/categories.js` registry with computed `c.path`, `js/app.js` router/search/theme, `js/markdown-renderer.js` parser), Yaru CSS layers (`css/`), 78 Markdown guides grouped in 6 renumbered subfolders under `content/`, and Service Worker (`sw.js`).
- **Invariants:**
  - Every `content/<section-folder>/<NN>-*.md` file must be registered in `js/categories.js`, precached in `sw.js`, listed in `sitemap.xml`, and match numeric frontmatter `section`/`category` IDs (original stable `id` values are preserved even though filenames are numbered per subfolder).
  - Bump `CACHE_NAME` in `sw.js` whenever cached shell, CSS, JS, or content assets change.
  - Use `category.html?cat=<id>` for internal chapter links (matching `sitemap.xml` and canonical tags) while keeping `#<id>` numeric-only fallback compatible; never use `parseInt` without `/^\d+$/` so numbered heading anchors stay in-page.
  - Extract fenced code blocks before escaping HTML in `js/markdown-renderer.js`, deduplicate heading slug IDs in single-pass document order, and avoid unescaped `innerHTML` for user inputs in `tools.html`.
- **Decisions Log:**
  - 2026-12-20: Unified internal links to `?cat=<id>`, deduplicated heading slugs in document order across renderer and entry index, fixed `tools.html` container/label classes + SW registration + neutral systemd defaults + safe DOM updates, wired clickable tag pills and keyboard Enter on entry hits, removed unused `buildEntrySearchCache`/`hay` and invalid JSON-LD `SearchAction`, aligned command counts to verified `880+` shell commands (`533` code blocks / `889` non-comment shell lines), and bumped SW cache to `termtux-cache-v12`.
  - 2026-12-20: Reorganized all 78 guides into 6 section subfolders under `content/` with per-subfolder `01-..` numbering (preserving stable category IDs and `?cat=<id>` URLs), computed `c.path` in `js/categories.js`, updated `js/app.js`, `sw.js` (`termtux-cache-v13`), and 4 legacy links in `18-useful-tools.md`.
  - 2026-12-20: Completed full-site Yaru+ UI/UX overhaul (v2 craft pass): true indented accordion tree submenus with section icons, vertical tree rail, horizontal branch ticks, and smooth CSS grid expand/collapse; zero-dep single-pass syntax highlighting across all 533 code blocks & tools; split asymmetric Home hero with interactive tabbed terminal preview; 2px scroll reading progress hairline; elevated Tools workbench with clickable 3×3 `chmod` matrix, visual 5-slot `crontab` card, and split controls/output docks; bumped SW cache to `termtux-cache-v17`.
