---
title: "From Zero AWS Experience to a $12 Zero-Port Cloud Stack (With an AI Coding Partner)"
description: "An honest builder log of setting up my first personal AWS Lightsail server with an AI agent: automating $200 in Free Tier credits, debating $12 vs $24 specs, locking down to zero public ports, keeping LLMs off the execution path, and debugging a real weekend outage."
published: 2026-12-29
category: "Tech"
lang: "en"
tags: ["aws", "lightsail", "docker", "security", "ai-engineering", "systemd", "tailscale"]
draft: false
---

I didn't even have a personal AWS account a week ago. I just had a practical problem: my personal automated trading and operations stack ran on my laptop, which works until you commute to the office, close the lid, and realize US market hours happen while your computer is asleep in your backpack.

I wanted it running 24/7 in a US region without a big monthly bill, a Kubernetes rabbit hole, or open ports exposed to the internet. So I treated it as a weekend exploration with an AI coding agent in my terminal, asking it to explain AWS services as we went, challenge my sizing instincts, and help lock down the server.

## Earning $200 in Credits Without Clicking Console Tabs All Afternoon

Before picking a server, I read a community post about the newer AWS Free Plan: $100 in credits on signup, plus $100 for completing five onboarding tasks (setting up a budget, DynamoDB, Lambda, and spinning up and tearing down EC2 and RDS).

Clicking through five AWS consoles by hand sounded tedious, and I didn't want to leave an RDS instance running by mistake. Instead, I signed in with AWS CLI v2's browser-based `aws login` (zero static IAM access keys sitting on disk) and worked through the tasks with my AI agent. As it ran each step, I asked what each service did in plain English, watched the balance hit $200 (valid for a year), armed a **$20/month AWS Budgets alarm**, and deleted every temporary EC2 and RDS resource right away.

Then came my first real AWS curveball. After upgrading to a Paid Plan and enabling advanced features to unlock US regions, creating a `us-east-1` server still failed with an access-denied error. Having the agent inspect Organizations policies taught me something none of the signup guides mentioned: the new account flow leaves a regional Service Control Policy (SCP) attached at the management-account root until you detach it.

## The $12 vs. $24 Debate: Measure Before Overpaying

Choosing the VPS was where debating with AI saved me real money.

Headless JVM broker gateways are notorious RAM hogs, and most advice (including another LLM I asked) recommended a **4 GB RAM instance ($24/month)** to avoid OOM crashes. Looking at the price, I paused: *$24/month feels steep for a personal side stack. Can we test the $12 tier first?*

We did the math. On **AWS Lightsail**, `small_3_0` (2 vCPU, 2 GB RAM, 60 GB SSD, 3 TB transfer) costs **$12/month**, so a full year ($144) fits inside my $200 credits with $56 left over for other AWS experiments. If 2 GB proved tight, Lightsail lets you snapshot-upgrade to 4 GB in minutes.

We picked $12, added a **2 GB `/swapfile`** (`vm.swappiness=10`) as a safety net, and checked actual memory once both containers were live:

- Headless broker gateway: ~210–470 MiB RAM
- Python ops bot: ~110–175 MiB RAM
- Available RAM left on the host: **~880 MiB to 1 GiB**

Honestly, I half-expected the JVM gateway to OOM on day one and force an upgrade anyway. Watching it sit steady with close to a gigabyte to spare made me glad I checked real usage instead of paying double just because a forum thread told me to.

## "Wait, Can I Put You on the VPS Too?" (And Where We Drew the Line)

Once the server was running, a real-world worry popped up: *I don't carry my laptop to the office. If an order fails or the gateway glitches mid-day, can I put an AI on the VPS to check what happened from my phone?*

That question led to the most important rule in the whole project: **probabilistic LLMs never touch live execution.**

When real capital or irreversible state is involved, you do not want a model improvising order sizes or reacting to noisy prompts. We split the $12 box into two separate planes:

```mermaid caption="Two-plane isolation on the $12 zero-port Lightsail VPS"
flowchart TB
  Phone["Phone (outbound poll)"]
  Laptop["Personal Laptop"]

  subgraph VPS["AWS Lightsail VPS · 2 vCPU / 2 GB RAM · Public Inbound Ports: NONE (0 open)"]
    direction TB
    Bot["ops-bot container (non-root, cap_drop: ALL)<br/>100% deterministic Python:<br/>risk locks, pre-trade simulation, circuit breakers, /halt kill-switch"]
    GW["broker-gateway<br/>(private bridge, no host ports)"]
    Vol["shared volume<br/>(writes trigger file only)"]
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

**Execution stays 100% deterministic Python.** Core holdings are hard-locked against selling. Sizing uses settled cash only (zero margin). Pre-trade simulation runs before live routing, wide spreads or corrupt ticks trip circuit breakers, daily run counts are capped on disk across restarts, and `/halt` freezes everything until cleared. In production, I kept it on human-in-the-loop mode with single-use confirm/cancel chat buttons.

**AI stays strictly read-only at 0 MB idle RAM.** Running a 24/7 agent server on 2 GB RAM would ruin the memory budget. Instead, I installed a sandboxed CLI agent on the host that stays off until I send `/diagnose [question]` from my phone. The bot drops a tiny JSON trigger file, a host `systemd .path` unit wakes a Python script, the script gathers container status and recent logs, scrubs account IDs, tokens, passwords, and emails via regex, and runs the CLI inside an empty temp folder with a stripped environment.

In a live test, `systemd` logged **15 seconds wall time**, **31.3 MiB peak RAM**, and **0 B swap**, then dropped straight back to zero processes. Seeing that first clean diagnostic reply pop up on my phone in 15 seconds while the server stayed idle the rest of the day felt way better than babysitting an always-on agent process.

*(Small Linux war story: the CLI worked over SSH but failed auth under `systemd` because headless Ubuntu has no desktop keyring. A quick test showed it checks for `SSH_CONNECTION` before falling back to file-backed tokens; passing a placeholder `SSH_CONNECTION` in the clean env solved it.)*

## Locking It Down: Zero Public Ports and No `docker.sock`

Security was where I kept pushing back and asking, *"How could someone break in, and how do we close that door?"* Four patterns stood out:

1. **Zero open public ports.** Both chat polling and broker traffic are outbound, so nothing needed an inbound port. We installed Tailscale and tested private SSH *before* closing the firewall (catching my paused laptop Tailscale client before a self-lockout), then wiped every inbound rule in Lightsail (`portStates: []`) and locked UFW to `tailscale0` only.
2. **Hardened containers with log caps.** The gateway API exists only on a private Docker bridge network, never `0.0.0.0`. The bot runs non-root with dropped capabilities, memory limits, and log rotation:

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

3. **Replacing `docker.sock` with `systemd .path`.** I wanted `/relogin` (to re-trigger weekly 2FA) and `/diagnose` from chat, but mounting `/var/run/docker.sock` hands a container host root. Watching trigger files from the host keeps the container boxed in:

```ini title="/etc/systemd/system/ops-diagnose.path"
[Unit]
Description=Watch for authorized read-only triage requests
[Path]
PathExists=/opt/ops-stack/data/.diagnose_request.json
Unit=ops-diagnose.service
[Install]
WantedBy=multi-user.target
```

4. **Broker-side least privilege.** The gateway uses a secondary API login with deposits, withdrawals, transfers, and permission changes disabled. Weekly FaceID 2FA stays on; I won't store a TOTP secret on a cloud box just to skip one phone tap a week.

Here is the actual state of the $12 box once everything settled (hostnames and container names scrubbed):

![Sanitized terminal output from the $12 AWS Lightsail VPS showing available RAM, Docker container stats, Tailscale-only UFW rules, zero open Lightsail ports, and 31.3 MiB peak memory on the systemd triage run](../../assets/posts/lightsail-2gb-zero-port-proof.png)

## Week One Reality Check: Bugs Only Live Running Catches

Even with 77 mock-broker unit tests passing locally, week one in production surfaced three real bugs:

- **Empty bind mounts hide image files.** Mounting an empty host folder onto the gateway's settings path hid a config template baked into the image, causing a crash loop. Switching to a Docker named volume fixed it immediately.
- **The Monday morning "zombie TCP port" freeze.** After the weekend 2FA reset, I messaged my bot and got silence. The gateway had dropped its upstream broker session while leaving its local TCP port open. My TCP-only watchdog kept reporting green, and an unbounded async account query hung forever inside a sequential polling loop. Fixing it took hard `asyncio.wait_for` timeouts on every broker RPC, failing fast on upstream disconnect codes, an API-level session watchdog, and per-message isolated `asyncio.Task` dispatch.
- **Tokens in HTTP error logs.** Reading those incident logs caught a transient `502 Bad Gateway` printing the full chat URL, bot token included, to stdout. One regex redaction pass closed a leak tests hadn't simulated.

That Monday freeze was annoying in the moment, mostly because 77 green unit tests had made me a bit too comfortable. Ten minutes of real weekend downtime caught an assumption my mocks never questioned.

## What I Took Away

Starting from zero AWS experience, pairing with an AI agent let me move fast without blindly copy-pasting tutorials. The useful part was questioning defaults as we went: *Do I actually need the $24 tier? Does this port need to be public? Should an LLM ever sit near execution?*

Now the stack runs quietly on a $12/month Lightsail box with zero open public ports, nearly a gigabyte of free RAM, deterministic guards on every action, and a read-only AI doctor sitting at 0 MB until called.
