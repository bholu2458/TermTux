---
title: "Tailscale"
section: 4
category: 85
description: "Install Tailscale — a zero-config WireGuard mesh VPN for connecting your laptops, servers, and phones securely."
icon: "globe"
tags: ["tailscale", "vpn", "wireguard", "mesh", "remote", "ssh", "networking", "install"]
---

# Tailscale (Zero-Config Mesh VPN)

## What is it?

A simple, encrypted mesh VPN built on **WireGuard**. Connects your Ubuntu desktop, home server, VPS, and phone into a private network ("tailnet") without port forwarding, dynamic DNS, or manual firewall juggling.

---

## Installation (Official Script)

Tailscale's official installer adds its signed APT repository and installs the client:

```bash
curl -fsSL https://tailscale.com/install.sh | sh
```

---

## Connect & Manage

```bash
# Start Tailscale and print a login URL for your browser
sudo tailscale up

# Show your machine's Tailscale IP address
tailscale ip -4

# List devices connected to your tailnet
tailscale status

# Disconnect temporarily
sudo tailscale down
```

> **💡 Tip:** Combine Tailscale with **SSH** (Chapter `SSH & Remote Access`) to reach your home PC or VPS securely from anywhere — without exposing port `22` to the public internet.

---

## Update & Uninstall

```bash
# Update along with regular system packages
sudo apt update
sudo apt upgrade tailscale

# Disconnect and remove
sudo tailscale logout
sudo apt remove tailscale
```
