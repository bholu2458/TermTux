---
title: "Signal Desktop"
section: 4
category: 94
description: "Install Signal Desktop — private, end-to-end encrypted messaging via Signal's official APT repository."
icon: "message-circle"
tags: ["signal", "messaging", "chat", "privacy", "encryption", "desktop", "install"]
---

# Signal Desktop (Private Messaging)

## What is it?

A privacy-focused, open-source messaging app with end-to-end encryption for texts, voice notes, images, and calls. Signal Desktop links securely to the Signal app on your phone.

---

## Installation (Official APT Repository)

Signal publishes an official signed APT repository for 64-bit Debian/Ubuntu systems (`amd64`):

```bash
# 1. Add Signal's official public signing key
wget -O- https://updates.signal.org/desktop/apt/keys.asc | gpg --dearmor | sudo tee /usr/share/keyrings/signal-desktop-keyring.gpg > /dev/null

# 2. Add Signal's official repository
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/signal-desktop-keyring.gpg] https://updates.signal.org/desktop/apt xenial main" | sudo tee /etc/apt/sources.list.d/signal-desktop.list

# 3. Update package list and install Signal Desktop
sudo apt update
sudo apt install signal-desktop
```

---

## Launch & Link Your Phone

Launch **Signal** from the Applications menu (or run `signal-desktop` in the terminal), then scan the QR code from **Signal → Settings → Linked Devices** on your phone.

```bash
signal-desktop
```

> **💡 Tip:** Because Signal uses an APT repository, it updates automatically alongside your regular `sudo apt update && sudo apt upgrade`.

---

## Uninstall

```bash
sudo apt remove signal-desktop

# Optional: remove the repository and keyring
sudo rm -f /etc/apt/sources.list.d/signal-desktop.list /usr/share/keyrings/signal-desktop-keyring.gpg
```
