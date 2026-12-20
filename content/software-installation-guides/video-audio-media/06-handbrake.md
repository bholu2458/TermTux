---
title: "HandBrake"
section: 4
category: 90
description: "Install HandBrake — an open-source video transcoder and compressor for MP4, MKV, and WebM."
icon: "film"
tags: ["handbrake", "video", "transcode", "compress", "convert", "mp4", "mkv", "media", "install"]
---

# HandBrake (Video Transcoder)

## What is it?

A free, open-source video transcoder for shrinking huge screen recordings or camera files into compact, widely compatible `MP4`, `MKV`, or `WebM` videos using H.264, H.265 (HEVC), or AV1.

---

## Method 1: Flatpak / Flathub (Recommended)

Recommended by upstream for up-to-date codecs and encoders:

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt update
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install HandBrake
flatpak install flathub fr.handbrake.ghb
```

Launch via Flatpak:

```bash
flatpak run fr.handbrake.ghb
```

---

## Method 2: APT (Ubuntu Repository)

```bash
sudo apt update
sudo apt install handbrake
```

Launch:

```bash
handbrake
```

> **💡 Tip:** Start with the **Fast 1080p30** preset for quick sharing, or pick **H.265 / AV1** when disk space matters more than encoding time.

---

## Uninstall

```bash
# If installed via Flatpak
flatpak uninstall fr.handbrake.ghb

# If installed via APT
sudo apt remove handbrake
```
