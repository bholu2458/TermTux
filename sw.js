const CACHE_NAME = 'termtux-cache-v21';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './category.html',
  './404.html',
  './tools.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './sitemap.xml',
  './robots.txt',
  './css/yaru-tokens.css',
  './css/layout.css',
  './css/components.css',
  './css/animations.css',
  './js/categories.js',
  './js/markdown-renderer.js',
  './js/app.js',
  './js/tools.js',
  './content/getting-started/01-linux-installation.md',
  './content/system-logs-admin/01-system-logs.md',
  './content/system-logs-admin/02-system-health.md',
  './content/system-logs-admin/03-package-management.md',
  './content/system-logs-admin/04-bluetooth-troubleshooting.md',
  './content/system-logs-admin/05-time-synchronization.md',
  './content/system-logs-admin/06-snap-packages.md',
  './content/system-logs-admin/07-hardware-info.md',
  './content/system-logs-admin/08-file-permissions.md',
  './content/system-logs-admin/09-sudo-admin.md',
  './content/system-logs-admin/10-process-management.md',
  './content/system-logs-admin/11-networking.md',
  './content/system-logs-admin/12-desktop-shortcuts.md',
  './content/system-logs-admin/13-reboot-shutdown.md',
  './content/system-logs-admin/14-firewall-ufw.md',
  './content/system-logs-admin/15-performance-monitoring.md',
  './content/system-logs-admin/16-kernel-modules.md',
  './content/system-logs-admin/17-swap-management.md',
  './content/system-logs-admin/18-system-recovery.md',
  './content/system-logs-admin/19-audio-linux.md',
  './content/system-logs-admin/20-hardware-stress-testing.md',
  './content/essential-beginner-commands/01-file-navigation.md',
  './content/essential-beginner-commands/02-file-operations.md',
  './content/essential-beginner-commands/03-viewing-editing.md',
  './content/essential-beginner-commands/04-searching-finding.md',
  './content/essential-beginner-commands/05-user-permissions.md',
  './content/essential-beginner-commands/06-archives-compression.md',
  './content/essential-beginner-commands/07-system-services.md',
  './content/essential-beginner-commands/08-installing-software.md',
  './content/essential-beginner-commands/09-networking-commands.md',
  './content/essential-beginner-commands/10-disk-usb.md',
  './content/essential-beginner-commands/11-display-screen.md',
  './content/essential-beginner-commands/12-environment-variables.md',
  './content/essential-beginner-commands/13-scheduled-tasks.md',
  './content/essential-beginner-commands/14-getting-help.md',
  './content/essential-beginner-commands/15-terminal-shortcuts.md',
  './content/essential-beginner-commands/16-gnome-shortcuts.md',
  './content/essential-beginner-commands/17-windows-linux-cheatsheet.md',
  './content/essential-beginner-commands/18-useful-tools.md',
  './content/essential-beginner-commands/19-ssh-configuration.md',
  './content/essential-beginner-commands/20-terminal-customization.md',
  './content/essential-beginner-commands/21-text-processing.md',
  './content/essential-beginner-commands/22-filesystem-storage.md',
  './content/essential-beginner-commands/23-rsync-backups.md',
  './content/essential-beginner-commands/24-network-diagnostics.md',
  './content/essential-beginner-commands/25-tmux-terminal-multiplexer.md',
  './content/software-installation-guides/01-vscode.md',
  './content/software-installation-guides/02-google-chrome.md',
  './content/software-installation-guides/03-brave-browser.md',
  './content/software-installation-guides/04-antigravity.md',
  './content/software-installation-guides/05-vlc.md',
  './content/software-installation-guides/06-gimp.md',
  './content/software-installation-guides/07-obs-studio.md',
  './content/software-installation-guides/08-discord.md',
  './content/software-installation-guides/09-spotify.md',
  './content/software-installation-guides/10-steam.md',
  './content/software-installation-guides/11-telegram.md',
  './content/software-installation-guides/12-libreoffice.md',
  './content/software-installation-guides/13-thunderbird.md',
  './content/software-installation-guides/14-qbittorrent.md',
  './content/software-installation-guides/15-flameshot.md',
  './content/software-installation-guides/16-htop.md',
  './content/software-installation-guides/17-timeshift.md',
  './content/software-installation-guides/18-qdiskinfo.md',
  './content/software-installation-guides/19-obsidian.md',
  './content/software-installation-guides/20-bitwarden.md',
  './content/software-installation-guides/21-localsend.md',
  './content/software-installation-guides/22-mission-center.md',
  './content/software-installation-guides/23-gparted.md',
  './content/software-installation-guides/24-tailscale.md',
  './content/software-installation-guides/25-kdenlive.md',
  './content/software-installation-guides/26-inkscape.md',
  './content/software-installation-guides/27-blender.md',
  './content/software-installation-guides/28-audacity.md',
  './content/software-installation-guides/29-handbrake.md',
  './content/software-installation-guides/30-keepassxc.md',
  './content/software-installation-guides/31-syncthing.md',
  './content/software-installation-guides/32-rustdesk.md',
  './content/software-installation-guides/33-signal.md',
  './content/software-installation-guides/34-ruach.md',
  './content/developer-tools/01-python.md',
  './content/developer-tools/02-nodejs-npm.md',
  './content/developer-tools/03-git.md',
  './content/developer-tools/04-docker.md',
  './content/developer-tools/05-java.md',
  './content/deep-dive-explanations/01-linux-filesystem.md',
  './content/deep-dive-explanations/02-apt-explained.md',
  './content/deep-dive-explanations/03-piping-redirection.md',
  './content/deep-dive-explanations/04-common-problems.md',
  './content/deep-dive-explanations/05-snap-vs-flatpak.md',
  './content/deep-dive-explanations/06-bash-scripting.md',
  './content/deep-dive-explanations/07-permissions-deep.md',
  './content/deep-dive-explanations/08-openssl-gpg-encryption.md',
  './content/deep-dive-explanations/09-git-deep-dive.md',
  './content/deep-dive-explanations/10-docker-deep-dive.md'
];

// Install Event - Pre-cache core shell assets (tolerate single-file failures)
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Add in small batches so one 404 doesn't abort the whole install
      for (const url of PRECACHE_ASSETS) {
        try {
          await cache.add(url);
        } catch (err) {
          console.warn('SW precache skip:', url, err);
        }
      }
    }).then(() => self.skipWaiting())
  );
});

// Activate Event - Clean up old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Network-First for HTML/Content, Cache-First for static assets
self.addEventListener('fetch', (e) => {
  // Only handle GET requests and local requests
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith(self.location.origin)) return;

  const url = new URL(e.request.url);

  // Extensionless URLs exist in production (/category, /tools via 308 from .html)
  const isCategoryPage = url.pathname.includes('category.html') || url.pathname.endsWith('/category');
  const isToolsPage = url.pathname.includes('tools.html') || url.pathname.endsWith('/tools');

  // Check if it is a page request or a content file request
  // Note: ?cat= query form is SEO-indexable; strip search for matching.
  const isHtmlOrContent =
    url.pathname === '/' ||
    url.pathname.endsWith('/') ||
    url.pathname.includes('index.html') ||
    isCategoryPage ||
    isToolsPage ||
    url.pathname.includes('content/');

  if (isHtmlOrContent) {
    // Network-First strategy (ignore query for cache key on category pages)
    const cacheKey = isCategoryPage && url.search
      ? new Request(url.pathname, { headers: e.request.headers })
      : e.request;
    e.respondWith(
      fetch(e.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(e.request, copy);
              // Also store query-less category shell for offline ?cat= hits
              if (cacheKey !== e.request) cache.put(cacheKey, response.clone());
            });
          }
          return response;
        })
        .catch(() => {
          // If offline, check cache
          return caches.match(e.request).then((cachedResponse) => {
            if (cachedResponse) return cachedResponse;
            if (cacheKey !== e.request) return caches.match(cacheKey);
            // Fallbacks
            if (isCategoryPage) {
              return caches.match('./category.html');
            }
            return caches.match('./index.html') || caches.match('./404.html');
          });
        })
    );
  } else {
    // Cache-First strategy for static assets (CSS, JS, fonts)
    e.respondWith(
      caches.match(e.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;

        return fetch(e.request).then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(e.request, copy);
            });
          }
          return response;
        });
      })
    );
  }
});
