---
title: "QDiskInfo"
section: 4
category: 79
description: "Install QDiskInfo — an open-source CrystalDiskInfo alternative for checking SSD/HDD/NVMe S.M.A.R.T. health on Linux."
icon: "hard-drive"
tags: ["qdiskinfo", "crystaldiskinfo", "disk", "ssd", "hdd", "nvme", "smart", "smartctl", "health", "temperature", "install"]
---

# QDiskInfo (Disk Health Monitor)

## What is it?

A free, open-source Linux alternative to **CrystalDiskInfo** (by `edisionnano`). It provides a clean Qt6 graphical interface on top of `smartctl` (`smartmontools`) to check **SSD, HDD, and NVMe S.M.A.R.T. health**, temperatures, power-on hours, TBW/wear levels, and raw drive attributes.

> **💡 Note:** Flatpak is **not available** for QDiskInfo because the Flatpak sandbox blocks the raw low-level disk access needed by `smartctl`. Use `apt`, the AppImage, or build from source instead.

---

## Method 1: Install via APT (Recommended)

### Ubuntu 24.10+ & Newer Debian

QDiskInfo is available directly in the official repositories (and automatically pulls in `smartmontools`):

```bash
sudo apt update
sudo apt install qdiskinfo
```

### Ubuntu 22.04 / 24.04 LTS & Linux Mint (via PPA)

On older Ubuntu LTS releases where `qdiskinfo` isn't in the default repository yet, use the maintained PPA:

```bash
sudo add-apt-repository ppa:ubuntuhandbook1/qdiskinfo
sudo apt update
sudo apt install qdiskinfo
```

---

## Method 2: AppImage (Portable, x86_64 & ARM64)

Download `QDiskInfo-x86_64.AppImage` (Intel/AMD) or `QDiskInfo-aarch64.AppImage` (ARM64) from the official [QDiskInfo GitHub Releases](https://github.com/edisionnano/QDiskInfo/releases).

```bash
# Ensure smartmontools backend is installed
sudo apt install smartmontools

# Optional on Ubuntu if AppImages fail to launch
sudo apt install libfuse2

# Make executable and run
chmod +x QDiskInfo-*.AppImage
./QDiskInfo-*.AppImage
```

---

## Method 3: Build from Source

```bash
# Install build dependencies and smartmontools
sudo apt install build-essential cmake git libgl1-mesa-dev libxkbcommon-dev qt6-base-dev qt6-tools-dev qt6-tools-dev-tools qt6-wayland smartmontools

# Clone and build
git clone https://github.com/edisionnano/QDiskInfo.git
cd QDiskInfo
mkdir build && cd build
cmake -DCMAKE_BUILD_TYPE=Release ..
make -j$(nproc)

# Install locally
sudo make install
```

---

## Launch & Quick SMART Check

Launch **QDiskInfo** from the Applications menu, or run it from the terminal (it will ask for your password via Polkit to read drive health data):

```bash
qdiskinfo
```

To check raw S.M.A.R.T. health directly in the terminal:

```bash
# List connected drives
lsblk

# Check an NVMe SSD
sudo smartctl -a /dev/nvme0n1

# Check a SATA SSD/HDD
sudo smartctl -a /dev/sda
```

---

## What to Check First

| Metric | What It Means |
|--------|---------------|
| **Health Status** | `Good` / `PASSED` means no critical self-test failures reported |
| **Temperature** | Keep NVMe/SATA SSDs ideally below `70°C` and HDDs below `50°C` under load |
| **Percentage Used / Wear** | On NVMe drives, indicates how much rated write endurance has been consumed |
| **Reallocated / Pending Sectors** | On HDDs, any rising count is an early warning sign to back up immediately |
| **Power-On Hours** | Total hours the drive has been powered on |

> **⚠️ Warning:** A `Good` S.M.A.R.T. status never guarantees a drive won't fail suddenly. Keep regular backups with **Timeshift** or `rsync`.

---

## Uninstall

```bash
# If installed via APT
sudo apt remove qdiskinfo

# Optional: remove the PPA if you added it
sudo add-apt-repository --remove ppa:ubuntuhandbook1/qdiskinfo
```
