---
title: "Blender"
section: 4
category: 88
description: "Install Blender — the free, open-source 3D modeling, animation, VFX, and rendering suite."
icon: "box"
tags: ["blender", "3d", "modeling", "animation", "rendering", "vfx", "graphics", "install"]
---

# Blender (3D Creation Suite)

## What is it?

A free, open-source 3D creation suite covering modeling, sculpting, rigging, animation, simulation, rendering, compositing, and video editing. Used across indie games, architecture, product renders, and film VFX.

---

## Method 1: Flatpak / Flathub (Recommended)

Gives you the latest stable upstream release with bundled libraries:

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt update
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Blender
flatpak install flathub org.blender.Blender
```

Launch via Flatpak:

```bash
flatpak run org.blender.Blender
```

---

## Method 2: APT (Ubuntu Repository)

Simple native install (usually an older version than Flathub):

```bash
sudo apt update
sudo apt install blender
```

Launch:

```bash
blender
```

> **💡 Tip:** You can also grab the latest portable archive from [blender.org/download](https://www.blender.org/download/) if you need multiple Blender versions side by side for older `.blend` projects.

---

## Uninstall

```bash
# If installed via Flatpak
flatpak uninstall org.blender.Blender

# If installed via APT
sudo apt remove blender
```
