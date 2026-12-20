---
title: "Mission Center"
section: 4
category: 83
description: "Install Mission Center — a modern Windows Task Manager-style monitor for CPU, GPU, RAM, Disk, and Network."
icon: "activity"
tags: ["mission-center", "task-manager", "gpu", "cpu", "ram", "disk", "network", "monitor", "install"]
---

# Mission Center (Modern Task Manager)

## What is it?

A sleek, modern system monitor modeled after **Windows 11 Task Manager**. Tracks live **CPU, RAM, GPU, VRAM, disk I/O, network throughput, and running apps/services** with smooth graphs and clean GTK4 styling.

---

## Installation (Flatpak / Flathub)

Mission Center is officially distributed via Flathub:

```bash
# Ensure Flatpak and Flathub are enabled
sudo apt update
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo

# Install Mission Center
flatpak install flathub io.missioncenter.MissionCenter
```

> **💡 Note:** If this is your first Flatpak install on Ubuntu, log out and back in (or reboot) so Mission Center appears in your Applications menu.

---

## Launch

Open **Mission Center** from the Applications menu, or launch it from the terminal:

```bash
flatpak run io.missioncenter.MissionCenter
```

---

## Update & Uninstall

```bash
# Update Mission Center
flatpak update io.missioncenter.MissionCenter

# Uninstall Mission Center
flatpak uninstall io.missioncenter.MissionCenter
```
