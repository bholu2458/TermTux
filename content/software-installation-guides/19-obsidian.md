---
title: "Obsidian"
section: 4
category: 80
description: "Install Obsidian — a local-first Markdown note-taking app and personal knowledge base."
icon: "book-open"
tags: ["obsidian", "notes", "markdown", "knowledge-base", "pkm", "second-brain", "install"]
---

# Obsidian (Markdown Notes & Knowledge Base)

## What is it?

A powerful local-first Markdown editor and personal knowledge base. All your notes live as plain `.md` files inside a folder ("vault") on your computer — great for linked notes, daily logs, graphs, and plugins.

---

## Method 1: Official `.deb` Package (Recommended)

1. Download the Linux `.deb` file from the official [Obsidian Download Page](https://obsidian.md/download).
2. Install it from your Downloads folder:

```bash
cd ~/Downloads
sudo apt install ./obsidian_*_amd64.deb
```

---

## Method 2: Flatpak (Flathub)

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Obsidian
flatpak install flathub md.obsidian.Obsidian
```

Launch via Flatpak:

```bash
flatpak run md.obsidian.Obsidian
```

---

## Method 3: AppImage (Portable)

Download the `.AppImage` from [obsidian.md/download](https://obsidian.md/download), then:

```bash
# Optional on Ubuntu if AppImages fail to launch
sudo apt install libfuse2

chmod +x Obsidian-*.AppImage
./Obsidian-*.AppImage
```

> **💡 Tip:** Keep your vault inside a normal folder (or a Git repo) so it's easy to back up with `rsync`, Timeshift, or Git.

---

## Uninstall

```bash
# If installed via .deb / APT
sudo apt remove obsidian

# If installed via Flatpak
flatpak uninstall md.obsidian.Obsidian
```
