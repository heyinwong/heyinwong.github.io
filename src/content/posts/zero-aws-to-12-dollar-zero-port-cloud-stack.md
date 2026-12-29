---
title: "Moving a small ops stack onto a $12 zero-port AWS Lightsail box"
description: "Notes from setting up my first personal AWS Lightsail VPS: getting the $200 Free Plan credits via CLI, testing 2 GB RAM before paying for 4 GB, closing every public port, keeping LLMs off execution, and three week-one bugs."
published: 2026-12-29
category: "Tech"
lang: "en"
tags: ["aws", "lightsail", "docker", "security", "ai-engineering", "systemd", "tailscale"]
draft: false
---

A week ago I didn't have a personal AWS account. I had a small automated trading and ops stack running on my laptop, which was fine at home until I started commuting into the office. Closing the lid meant US market hours happened while the laptop was asleep in my backpack.

I needed it running 24/7 in a US region on a small box, without open public ports or a big monthly bill. I worked through the setup over a weekend with an AI coding agent in my terminal, mostly using it to explain AWS services as they came up and to sanity-check firewall and Linux config.

## Getting the $200 Free Plan credits

Before picking a VPS, I saw that the newer AWS Free Plan gives $100 on signup plus another $100 for finishing five onboarding tasks: setting up a budget, DynamoDB, Lambda, and creating and tearing down an EC2 instance and an RDS database.

I didn't want to click through five console UIs by hand or accidentally leave an RDS instance billed overnight. Instead, I authenticated with AWS CLI v2's browser-based `aws login` (so there are no static IAM access keys sitting on disk) and stepped through the five tasks from the terminal. Once the balance hit $200 (valid for a year), I set a $20/month AWS Budgets alert and deleted the temporary EC2 and RDS resources immediately.

One snag none of the signup posts mentioned: even after upgrading to a Paid Plan and unlocking US regions, spinning up a server in `us-east-1` still failed with access denied. Checking Organizations policies showed that the new-account flow leaves a regional Service Control Policy (SCP) attached at the management-account root until you detach it yourself.

## Testing the $12 box before paying for $24

Headless JVM broker gateways have a reputation for eating RAM, so most threads (and another model I asked) pointed straight to a 4 GB instance at $24/month to avoid OOM kills.

I wanted to check real memory usage before paying double. On AWS Lightsail, `small_3_0` (2 vCPU, 2 GB RAM, 60 GB SSD, 3 TB transfer) is $12/month. A full year is $144, which stays inside the $200 credits with $56 left for other AWS experiments. If 2 GB turned out too small, Lightsail snapshots make upgrading to 4 GB straightforward anyway.

I spun up the $12 instance, added a 2 GB `/swapfile` with `vm.swappiness=10` as a cushion, and measured both containers once they settled:

- Headless broker gateway: ~210–470 MiB RAM
- Python ops bot: ~110–175 MiB RAM
- Available RAM left on the host: ~880 MiB to 1 GiB

Almost a gigabyte stayed free, so there was no reason to move up to the $24 plan.

## Keeping AI read-only and off the execution path

Since I don't carry my personal laptop to work, I wanted a way to check from my phone if an order failed or the gateway dropped mid-day. That raised the obvious question of whether to put an AI helper on the VPS, and where to put the wall around it.

The rule I went with is simple: no LLM anywhere near live execution. When real money or irreversible actions are involved, everything that touches orders has to be plain, predictable code. The host is split into two parts:

```mermaid caption="Two-plane isolation on the $12 zero-port Lightsail VPS"
flowchart TB
  Phone["Phone (outbound poll)"]
  Laptop["Personal Laptop"]

  subgraph VPS["AWS Lightsail VPS · 2 vCPU / 2 GB RAM · Public Inbound Ports: NONE (0 open)"]
    direction TB
    Bot["ops-bot container (non-root, cap_drop: ALL)<br/>Deterministic Python:<br/>risk locks, pre-trade simulation, circuit breakers, /halt kill-switch"]
    GW["broker-gateway<br/>(private bridge, no host ports)"]
    Vol["shared volume<br/>(trigger file only)"]
    Triage["host triage runner<br/>(watched by host systemd .path units)"]
    AI["AI CLI<br/>(0 MB idle RAM · read-only sandbox ·<br/>empty temp dir · no .env access)"]

    Bot -- "private bridge" --> GW
    Bot -- "trigger JSON only" --> Vol
    Vol -- "systemd .path" --> Triage
    Triage -- "redacts logs" --> AI
  end

  Phone <== "outbound poll" ==> Bot
  Laptop -- "SSH via Tailscale mesh only" --> VPS
```

All trading and risk checks stay in deterministic Python. Core holdings are hard-locked against selling, sizing only uses settled cash (no margin), a pre-trade simulation runs before routing, wide spreads or bad ticks trigger circuit breakers, daily run counts are stored on disk across restarts, and `/halt` freezes everything until manually cleared. In production it still runs human-in-the-loop with single-use confirm/cancel buttons in chat.

For diagnostics, keeping an always-on agent daemon running on a 2 GB server would waste RAM for something I rarely invoke. Instead, a sandboxed CLI agent sits idle on the host at 0 MB until I send `/diagnose [question]` from my phone. The bot writes a small JSON trigger file to a shared volume, a host `systemd .path` unit starts a Python runner, the runner collects container status and recent logs, strips account IDs, tokens, passwords, and emails with regex, and invokes the CLI inside an empty temp directory with a stripped environment.

In a live test, `systemd` recorded 15 seconds wall time, 31.3 MiB peak RAM, and 0 B swap before exiting cleanly back to zero processes.

One small Ubuntu quirk: the CLI authenticated fine over SSH, then failed under `systemd` because headless Ubuntu has no desktop keyring. It turned out the binary checks for `SSH_CONNECTION` before falling back to file-backed tokens; passing a placeholder `SSH_CONNECTION` in the clean env fixed it.

## Locking down the host

Because both chat polling and broker traffic are outbound, the box doesn't need a single open public port.

1. Zero public inbound ports. I installed Tailscale and tested private SSH *before* touching the firewall (which caught that my laptop's Tailscale client was paused and saved me from locking myself out), then cleared every Lightsail inbound rule (`portStates: []`) and restricted UFW to `tailscale0` only.
2. Container boundaries and log caps. The broker gateway only listens on a private Docker bridge network, never `0.0.0.0`. The bot runs non-root with dropped capabilities, a memory cap, and log rotation:

```yaml title="docker-compose.yml"
services:
  ops-bot:
    build: ..
    restart: unless-stopped
    init: true
    security_opt: ["no-new-privileges:true"]
    cap_drop: ["ALL"]
    mem_limit: 512m
    logging:
      driver: json-file
      options: { max-size: "10m", max-file: "5" }
    networks: [private-net]
```

3. `systemd .path` instead of `docker.sock`. I wanted `/relogin` (for weekly 2FA) and `/diagnose` to work from chat, but mounting `/var/run/docker.sock` basically hands root on the host to the container. Writing a trigger file and letting a host `systemd .path` unit act on it keeps the container unprivileged:

```ini title="/etc/systemd/system/ops-diagnose.path"
[Unit]
Description=Watch for authorized read-only triage requests
[Path]
PathExists=/opt/ops-stack/data/.diagnose_request.json
Unit=ops-diagnose.service
[Install]
WantedBy=multi-user.target
```

4. Broker-side limits. The gateway runs on a secondary API login with deposits, withdrawals, transfers, and permission changes disabled. Weekly FaceID 2FA stays enabled; storing a TOTP secret on a cloud host just to save one phone tap a week wasn't worth the trade-off.

Here is the host snapshot once everything settled (hostnames and container names scrubbed):

![Sanitized terminal output from the $12 AWS Lightsail VPS showing available RAM, Docker container stats, Tailscale-only UFW rules, zero open Lightsail ports, and 31.3 MiB peak memory on the systemd triage run](../../assets/posts/lightsail-2gb-zero-port-proof.png)

## Three bugs that only showed up in week one

I had 77 passing unit tests against a mock broker locally, and live traffic still found three bugs in the first week:

- Mounting an empty host directory onto the gateway's settings path hid a config template baked into the Docker image, putting the container into a crash loop. Switching to a Docker named volume fixed it.
- On Monday morning after the weekend 2FA reset, the bot stopped replying. The gateway had lost its upstream broker session while leaving its local TCP port open, so my TCP-only watchdog kept reporting healthy while an unbounded async account query hung inside a sequential polling loop. Fixing it took explicit `asyncio.wait_for` timeouts on every broker RPC, failing fast on upstream disconnect codes, an API-level session check, and running each incoming message in its own `asyncio.Task`.
- While reading those incident logs, I noticed a transient `502 Bad Gateway` had dumped the full chat endpoint URL (including the bot token) into stdout. Adding a regex scrub pass on error logs closed that leak.

The whole stack now sits on the $12/month Lightsail box with no open public ports, ~900 MiB of free RAM, deterministic guards on execution, and an on-demand read-only log check that stays off until I call it.
