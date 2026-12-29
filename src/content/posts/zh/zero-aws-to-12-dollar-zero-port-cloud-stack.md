---
title: "第一次折腾 AWS，用 $12 搭了台零端口云服务器"
description: "从连 AWS 账号都没有开始，用 CLI 拿完 $200 免费额度、纠结买 $12 还是 $24 的机器、把公网端口全关掉、装了个平时不占内存的只读 AI 排查，还有上线第一周遇到的三个真 bug。"
published: 2026-12-29
category: "Tech"
lang: "zh"
tags: ["aws", "lightsail", "docker", "security", "ai-engineering", "systemd", "tailscale"]
draft: false
---

一周前我其实连个人 AWS 账号都没有。起因很简单，我之前写了个小脚本跑自动化交易和运维，放在 Mac 上在家用还挺好，但是一去上班把电脑合盖塞包里，美股开盘的时候我的电脑就在包里睡觉，完全跑不了。

所以就打算把它搬到一台美国区的便宜云服务器上 24 小时挂着。我不想花太多钱，也不想折腾 Kubernetes 这种太重的东西，更不想往公网上乱开端口。刚好趁周末，就拉着终端里的 AI agent 一步步边学边配。碰到不熟的 AWS 服务就问它这玩意是干嘛的，碰到要改的配置也顺手问一句为什么。

## 先把 $200 的 Free Plan credit 领了

买机器之前看到个帖子，说新版 AWS Free Plan 注册就送 $100，再做五个新手任务又送 $100：建个 budget、建个 DynamoDB 表、弄个 Lambda，再开一下 EC2 和 RDS 然后删掉。

说实话，让我一下午手工点五个 AWS 控制台页面我是真不想点，而且我特别怕自己忘了删 RDS，回头被扣钱。后来发现可以直接用 AWS CLI v2 自带的浏览器 `aws login` 登录（本地也不用存静态 IAM key），我就让 AI agent 在终端里带着把这五个任务一步步跑完了。它每跑一步我就顺带问一下这个服务是干嘛的，几分钟搞定，账户里直接多了 $200 credit，有效期一年。拿到之后我马上设了个 $20/月的 AWS Budgets 告警，顺手把测试用的 EC2 和 RDS 立刻删掉了。

不过中间还是遇到个小坑。我把账号升级成 Paid Plan、开了美国区之后，在 `us-east-1` 开机器还是报 access denied，我当时完全搞不懂为什么。让 AI 查了一圈 Organizations 策略才发现，新版账号在 management account 的 root 上默认挂了一条区域限制 SCP（Service Control Policy），网上的攻略基本都没提这事。手动解绑之后，`us-east-1` 马上就能开了。

## 纠结买 $12 还是 $24 的机器

接下来就是选 VPS 配置。

网上大部分帖子（甚至我问的另一个 AI）都建议直接买 4 GB 内存、$24/月的那档，说 Java 写的 broker gateway 很吃内存，2 GB 很容易 OOM 挂掉。

说实话我看到 $24 一个月觉得还是有点贵，自己玩的小项目没必要上来就花这么多。看了一下 AWS Lightsail，$12/月的 `small_3_0` 是 2 vCPU、2 GB RAM、60 GB 硬盘、3 TB 流量。算了下一年刚好 $144，$200 免费额度能全包完，还能剩 $56 留着玩点别的 AWS 服务。而且退一步说，真要 2 GB 不够用，Lightsail 打个快照几分钟也能升到 4 GB，没必要一开始就多掏一倍钱。

所以我就先买了 $12 这台，顺手加了个 2 GB 的 `/swapfile`（`vm.swappiness=10`）兜底，把两个 Docker container 跑起来看实际内存占用：

- broker gateway：大概 210–470 MiB
- Python ops bot：大概 110–175 MiB
- 机器剩下的可用内存：大概 880 MiB 到 1 GiB

还空着快 1 GB 内存，看来先试便宜这档挺对的。

## 越想越担心安全，把公网端口全关了

机器跑起来之后我开始有点慌。这台机器连着真的券商账户，万一被人扫到端口黑进来怎么办？我就一直问 AI 别人能从哪进来、怎么把每个口子都堵掉。

聊了一圈发现，我这套东西根本不需要开任何公网入站端口。聊天机器人是往外轮询的，gateway 也是往外连的，外面根本不需要连进来。于是先装了 Tailscale 走私网 SSH，而且**先测通了私网 SSH 再去关防火墙**。好在先测了，当时我 Mac 上的 Tailscale 正暂停着，差一点就把自己关在门外。测通之后，直接把 Lightsail 防火墙入站规则全清零（`portStates: []`），UFW 也只放行 `tailscale0`。这样公网上一个开放端口都没有了。

Docker 里面，gateway 只挂在私有 bridge 网络上，绝不绑 `0.0.0.0`。bot 容器用非 root 跑，Linux 权限全丢掉，加上内存限制和 log rotation，防止跑几个月把 60 GB 硬盘写满：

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

另外我还想在手机聊天里发 `/relogin` 重启 gateway，万一错过每周一次的 2FA 弹窗可以重推。偷懒的做法是把 `/var/run/docker.sock` 挂进 bot 容器，但问下来才意识到那样基本等于把宿主机 root 权限给容器了，肯定不行。最后改成 bot 只往共享目录里写一个很小的触发文件，宿主机用 `systemd .path` 监听这个文件，从容器外面安全地重启 gateway。

券商那边也单独开了个 secondary API user，把出入金、划转和改权限全关掉，每周一次的手机 FaceID 2FA 照样开着。一周点一下手机也就三秒，我也不想为了省这三秒把 TOTP secret 存到云服务器上。

## 在 VPS 上装了个只读 AI 排查，但不准它下单

因为上班不带自己的 Mac，我后来又在想：万一白天挂单失败或者 gateway 出问题了，能不能也在 VPS 上装个 AI，让我在手机上直接问它 log 里到底发生了什么？

动手前先定了一条死规矩：AI 绝对不能碰下单。涉及真钱的地方，肯定不能让模型去猜股数或者定价。所有执行和风控逻辑全都写在确定性 Python 里：核心底仓锁死不准卖、只用已结算现金不开 margin、下单前先跑模拟校验、点差太宽或报价异常直接熔断、每天最多执行几次落盘记录，还有随时能触发的 `/halt` 停机开关。现在线上我还是开着人工确认模式，每笔操作都要我在手机上点一次性确认按钮才会执行。

```mermaid caption="$12 零公网端口 Lightsail VPS 的双平面隔离架构"
flowchart TB
  Phone["手机端（出站轮询）"]
  Laptop["个人笔记本"]

  subgraph VPS["AWS Lightsail VPS · 2 vCPU / 2 GB RAM · 公网入站端口：无（0 开放）"]
    direction TB
    Bot["ops-bot 容器（非 root, cap_drop: ALL）<br/>确定性 Python：<br/>风控硬锁、交易前模拟、熔断保护、/halt 紧急停机"]
    GW["broker-gateway<br/>（仅私有桥接网，无宿主机端口）"]
    Vol["共享卷<br/>（只写触发 JSON）"]
    Triage["宿主机排查脚本<br/>（由 systemd .path 监听触发）"]
    AI["AI CLI<br/>（闲置 0 MB 内存 · 只读沙箱 ·<br/>空临时目录 · 无 .env 权限）"]

    Bot -- "私有桥接网" --> GW
    Bot -- "只写触发文件" --> Vol
    Vol -- "systemd .path" --> Triage
    Triage -- "正则脱敏日志" --> AI
  end

  Phone <== "出站轮询" ==> Bot
  Laptop -- "仅经 Tailscale 私网 SSH" --> VPS
```

还有一个问题就是内存。2 GB 的机器如果 24 小时挂着一个 AI agent，前面省出来的内存就没了。所以我们直接复用了刚才那套 `systemd .path`：

```ini title="/etc/systemd/system/ops-diagnose.path"
[Unit]
Description=Watch for authorized read-only triage requests
[Path]
PathExists=/opt/ops-stack/data/.diagnose_request.json
Unit=ops-diagnose.service
[Install]
WantedBy=multi-user.target
```

平时这个 CLI 完全不跑，占 0 MB 内存。只有我从手机发 `/diagnose` 时，bot 写一个很小的 JSON 触发文件，`systemd` 拉起宿主机上的 Python 脚本。脚本把容器状态和最近 log 收集起来，先用正则把账号 ID、token、密码和邮箱全洗掉，再交给空临时目录里的沙箱 CLI，环境变量也清空，碰不到 `.env`，改不了代码，也连不上券商。

实际测了一次，`systemd` 记录全程花了 15 秒，内存峰值 31.3 MiB，swap 0 B，跑完立刻退出归零。

这里中间还遇到个 Ubuntu 小问题：我通过 SSH 手动跑这个 CLI 登录是正常的，一交给 `systemd` 跑就报没登录。查了一下发现无头 Ubuntu 没有桌面 keyring，CLI 只有在环境变量里看到 `SSH_CONNECTION` 时才会回退去读本地文件存的 OAuth token。在干净环境里塞一个占位的 `SSH_CONNECTION` 就好了。

这是机器稳定跑起来之后的真实状态（主机名和容器名都打码了）：

![$12 AWS Lightsail VPS 脱敏终端实证：剩余可用内存、Docker 容器占用、仅限 tailscale0 的 UFW 规则、Lightsail 零开放端口以及 systemd 只读排查 31.3 MiB 内存峰值](../../../assets/posts/lightsail-2gb-zero-port-proof.png)

## 上线第一周遇到的三个真 bug

上线前我本地对着 mock 券商跑通了 77 个 unit test，当时感觉已经挺稳了，结果第一周还是撞出来三个问题。

第一个是 Docker 挂载的问题。我把宿主机一个空目录 bind mount 到了 gateway 的配置目录上，结果把镜像里自带的配置模板给盖没了，容器启动直接死循环。后来换成 Docker named volume 就正常了。

第二个是周一早上碰到的。周末 2FA 过期重置之后，周一早上我给 bot 发消息完全没反应。翻 log 才发现 gateway 跟券商后台已经断开了，但本地 TCP 端口居然还开着。原来的 watchdog 只测端口通不通，一直以为在线；同时里面一个异步查账户的请求没设 timeout，直接死等在串行轮询里，把后面所有指令都堵死了。最后给每个券商请求加上了 `asyncio.wait_for` 超时，遇到上游断连码直接快速报错，watchdog 改成真连一下 API session，每条聊天指令也拆到独立的 `asyncio.Task` 里跑。

第三个是翻那次故障 log 时顺带发现的：一条偶发的 `502 Bad Gateway` 报错把带 bot token 的完整请求 URL 直接打进了 stdout。在打日志前补了一道正则脱敏，顺手把这个问题也修掉了。

整体折腾下来还挺满意的。一台 $12 的机器，公网零端口，内存还剩快 1 GB，最重要的是上面跑的每一块东西我自己都搞清楚是怎么回事了。
