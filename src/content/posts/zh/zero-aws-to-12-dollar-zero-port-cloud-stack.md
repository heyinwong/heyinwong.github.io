---
title: "从零 AWS 经验到 $12 零公网端口云端栈（和 AI 编程搭档一起踩坑）"
description: "一次真实的周末搭建实录：和终端里的 AI Agent 结对上手人生第一台 AWS Lightsail——拿满 $200 免费额度、实测 $12 对比 $24 内存、锁死零公网入站端口、把 LLM 严格隔离在执行链路之外，以及复盘第一周线上才暴露出的三个真实 Bug。"
published: 2026-12-29
category: "Tech"
lang: "zh"
tags: ["aws", "lightsail", "docker", "security", "ai-engineering", "systemd", "tailscale"]
draft: false
---

一周前我连个人 AWS 账号都没有。起因其实很现实：我自己的自动化交易与运维栈原本跑在笔记本上——在家还好，一到去办公室通勤、合上电脑盖子，才发现美股开盘时间刚好都在电脑在背包里休眠的时候。

我想把它搬到美国区 24×7 稳定跑起来，同时不想每个月付高额账单、不想一头扎进 Kubernetes，更不想把公网端口裸露在互联网上。于是我把它当成一次周末探索，在终端里拉上 AI 编程搭档一起折腾：边做边让它把涉及到的 AWS 服务讲明白，在选配置时互相挑战假设，最后一步步把整台服务器锁死。

## 不点一整个下午控制台，把 $200 额度干净拿满

选服务器之前，我看到社区里提到新版 AWS Free Plan：注册送 $100 额度，再完成 5 项新手任务（配置预算、DynamoDB、Lambda，以及起停 EC2 和 RDS）还能再拿 $100。

手动在五个 AWS 控制台里来回点太折腾了，我也很怕一不小心忘了关掉 RDS 一直扣费。于是我直接用 AWS CLI v2 的浏览器登录 `aws login`（本地磁盘零静态 IAM 密钥），和 AI Agent 一起把这五步走完。每跑一步我都让它用大白话讲清楚这个服务在干嘛，看着账户额度涨到 $200（一年有效），顺手设好 **$20/月的 AWS Budgets 告警**，然后立刻把临时创建的 EC2 和 RDS 删干净。

紧接着就碰上了第一个真正的 AWS 坑。升级到 Paid Plan 并开启高级特性解锁美国区域后，在 `us-east-1` 创建服务器依然报 access-denied。让 Agent 查了一下 Organizations 策略，才发现所有注册教程里都没写的一件事：新账号流程会在 management-account 根组织上默认挂着一条区域限制 SCP（Service Control Policy），必须手动解除挂载才能放行。

## $12 还是 $24？先测真实占用，别急着多花冤枉钱

选 VPS 规格是和 AI 辩论最省钱的一步。

无头 JVM 券商网关向来以吃内存闻名，网上绝大多数建议（包括我问过的另一个大模型）都推荐直接上 **4 GB 内存（$24/月）** 以防 OOM。看到价格我停了一下：*只是一个个人小系统，每个月 $24 还是有点肉疼，能不能先试试 $12 那档？*

算了一笔账：**AWS Lightsail** 的 `small_3_0`（2 vCPU、2 GB RAM、60 GB SSD、3 TB 流量）每月只要 **$12**，跑满一整年（$144）完全包在 $200 额度里，还多出 $56 留着做别的 AWS 实验。就算 2 GB 真扛不住，Lightsail 也能用快照几分钟无痛升配到 4 GB。

我们拍板选了 $12，补上一份 **2 GB `/swapfile`**（`vm.swappiness=10`）兜底，等两个容器跑稳之后看真实内存：

- 无头券商网关：约 210–470 MiB RAM
- Python 运维机器人：约 110–175 MiB RAM
- 宿主机剩余可用内存：**约 880 MiB 到 1 GiB**

说实话，我本来都做好了第一天 JVM 就 OOM、乖乖升配的心理准备。看到它稳稳跑着还留出接近 1 GB 空闲内存，很庆幸自己先量了真实数据，没有光凭论坛一句建议就花双倍的钱。

## “等等，我能把你也装到这台 VPS 上吗？”——以及那条不能越的红线

服务器跑起来后，很快冒出一个很实际的问题：*我上班不背自己笔记本。要是白天某笔单子失败或者网关抽风，能不能在 VPS 上放个 AI，让我用手机直接问它到底发生了什么？*

这个问题定下了整个项目最重要的一条原则：**概率性的 LLM 永远不能碰实时执行链路。**

凡是涉及真实资金或不可逆状态，都绝不能让模型临场发挥改仓位，或者被噪杂的提示词带偏。我们把这台 $12 的小机器严格劈成两个平面：

```mermaid caption="$12 零公网端口 Lightsail VPS 的双平面隔离架构"
flowchart TB
  Phone["手机端（出站轮询）"]
  Laptop["个人笔记本"]

  subgraph VPS["AWS Lightsail VPS · 2 vCPU / 2 GB RAM · 公网入站端口：无（0 开放）"]
    direction TB
    Bot["ops-bot 容器（非 root, cap_drop: ALL）<br/>100% 确定性 Python：<br/>风控硬锁、交易前模拟、熔断保护、/halt 紧急停机"]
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

**执行层保持 100% 确定性 Python。** 核心底仓硬锁禁止卖出；下单规模严格只用已结算现金（零融资杠杆）；实盘路由前必跑交易前模拟；点差过宽或异常行情立刻熔断；每日运行次数持久化落盘限流；`/halt` 一键冻结直到人工解除。生产环境下我继续保持人工确认模式，所有动作通过一次性确认/取消按钮放行。

**AI 层严格只读，且闲置内存为 0 MB。** 在 2 GB 内存的机器上常驻一个 24×7 Agent 服务直接就会把预算吃垮。换个思路：在宿主机装一个沙箱化的 CLI Agent，平时彻底休眠，只有我在手机发 `/diagnose [问题]` 时才唤醒。机器人只在共享目录丢一个极小的 JSON 触发文件，宿主机的 `systemd .path` 单元拉起 Python 脚本，采集容器状态和近期日志，先用正则把账号 ID、Token、密码和邮箱全部洗掉，再把脱敏后的上下文放进一个空临时目录、剥离环境变量跑一次只读诊断。

实测下来，`systemd` 记录的耗时是 **15 秒**、内存峰值 **31.3 MiB**、**0 B swap**，跑完立刻退回零进程。看着手机 15 秒后弹出干净的根因分析、服务器其余时间纹丝不动，体验比伺候一个常驻 Agent 舒服太多。

*（一个小 Linux 排障插曲：这个 CLI 通过 SSH 手动跑认证正常，放到 `systemd` 下却失败了，因为无头 Ubuntu 没有桌面 keyring。测了一下发现它会先检查 `SSH_CONNECTION` 才会回退到文件存储的 Token；在干净环境变量里塞一个占位 `SSH_CONNECTION` 就迎刃而解。）*

## 安全加固：零公网端口，绝不挂载 `docker.sock`

安全是我一路反复追问 *"别人会怎么攻进来？那扇门怎么封死？"* 的环节，最后沉淀出四条做法：

1. **零公网入站端口。** 聊天轮询和券商通道全都是出站连接，根本不需要任何公网入站端口。我们先装好 Tailscale 并实测私有 SSH 连通*之后*才关防火墙（刚好提前拦住一次笔记本 Tailscale 暂停导致的自我锁死），随后清空 Lightsail 全部入站规则（`portStates: []`），并把 UFW 锁死为仅允许 `tailscale0`。
2. **容器最小权限与日志上限。** 网关 API 只存在于 Docker 私有桥接网络里，绝不绑定 `0.0.0.0`。机器人以非 root 身份运行，丢弃所有 Linux Capabilities，加上内存上限和日志轮转：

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

3. **用 `systemd .path` 替代 `docker.sock`。** 我需要从手机触发 `/relogin`（每周重触一次 2FA）和 `/diagnose`，但把 `/var/run/docker.sock` 挂进容器基本等于把宿主机 root 拱手相让。改成宿主机单向监听触发文件，容器就被死死关在笼子里：

```ini title="/etc/systemd/system/ops-diagnose.path"
[Unit]
Description=Watch for authorized read-only triage requests
[Path]
PathExists=/opt/ops-stack/data/.diagnose_request.json
Unit=ops-diagnose.service
[Install]
WantedBy=multi-user.target
```

4. **券商侧最小权限。** 网关使用独立的子 API 登录，彻底关闭入金、出金、转账和改权功能。每周一次 FaceID 2FA 照常保留——我绝不会为了省每周手机点一下，把 TOTP 密钥存到云服务器上。

所有配置跑稳之后，这台 $12 小机器的真实状态如下（主机名与容器名均已脱敏）：

![$12 AWS Lightsail VPS 脱敏终端实证：剩余可用内存、Docker 容器占用、仅限 tailscale0 的 UFW 规则、Lightsail 零开放端口以及 systemd 只读排查 31.3 MiB 内存峰值](../../../assets/posts/lightsail-2gb-zero-port-proof.png)

## 上线第一周的现实教育：只有真实跑起来才会撞见的三个 Bug

即便本地 77 个模拟券商的单测全绿，上线第一周还是实打实踩出三个坑：

- **空目录挂载遮蔽镜像自带文件。** 把宿主机一个空目录 bind mount 到网关配置路径后，直接盖掉了镜像里内置的配置模板，导致启动死循环。换成 Docker named volume 立马恢复。
- **周一早上的“僵尸 TCP 端口”假死。** 周末 2FA 重置后，周一给机器人发消息石沉大海。排查发现网关虽然断开了上游券商会话，但本地 TCP 端口还开着；原本只探测 TCP 的看门狗一直报绿，而一个没加超时的异步账户查询在串行轮询里永远挂死。修复靠的是给每个券商 RPC 加上硬性 `asyncio.wait_for` 超时、遇到上游断连码快速失败、把看门狗升级到 API 会话级检测，并把每条消息拆成独立的 `asyncio.Task` 派发。
- **HTTP 报错日志里带出 Token。** 翻那次故障日志时，顺带揪出一条偶发的 `502 Bad Gateway` 把完整聊天请求 URL（连同 Bot Token）直接打进了 stdout。加了一层正则脱敏才把测试里从没模拟过的泄漏口堵上。

周一那次假死当下挺让人烦的，主要还是 77 个全绿的单测让我有点掉以轻心。真正上线后的十分钟故障，直接戳破了一个 mock 从没质疑过的隐含假设。

## 几点收获

从零 AWS 经验起步，和 AI Agent 结对确实能推进得很快，又不必盲目照抄教程。真正值钱的不是让它吐代码，而是一路上不断反问默认选项：*我真的需要 $24 那档吗？这个端口真的必须对公网开放吗？LLM 真的应该碰执行层吗？*

现在整套系统安静地跑在一台每月 $12 的 Lightsail 上：零公网开放端口、近 1 GB 空闲内存、每一个执行动作都有确定性护栏，而那位只读 AI 医生平时只占 0 MB，随叫随到。
