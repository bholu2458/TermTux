---
title: "GParted"
section: 4
category: 84
description: "Install GParted — the classic visual partition editor for resizing, creating, and formatting disks."
icon: "hard-drive"
tags: ["gparted", "partition", "disk", "format", "usb", "resize", "ext4", "ntfs", "install"]
---

# GParted (Disk Partition Editor)

## What is it?

The standard graphical partition manager for Linux (`GNOME Partition Editor`). Create, resize, move, label, check, and format partitions (`ext4`, `FAT32`, `exFAT`, `NTFS`, `swap`) on internal drives and USB sticks.

---

## Installation

GParted is available directly in Ubuntu's official Universe repository:

```bash
sudo apt update
sudo apt install gparted
```

---

## Launch

Open **GParted** from the Applications menu, or launch it from the terminal (requires admin privileges):

```bash
pkexec gparted
```

> **⚠️ Warning:** Always **back up important data** before resizing, moving, or formatting partitions. You also cannot resize a mounted root (`/`) partition while running from it — boot from a **Linux Live USB** to modify active system partitions.

---

## Common Tips

- Right-click a mounted partition and select **Unmount** before resizing or formatting.
- Changes are queued first — nothing touches your disk until you click the **Apply All Operations** checkmark.
- To check partition layouts read-only from the terminal first, run `lsblk -f`.

---

## Uninstall

```bash
sudo apt remove gparted
```
