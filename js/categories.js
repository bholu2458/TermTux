// category index & metadata
const sections = [
  {
    id: 1,
    folder: "getting-started",
    title: "Getting Started",
    description: "First steps to choosing a distribution and installing Linux.",
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>`,
    categories: [
      { id: 59, file: "01-linux-installation.md", title: "Linux Installation Guide", description: "Step-by-step guide to choosing a distro and installing Linux (Dual boot, UEFI, partitioning).", tags: ["install", "ubuntu", "distros", "dual-boot", "partition", "uefi", "bios", "usb"] }
    ]
  },
  {
    id: 2,
    folder: "system-logs-admin",
    title: "System Logs & Admin",
    description: "Core commands for system administration and logging.",
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>`,
    categories: [
      { id: 1, file: "01-system-logs.md", title: "System Logs (journalctl)", description: "View and filter system logs using journalctl — the Linux equivalent of Windows Event Viewer.", tags: ["logs", "journalctl", "debugging", "boot", "systemd", "troubleshooting"] },
      { id: 2, file: "02-system-health.md", title: "System Health & Monitoring", description: "Monitor system uptime, memory, disk space, and running processes.", tags: ["monitoring", "uptime", "memory", "disk", "cpu", "processes", "health"] },
      { id: 3, file: "03-package-management.md", title: "Package Management (APT)", description: "Manage software packages using Ubuntu's APT package manager — update, upgrade, and clean up.", tags: ["apt", "packages", "update", "upgrade", "drivers", "software"] },
      { id: 4, file: "04-bluetooth-troubleshooting.md", title: "Bluetooth Troubleshooting", description: "Fix common Bluetooth issues — restart the service, unblock devices, and check status.", tags: ["bluetooth", "troubleshooting", "rfkill", "wireless", "hardware"] },
      { id: 5, file: "05-time-synchronization.md", title: "Time Synchronization", description: "Check and fix system time, timezone, and NTP synchronization.", tags: ["time", "ntp", "timezone", "chrony", "synchronization"] },
      { id: 6, file: "06-snap-packages.md", title: "Snap Package Management", description: "Manage Snap packages — Ubuntu's containerized app format.", tags: ["snap", "packages", "update", "software"] },
      { id: 7, file: "07-hardware-info.md", title: "Hardware & System Information", description: "Get detailed hardware info — laptop model, BIOS version, serial number, and more.", tags: ["hardware", "bios", "serial", "model", "system-info", "dmidecode"] },
      { id: 8, file: "08-file-permissions.md", title: "File & Permission Management", description: "Make files executable, check permissions, and trust desktop files.", tags: ["permissions", "chmod", "executable", "desktop", "gnome"] },
      { id: 9, file: "09-sudo-admin.md", title: "Sudo / Admin Access", description: "Grant and revoke temporary passwordless sudo access for automation.", tags: ["sudo", "admin", "root", "security", "sudoers"] },
      { id: 10, file: "10-process-management.md", title: "Process Management", description: "Find, stop, and manage running processes.", tags: ["processes", "kill", "pid", "background", "nohup"] },
      { id: 11, file: "11-networking.md", title: "Networking", description: "Check web service status and send desktop notifications.", tags: ["networking", "curl", "notifications", "web", "service"] },
      { id: 12, file: "12-desktop-shortcuts.md", title: "Desktop Shortcuts", description: "Create and configure .desktop shortcut files for launching applications.", tags: ["desktop", "shortcuts", "launcher", "gnome", ".desktop"] },
      { id: 13, file: "13-reboot-shutdown.md", title: "Reboot / Shutdown", description: "Restart, shut down, or schedule a shutdown for your system.", tags: ["reboot", "shutdown", "restart", "power"] },
      { id: 63, file: "14-firewall-ufw.md", title: "Firewall Basics (UFW)", description: "Set up and manage Ubuntu's built-in firewall using UFW — Uncomplicated Firewall.", tags: ["firewall", "ufw", "security", "network", "ports", "beginner"] },
      { id: 66, file: "15-performance-monitoring.md", title: "Performance Monitoring", description: "Monitor CPU, memory, disk I/O, and network performance with iostat, vmstat, sar, and top.", tags: ["performance", "iostat", "vmstat", "sar", "top", "monitoring"] },
      { id: 69, file: "16-kernel-modules.md", title: "Kernel & Modules", description: "Manage Linux kernel modules, view hardware drivers, and configure kernel parameters at runtime.", tags: ["kernel", "modules", "lsmod", "modprobe", "sysctl"] },
      { id: 71, file: "17-swap-management.md", title: "Swap Management", description: "Create, resize, monitor, and tune swap space on Linux for better memory management.", tags: ["swap", "memory", "swapfile", "swapon", "swapoff"] },
      { id: 73, file: "18-system-recovery.md", title: "System Recovery & Live USB", description: "Recover a broken system — GRUB, recovery mode, chroot, and repair without reinstalling.", tags: ["recovery", "grub", "chroot", "live-usb", "repair", "boot"] },
      { id: 77, file: "19-audio-linux.md", title: "Audio on Linux", description: "Manage audio, troubleshoot sound, and control PulseAudio and ALSA from the terminal.", tags: ["audio", "pulseaudio", "alsa", "aplay", "pactl", "sound"] },
      { id: 78, file: "20-hardware-stress-testing.md", title: "Hardware Stress Testing", description: "Benchmark and stress test CPU, GPU, RAM, cache, and thermals with stress-ng and glmark2.", tags: ["stress", "benchmark", "stress-ng", "glmark2", "cpu", "gpu", "ram", "thermals", "burn-in", "hardware"] }
    ]
  },
  {
    id: 3,
    folder: "essential-beginner-commands",
    title: "Essential Beginner Commands",
    description: "Navigation, file operations, and basics.",
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path></svg>`,
    categories: [
      { id: 14, file: "01-file-navigation.md", title: "Navigating the File System", description: "Move around the file system, list files, and find your way in the terminal.", tags: ["navigation", "cd", "ls", "pwd", "directory", "filesystem", "beginner"] },
      { id: 15, file: "02-file-operations.md", title: "File & Folder Operations", description: "Create, copy, move, rename, and delete files and folders.", tags: ["files", "folders", "copy", "move", "delete", "rename", "symlink", "beginner"] },
      { id: 16, file: "03-viewing-editing.md", title: "Viewing & Editing Files", description: "View file contents, edit files in the terminal, count lines, and compare files.", tags: ["cat", "head", "tail", "less", "nano", "gedit", "editing", "viewing", "beginner"] },
      { id: 17, file: "04-searching-finding.md", title: "Searching & Finding", description: "Find files by name, size, or date, and search inside files for text patterns.", tags: ["find", "grep", "search", "locate", "which", "whereis", "beginner"] },
      { id: 18, file: "05-user-permissions.md", title: "User & Permission Management", description: "Manage users, groups, passwords, and file permissions with the numeric cheat sheet.", tags: ["users", "permissions", "chmod", "chown", "groups", "sudo", "security", "beginner"] },
      { id: 19, file: "06-archives-compression.md", title: "Archive & Compression", description: "Compress and extract files using tar, gzip, and zip.", tags: ["archive", "compression", "tar", "zip", "gzip", "extract", "beginner"] },
      { id: 20, file: "07-system-services.md", title: "System Services (systemctl)", description: "Start, stop, enable, and manage system services with systemctl.", tags: ["systemctl", "services", "systemd", "enable", "disable", "start", "stop", "beginner"] },
      { id: 21, file: "08-installing-software.md", title: "Installing Software (Beyond APT)", description: "Install software using APT, dpkg, flatpak, PPAs, and more.", tags: ["apt", "dpkg", "flatpak", "ppa", "install", "software"] },
      { id: 22, file: "09-networking-commands.md", title: "Networking Commands", description: "Check IPs, test connectivity, manage Wi-Fi, and troubleshoot network issues.", tags: ["networking", "ip", "ping", "wget", "curl", "wifi", "dns"] },
      { id: 23, file: "10-disk-usb.md", title: "Disk & USB Drive Management", description: "Manage disks, partitions, USB drives, and storage.", tags: ["disk", "usb", "mount", "fdisk", "storage", "partition"] },
      { id: 24, file: "11-display-screen.md", title: "Display & Screen", description: "Manage display resolution, brightness, and screen settings.", tags: ["display", "screen", "resolution", "brightness", "xrandr"] },
      { id: 25, file: "12-environment-variables.md", title: "Environment Variables", description: "Set, view, and manage environment variables and PATH.", tags: ["env", "environment", "variables", "path", "export", "bashrc"] },
      { id: 26, file: "13-scheduled-tasks.md", title: "Scheduled Tasks (Cron)", description: "Automate tasks with cron jobs and at commands.", tags: ["cron", "crontab", "schedule", "automation", "at"] },
      { id: 27, file: "14-getting-help.md", title: "Getting Help", description: "Use man pages, --help, info, and other help commands.", tags: ["man", "help", "info", "whatis", "apropos"] },
      { id: 28, file: "15-terminal-shortcuts.md", title: "Terminal Shortcuts", description: "Essential keyboard shortcuts for the terminal.", tags: ["shortcuts", "keyboard", "terminal", "hotkeys"] },
      { id: 29, file: "16-gnome-shortcuts.md", title: "GNOME Shortcuts", description: "Essential keyboard shortcuts for the GNOME desktop.", tags: ["shortcuts", "keyboard", "gnome", "desktop", "hotkeys"] },
      { id: 30, file: "17-windows-linux-cheatsheet.md", title: "Windows → Linux Cheat Sheet", description: "Find Linux equivalents for common Windows commands and actions.", tags: ["windows", "linux", "translation", "cheatsheet", "migration"] },
      { id: 31, file: "18-useful-tools.md", title: "Useful Tools to Install", description: "Recommended tools to enhance your Ubuntu experience.", tags: ["tools", "utilities", "recommended", "install"] },
      { id: 61, file: "19-ssh-configuration.md", title: "SSH & Remote Access", description: "Generate SSH keys, use passwordless logins, configure server shortcuts, and secure remote access.", tags: ["ssh", "remote", "keys", "security", "ssh-config", "beginner"] },
      { id: 62, file: "20-terminal-customization.md", title: "Terminal Customisation", description: "Swap shell to Zsh, install Oh My Zsh, add code-highlighting plugins, and style your prompt with Starship.", tags: ["zsh", "oh-my-zsh", "starship", "theme", "terminal", "customize", "beginner"] },
      { id: 64, file: "21-text-processing.md", title: "Text Processing (sed, awk, grep)", description: "Master the Unix text processing toolbox — sed, awk, sort, uniq, cut, tr, and jq.", tags: ["sed", "awk", "grep", "sort", "uniq", "cut", "tr", "jq"] },
      { id: 65, file: "22-filesystem-storage.md", title: "Filesystem & Storage Management", description: "Create filesystems, format drives, manage partitions, and use fstab for automatic mounting.", tags: ["filesystem", "mkfs", "mount", "fstab", "partition", "fsck"] },
      { id: 67, file: "23-rsync-backups.md", title: "rsync & Data Backups", description: "Back up and synchronize files using rsync — the most powerful copying tool on Linux.", tags: ["rsync", "backup", "sync", "data", "transfer"] },
      { id: 68, file: "24-network-diagnostics.md", title: "Network Diagnostics & Tools", description: "Advanced network troubleshooting with dig, nmap, lsof, ss deep, and tcpdump.", tags: ["dig", "nmap", "tcpdump", "lsof", "network", "diagnostics"] },
      { id: 72, file: "25-tmux-terminal-multiplexer.md", title: "tmux — Terminal Multiplexer", description: "Manage multiple terminal sessions inside a single window with tmux — split panes, detach, and reattach.", tags: ["tmux", "terminal", "multiplexer", "sessions", "panes", "productivity"] }
    ]
  },
  {
    id: 4,
    folder: "software-installation-guides",
    title: "Software Installation Guides",
    description: "Install popular apps like VS Code, Chrome, and Discord.",
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>`,
    categories: [
      { id: 33, group: "Browsers", subfolder: "browsers", file: "01-google-chrome.md", title: "Google Chrome", description: "Install Google Chrome browser on Ubuntu.", tags: ["chrome","browser","google","install","web","deb"] },
      { id: 34, group: "Browsers", subfolder: "browsers", file: "02-brave-browser.md", title: "Brave Browser", description: "Install Brave — a privacy-focused browser built on Chromium.", tags: ["brave","browser","privacy","chromium","install","web"] },
      { id: 32, group: "Coding & Productivity", subfolder: "coding-productivity", file: "01-vscode.md", title: "Visual Studio Code", description: "Install and set up VS Code — a powerful, free code editor by Microsoft.", tags: ["vscode","editor","code","ide","microsoft","install","extensions"] },
      { id: 35, group: "Coding & Productivity", subfolder: "coding-productivity", file: "02-antigravity.md", title: "Google Antigravity", description: "Install Google Antigravity — an AI-powered desktop coding assistant.", tags: ["antigravity","google","ai","coding","assistant","install"] },
      { id: 80, group: "Coding & Productivity", subfolder: "coding-productivity", file: "03-obsidian.md", title: "Obsidian", description: "Install Obsidian — a local-first Markdown note-taking app and personal knowledge base.", tags: ["obsidian","notes","markdown","knowledge-base","pkm","second-brain","install"] },
      { id: 43, group: "Coding & Productivity", subfolder: "coding-productivity", file: "04-libreoffice.md", title: "LibreOffice", description: "Install LibreOffice — free Microsoft Office alternative.", tags: ["libreoffice","office","word","excel","powerpoint","install"] },
      { id: 44, group: "Communication", subfolder: "communication", file: "01-thunderbird.md", title: "Thunderbird", description: "Install Thunderbird — free email client and Outlook alternative.", tags: ["thunderbird","email","mail","outlook","mozilla","install"] },
      { id: 39, group: "Communication", subfolder: "communication", file: "02-discord.md", title: "Discord", description: "Install Discord — voice, video, and text chat platform.", tags: ["discord","chat","voice","gaming","community","install"] },
      { id: 42, group: "Communication", subfolder: "communication", file: "03-telegram.md", title: "Telegram", description: "Install Telegram — fast, secure messaging app for Linux.", tags: ["telegram","messaging","chat","communication","install"] },
      { id: 94, group: "Communication", subfolder: "communication", file: "04-signal.md", title: "Signal Desktop", description: "Install Signal Desktop — private, end-to-end encrypted messaging via Signal's official APT repository.", tags: ["signal","messaging","chat","privacy","encryption","desktop","install"] },
      { id: 37, group: "Graphics & 3D", subfolder: "graphics-3d", file: "01-gimp.md", title: "GIMP", description: "Install GIMP — a free and open-source Photoshop alternative.", tags: ["gimp","image","editor","photoshop","graphics","install"] },
      { id: 87, group: "Graphics & 3D", subfolder: "graphics-3d", file: "02-inkscape.md", title: "Inkscape", description: "Install Inkscape — a free, open-source vector graphics editor (Adobe Illustrator alternative).", tags: ["inkscape","vector","svg","design","graphics","illustrator","logo","install"] },
      { id: 88, group: "Graphics & 3D", subfolder: "graphics-3d", file: "03-blender.md", title: "Blender", description: "Install Blender — the free, open-source 3D modeling, animation, VFX, and rendering suite.", tags: ["blender","3d","modeling","animation","rendering","vfx","graphics","install"] },
      { id: 36, group: "Video, Audio & Media", subfolder: "video-audio-media", file: "01-vlc.md", title: "VLC Media Player", description: "Install VLC — the best media player that plays every format.", tags: ["vlc","media","video","audio","player","install"] },
      { id: 40, group: "Video, Audio & Media", subfolder: "video-audio-media", file: "02-spotify.md", title: "Spotify", description: "Install Spotify — music streaming service for Linux.", tags: ["spotify","music","streaming","audio","install"] },
      { id: 38, group: "Video, Audio & Media", subfolder: "video-audio-media", file: "03-obs-studio.md", title: "OBS Studio", description: "Install OBS Studio — the #1 tool for screen recording and live streaming.", tags: ["obs","screen-recording","streaming","twitch","youtube","install"] },
      { id: 86, group: "Video, Audio & Media", subfolder: "video-audio-media", file: "04-kdenlive.md", title: "Kdenlive", description: "Install Kdenlive — a free, open-source multi-track video editor for Linux.", tags: ["kdenlive","video","editor","editing","timeline","youtube","media","install"] },
      { id: 89, group: "Video, Audio & Media", subfolder: "video-audio-media", file: "05-audacity.md", title: "Audacity", description: "Install Audacity — a free, open-source multi-track audio recorder and editor.", tags: ["audacity","audio","sound","recording","podcast","editor","media","install"] },
      { id: 90, group: "Video, Audio & Media", subfolder: "video-audio-media", file: "06-handbrake.md", title: "HandBrake", description: "Install HandBrake — an open-source video transcoder and compressor for MP4, MKV, and WebM.", tags: ["handbrake","video","transcode","compress","convert","mp4","mkv","media","install"] },
      { id: 95, group: "File Sharing & Sync", subfolder: "file-sharing-sync", file: "01-ruach.md", title: "Ruach", description: "Install Ruach — high-speed, 100% offline local file sharing across Android, Windows, and Linux.", tags: ["ruach","file-sharing","transfer","offline","lan","wifi","p2p","weblink","android","install"] },
      { id: 82, group: "File Sharing & Sync", subfolder: "file-sharing-sync", file: "02-localsend.md", title: "LocalSend", description: "Install LocalSend — an open-source AirDrop alternative for fast, encrypted local Wi-Fi file sharing.", tags: ["localsend","airdrop","transfer","share","wifi","lan","files","install"] },
      { id: 92, group: "File Sharing & Sync", subfolder: "file-sharing-sync", file: "03-syncthing.md", title: "Syncthing", description: "Install Syncthing — continuous, encrypted peer-to-peer file synchronization across your own devices.", tags: ["syncthing","sync","backup","p2p","files","lan","networking","install"] },
      { id: 45, group: "File Sharing & Sync", subfolder: "file-sharing-sync", file: "04-qbittorrent.md", title: "qBittorrent", description: "Install qBittorrent — a clean, ad-free torrent client.", tags: ["qbittorrent","torrent","download","p2p","install"] },
      { id: 81, group: "Security & Remote Access", subfolder: "security-remote-access", file: "01-bitwarden.md", title: "Bitwarden", description: "Install Bitwarden — a free, open-source, cross-platform password manager with end-to-end encryption.", tags: ["bitwarden","password","security","vault","2fa","encryption","install"] },
      { id: 91, group: "Security & Remote Access", subfolder: "security-remote-access", file: "02-keepassxc.md", title: "KeePassXC", description: "Install KeePassXC — a free, open-source, offline-first password manager using encrypted .kdbx vaults.", tags: ["keepassxc","password","offline","kdbx","security","vault","2fa","install"] },
      { id: 85, group: "Security & Remote Access", subfolder: "security-remote-access", file: "03-tailscale.md", title: "Tailscale", description: "Install Tailscale — a zero-config WireGuard mesh VPN for connecting your laptops, servers, and phones securely.", tags: ["tailscale","vpn","wireguard","mesh","remote","ssh","networking","install"] },
      { id: 93, group: "Security & Remote Access", subfolder: "security-remote-access", file: "04-rustdesk.md", title: "RustDesk", description: "Install RustDesk — an open-source remote desktop app (TeamViewer and AnyDesk alternative).", tags: ["rustdesk","remote-desktop","teamviewer","anydesk","vnc","support","install"] },
      { id: 47, group: "System & Disk Utilities", subfolder: "system-disk-utilities", file: "01-htop.md", title: "htop", description: "Install htop — an interactive, colorful process viewer.", tags: ["htop","process","task-manager","monitor","system","install"] },
      { id: 83, group: "System & Disk Utilities", subfolder: "system-disk-utilities", file: "02-mission-center.md", title: "Mission Center", description: "Install Mission Center — a modern Windows Task Manager-style monitor for CPU, GPU, RAM, Disk, and Network.", tags: ["mission-center","task-manager","gpu","cpu","ram","disk","network","monitor","install"] },
      { id: 48, group: "System & Disk Utilities", subfolder: "system-disk-utilities", file: "03-timeshift.md", title: "Timeshift", description: "Install Timeshift — system backup and restore tool (HIGHLY RECOMMENDED!).", tags: ["timeshift","backup","restore","snapshot","system","install","safety"] },
      { id: 79, group: "System & Disk Utilities", subfolder: "system-disk-utilities", file: "04-qdiskinfo.md", title: "QDiskInfo", description: "Install QDiskInfo — an open-source CrystalDiskInfo alternative for checking SSD/HDD/NVMe S.M.A.R.T. health.", tags: ["qdiskinfo","crystaldiskinfo","disk","ssd","hdd","nvme","smart","smartctl","health","temperature","install"] },
      { id: 84, group: "System & Disk Utilities", subfolder: "system-disk-utilities", file: "05-gparted.md", title: "GParted", description: "Install GParted — the classic visual partition editor for resizing, creating, and formatting disks.", tags: ["gparted","partition","disk","format","usb","resize","ext4","ntfs","install"] },
      { id: 46, group: "System & Disk Utilities", subfolder: "system-disk-utilities", file: "06-flameshot.md", title: "Flameshot", description: "Install Flameshot — a powerful screenshot tool with annotation support.", tags: ["flameshot","screenshot","snipping-tool","annotation","install"] },
      { id: 41, group: "Gaming", subfolder: "gaming", file: "01-steam.md", title: "Steam", description: "Install Steam — Valve's game store and launcher for Linux gaming.", tags: ["steam","gaming","games","proton","valve","install"] }
    ]
  },
  {
    id: 5,
    folder: "developer-tools",
    title: "Developer Tools",
    description: "Python, Node.js, Git, Docker, and Java.",
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>`,
    categories: [
      { id: 49, file: "01-python.md", title: "Python", description: "Install and manage Python, pip, virtual environments.", tags: ["python", "pip", "venv", "programming", "developer"] },
      { id: 50, file: "02-nodejs-npm.md", title: "Node.js & NPM", description: "Install Node.js and npm for JavaScript development.", tags: ["nodejs", "npm", "javascript", "nvm", "developer"] },
      { id: 51, file: "03-git.md", title: "Git", description: "Set up and use Git for version control.", tags: ["git", "github", "version-control", "developer"] },
      { id: 52, file: "04-docker.md", title: "Docker", description: "Install and use Docker for containerized applications.", tags: ["docker", "containers", "devops", "developer"] },
      { id: 53, file: "05-java.md", title: "Java (JDK)", description: "Install Java JDK for Java development.", tags: ["java", "jdk", "jre", "developer"] }
    ]
  },
  {
    id: 6,
    folder: "deep-dive-explanations",
    title: "Deep Dive Explanations",
    description: "Understanding how Linux actually works.",
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>`,
    categories: [
      { id: 54, file: "01-linux-filesystem.md", title: "The Linux Filesystem Explained", description: "Understand the Linux directory structure and hierarchy.", tags: ["filesystem", "directories", "structure", "fhs", "deep-dive"] },
      { id: 55, file: "02-apt-explained.md", title: "APT Package Manager", description: "Deep dive into how APT finds, downloads, and installs packages.", tags: ["apt", "package-manager", "repositories", "deep-dive"] },
      { id: 56, file: "03-piping-redirection.md", title: "Piping & Redirection", description: "Master the pipe operator, input/output redirection, and command chaining.", tags: ["pipe", "redirection", "stdin", "stdout", "deep-dive"] },
      { id: 57, file: "04-common-problems.md", title: "Common Problems & Fixes", description: "Solutions for the most common Ubuntu/Linux problems.", tags: ["problems", "fixes", "troubleshooting", "errors", "deep-dive"] },
      { id: 58, file: "05-snap-vs-flatpak.md", title: "Snap vs Flatpak vs APT vs .DEB", description: "Understand the differences between package formats and when to use each.", tags: ["snap", "flatpak", "apt", "deb", "appimage", "deep-dive"] },
      { id: 60, file: "06-bash-scripting.md", title: "Bash Scripting Basics", description: "Learn to write automation scripts, use variables, loops, conditionals, and write your first .sh script.", tags: ["bash", "scripting", "automation", "variables", "loops", "if-else", "sh", "developer"] },
      { id: 70, file: "07-permissions-deep.md", title: "Advanced Permissions & Security", description: "Beyond chmod — umask, SUID/SGID, sticky bit, ACLs, and file system security features.", tags: ["permissions", "umask", "suid", "sgid", "sticky", "acl"] },
      { id: 74, file: "08-openssl-gpg-encryption.md", title: "Encryption & GPG", description: "Encrypt files, sign emails, manage keys, and verify integrity with GPG, OpenSSL, and checksums.", tags: ["gpg", "openssl", "encryption", "sha256", "checksum", "security"] },
      { id: 75, file: "09-git-deep-dive.md", title: "Git Deep Dive", description: "Advanced Git workflows — branching, rebase vs merge, bisect, stashing, reflog, and submodules.", tags: ["git", "branching", "rebase", "merge", "stash", "reflog", "bisect"] },
      { id: 76, file: "10-docker-deep-dive.md", title: "Docker Deep Dive", description: "Build images with Dockerfile, use Compose for multi-container apps, manage volumes and networks.", tags: ["docker", "compose", "dockerfile", "containers", "volumes", "networks"] }
    ]
  }
];

// Dynamically generate slugs for all categories at runtime
sections.forEach(s => {
  s.categories.forEach(c => {
    c.path = c.subfolder ? `content/${s.folder}/${c.subfolder}/${c.file}` : `content/${s.folder}/${c.file}`;
    c.slug = c.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  });
});

export { sections };
