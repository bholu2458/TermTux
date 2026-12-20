---
title: "LocalSend"
section: 4
category: 82
description: "Install LocalSend — an open-source AirDrop alternative for fast, encrypted local Wi-Fi file sharing."
icon: "share-2"
tags: ["localsend", "airdrop", "transfer", "share", "wifi", "lan", "files", "install"]
---

# LocalSend (AirDrop Alternative for Linux)

## What is it?

An open-source, cross-platform alternative to **Apple AirDrop**. Send files, folders, and text messages between Linux, Windows, macOS, Android, and iPhone devices over your local Wi-Fi — no cloud, no cables, and no account required.

---

## Method 1: Official `.deb` Package (Recommended)

1. Download `LocalSend-*-linux-x86-64.deb` from the official [LocalSend GitHub Releases](https://github.com/localsend/localsend/releases).
2. Install it with APT:

```bash
cd ~/Downloads
sudo apt install ./LocalSend-*-linux-x86-64.deb
```

---

## Method 2: Flatpak (Flathub)

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install LocalSend
flatpak install flathub org.localsend.localsend_app
```

Launch via Flatpak:

```bash
flatpak run org.localsend.localsend_app
```

---

## Allow Through UFW Firewall (Important)

LocalSend uses **port `53317`** (TCP and UDP) for device discovery and file transfers. If UFW is enabled, allow it:

```bash
sudo ufw allow 53317/tcp
sudo ufw allow 53317/udp
sudo ufw reload
```

> **💡 Security Tip:** On shared or public Wi-Fi, restrict the rule to your local home subnet instead (adjust the IP range to match your router):
>
> ```bash
> sudo ufw allow from 192.168.1.0/24 to any port 53317 proto tcp
> sudo ufw allow from 192.168.1.0/24 to any port 53317 proto udp
> ```

---

## Uninstall

```bash
# If installed via .deb / APT
sudo apt remove localsend

# If installed via Flatpak
flatpak uninstall org.localsend.localsend_app
```
