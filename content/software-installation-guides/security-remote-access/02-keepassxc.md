---
title: "KeePassXC"
section: 4
category: 91
description: "Install KeePassXC — a free, open-source, offline-first password manager using encrypted .kdbx vaults."
icon: "lock"
tags: ["keepassxc", "password", "offline", "kdbx", "security", "vault", "2fa", "install"]
---

# KeePassXC (Offline Password Manager)

## What is it?

A free, open-source, **offline-first** password manager. Stores all passwords, passkeys, attachments, and TOTP codes in a single encrypted `.kdbx` file you control — sync it however you like (Syncthing, USB drive, Nextcloud) or keep it strictly local.

---

## Method 1: Official KeePassXC PPA (Latest Native `.deb`)

```bash
sudo add-apt-repository ppa:phoerious/keepassxc
sudo apt update
sudo apt install keepassxc
```

---

## Method 2: Flatpak / Flathub

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install KeePassXC
flatpak install flathub org.keepassxc.KeePassXC
```

Launch via Flatpak:

```bash
flatpak run org.keepassxc.KeePassXC
```

---

## Method 3: Ubuntu Default APT Repository

```bash
sudo apt update
sudo apt install keepassxc
```

---

## Launch & Tip

```bash
keepassxc
```

> **💡 Tip:** Combine KeePassXC with **Syncthing** to sync your encrypted `.kdbx` database directly between your laptop and phone without storing it on a third-party cloud.

---

## Uninstall

```bash
# If installed via APT / PPA
sudo apt remove keepassxc

# Optional: remove the PPA
sudo add-apt-repository --remove ppa:phoerious/keepassxc

# If installed via Flatpak
flatpak uninstall org.keepassxc.KeePassXC
```
