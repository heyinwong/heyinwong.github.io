---
title: "Setting up my first $12 AWS server"
description: "How I moved a small automated ops script off my Mac onto a $12 zero-port AWS Lightsail box with $200 in Free Plan credits, a 0 MB idle AI log checker, and a few bugs I ran into in week one."
published: 2026-12-29
category: "Tech"
lang: "en"
tags: ["aws", "lightsail", "docker", "security", "ai-engineering", "systemd", "tailscale"]
draft: false
---

A week ago I did not have a personal AWS account at all. I had a small automated trading and ops script running on my Mac. That worked fine when I was at home, but once I started commuting to the office and closing my laptop, my Mac was asleep in my bag during US market hours.

So I decided to move it onto a cheap US cloud server that stays on 24/7. I did not want to spend much money or build anything complicated like Kubernetes, and I definitely did not want open ports exposed to the internet. I spent a weekend figuring it out with an AI coding agent in my terminal. Whenever a new AWS service came up, I asked what it actually did, and whenever it suggested a setting, I asked why we needed it.

## Getting the $200 Free Plan credits

Before buying a server, I saw a post saying the new AWS Free Plan gives you $100 just for signing up, plus another $100 if you finish five small tasks: setting up a budget, creating a DynamoDB table and a Lambda function, and spinning up then deleting an EC2 instance and an RDS database.

Clicking through five different AWS console pages by hand sounded annoying, and I was worried I might forget to delete RDS and end up paying for it. Instead, I signed in using AWS CLI v2's browser-based `aws login` (so there are no static IAM keys sitting on my laptop) and went through the five tasks with the AI agent in my terminal. While it ran the commands, I asked it to explain what each service does in plain English. In a few minutes the account showed $200 in credits, valid for a year. I set a $20/month AWS Budgets alert right away and deleted the temporary EC2 and RDS resources immediately.

Then I ran into an unexpected AWS snag. After I upgraded to the Paid Plan and turned on advanced features to unlock US regions, trying to create a server in `us-east-1` still failed with access denied. I had no idea why. The agent checked Organizations policies and found that the new account flow leaves a regional Service Control Policy (SCP) attached to the management-account root. None of the signup guides mentioned this. Once we detached that policy, `us-east-1` worked right away.

## Picking the $12 box instead of $24

Next I had to pick a server size.

Most posts online (and even another AI I asked) recommended going straight to 4 GB of RAM at $24/month, because Java-based broker gateways can use a lot of memory and might crash on 2 GB.

To be honest, $24 a month felt a bit much for a small personal project. On AWS Lightsail, the `small_3_0` plan (2 vCPU, 2 GB RAM, 60 GB disk, 3 TB transfer) is $12/month. A full year is $144, which fits inside my $200 credits with $56 left over to try other AWS services. And if 2 GB really turned out too small, Lightsail lets you take a snapshot and upgrade to 4 GB in a few minutes anyway.

So I went with the $12 box first, added a 2 GB `/swapfile` (`vm.swappiness=10`) just in case, started both Docker containers, and checked how much memory they actually used:

- Broker gateway: ~210–470 MiB
- Python ops bot: ~110–175 MiB
- Free RAM left on the server: ~880 MiB to 1 GiB

Almost a full gigabyte was still free, so I was really glad I tested the $12 plan before paying double.

## Closing every public port

Once the containers were up, I started worrying about security. This server connects to a real brokerage account, so I kept asking the AI how someone could break into it and how to close each gap.

It turned out the server did not need a single open public port. My chat bot uses outbound polling, and the broker gateway connects outbound too. Nothing from the public internet ever needs to connect in. We installed Tailscale for private SSH and tested it *before* touching the firewall (luckily we did, because Tailscale on my Mac was paused and I almost locked myself out). After private SSH worked, we deleted every inbound rule in the Lightsail firewall (`portStates: []`) and set UFW to allow `tailscale0` only.

Inside Docker, the gateway only listens on a private bridge network, never `0.0.0.0`. The bot runs as a non-root user with all Linux capabilities dropped, a memory cap, and log rotation so the 60 GB disk does not slowly fill up over a few months:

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

I also wanted a `/relogin` command in chat to restart the gateway if I missed the weekly 2FA notification on my phone. The easy shortcut is mounting `/var/run/docker.sock` inside the bot container, which I learned is basically giving that container root on the host. Instead, the bot just writes a tiny trigger file into a shared folder, and a host `systemd .path` unit watches that file and restarts the gateway from outside the container.

On the broker side, I set up a separate secondary API user with deposits, withdrawals, transfers, and permission changes all turned off, and left weekly FaceID 2FA on. Tapping my phone once a week takes three seconds, and I would rather do that than keep a TOTP secret on a cloud server.

## Adding an on-demand AI log checker (without letting it trade)

Since I do not bring my personal Mac to the office, I started wondering: what if an order fails or something breaks in the middle of the day? Could I put an AI on the VPS too, so I can message it from my phone and find out what went wrong?

Before building it, I set one clear rule: AI does not touch execution. When real money is involved, I do not want a model guessing order sizes or prices. Everything that places orders stays plain deterministic Python. Core holdings are hard-locked so nothing can sell them, sizing uses settled cash only (no margin), a pre-trade simulation runs before every route, wide spreads or bad price ticks trip circuit breakers, daily limits are saved on disk across restarts, and `/halt` stops everything right away. In live mode I still keep it on manual confirmation with one-time confirm buttons on my phone.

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

The other issue was memory. Keeping an AI agent running 24/7 on a 2 GB server would eat up the free RAM we just saved. So we used the same `systemd .path` pattern:

```ini title="/etc/systemd/system/ops-diagnose.path"
[Unit]
Description=Watch for authorized read-only triage requests
[Path]
PathExists=/opt/ops-stack/data/.diagnose_request.json
Unit=ops-diagnose.service
[Install]
WantedBy=multi-user.target
```

Normally the CLI is completely off and uses 0 MB of RAM. When I send `/diagnose` from my phone, the bot writes a small JSON request file, `systemd` runs a Python script on the host, and the script collects container status and recent logs, strips out account IDs, tokens, passwords, and emails with regex, and passes the cleaned text to the sandboxed CLI inside an empty temp folder with a stripped environment. It has no `.env` access, no write access, and no broker connection.

On a real test run, `systemd` logged 15 seconds total, 31.3 MiB peak RAM, and 0 B swap, then exited back to zero.

There was one small Ubuntu quirk here: the CLI authenticated fine when I ran it over SSH, but failed auth when `systemd` ran it. Headless Ubuntu does not have a desktop keyring, and the CLI only falls back to its file-backed OAuth token store if `SSH_CONNECTION` is set. Passing a dummy `SSH_CONNECTION` in the clean env fixed it.

Here is what the server looked like once everything settled (hostnames and container names scrubbed):

![Sanitized terminal output from the $12 AWS Lightsail VPS showing available RAM, Docker container stats, Tailscale-only UFW rules, zero open Lightsail ports, and 31.3 MiB peak memory on the systemd triage run](../../assets/posts/lightsail-2gb-zero-port-proof.png)

## Three bugs I ran into during week one

Before going live I had 77 unit tests passing locally against a mock broker, so I thought it was pretty solid. Week one still caught three bugs right away.

The first one was a Docker mount mistake. I bind-mounted an empty host folder onto the gateway's settings path, which hid a config template baked into the image and put the container into a crash loop. Switching to a Docker named volume fixed it immediately.

The second one happened on Monday morning after the weekend 2FA reset. I messaged the bot and got no reply at all. Checking the logs, the gateway had lost its broker session, but left its local TCP port open. My simple TCP watchdog saw the open port and kept thinking everything was online. At the same time, an async account query had no timeout, so it hung forever inside the sequential message loop and blocked every command behind it. I fixed it by adding `asyncio.wait_for` timeouts to every broker call, failing fast on upstream disconnect codes, upgrading the watchdog to do a real API session check, and running each chat command in its own `asyncio.Task`.

The third one I noticed while reading those logs: a random `502 Bad Gateway` error had printed the full chat API URL (including my bot token) straight into stdout. Adding a regex scrub pass before logging fixed that leak too.

Overall I am pretty happy with how this turned out. It runs on one $12 server with no open public ports and almost a gigabyte of free RAM, and I actually understand how every piece on it works.
