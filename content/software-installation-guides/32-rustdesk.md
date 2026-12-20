---
title: "RustDesk"
section: 4
category: 93
description: "Install RustDesk — an open-source remote desktop app (TeamViewer and AnyDesk alternative)."
icon: "monitor"
tags: ["rustdesk", "remote-desktop", "teamviewer", "anydesk", "vnc", "support", "install"]
---

# RustDesk (Open-Source Remote Desktop)

## What is it?

A free, open-source remote desktop client and alternative to **TeamViewer / AnyDesk**. Works out of the box and also lets you self-host your own relay server for full privacy and control.

---

## Method 1: Official `.deb` Package (Recommended)

Installing the `.deb` registers the background service for unattended access and pulls dependencies via APT:

1. Download the Ubuntu/Debian `.deb` (`rustdesk-*-x86_64.deb`) from [RustDesk GitHub Releases](https://github.com/rustdesk/rustdesk/releases).
2. Install it from your Downloads folder:

```bash
cd ~/Downloads
sudo apt install ./rustdesk-*.deb
```

---

## Method 2: Flatpak (Flathub)

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install RustDesk
flatpak install flathub com.rustdesk.RustDesk
```

Launch via Flatpak:

```bash
flatpak run com.rustdesk.RustDesk
```

> **💡 Wayland Note:** On Ubuntu Wayland sessions, unattended remote input works most reliably on an **Xorg** session (selectable from the gear icon on the login screen).

---

## Uninstall

```bash
# If installed via .deb / APT
sudo apt remove rustdesk

# If installed via Flatpak
flatpak uninstall com.rustdesk.RustDesk
```
