---
title: "Inkscape"
section: 4
category: 87
description: "Install Inkscape — a free, open-source vector graphics editor (Adobe Illustrator alternative)."
icon: "pen-tool"
tags: ["inkscape", "vector", "svg", "design", "graphics", "illustrator", "logo", "install"]
---

# Inkscape (Vector Graphics Editor)

## What is it?

A professional, open-source vector graphics editor built natively around **SVG**. Ideal for logos, icons, UI illustrations, diagrams, posters, and print-ready PDF exports — pairs naturally with **GIMP** (raster photo editing).

---

## Method 1: Official Stable PPA (Latest Native `.deb`)

```bash
sudo add-apt-repository ppa:inkscape.dev/stable
sudo apt update
sudo apt install inkscape
```

---

## Method 2: Flatpak (Flathub)

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Inkscape
flatpak install flathub org.inkscape.Inkscape
```

Launch via Flatpak:

```bash
flatpak run org.inkscape.Inkscape
```

---

## Method 3: Ubuntu Default APT Repository

```bash
sudo apt update
sudo apt install inkscape
```

---

## Quick Launch & CLI Export

```bash
# Launch GUI
inkscape

# Convert an SVG to a crisp 512px PNG directly from the terminal
inkscape icon.svg --export-type=png --export-width=512 --export-filename=icon-512.png
```

---

## Uninstall

```bash
# If installed via APT / PPA
sudo apt remove inkscape

# Optional: remove the PPA
sudo add-apt-repository --remove ppa:inkscape.dev/stable

# If installed via Flatpak
flatpak uninstall org.inkscape.Inkscape
```
