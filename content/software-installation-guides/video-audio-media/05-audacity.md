---
title: "Audacity"
section: 4
category: 89
description: "Install Audacity — a free, open-source multi-track audio recorder and editor."
icon: "mic"
tags: ["audacity", "audio", "sound", "recording", "podcast", "editor", "media", "install"]
---

# Audacity (Audio Editor)

## What is it?

A classic free, open-source multi-track audio recorder and editor. Great for recording podcasts or voiceovers, trimming clips, noise reduction, EQ, normalizing volume, and converting audio formats (`WAV`, `MP3`, `FLAC`, `OGG`).

---

## Method 1: Flatpak / Flathub (Recommended)

Keeps you on the latest stable release cleanly:

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt update
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Audacity
flatpak install flathub org.audacityteam.Audacity
```

Launch via Flatpak:

```bash
flatpak run org.audacityteam.Audacity
```

---

## Method 2: APT (Ubuntu Repository)

```bash
sudo apt update
sudo apt install audacity
```

Launch:

```bash
audacity
```

---

## Uninstall

```bash
# If installed via Flatpak
flatpak uninstall org.audacityteam.Audacity

# If installed via APT
sudo apt remove audacity
```
