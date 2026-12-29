---
title: "这个博客是怎么搭起来的"
description: "Astro 5、Markdown 优先发布、面向交叉发布的 canonical 链接，以及一块会停小鸟的轻量画布。"
published: 2026-12-28
category: "Tech"
lang: "zh"
tags: ["astro", "web", "writing"]
draft: false
---

我想要一个写起来毫无负担、读起来足够轻快的个人站：不要数据库，不要后台登录，也不要半年后就跑不起来的臃肿依赖。往 `src/content/posts/` 里丢一篇 Markdown，`git push` 到 `main`，GitHub Actions 自动构建出纯静态页面。

## 技术选型

整站基于 **Astro 5** 构建并托管在 GitHub Pages 上。不带图表的普通文章几乎不向浏览器下发 JavaScript。

```mermaid caption="从本地 Markdown 到 GitHub Pages 的发布流"
flowchart LR
  A["Markdown 文章"] --> B["Astro 5 构建"]
  B --> C["GitHub Pages"]
  C -. "rel=canonical" .-> D["AWS Builder Center"]
```

代码块使用 Expressive Code，浅色和暗色模式各自配了独立的低对比护眼配色，避免白天阅读时正文中间突然砸进一块刺眼的纯黑盒子。

```ts title="src/content.config.ts"
export const postFrontmatter = {
  title: 'Offline evaluation harnesses for tool-using agents',
  category: 'Tech',
  crossPostedAt: 'AWS Builder Center',
  // 默认指向 https://heyinwong.github.io/posts/<slug>/
  canonicalUrl: undefined,
};
```

> [!TIP] 干净地交叉发布
> 每篇文章都会自动输出自己的 `<link rel="canonical">` 标签。把技术文章同步发到 AWS Builder Center 时，把那边的 canonical 指回这里，搜索引擎就能准确识别原文出处。

## 一些克制的小细节

在纯静态页面之上，留了几处不打扰阅读的细节：

- **会轻摆的树枝与飞鸟**：首屏右上角是一块极轻的 HTML5 Canvas，树枝生长完后会随微风轻轻晃动，偶尔有一只水墨剪影小鸟滑翔过来停在枝梢上歇几秒再飞走。滚出视野自动休眠，也尊重系统的 `prefers-reduced-motion` 设置。
- **全局快捷搜索（`⌘K`）**：构建期直接生成静态 JSON 索引，同时覆盖中英文文章与相册记录。
- **瞬间与相片（`/zh/photos/`）**：放照片的地方，支持本地图片自动压缩为 WebP，附带一句话随记、地点和可选的镜头参数。

读文章的时候如果几乎注意不到这些技术存在，它们就做到位了。
