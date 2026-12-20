import { sections } from './categories.js';
import { renderMarkdown, escapeHTML, copyTextToClipboard, emitToast } from './markdown-renderer.js';

// ─── Constants & Tool Registry ───
const BOOKMARKS_KEY = 'termtux-bookmarks';
const RECENT_KEY = 'termtux-recent';
const MAX_RECENT = 6;

const INTERACTIVE_TOOLS = [
  { id: 'chmod', icon: '755', title: 'chmod Permission Calculator', description: 'Compute octal codes, symbolic flags, recursive commands, and presets.', tags: ['chmod', 'permissions', 'octal', 'rwx', 'security'] },
  { id: 'crontab', icon: '*/5', title: 'Crontab Schedule Builder', description: 'Build cron expressions with live validation and plain-English preview.', tags: ['cron', 'crontab', 'schedule', 'timer', 'automation'] },
  { id: 'tar', icon: '.gz', title: 'tar Archiver Builder', description: 'Create, extract, or inspect gzip, bzip2, xz, and plain tar archives.', tags: ['tar', 'archive', 'compress', 'extract', 'gzip', 'xz', 'bz2'] },
  { id: 'systemd', icon: '.svc', title: 'Systemd Service Generator', description: 'Generate .service units with templates, restart policies, and enable command.', tags: ['systemd', 'service', 'systemctl', 'daemon', 'unit'] },
  { id: 'ssh', icon: 'ssh', title: 'SSH Client Config Builder', description: 'Create ~/.ssh/config host aliases with keys, ports, and keepalives.', tags: ['ssh', 'config', 'remote', 'keys', 'alias'] }
];

// ─── DOM References ───
const sidebarNav = document.getElementById('sidebarNav');
const sidebarFilter = document.getElementById('sidebarFilter');
const mainContent = document.getElementById('mainContent');
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.querySelector('.sidebar');
const sidebarOverlay = document.querySelector('.sidebar-overlay');
const backToTop = document.getElementById('backToTop');
const offlineStatus = document.getElementById('offlineStatus');
const bookmarksBadge = document.getElementById('bookmarksBadge');
const openBookmarksBtn = document.getElementById('openBookmarksBtn');

// Palette state
let paletteBackdrop = null;
let paletteInput = null;
let paletteClear = null;
let paletteList = null;
let paletteScope = 'all';
let paletteItems = [];
let paletteActiveIdx = -1;
let paletteDebounce = null;
let paletteReturnFocus = null;
let tocScrollCleanup = null;

// Entry index cache: catId -> [{text, anchor}]
const entryIndex = new Map();

// ─── Storage Helpers ───
function readIdList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(n => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

function writeIdList(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch { /* private mode */ }
}

function getBookmarks() {
  return readIdList(BOOKMARKS_KEY);
}

function isBookmarked(id) {
  return getBookmarks().includes(id);
}

function toggleBookmark(id) {
  const list = getBookmarks();
  const idx = list.indexOf(id);
  let added = false;
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.unshift(id);
    added = true;
  }
  writeIdList(BOOKMARKS_KEY, list);
  updateBookmarkBadges();
  renderSidebar(sidebarFilter ? sidebarFilter.value : '');
  renderPersonalShelf();
  const found = findCategory(id).category;
  emitToast(added ? `Saved "${found ? found.title : 'chapter'}"` : `Removed "${found ? found.title : 'chapter'}" from saved`);
  return added;
}

function getRecent() {
  return readIdList(RECENT_KEY);
}

function recordRecent(id) {
  const list = getRecent().filter(x => x !== id);
  list.unshift(id);
  writeIdList(RECENT_KEY, list.slice(0, MAX_RECENT));
}

function updateBookmarkBadges() {
  const count = getBookmarks().length;
  if (bookmarksBadge) {
    bookmarksBadge.textContent = String(count);
    bookmarksBadge.hidden = count === 0;
  }
  const navSavedBadge = document.getElementById('navSavedCount');
  if (navSavedBadge) {
    navSavedBadge.textContent = String(count);
    navSavedBadge.hidden = count === 0;
  }
}

// ─── Routing Helpers ───
function getCategoryId() {
  const hash = window.location.hash.substring(1);
  if (/^\d+$/.test(hash)) return parseInt(hash, 10);
  try {
    const q = new URLSearchParams(window.location.search).get('cat');
    if (q && /^\d+$/.test(q)) return parseInt(q, 10);
  } catch { /* ignore */ }
  return null;
}

function getSectionId() {
  const hash = window.location.hash.substring(1);
  if (hash.startsWith('section-')) {
    const n = hash.replace('section-', '');
    if (/^\d+$/.test(n)) return parseInt(n, 10);
  }
  try {
    const q = new URLSearchParams(window.location.search).get('section');
    if (q && /^\d+$/.test(q)) return parseInt(q, 10);
  } catch { /* ignore */ }
  return null;
}

function findCategory(id) {
  for (const s of sections) {
    const cat = s.categories.find(c => c.id === id);
    if (cat) return { category: cat, section: s };
  }
  return { category: null, section: null };
}

function findSection(id) {
  return sections.find(s => s.id === id) || null;
}

function flatCategories() {
  const out = [];
  sections.forEach(s => s.categories.forEach(c => out.push({ cat: c, sec: s })));
  return out;
}

function siblingChapters(id) {
  const flat = flatCategories();
  const i = flat.findIndex(e => e.cat.id === id);
  if (i < 0) return { prev: null, next: null };
  return { prev: flat[i - 1] || null, next: flat[i + 1] || null };
}

// ─── Entry Index (for command-level palette search) ───
function slugifyText(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

async function getEntriesFor(cat) {
  if (entryIndex.has(cat.id)) return entryIndex.get(cat.id);
  try {
    const res = await fetch(cat.path);
    if (!res.ok) throw new Error('fetch failed');
    const md = (await res.text())
      .replace(/^---\n[\s\S]*?\n---\n/, '')
      .replace(/\r\n/g, '\n')
      .replace(/```[\w+-]*\n[\s\S]*?```/gm, '');
    const entries = [];
    const seen = new Map();
    for (const m of md.matchAll(/^#{1,4}\s+(.+)$/gm)) {
      const raw = m[1].replace(/`([^`]+)`/g, '$1').trim();
      if (!raw) continue;
      const base = slugifyText(raw) || 'section';
      const count = seen.get(base) || 0;
      seen.set(base, count + 1);
      const anchor = count === 0 ? base : `${base}-${count + 1}`;
      entries.push({ text: raw.slice(0, 80), anchor });
      if (entries.length >= 16) break;
    }
    entryIndex.set(cat.id, entries);
    return entries;
  } catch {
    entryIndex.set(cat.id, []);
    return [];
  }
}

// ─── Toast Manager ───
let toastRegion = null;
function ensureToastRegion() {
  if (toastRegion) return toastRegion;
  toastRegion = document.createElement('div');
  toastRegion.className = 'toast-region';
  toastRegion.setAttribute('aria-live', 'polite');
  toastRegion.setAttribute('aria-atomic', 'true');
  document.body.appendChild(toastRegion);
  return toastRegion;
}

export function showToast(message) {
  const region = ensureToastRegion();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  region.replaceChildren(el);
  setTimeout(() => {
    if (el.parentNode === region) el.remove();
  }, 2200);
}

// ─── Sidebar Rendering ───
const starSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
const starFilledSvg = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';

function renderSidebar(filterQuery = '') {
  if (!sidebarNav) return;

  const q = filterQuery.trim().toLowerCase();
  const activeId = getCategoryId();
  const activeSectionId = !activeId ? getSectionId() : null;
  const saved = getBookmarks();
  const path = window.location.pathname;
  const onHome = path === '' || path.endsWith('/') || path.endsWith('index.html');
  const onTools = path.endsWith('tools.html') || path === '/tools' || path.endsWith('/tools');

  let html = `
    <div class="nav-primary">
      <a href="index.html" class="nav-item ${onHome ? 'active' : ''}">
        <svg class="nav-item-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
        <span class="nav-item-text">Home Directory</span>
      </a>
      <a href="tools.html" class="nav-item ${onTools ? 'active' : ''}">
        <svg class="nav-item-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        <span class="nav-item-text">Interactive Tools</span>
        <span class="nav-item-pill">${INTERACTIVE_TOOLS.length}</span>
      </a>
      <button type="button" class="nav-item nav-item-btn" data-open-palette="saved">
        <svg class="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
        <span class="nav-item-text">Saved Guides</span>
        <span class="nav-item-pill" id="navSavedCount" ${saved.length ? '' : 'hidden'}>${saved.length}</span>
      </button>
    </div>
    <div class="nav-group-label">Chapters</div>
  `;

  let shownCount = 0;
  sections.forEach(section => {
    const hasGroups = section.categories.some(c => Boolean(c.group));
    const groupCounts = new Map();
    const indexed = section.categories.map((c, idx) => {
      if (hasGroups) {
        const gKey = c.group || 'Other';
        const nextNum = (groupCounts.get(gKey) || 0) + 1;
        groupCounts.set(gKey, nextNum);
        return { c, num: String(nextNum).padStart(2, '0') };
      }
      return { c, num: String(idx + 1).padStart(2, '0') };
    });
    const matching = q
      ? indexed.filter(({ c }) => `${c.title} ${c.group || ''} ${c.description || ''} ${(c.tags || []).join(' ')}`.toLowerCase().includes(q))
      : indexed;
    if (q && matching.length === 0) return;

    const hasActiveCategory = Boolean(activeId && section.categories.some(cat => cat.id === activeId));
    const hasActive = hasActiveCategory || activeSectionId === section.id;
    const expanded = Boolean(q || hasActive);
    const collapsedClass = expanded ? '' : 'collapsed';

    html += `
      <div class="nav-section ${collapsedClass} ${hasActive ? 'has-active' : ''}">
        <button type="button" class="nav-section-title" data-section-toggle aria-expanded="${expanded}">
          <span class="nav-section-icon" aria-hidden="true">${section.icon}</span>
          <span class="nav-section-label">${escapeHTML(section.title)}</span>
          <span class="nav-section-count">${matching.length}</span>
          <svg class="chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
        </button>
        <div class="nav-items-wrap">
          <div class="nav-items-clip">
            <div class="nav-items" role="group" aria-label="${escapeHTML(section.title)} chapters">
    `;

    let lastGroup = null;
    matching.forEach(({ c, num }) => {
      shownCount++;
      if (hasGroups && c.group && c.group !== lastGroup) {
        lastGroup = c.group;
        html += `<div class="nav-subgroup-label">${escapeHTML(c.group)}</div>`;
      }
      const starred = saved.includes(c.id);
      const isActive = activeId === c.id;
      html += `
        <a href="category.html?cat=${c.id}" class="nav-item nav-subitem ${isActive ? 'active' : ''}" data-id="${c.id}">
          <span class="nav-subitem-num">${num}</span>
          <span class="nav-item-text">${escapeHTML(c.title)}</span>
          ${starred ? '<span class="nav-bookmark-dot" title="Saved" aria-label="Saved"></span>' : ''}
        </a>
      `;
    });

    if (!q && section.categories.length > 1) {
      html += `
        <a href="category.html?section=${section.id}" class="nav-item nav-subitem nav-subitem-index">
          <span class="nav-item-text">All ${section.categories.length} in index →</span>
        </a>
      `;
    }

    html += '</div></div></div></div>';
  });

  if (q && shownCount === 0) {
    html += `<div class="nav-empty">No chapters match "${escapeHTML(q)}".</div>`;
  }

  sidebarNav.innerHTML = html;

  if (activeId && !q) {
    const activeItem = sidebarNav.querySelector(`[data-id="${CSS.escape(String(activeId))}"]`);
    if (activeItem) activeItem.scrollIntoView({ block: 'nearest' });
  }
}

// ─── Home Personal Shelf (Saved + Recently Viewed) ───
function renderPersonalShelf() {
  const shelf = document.getElementById('personalShelf');
  if (!shelf) return;

  const savedIds = getBookmarks();
  const recentIds = getRecent().filter(id => !savedIds.includes(id)).slice(0, 4);

  if (savedIds.length === 0 && recentIds.length === 0) {
    shelf.hidden = true;
    shelf.innerHTML = '';
    return;
  }

  const cardFor = (id, kind) => {
    const { category, section } = findCategory(id);
    if (!category) return '';
    const icon = kind === 'saved' ? starFilledSvg : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path stroke-linecap="round" d="M12 6v6l4 2"></path></svg>';
    return `
      <a href="category.html?cat=${category.id}" class="shelf-card">
        <span class="shelf-card-badge">${icon}</span>
        <span class="min-w-0">
          <div class="shelf-card-title">${escapeHTML(category.title)}</div>
          <div class="shelf-card-meta">${kind === 'saved' ? 'Saved' : 'Recent'} • ${escapeHTML(section.title)}</div>
        </span>
      </a>
    `;
  };

  const items = [
    ...savedIds.slice(0, 4).map(id => cardFor(id, 'saved')),
    ...recentIds.map(id => cardFor(id, 'recent'))
  ].filter(Boolean);

  if (!items.length) {
    shelf.hidden = true;
    return;
  }

  shelf.innerHTML = `
    <div class="block-head">
      <h2>Jump Back In</h2>
      <div class="shelf-actions">
        <button type="button" class="btn btn-ghost" data-open-palette="saved">View all saved</button>
        <button type="button" class="btn btn-ghost" data-clear-recent>Clear recent</button>
      </div>
    </div>
    <div class="shelf-grid">${items.join('')}</div>
  `;
  shelf.hidden = false;
}

// ─── SEO Meta Updater ───
function updateCategoryMeta(category) {
  const pageUrl = `https://termtux.pages.dev/category.html?cat=${category.id}`;
  const title = `${category.title} — TermTux`;
  const desc = category.description || 'Linux command guide with one-click copy.';
  document.title = title;
  const setMeta = (sel, attr, val) => {
    const el = document.querySelector(sel);
    if (el) el.setAttribute(attr, val);
  };
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('#ogTitle', 'content', title);
  setMeta('#ogDesc', 'content', desc);
  setMeta('#ogUrl', 'content', pageUrl);
  setMeta('#twTitle', 'content', title);
  setMeta('#twDesc', 'content', desc);
  setMeta('#canonicalLink', 'href', pageUrl);
}

// ─── Chapter & Section Routing ───
function setReaderLayout(singleColumn) {
  const layout = document.getElementById('readerLayout');
  if (layout) layout.classList.toggle('reader-layout--single', singleColumn);
}

function hideChapterChrome() {
  ['chapterMetaBar', 'chapterFooter', 'outlineBlock', 'readerToc', 'categoryTags'].forEach(n => {
    const el = document.getElementById(n);
    if (el) el.hidden = true;
  });
  if (tocScrollCleanup) {
    tocScrollCleanup();
    tocScrollCleanup = null;
  }
}

async function handleRouting() {
  if (!window.location.pathname.includes('category')) return;

  const sectionId = getSectionId();
  const id = getCategoryId();

  if (!id && sectionId) {
    renderSectionLanding(findSection(sectionId));
    renderSidebar(sidebarFilter ? sidebarFilter.value : '');
    return;
  }

  if (!id) {
    window.location.href = 'index.html';
    return;
  }

  const { category, section } = findCategory(id);
  if (!category) {
    document.title = 'Not found — TermTux';
    hideChapterChrome();
    setReaderLayout(true);
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon" aria-hidden="true">404</div>
          <h3>Chapter not found</h3>
          <p>The requested Linux guide doesn't exist or may have moved.</p>
          <a href="index.html" class="btn btn-primary">Back to Home</a>
        </div>
      `;
    }
    return;
  }

  setReaderLayout(false);
  if (mainContent) mainContent.classList.add('article-prose');
  recordRecent(category.id);

  // Breadcrumbs
  const bSection = document.getElementById('breadcrumbSection');
  const bCategory = document.getElementById('breadcrumbCategory');
  if (bSection) {
    bSection.innerHTML = '';
    const a = document.createElement('a');
    a.href = `category.html?section=${section.id}`;
    a.textContent = section.title;
    bSection.appendChild(a);
  }
  if (bCategory) bCategory.textContent = category.title;

  updateCategoryMeta(category);
  renderChapterMetaBar(category, section, null, null);
  renderChapterFooter(id);

  // Tags
  const tagsContainer = document.getElementById('categoryTags');
  if (tagsContainer) {
    if (category.tags && category.tags.length > 0) {
      tagsContainer.innerHTML = category.tags
        .map(tag => `<button type="button" class="tag" data-tag-search="${escapeHTML(tag)}" aria-label="Search tag ${escapeHTML(tag)}">#${escapeHTML(tag)}</button>`)
        .join('');
      tagsContainer.hidden = false;
    } else {
      tagsContainer.hidden = true;
    }
  }

  if (mainContent) {
    mainContent.innerHTML = `
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-line skeleton-w-82"></div>
      <div class="skeleton skeleton-line skeleton-w-64"></div>
      <div class="skeleton skeleton-block"></div>
      <div class="skeleton skeleton-line skeleton-w-75"></div>
      <div class="skeleton skeleton-block"></div>
    `;
  }

  try {
    const response = await fetch(category.path);
    if (!response.ok) throw new Error('Network response was not ok');
    const md = await response.text();
    const words = md.replace(/^---\n[\s\S]*?\n---\n/, '').split(/\s+/).filter(Boolean).length;
    const readMin = Math.max(1, Math.round(words / 180));
    const blocksCount = (md.match(/```[\w+-]*\n[\s\S]*?```/gm) || []).length;

    if (mainContent) {
      mainContent.innerHTML = renderMarkdown(md);
      renderChapterMetaBar(category, section, readMin, blocksCount);
      buildOutlineAndToc();
      getEntriesFor(category);

      let anchor = null;
      try {
        anchor = sessionStorage.getItem('termtux-entry-anchor');
        sessionStorage.removeItem('termtux-entry-anchor');
      } catch { /* ignore */ }
      const frag = window.location.hash.substring(1);
      if (!anchor && frag && !/^\d+$/.test(frag) && !frag.startsWith('section-')) anchor = frag;
      if (anchor) {
        const target = document.getElementById(anchor);
        if (target && target.scrollIntoView) {
          const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          requestAnimationFrame(() => {
            target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          });
        }
      }
    }
  } catch {
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon" aria-hidden="true">!</div>
          <h3>Couldn't load guide</h3>
          <p>Could not load ${escapeHTML(category.title)}. Check your connection or try reloading.</p>
          <a href="index.html" class="btn btn-secondary">Back to Home</a>
        </div>
      `;
    }
  }
}

function renderChapterMetaBar(category, section, readMin, blocksCount) {
  const bar = document.getElementById('chapterMetaBar');
  if (!bar) return;

  const saved = isBookmarked(category.id);
  const metaParts = [`<a class="meta-badge" href="category.html?section=${section.id}">${escapeHTML(section.title)}</a>`];
  if (category.group) metaParts.push(`<span class="meta-group-badge">${escapeHTML(category.group)}</span>`);
  if (readMin != null) metaParts.push(`<span>~${readMin} min read</span>`);
  if (blocksCount != null && blocksCount > 0) metaParts.push(`<span>${blocksCount} code block${blocksCount === 1 ? '' : 's'}</span>`);

  bar.innerHTML = `
    <div class="chapter-meta-info">${metaParts.join(' <span aria-hidden="true">•</span> ')}</div>
    <div class="chapter-actions">
      <button type="button" class="btn btn-secondary btn-sm btn-bookmark ${saved ? 'active' : ''}" id="bookmarkBtn" data-bookmark-toggle="${category.id}" aria-pressed="${saved}">
        ${saved ? starFilledSvg : starSvg}
        <span>${saved ? 'Saved' : 'Save'}</span>
      </button>
      <button type="button" class="btn btn-secondary btn-sm" id="copyLinkBtn" data-copy-chapter-link="${category.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
        <span>Copy link</span>
      </button>
      <button type="button" class="btn btn-secondary btn-sm" data-print-page>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
        <span>Print</span>
      </button>
    </div>
  `;
  bar.hidden = false;
}

function renderChapterFooter(id) {
  const { prev, next } = siblingChapters(id);
  const footer = document.getElementById('chapterFooter');
  if (!footer) return;

  const setCard = (el, entry, fallbackUrl, fallbackLabel, isPrev) => {
    if (!el) return;
    if (entry) {
      el.href = `category.html?cat=${entry.cat.id}`;
      el.querySelector('.chapter-footer-title').textContent = entry.cat.title;
      el.setAttribute('aria-label', `${isPrev ? 'Previous' : 'Next'} chapter: ${entry.cat.title}`);
    } else {
      el.href = fallbackUrl;
      el.querySelector('.chapter-footer-title').textContent = fallbackLabel;
      el.setAttribute('aria-label', `${isPrev ? 'Previous' : 'Next'}: ${fallbackLabel}`);
    }
  };

  setCard(document.getElementById('chapterFooterPrev'), prev, 'index.html', 'Home Directory', true);
  setCard(document.getElementById('chapterFooterNext'), next, 'tools.html', 'Interactive Tools', false);
  footer.hidden = false;
}

function buildOutlineAndToc() {
  const mobileBlock = document.getElementById('outlineBlock');
  const mobileList = document.getElementById('outlineList');
  const tocRail = document.getElementById('readerToc');
  const tocList = document.getElementById('tocList');
  if (!mainContent) return;

  const heads = Array.from(mainContent.querySelectorAll('h2[id], h3[id]')).slice(0, 28);
  if (!heads.length) {
    if (mobileBlock) mobileBlock.hidden = true;
    if (tocRail) tocRail.hidden = true;
    return;
  }

  const labelOf = (h) => (h.textContent || '').replace(/#$/, '').trim().slice(0, 72);

  if (mobileList && mobileBlock) {
    mobileList.innerHTML = heads.map(h => {
      const prefix = h.tagName === 'H3' ? '— ' : '';
      return `<li><a href="#${h.id}">${prefix}${escapeHTML(labelOf(h))}</a></li>`;
    }).join('');
    mobileBlock.hidden = false;
  }

  if (tocList && tocRail) {
    tocList.innerHTML = heads.map(h => {
      const cls = h.tagName === 'H3' ? 'toc-link toc-link--sub' : 'toc-link';
      return `<li><a class="${cls}" href="#${h.id}" data-toc-for="${h.id}">${escapeHTML(labelOf(h))}</a></li>`;
    }).join('');
    tocRail.hidden = false;

    if (tocScrollCleanup) tocScrollCleanup();
    let currentActiveId = null;
    const setActive = (id) => {
      if (id === currentActiveId) return;
      currentActiveId = id;
      tocList.querySelectorAll('.toc-link').forEach(link => {
        const isCurrent = link.getAttribute('data-toc-for') === id;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    let spyTicking = false;
    const updateActiveHeading = () => {
      spyTicking = false;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActive(heads[heads.length - 1].id);
        return;
      }
      let active = heads[0];
      for (const h of heads) {
        if (h.getBoundingClientRect().top <= 130) active = h;
        else break;
      }
      setActive(active.id);
    };
    const onScrollSpy = () => {
      if (spyTicking) return;
      spyTicking = true;
      requestAnimationFrame(updateActiveHeading);
    };
    window.addEventListener('scroll', onScrollSpy, { passive: true });
    tocScrollCleanup = () => window.removeEventListener('scroll', onScrollSpy);
    updateActiveHeading();
  }
}

// ─── Section Index Landing ───
function renderSectionLanding(section) {
  hideChapterChrome();
  setReaderLayout(true);
  if (mainContent) mainContent.classList.remove('article-prose');
  const bSection = document.getElementById('breadcrumbSection');
  const bCategory = document.getElementById('breadcrumbCategory');

  if (!section) {
    document.title = 'Section not found — TermTux';
    if (bSection) bSection.textContent = 'Sections';
    if (bCategory) bCategory.textContent = 'Not found';
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon" aria-hidden="true">404</div>
          <h3>Section not found</h3>
          <p>The chapter index you are looking for does not exist.</p>
          <a href="index.html" class="btn btn-primary">Go home</a>
        </div>`;
    }
    return;
  }

  document.title = `${section.title} — TermTux`;
  if (bSection) bSection.textContent = 'Sections';
  if (bCategory) bCategory.textContent = section.title;

  const hasGroups = section.categories.some(c => Boolean(c.group));
  const groups = [];
  if (hasGroups) {
    const counts = new Map();
    section.categories.forEach(c => {
      const g = c.group || 'Other';
      counts.set(g, (counts.get(g) || 0) + 1);
    });
    counts.forEach((count, label) => groups.push({ label, count }));
  }

  const cardMarkup = (c, num, saved) => {
    const starred = saved.includes(c.id);
    const topTags = (c.tags || []).slice(0, 3).map(t => `<span class="mini-tag">#${escapeHTML(t)}</span>`).join('');
    return `
      <a href="category.html?cat=${c.id}" class="category-card">
        <div class="category-card-top">
          <span class="category-card-meta">
            <span class="category-num">${num}</span>
            ${c.group ? `<span class="category-group-badge">${escapeHTML(c.group)}</span>` : ''}
          </span>
          <button type="button" class="card-star-btn ${starred ? 'active' : ''}" data-card-star="${c.id}" aria-label="${starred ? 'Remove bookmark' : 'Save chapter'}" aria-pressed="${starred}">
            ${starred ? starFilledSvg : starSvg}
          </button>
        </div>
        <h3>${escapeHTML(c.title)}</h3>
        <p>${escapeHTML(c.description || '')}</p>
        ${topTags ? `<div class="category-card-tags">${topTags}</div>` : ''}
      </a>`;
  };

  const renderCards = (query = '', savedOnly = false, activeGroup = 'all') => {
    const q = query.trim().toLowerCase();
    const saved = getBookmarks();
    const perGroupIdx = new Map();
    const indexed = section.categories.map((c, idx) => {
      if (hasGroups) {
        const g = c.group || 'Other';
        const nextNum = (perGroupIdx.get(g) || 0) + 1;
        perGroupIdx.set(g, nextNum);
        return { c, num: String(nextNum).padStart(2, '0') };
      }
      return { c, num: String(idx + 1).padStart(2, '0') };
    });

    const filtered = indexed.filter(({ c }) => {
      if (savedOnly && !saved.includes(c.id)) return false;
      if (hasGroups && activeGroup !== 'all' && (c.group || 'Other') !== activeGroup) return false;
      if (!q) return true;
      return `${c.title} ${c.group || ''} ${c.description || ''} ${(c.tags || []).join(' ')}`.toLowerCase().includes(q);
    });

    const countEl = document.getElementById('sectionFilterCount');
    if (countEl) countEl.textContent = `${filtered.length} of ${section.categories.length} chapters`;

    const container = document.getElementById('sectionCardsContainer');
    if (!container) return;

    if (!filtered.length) {
      container.innerHTML = `<div class="empty-state"><h3>No matching chapters</h3><p>Try a different keyword, group, or clear the filter.</p></div>`;
      return;
    }

    if (hasGroups && activeGroup === 'all') {
      const grouped = new Map();
      filtered.forEach(item => {
        const g = item.c.group || 'Other';
        if (!grouped.has(g)) grouped.set(g, []);
        grouped.get(g).push(item);
      });
      container.innerHTML = Array.from(grouped.entries()).map(([label, items]) => `
        <section class="section-group-block" aria-label="${escapeHTML(label)}">
          <div class="section-group-head">
            <h2>${escapeHTML(label)}</h2>
            <span class="card-count">${items.length}</span>
          </div>
          <div class="category-list-grid">
            ${items.map(({ c, num }) => cardMarkup(c, num, saved)).join('')}
          </div>
        </section>
      `).join('');
    } else {
      container.innerHTML = `<div class="category-list-grid">${filtered.map(({ c, num }) => cardMarkup(c, num, saved)).join('')}</div>`;
    }
  };

  if (mainContent) {
    const groupChipsHtml = hasGroups ? `
      <div class="section-group-chips" role="tablist" aria-label="Filter by category">
        <button type="button" class="scope-chip active" data-group-chip="all" role="tab" aria-selected="true">All (${section.categories.length})</button>
        ${groups.map(g => `<button type="button" class="scope-chip" data-group-chip="${escapeHTML(g.label)}" role="tab" aria-selected="false">${escapeHTML(g.label)} (${g.count})</button>`).join('')}
      </div>` : '';

    mainContent.innerHTML = `
      <div class="section-header-card surface-hero">
        <div class="section-header-top">
          <div class="section-card-icon" aria-hidden="true">${section.icon}</div>
          <div>
            <h1>${escapeHTML(section.title)}</h1>
            <p class="section-header-desc">${escapeHTML(section.description || '')}</p>
          </div>
        </div>
        <div class="section-filter-bar">
          <input type="search" id="sectionFilterInput" class="section-filter-input" placeholder="Filter chapters in ${escapeHTML(section.title)}..." aria-label="Filter chapters in this section">
          <button type="button" class="scope-chip" id="sectionSavedToggle" aria-pressed="false">Saved only</button>
          <span class="section-filter-count" id="sectionFilterCount">${section.categories.length} of ${section.categories.length} chapters</span>
        </div>
        ${groupChipsHtml}
      </div>
      <div id="sectionCardsContainer"></div>
    `;

    let savedOnly = false;
    let activeGroup = 'all';
    const filterInput = document.getElementById('sectionFilterInput');
    const savedToggle = document.getElementById('sectionSavedToggle');
    const rerender = () => renderCards(filterInput ? filterInput.value : '', savedOnly, activeGroup);
    rerender();

    if (filterInput) filterInput.addEventListener('input', rerender);
    if (savedToggle) {
      savedToggle.addEventListener('click', () => {
        savedOnly = !savedOnly;
        savedToggle.classList.toggle('active', savedOnly);
        savedToggle.setAttribute('aria-pressed', String(savedOnly));
        rerender();
      });
    }
    mainContent.querySelectorAll('[data-group-chip]').forEach(chip => {
      chip.addEventListener('click', () => {
        activeGroup = chip.getAttribute('data-group-chip') || 'all';
        mainContent.querySelectorAll('[data-group-chip]').forEach(btn => {
          const on = btn === chip;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-selected', String(on));
        });
        rerender();
      });
    });
  }
}

// ─── Fuzzy Search & Command Palette ───
function fuzzyScore(text, query) {
  const t = String(text || '').toLowerCase();
  const q = String(query || '').toLowerCase();
  if (!q) return -1;
  if (t.includes(q)) return 100 + q.length;
  let ti = 0, qi = 0, score = 0, consecutive = 0;
  while (ti < t.length && qi < q.length) {
    if (t[ti] === q[qi]) { qi++; consecutive++; score += consecutive * 2; }
    else { consecutive = 0; score -= 1; }
    ti++;
  }
  return qi === q.length ? score : -1;
}

function highlight(text, query) {
  if (!text) return '';
  if (!query) return escapeHTML(text);
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return escapeHTML(text).replace(new RegExp(`(${escaped})`, 'gi'), '<span class="palette-highlight">$1</span>');
}

function mountPalette() {
  if (document.getElementById('paletteModal')) return;
  const wrap = document.createElement('div');
  wrap.className = 'palette-backdrop';
  wrap.id = 'paletteModal';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'Search TermTux');
  wrap.innerHTML = `
    <div class="palette-dialog">
      <div class="palette-header">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        <input type="search" class="palette-input" id="paletteInput" placeholder="Search chapters, commands, tools, tags..." aria-label="Search commands" autocomplete="off">
        <button type="button" class="palette-clear" id="paletteClear" hidden>Clear</button>
        <kbd>Esc</kbd>
      </div>
      <div class="palette-scopes" role="tablist" aria-label="Search scope">
        <button type="button" class="scope-chip active" data-scope="all" role="tab" aria-selected="true">All</button>
        <button type="button" class="scope-chip" data-scope="chapters" role="tab" aria-selected="false">Chapters</button>
        <button type="button" class="scope-chip" data-scope="commands" role="tab" aria-selected="false">Commands</button>
        <button type="button" class="scope-chip" data-scope="tools" role="tab" aria-selected="false">Tools</button>
        <button type="button" class="scope-chip" data-scope="saved" role="tab" aria-selected="false">Saved</button>
      </div>
      <div class="palette-list" id="paletteList" role="listbox" aria-label="Search results"></div>
      <div class="palette-footer">
        <div class="palette-hints">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
        <span>${sections.reduce((acc, s) => acc + s.categories.length, 0)} chapters • ${INTERACTIVE_TOOLS.length} tools</span>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
  paletteBackdrop = wrap;
  paletteInput = wrap.querySelector('#paletteInput');
  paletteClear = wrap.querySelector('#paletteClear');
  paletteList = wrap.querySelector('#paletteList');

  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) closePalette();
    const chip = e.target.closest('[data-scope]');
    if (chip) {
      setPaletteScope(chip.getAttribute('data-scope'));
      paletteInput.focus();
    }
    const actionBtn = e.target.closest('[data-palette-action]');
    if (actionBtn) {
      const act = actionBtn.getAttribute('data-palette-action');
      if (act === 'theme') {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        setTheme(isDark ? 'light' : 'dark');
        showToast(isDark ? 'Light theme enabled' : 'Dark theme enabled');
      }
      closePalette();
    }
    const item = e.target.closest('[data-entry-anchor]');
    if (item) {
      try { sessionStorage.setItem('termtux-entry-anchor', item.getAttribute('data-entry-anchor')); } catch { /* ignore */ }
      closePalette();
    }
  });

  paletteClear.addEventListener('click', () => {
    paletteInput.value = '';
    paletteClear.hidden = true;
    renderPaletteResults();
    paletteInput.focus();
  });

  paletteInput.addEventListener('input', () => {
    paletteClear.hidden = paletteInput.value.length === 0;
    clearTimeout(paletteDebounce);
    paletteDebounce = setTimeout(renderPaletteResults, 100);
  });

  paletteInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); movePaletteSelection(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); movePaletteSelection(-1); }
    else if (e.key === 'Enter' && paletteActiveIdx >= 0 && paletteItems[paletteActiveIdx]) {
      e.preventDefault();
      activatePaletteItem(paletteItems[paletteActiveIdx]);
    }
  });
}

function setPaletteScope(scope) {
  paletteScope = scope;
  if (!paletteBackdrop) return;
  paletteBackdrop.querySelectorAll('[data-scope]').forEach(btn => {
    const active = btn.getAttribute('data-scope') === scope;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  renderPaletteResults();
}

function openPalette(initialScope = 'all', initialQuery = '') {
  mountPalette();
  paletteReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  setPaletteScope(initialScope);
  paletteInput.value = initialQuery;
  paletteClear.hidden = initialQuery.length === 0;
  paletteBackdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderPaletteResults();
  requestAnimationFrame(() => paletteInput.focus());
}

function closePalette() {
  if (!paletteBackdrop) return;
  paletteBackdrop.classList.remove('open');
  document.body.style.overflow = '';
  if (paletteReturnFocus && paletteReturnFocus.isConnected) {
    paletteReturnFocus.focus();
  }
  paletteReturnFocus = null;
}

function activatePaletteItem(item) {
  if (item.action === 'theme') {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    setTheme(isDark ? 'light' : 'dark');
    showToast(isDark ? 'Light theme enabled' : 'Dark theme enabled');
    closePalette();
    return;
  }
  if (item.entryAnchor) {
    try { sessionStorage.setItem('termtux-entry-anchor', item.entryAnchor); } catch { /* ignore */ }
  }
  closePalette();
  window.location.href = item.href;
}

function movePaletteSelection(delta) {
  if (!paletteList || paletteItems.length === 0) return;
  paletteActiveIdx = (paletteActiveIdx + delta + paletteItems.length) % paletteItems.length;
  const els = paletteList.querySelectorAll('.palette-item');
  els.forEach((el, i) => {
    const active = i === paletteActiveIdx;
    el.classList.toggle('active', active);
    el.setAttribute('aria-selected', String(active));
  });
  if (els[paletteActiveIdx]) els[paletteActiveIdx].scrollIntoView({ block: 'nearest' });
}

function renderItemRow(item, idx, query) {
  const active = idx === 0;
  const attrAnchor = item.entryAnchor ? `data-entry-anchor="${escapeHTML(item.entryAnchor)}"` : '';
  const tag = item.action ? 'button type="button" data-palette-action="' + item.action + '"' : `a href="${item.href}" ${attrAnchor}`;
  const endTag = item.action ? 'button' : 'a';
  return `
    <${tag} class="palette-item ${active ? 'active' : ''}" role="option" aria-selected="${active}" data-pidx="${idx}">
      <span class="palette-item-icon" aria-hidden="true">${item.iconHtml}</span>
      <span class="palette-item-body">
        <div class="palette-item-title">${highlight(item.title, query)}</div>
        <div class="palette-item-sub">${escapeHTML(item.subtitle)}</div>
      </span>
      ${item.meta ? `<span class="palette-item-meta">${escapeHTML(item.meta)}</span>` : ''}
    </${endTag}>
  `;
}

async function renderPaletteResults() {
  if (!paletteList || !paletteInput) return;
  const q = paletteInput.value.trim();
  const ql = q.toLowerCase();
  paletteItems = [];
  paletteActiveIdx = -1;

  const bookSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 19.5A2.5 2.5 0 016.5 17H20"></path><path stroke-linecap="round" stroke-linejoin="round" d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"></path></svg>';
  const termSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 9l3 3-3 3m5 0h3"></path></svg>';
  const wrenchSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path stroke-linecap="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33"></path></svg>';

  const saved = getBookmarks();
  const sectionsHtml = [];
  const pushGroup = (label, items) => {
    if (!items.length) return;
    sectionsHtml.push(`<div class="palette-group-label">${escapeHTML(label)}</div>`);
    items.forEach(item => {
      const idx = paletteItems.length;
      paletteItems.push(item);
      sectionsHtml.push(renderItemRow(item, idx, q));
    });
  };

  if (paletteScope === 'saved' && !q) {
    const savedItems = saved.map(id => findCategory(id)).filter(f => f.category).map(({ category, section }) => ({
      href: `category.html?cat=${category.id}`,
      title: category.title,
      subtitle: `${section.title} — ${category.description || ''}`,
      meta: 'Saved',
      iconHtml: starFilledSvg
    }));
    if (!savedItems.length) {
      paletteList.innerHTML = `<div class="palette-empty">No saved guides yet.<br>Open any chapter and press <strong>Save</strong> or <kbd>B</kbd> to bookmark it.</div>`;
      return;
    }
    pushGroup('Saved Guides', savedItems);
    paletteList.innerHTML = sectionsHtml.join('');
    paletteActiveIdx = 0;
    return;
  }

  if (!q) {
    if (paletteScope === 'all' || paletteScope === 'chapters') {
      const savedItems = saved.slice(0, 4).map(id => findCategory(id)).filter(f => f.category).map(({ category, section }) => ({
        href: `category.html?cat=${category.id}`,
        title: category.title,
        subtitle: section.title,
        meta: 'Saved',
        iconHtml: starFilledSvg
      }));
      pushGroup('Saved', savedItems);

      const recentItems = getRecent().filter(id => !saved.includes(id)).slice(0, 4).map(id => findCategory(id)).filter(f => f.category).map(({ category, section }) => ({
        href: `category.html?cat=${category.id}`,
        title: category.title,
        subtitle: section.title,
        meta: 'Recent',
        iconHtml: bookSvg
      }));
      pushGroup('Recently Viewed', recentItems);
    }

    if (paletteScope === 'all' || paletteScope === 'tools') {
      pushGroup('Interactive Tools', INTERACTIVE_TOOLS.map(t => ({
        href: `tools.html#${t.id}`,
        title: t.title,
        subtitle: t.description,
        meta: 'Tool',
        iconHtml: wrenchSvg
      })));
    }

    if (paletteScope === 'all') {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      pushGroup('Quick Actions', [{
        action: 'theme',
        title: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle TermTux color theme',
        meta: 'Action',
        iconHtml: termSvg
      }]);
    }

    if (paletteScope === 'commands') {
      paletteList.innerHTML = `<div class="palette-empty">Type a command name like <strong>journalctl</strong>, <strong>rsync</strong>, or <strong>chmod</strong> to search headings inside chapters.</div>`;
      return;
    }

    paletteList.innerHTML = sectionsHtml.join('') || `<div class="palette-empty">Start typing to search chapters, commands, or tools.</div>`;
    paletteActiveIdx = paletteItems.length ? 0 : -1;
    return;
  }

  // Query active: rank chapters + tools + entries
  const chapterMatches = [];
  sections.forEach(s => {
    s.categories.forEach(c => {
      if (paletteScope === 'saved' && !saved.includes(c.id)) return;
      const score = Math.max(
        fuzzyScore(c.title, ql) + 25,
        fuzzyScore(c.description || '', ql),
        ...((c.tags || []).map(t => fuzzyScore(t, ql) + 5))
      );
      if (score > 0) chapterMatches.push({ c, s, score });
    });
  });
  chapterMatches.sort((a, b) => b.score - a.score);

  if (paletteScope === 'all' || paletteScope === 'chapters' || paletteScope === 'saved') {
    pushGroup('Chapters', chapterMatches.slice(0, 8).map(({ c, s }) => ({
      href: `category.html?cat=${c.id}`,
      title: c.title,
      subtitle: `${c.group ? `${s.title} • ${c.group}` : s.title} • ${c.description || ''}`,
      meta: saved.includes(c.id) ? 'Saved' : 'Guide',
      iconHtml: saved.includes(c.id) ? starFilledSvg : bookSvg
    })));
  }

  if (paletteScope === 'all' || paletteScope === 'tools') {
    const toolMatches = INTERACTIVE_TOOLS
      .map(t => ({ t, score: Math.max(fuzzyScore(t.title, ql) + 20, fuzzyScore(t.description, ql), ...t.tags.map(tg => fuzzyScore(tg, ql) + 10)) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);
    pushGroup('Interactive Tools', toolMatches.map(({ t }) => ({
      href: `tools.html#${t.id}`,
      title: t.title,
      subtitle: t.description,
      meta: 'Tool',
      iconHtml: wrenchSvg
    })));
  }

  paletteList.innerHTML = sectionsHtml.join('') || `<div class="palette-empty">No matches for "${escapeHTML(q)}".</div>`;
  paletteActiveIdx = paletteItems.length ? 0 : -1;

  // Lazy heading-level command pass
  if ((paletteScope === 'all' || paletteScope === 'commands') && q.length >= 2) {
    const jobs = [];
    entryIndex.forEach((es, catId) => {
      const found = findCategory(catId);
      if (found.category) jobs.push(Promise.resolve({ c: found.category, es }));
    });
    chapterMatches.slice(0, 6).forEach(({ c }) => {
      if (!entryIndex.has(c.id)) jobs.push(getEntriesFor(c).then(es => ({ c, es })));
    });
    const groups = await Promise.all(jobs);
    if (!paletteInput || paletteInput.value.trim() !== q) return;

    const seen = new Set();
    const hits = [];
    groups.forEach(({ c, es }) => {
      (es || []).forEach(e => {
        const key = `${c.id}#${e.anchor}`;
        if (seen.has(key)) return;
        seen.add(key);
        const score = fuzzyScore(e.text, ql);
        if (score > 0) hits.push({ c, e, score });
      });
    });
    hits.sort((a, b) => b.score - a.score);
    const topHits = hits.slice(0, paletteScope === 'commands' ? 14 : 6);
    if (topHits.length) {
      if (paletteScope === 'commands' && sectionsHtml.length === 0) paletteList.innerHTML = '';
      if (sectionsHtml.length === 0 && paletteScope === 'all') paletteList.innerHTML = '';
      const groupLabel = document.createElement('div');
      groupLabel.className = 'palette-group-label';
      groupLabel.textContent = 'Commands & Headings';
      paletteList.appendChild(groupLabel);
      topHits.forEach(({ c, e }) => {
        const idx = paletteItems.length;
        const item = {
          href: `category.html?cat=${c.id}#${e.anchor}`,
          entryAnchor: e.anchor,
          title: e.text,
          subtitle: c.title,
          meta: 'Entry',
          iconHtml: termSvg
        };
        paletteItems.push(item);
        paletteList.insertAdjacentHTML('beforeend', renderItemRow(item, idx, q));
        if (idx === 0) paletteActiveIdx = 0;
      });
    }
  }
}

// ─── Theme & Connectivity ───
function setTheme(theme, persist = true) {
  document.documentElement.setAttribute('data-theme', theme);
  if (persist) {
    try { localStorage.setItem('theme', theme); } catch { /* private mode */ }
  }
  if (themeToggle) {
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0F0E13' : '#E95420');
}

function loadTheme() {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* ignore */ }
  if (saved) setTheme(saved);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark', false);
  else if (themeToggle) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

function updateOnlineStatus(announce = false) {
  const online = navigator.onLine !== false;
  if (offlineStatus) {
    offlineStatus.innerHTML = `<span class="status-dot ${online ? '' : 'offline'}" aria-hidden="true"></span><span>${online ? 'Offline Ready' : 'Offline Mode'}</span>`;
  }
  if (announce) showToast(online ? 'Back online' : 'You are offline — reading cached guides');
}

// ─── Event Listeners ───
function closeSidebar() {
  if (!sidebar) return;
  sidebar.classList.remove('open');
  if (sidebarOverlay) sidebarOverlay.classList.remove('active');
  if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
}

function setupEventListeners() {
  window.addEventListener('termtux:toast', (e) => {
    if (e.detail) showToast(String(e.detail));
  });

  window.addEventListener('online', () => updateOnlineStatus(true));
  window.addEventListener('offline', () => updateOnlineStatus(true));

  if (sidebarFilter) {
    sidebarFilter.addEventListener('input', () => renderSidebar(sidebarFilter.value));
  }

  if (menuToggle && sidebar && sidebarOverlay) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.add('open');
      sidebarOverlay.classList.add('active');
      menuToggle.setAttribute('aria-expanded', 'true');
    });
    sidebarOverlay.addEventListener('click', closeSidebar);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      setTheme(isDark ? 'light' : 'dark');
    });
  }

  if (openBookmarksBtn) {
    openBookmarksBtn.addEventListener('click', () => openPalette('saved'));
  }

  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-section-toggle]');
    if (toggle) {
      const section = toggle.parentElement;
      if (section) section.classList.toggle('collapsed');
      toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
      return;
    }

    const paletteTrigger = e.target.closest('[data-open-palette]');
    if (paletteTrigger) {
      e.preventDefault();
      closeSidebar();
      openPalette(paletteTrigger.getAttribute('data-open-palette') || 'all');
      return;
    }

    const openIdx = e.target.closest('[data-open-index]');
    if (openIdx) {
      if (sidebar) sidebar.classList.add('open');
      if (sidebarOverlay) sidebarOverlay.classList.add('active');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
      return;
    }

    const tagBtn = e.target.closest('[data-tag-search]');
    if (tagBtn) {
      openPalette('all', tagBtn.getAttribute('data-tag-search') || '');
      return;
    }

    const bmBtn = e.target.closest('[data-bookmark-toggle]');
    if (bmBtn) {
      const id = parseInt(bmBtn.getAttribute('data-bookmark-toggle'), 10);
      if (id) {
        const saved = toggleBookmark(id);
        bmBtn.classList.toggle('active', saved);
        bmBtn.setAttribute('aria-pressed', String(saved));
        bmBtn.innerHTML = `${saved ? starFilledSvg : starSvg}<span>${saved ? 'Saved' : 'Save'}</span>`;
      }
      return;
    }

    const cardStar = e.target.closest('[data-card-star]');
    if (cardStar) {
      e.preventDefault();
      e.stopPropagation();
      const id = parseInt(cardStar.getAttribute('data-card-star'), 10);
      if (id) {
        const saved = toggleBookmark(id);
        cardStar.classList.toggle('active', saved);
        cardStar.setAttribute('aria-pressed', String(saved));
        cardStar.setAttribute('aria-label', saved ? 'Remove bookmark' : 'Save chapter');
        cardStar.innerHTML = saved ? starFilledSvg : starSvg;
      }
      return;
    }

    const copyLinkBtn = e.target.closest('[data-copy-chapter-link]');
    if (copyLinkBtn) {
      const id = copyLinkBtn.getAttribute('data-copy-chapter-link');
      const url = `${window.location.origin}${window.location.pathname}?cat=${id}`;
      copyTextToClipboard(url).then(() => showToast('Chapter link copied')).catch(() => showToast('Could not copy link'));
      return;
    }

    const anchorCopy = e.target.closest('[data-anchor-copy]');
    if (anchorCopy) {
      const id = anchorCopy.getAttribute('data-anchor-copy');
      const base = `${window.location.origin}${window.location.pathname}${window.location.search}`;
      copyTextToClipboard(`${base}#${id}`).then(() => showToast('Section link copied')).catch(() => {});
      return;
    }

    const printBtn = e.target.closest('[data-print-page]');
    if (printBtn) {
      window.print();
      return;
    }

    const clearRecent = e.target.closest('[data-clear-recent]');
    if (clearRecent) {
      writeIdList(RECENT_KEY, []);
      renderPersonalShelf();
      showToast('Recent history cleared');
    }
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPalette('all');
      return;
    }

    if (e.key === 'Tab' && paletteBackdrop && paletteBackdrop.classList.contains('open')) {
      const focusable = Array.from(paletteBackdrop.querySelectorAll('button:not([hidden]):not([disabled]), input:not([disabled]), a[href]'))
        .filter(el => el.offsetParent !== null);
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (e.key === 'Escape') {
      if (paletteBackdrop && paletteBackdrop.classList.contains('open')) closePalette();
      else if (sidebar && sidebar.classList.contains('open')) closeSidebar();
      return;
    }

    if (typing || (paletteBackdrop && paletteBackdrop.classList.contains('open'))) return;

    if (e.key === '/') {
      e.preventDefault();
      openPalette('all');
      return;
    }

    if (window.location.pathname.includes('category')) {
      const id = getCategoryId();
      if (!id) return;
      if (e.key === 'b' || e.key === 'B') {
        const saved = toggleBookmark(id);
        const btn = document.getElementById('bookmarkBtn');
        if (btn) {
          btn.classList.toggle('active', saved);
          btn.setAttribute('aria-pressed', String(saved));
          btn.innerHTML = `${saved ? starFilledSvg : starSvg}<span>${saved ? 'Saved' : 'Save'}</span>`;
        }
      } else if (e.key === '[') {
        const { prev } = siblingChapters(id);
        if (prev) window.location.href = `category.html?cat=${prev.cat.id}`;
      } else if (e.key === ']') {
        const { next } = siblingChapters(id);
        if (next) window.location.href = `category.html?cat=${next.cat.id}`;
      }
    }
  });

  window.addEventListener('hashchange', () => {
    if (!window.location.pathname.includes('category')) return;
    const frag = window.location.hash.substring(1);
    if (frag && !/^\d+$/.test(frag) && !frag.startsWith('section-')) return;
    handleRouting();
    renderSidebar(sidebarFilter ? sidebarFilter.value : '');
    closeSidebar();
  });

  const progressFill = document.getElementById('readingProgressFill');
  if (backToTop || progressFill) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 320);
        if (progressFill) {
          const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 1000) / 10) : 0;
          progressFill.style.width = `${pct}%`;
        }
        ticking = false;
      });
    }, { passive: true });
    if (backToTop) {
      backToTop.addEventListener('click', () => {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  }

  if (window.matchMedia) {
    window.matchMedia('(max-width: 1024px)').addEventListener('change', () => closeSidebar());
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      let saved = null;
      try { saved = localStorage.getItem('theme'); } catch { /* ignore */ }
      if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
    });
  }
}

// ─── Boot ───
function init() {
  loadTheme();
  renderSidebar();
  updateBookmarkBadges();
  updateOnlineStatus(false);
  renderPersonalShelf();
  setupEventListeners();
  handleRouting();
}

init();

export { INTERACTIVE_TOOLS, showToast as toast };
