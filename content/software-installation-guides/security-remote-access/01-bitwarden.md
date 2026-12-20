---
title: "Bitwarden"
section: 4
category: 81
description: "Install Bitwarden — a free, open-source, cross-platform password manager with end-to-end encryption."
icon: "shield"
tags: ["bitwarden", "password", "security", "vault", "2fa", "encryption", "install"]
---

# Bitwarden (Password Manager)

## What is it?

A free, open-source password manager with end-to-end encryption across Linux, Windows, macOS, browsers, and phones. Stores logins, passkeys, secure notes, and TOTP codes safely.

---

## Method 1: Official `.deb` Package

1. Download `Bitwarden-*-amd64.deb` from the official [Bitwarden Desktop GitHub Releases](https://github.com/bitwarden/desktop/releases).
2. Install it with APT:

```bash
cd ~/Downloads
sudo apt install ./Bitwarden-*.deb
```

---

## Method 2: Flatpak (Flathub)

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Bitwarden
flatpak install flathub com.bitwarden.desktop
```

Launch via Flatpak:

```bash
flatpak run com.bitwarden.desktop
```

---

## Method 3: AppImage (Portable)

Download `Bitwarden-*-x86_64.AppImage` from [Bitwarden Desktop Releases](https://github.com/bitwarden/desktop/releases), then:

```bash
# Optional on Ubuntu if AppImages fail to launch
sudo apt install libfuse2

chmod +x Bitwarden-*.AppImage
./Bitwarden-*.AppImage
```

> **💡 Tip:** Pair the desktop app with the Bitwarden browser extension in Chrome, Brave, or Firefox for instant autofill.

---

## Uninstall

```bash
# If installed via .deb / APT
sudo apt remove bitwarden

# If installed via Flatpak
flatpak uninstall com.bitwarden.desktop
```
