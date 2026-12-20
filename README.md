# TermTux 🐧

A high-performance, searchable Linux commands reference portal and developer utility hub. Engineered with vanilla HTML5, CSS3, and JavaScript, it features an interactive design inspired by Ubuntu's Yaru desktop theme.

Visit the live site: **[https://termtux.pages.dev](https://termtux.pages.dev)**

---

## ⚡ Core Features

- **1,060+ Shell Commands** organized systematically across **95 Chapters** in **6 Section Subfolders** (from basics to Docker, systemd, SSH, hardware stress testing, and troubleshooting).
- **Command Palette (`Ctrl+K` / `Cmd+K` / `/`):** Instant scoped fuzzy search across chapters, commands/headings, interactive tools, and saved guides, with keyboard navigation (`↑`/`↓`, `↵`, `Esc`).
- **Bookmarks & Recently Viewed:** Save any guide (`Save` button or press `B`), filter saved chapters in the sidebar/section index, and jump back in from the home shelf (stored locally via `localStorage`).
- **Docs Reader Experience:** Sticky desktop "On this page" table of contents with scroll-spy, reading time & block counts, copyable deep-link anchors, `Wrap` toggle on terminal code blocks, toast feedback, chapter keyboard shortcuts (`[` / `]`), and print stylesheet.
- **Interactive Developer Tools Workbench (`tools.html`):** Tabbed/filterable generators (`chmod` with presets & `-R`, `crontab` with presets & validation, `tar` with `xz` & flag chips, `systemd` with templates & enable command, `ssh` config builder with port validation).
- **Progressive Web App (PWA):** Installs directly as a standalone app with offline caching via Service Worker, live online/offline indicator, and `prefers-reduced-motion` support.
- **Yaru+ Light & Dark Themes:** Warm paper light theme and deep aubergine-slate dark theme with WCAG AA+ contrast, sidebar live filter, and 5-tab mobile bottom nav.

---

## 🏗️ Architecture & Decoupled Content

TermTux uses a decoupled Single Page Application (SPA) structure:

```
TermTux/
├── content/              # Command database grouped by section (6 subfolders, 9 software groups, 95 .md files)
├── css/                  # Styling modules (yaru-tokens, layout, components, animations)
├── js/
│   ├── categories.js     # Registry mapping categories, descriptions, & search tags
│   ├── markdown-renderer.js # Regex-based custom markdown-to-HTML parser
│   ├── app.js            # Router, command palette, bookmarks, theme, TOC scroll-spy
│   └── tools.js          # Tabbed generators logic, presets, and live validation
├── tools.html            # Interactive chmod/cron/tar generators dashboard
├── index.html            # Main site entrypoint and search hub
├── category.html         # Template page for documentation rendering
└── sw.js                 # Service worker caching and offline interception
```

### Content Pipeline
To add or modify commands:
1. **Add Markdown:** Create or edit a `.md` file inside the matching section subfolder under `content/<section-folder>/` (numbered per subfolder, e.g. `01-topic.md`).
2. **Register Entry:** Reference the file inside that section in `js/categories.js` (unique `id`, `file`, `title`, `description`, `tags`). Update `sw.js` (`PRECACHE_ASSETS` + bump `CACHE_NAME`) and `sitemap.xml` (`?cat=<id>`). The custom markdown parser (`markdown-renderer.js`) handles rendering at runtime.

---

## 🚀 Running Locally

Because TermTux is static, you can run it locally with zero dependencies or node server bloat.

### Using Python
```bash
python3 -m http.server 8000
```

### Using Node (npx)
```bash
npx http-server -p 8000
```

Once running, open **`http://localhost:8000`** in your browser.