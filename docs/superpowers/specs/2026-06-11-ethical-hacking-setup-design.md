# Ethical Hacking Linux Setup — Design Spec

## Purpose

Set up an Ubuntu 24.04 workstation for ethical network penetration testing (internal/external) with a full recon-to-exfiltration toolchain. The setup lives in `~/Desktop/redteam/` as a workspace directory, with tools installed system-wide via `apt`, `pip`, and `go`. Anonymity is a core requirement (MAC randomization, Tor/proxychains, DNS leak protection).

## Non-Goals

- Docker or container isolation (explicitly declined)
- Kali Linux or alternative distro install
- Modifying the existing Vercel frontend/backend dev environment in `/root/Desktop/vcc/`

## Target

- **IP:** `192.168.42.98` (internal network, details TBD from recon)
- **Network context:** Same L2/L3 segment assumed (192.168.x.x/24)

## Workspace Layout

All work product goes under `~/Desktop/redteam/`:

```
redteam/
├── recon/          # Network scanning, host discovery output
├── enum/           # Service enumeration per target
├── exploit/        # Exploits, Metasploit resource scripts
├── post/           # Post-exploitation / C2 tunnels
├── exfil/          # File retrieval scripts & one-liners
├── payloads/       # Custom payloads & stagers
├── loot/           # Retrieved data (gitignored, encrypted)
├── anonymizer/     # Tor, proxychains, macchanger scripts
├── tools/          # Manually built Go/binary tools
└── notes/          # Target notes, findings, screenshots
```

## Tool Selection

| Category | Tools | Install |
|---|---|---|
| Recon | `nmap`, `masscan`, `rustscan` | apt + cargo |
| Enumeration | `gobuster`, `ffuf`, `nikto`, `enum4linux-ng`, `smbclient`, `dnsrecon`, `whatweb` | apt + pip + go |
| Exploitation | `metasploit-framework`, `searchsploit`, `hydra`, `john`, `hashcat`, `sqlmap` | installer + apt |
| Windows infra | `impacket`, `netexec`, `bloodhound` | pip + go |
| Tunneling / C2 | `chisel`, `ligolo-ng`, `ncat` | go + apt |
| Exfil | Python HTTP server, impacket smbserver.py | built-in + pip |
| Anonymity | `tor`, `proxychains4`, `macchanger`, `wireguard` | apt |

## Anonymity Workflow

1. Before any scanning: randomize MAC address via `macchanger`
2. Route relevant tools through `proxychains4` → Tor SOCKS5
3. Verify no DNS leaks before engaging external targets
4. Scripts in `redteam/anonymizer/` automate all three steps

## Exfiltration Strategy

- **Linux targets:** SCP, Python HTTP upload server, netcat, or SMB via impacket
- **Windows targets:** Impacket `smbserver.py` for file pulls, or staged payloads
- Retrieved files stored to `redteam/loot/` with timestamps and source IP notes

## Implementation Order

1. Create workspace directory structure
2. System package installs (apt)
3. Python tool installs (pip)
4. Go binary installs
5. Manual tools (metasploit installer, searchsploit update)
6. Anonymizer scripts
7. Exfiltration helper scripts
8. Smoke-test: run nmap/tor/proxychains to verify
