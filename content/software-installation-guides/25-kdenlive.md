---
title: "Kdenlive"
section: 4
category: 86
description: "Install Kdenlive — a free, open-source multi-track video editor for Linux."
icon: "film"
tags: ["kdenlive", "video", "editor", "editing", "timeline", "youtube", "media", "install"]
---

# Kdenlive (Video Editor)

## What is it?

A free, open-source multi-track video editor with proxy editing, keyframes, color grading, transitions, audio mixing, and hardware-accelerated rendering — a solid Linux alternative to Premiere Pro or CapCut Desktop.

---

## Method 1: Flatpak / Flathub (Recommended)

The Kdenlive developers recommend **Flatpak** so you get the latest stable release and bundled codecs:

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt update
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Kdenlive
flatpak install flathub org.kde.kdenlive
```

Launch via Flatpak:

```bash
flatpak run org.kde.kdenlive
```

---

## Method 2: APT (Ubuntu Repository)

Simple native install (usually an older version than Flathub):

```bash
sudo apt update
sudo apt install kdenlive
```

Launch:

```bash
kdenlive
```

> **💡 Tip:** On laptops editing 4K footage, enable **Proxy Clips** in *Project → Project Settings* so timeline scrubbing stays smooth.

---

## Uninstall

```bash
# If installed via Flatpak
flatpak uninstall org.kde.kdenlive

# If installed via APT
sudo apt remove kdenlive
```
