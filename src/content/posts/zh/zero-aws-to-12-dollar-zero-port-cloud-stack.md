---
title: "把个人自动化脚本搬到一台 $12 的零端口 AWS Lightsail 上"
description: "第一次开个人 AWS 账号的折腾记录：用 CLI 领完 $200 免费额度、先测 $12 的 2 GB 机器再决定升不升配、封死全部公网端口、把 AI 隔离成闲置 0 MB 的只读排查工具，以及上线第一周踩出的三个坑。"
published: 2026-12-29
category: "Tech"
lang: "zh"
tags: ["aws", "lightsail", "docker", "security", "ai-engineering", "systemd", "tailscale"]
draft: false
---

一周前我还没有自己的 AWS 账号。原本用来跑个人自动化交易和运维的脚本都在笔记本上，在家还行，一去办公室通勤合上电脑，美股开盘时间刚好都在电脑放背包里休眠的时候。

我就想找台美国区的便宜小机器 24 小时挂着，别折腾 Kubernetes，也别往公网上暴露端口。上周末拉着终端里的 AI coding agent 一起配了一遍，主要让它顺手讲清涉及的 AWS 服务，再一起核对防火墙和 Linux 配置。

## 用 CLI 领完 $200 免费额度

买机器前看到新版 AWS Free Plan 的规则：注册给 $100，完成 5 个新手任务（配预算、DynamoDB、Lambda，以及起停 EC2 和 RDS）再给 $100。

五个控制台一个个点太麻烦，也怕手滑忘了删 RDS 一直扣钱。我直接用 AWS CLI v2 的浏览器 `aws login` 登录（本地不留静态 IAM 密钥），在终端里按步把五个任务跑完。看到额度到账 $200（有效期一年）后，设了个 $20/月的 AWS Budgets 预算告警，顺手把临时的 EC2 和 RDS 立刻删干净。

这里踩了第一个教程里都没写的坑：升级到 Paid Plan、开了美国区域权限后，在 `us-east-1` 建实例还是报 access denied。查了一圈 Organizations 策略才发现，新账号流程默认在 management-account 根组织上挂了一条区域限制 SCP（Service Control Policy），手动解绑之后才能正常创建。

## 先试 $12 的 2 GB 机器，不够再升配

无头 JVM 券商网关一向挺吃内存，网上的帖子（还有我问过的另一个模型）基本都建议直接上 4 GB 内存、$24/月的那档，免得 OOM。

我觉得个人小项目上来就花 $24/月有点贵，不如先测真实占用。AWS Lightsail 的 `small_3_0`（2 vCPU、2 GB 内存、60 GB SSD、3 TB 流量）是 $12/月，一整年 $144，刚好能完全用 $200 额度覆盖，还能余下 $56 拿去做别的 AWS 实验。真要扛不住，Lightsail 打个快照几分钟也能升到 4 GB。

买完 $12 这台后，顺手加了个 2 GB 的 `/swapfile`（`vm.swappiness=10`）兜底，两个容器稳定跑起来后看实际内存：

- 无头券商网关：约 210–470 MiB
- Python 运维机器人：约 110–175 MiB
- 宿主机剩余可用内存：约 880 MiB 到 1 GiB

空余内存接近 1 GB，完全没必要为了保险多花一倍钱升到 4 GB。

## 把 AI 隔离成按需唤醒的只读排查工具

平时去公司不背私人电脑，我就想万一白天挂单失败或者网关断了，能不能在手机上直接问一眼 AI 到底出了什么错。这里最先定死的一条底线是：**LLM 绝对不能碰实时执行。** 涉及真金白银或者不可逆操作的地方，全部留给写死的确定性代码。整台机器拆成了互不越界的两层：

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

所有下单与风控逻辑全留在确定性 Python 里：核心底仓锁死不卖、只用已结算现金（不开融资）、实盘前先跑一遍模拟校验、点差异常或脏行情直接触发熔断、每日运行次数落盘限流，`/halt` 可以随时一键停机。线上我仍然开着人工确认模式，每笔操作都要在聊天里点一次性确认按钮才会放行。

日志诊断这块，在 2 GB 内存的机器上常驻一个 24 小时 Agent 进程太浪费内存。最后改成了在宿主机装一个沙箱化的 CLI Agent，平时彻底不启动（占 0 MB 内存），只有手机发 `/diagnose [问题]` 时才唤醒。机器人往共享卷里写一个极小的 JSON 触发文件，宿主机的 `systemd .path` 检测到后拉起 Python 脚本，采集容器状态和最近日志，用正则把账号 ID、Token、密码和邮箱全洗掉，再在空临时目录、清空环境变量的条件下跑一次只读分析。

实测下来 `systemd` 记录的总耗时是 15 秒、内存峰值 31.3 MiB、0 B swap，跑完立刻退出归零。

中间还遇到个 Ubuntu 小插曲：这个 CLI 通过 SSH 手动执行时登录正常，一进 `systemd` 就认证失败，因为无头 Ubuntu 没有桌面 keyring。试了一下发现程序会先检测 `SSH_CONNECTION` 才会回退到文件保存的 Token，在干净环境变量里塞一个占位的 `SSH_CONNECTION` 就正常了。

## 零公网端口和不挂 `docker.sock`

聊天轮询和券商网关全都是机器主动往外连，所以这台 VPS 根本不需要开任何公网入站端口。

1. 零公网入站。先装好 Tailscale 并测通私有 SSH *之后*才去关防火墙（刚好提前发现笔记本的 Tailscale 暂停了，没把自己锁在外面），随后把 Lightsail 防火墙规则全清空（`portStates: []`），UFW 也只放行 `tailscale0`。
2. 容器收敛与日志上限。网关 API 只监听 Docker 私有桥接网，不绑 `0.0.0.0`。机器人容器用非 root 运行，丢掉全部 Capabilities，加上内存上限和日志轮转：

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

3. 用 `systemd .path` 替代 `docker.sock`。手机上要支持 `/relogin`（每周重触一次 2FA）和 `/diagnose`，但如果把 `/var/run/docker.sock` 挂进容器，基本等同于把宿主机 root 权限交了出去。改成容器只写触发文件、宿主机 `systemd .path` 单向监听后，容器本身还是没有任何特权：

```ini title="/etc/systemd/system/ops-diagnose.path"
[Unit]
Description=Watch for authorized read-only triage requests
[Path]
PathExists=/opt/ops-stack/data/.diagnose_request.json
Unit=ops-diagnose.service
[Install]
WantedBy=multi-user.target
```

4. 券商侧最小权限。网关用的是独立子账号登录，入金、出金、转账和改权全关掉。每周一次 FaceID 2FA 照样留着，没必要为了省一周点一下手机把 TOTP 密钥存到云服务器上。

所有东西稳定运行后的机器状态（主机名和容器名已脱敏）：

![$12 AWS Lightsail VPS 脱敏终端实证：剩余可用内存、Docker 容器占用、仅限 tailscale0 的 UFW 规则、Lightsail 零开放端口以及 systemd 只读排查 31.3 MiB 内存峰值](../../../assets/posts/lightsail-2gb-zero-port-proof.png)

## 上线第一周才踩出来的三个坑

本地针对 mock 券商跑通了 77 个单测，结果真上生产第一周还是撞出来三个 bug：

- 把宿主机一个空目录 bind mount 到网关的配置路径上，直接把镜像里自带的配置模板盖没了，容器启动直接死循环。换成 Docker named volume 就好了。
- 周末 2FA 重置后，周一早上给机器人发消息完全没回音。查下来是网关上游券商会话已经断了，但本地 TCP 端口还开着，原来的 TCP 看门狗一直以为没问题，加上串行轮询里一个没设超时的异步账户查询直接卡死。最后给每个券商 RPC 都补了硬性 `asyncio.wait_for` 超时，遇到上游断连码直接快速失败，看门狗改成 API 会话级探测，每条消息也拆进独立的 `asyncio.Task` 里跑。
- 翻那次故障日志时顺带发现，一条偶发的 `502 Bad Gateway` 把完整请求 URL（连着 Bot Token）直接打进了 stdout。在错误日志输出前补了一道正则脱敏把口子堵上了。

现在整套东西稳稳跑在这台 $12/月的 Lightsail 上：零公网开放端口，剩余约 900 MiB 可用内存，执行链路全是确定性规则，只读排查平时不占内存，有事发条命令再叫醒。
