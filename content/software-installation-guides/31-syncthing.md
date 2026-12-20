---
title: "Syncthing"
section: 4
category: 92
description: "Install Syncthing — continuous, encrypted peer-to-peer file synchronization across your own devices."
icon: "refresh-cw"
tags: ["syncthing", "sync", "backup", "p2p", "files", "lan", "networking", "install"]
---

# Syncthing (Peer-to-Peer File Sync)

## What is it?

A continuous, open-source, encrypted **peer-to-peer file synchronization** tool. Keeps folders automatically in sync across your Linux desktop, laptop, server, and Android phone without a central cloud server.

---

## Installation (Official APT Repository)

Add Syncthing's official PGP key and `stable-v2` repository so you get current 2.x releases instead of older Ubuntu archive packages:

```bash
# 1. Add the official release PGP key
sudo mkdir -p /etc/apt/keyrings
sudo curl -L -o /etc/apt/keyrings/syncthing-archive-keyring.gpg https://syncthing.net/release-key.gpg

# 2. Add the official stable-v2 APT repository
echo "deb [signed-by=/etc/apt/keyrings/syncthing-archive-keyring.gpg] https://apt.syncthing.net/ syncthing stable-v2" | sudo tee /etc/apt/sources.list.d/syncthing.list

# 3. Pin apt.syncthing.net over distro packages (optional but recommended)
printf "Package: *\nPin: origin apt.syncthing.net\nPin-Priority: 990\n" | sudo tee /etc/apt/preferences.d/syncthing.pref

# 4. Update and install
sudo apt update
sudo apt install syncthing
```

---

## Start & Auto-Start on Login

Run Syncthing as a systemd user service and open its local web dashboard at `http://127.0.0.1:8384`:

```bash
# Enable and start for your current user
systemctl --user enable --now syncthing.service

# Check service status
systemctl --user status syncthing.service
```

---

## UFW Firewall Ports (If Enabled)

Allow sync traffic (`22000` TCP/UDP) and local network discovery (`21027/udp`):

```bash
sudo ufw allow 22000
sudo ufw allow 21027/udp
sudo ufw reload
```

> **⚠️ Security Note:** Keep the Web UI (`8384/tcp`) bound to `127.0.0.1` instead of exposing it publicly. If you need remote access to a headless server's Web UI, forward port `8384` over SSH (`ssh -L 8384:127.0.0.1:8384 user@server`).

---

## Uninstall

```bash
systemctl --user disable --now syncthing.service
sudo apt remove syncthing
```
