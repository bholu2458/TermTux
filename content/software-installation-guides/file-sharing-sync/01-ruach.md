---
title: "Ruach"
section: 4
category: 95
description: "Install Ruach — high-speed, 100% offline local file sharing across Android, Windows, and Linux."
icon: "share-2"
tags: ["ruach", "file-sharing", "transfer", "offline", "lan", "wifi", "p2p", "weblink", "android", "install"]
---

# Ruach (Offline Local File Sharing)

## What is it?

A direct, high-speed, **100% offline file sharing** app for **Android, Windows, and Linux** (no cloud, no accounts, no tracking, and no file size limits).

- **Direct Mesh (App-to-App):** Zero-config peer discovery over local Wi-Fi, Ethernet, or mobile hotspots.
- **WebLink Mode:** Share files to any browser (iPhone, iPad, Mac, or guest PC) via a local QR code or link — no app needed on the receiving device.
- **Integrity Verified:** Preserves nested folder hierarchies and verifies transfers with SHA-256 checksums.

---

## Installation (Debian / Ubuntu / Pop!_OS / Mint)

Download and install the latest official `Ruach.deb` package from [bholu2458/Ruach Releases](https://github.com/bholu2458/Ruach/releases/latest):

```bash
# Download the latest .deb package
curl -LO https://github.com/bholu2458/Ruach/releases/latest/download/Ruach.deb

# Install via APT (handles dependencies automatically)
sudo apt install ./Ruach.deb
```

---

## Verify Package Authenticity (SHA-256)

Check the downloaded `.deb` against the official `SHA256SUMS.txt` before installing:

```bash
curl -LO https://github.com/bholu2458/Ruach/releases/latest/download/SHA256SUMS.txt
sha256sum -c --ignore-missing SHA256SUMS.txt
```

> **💡 Tip:** You should see `Ruach.deb: OK`.

---

## Other Platforms

Official builds are published on the same [GitHub Releases](https://github.com/bholu2458/Ruach/releases/latest) page:

| Platform | Package | Requirements |
|----------|---------|--------------|
| **Android** | `Ruach.apk` | Android 11+ (API 30–34) |
| **Windows (Installer)** | `Ruach.msi` | Windows 10 & 11 (64-bit) |
| **Windows (Portable)** | `Ruach.exe` | Standalone executable |
| **Linux** | `Ruach.deb` | Debian, Ubuntu, Pop!_OS, Mint |

> **💡 Note:** Transfers stay strictly inside your local Wi-Fi, Ethernet, or mobile hotspot. Make sure both devices are on the same local network.
