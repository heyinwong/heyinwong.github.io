---
title: "How this blog is put together"
description: "Astro 5, Markdown-first publishing, canonical URLs for cross-posting, and a small canvas for passing birds."
published: 2026-12-29
category: "Tech"
tags: ["astro", "web", "writing"]
draft: false
---

I wanted a personal site that stays easy to write in and fast to read. No database, no CMS login, and no build chain that breaks six months from now. Drop a Markdown file into `src/content/posts/`, push to `main`, and GitHub Actions ships the static HTML.

## Stack choices

The site runs on **Astro 5** deployed to GitHub Pages. Pages without diagrams ship almost no JavaScript.

```mermaid caption="Publishing flow from local Markdown to GitHub Pages"
flowchart LR
  A["Markdown post"] --> B["Astro 5 build"]
  B --> C["GitHub Pages"]
  C -. "rel=canonical" .-> D["AWS Builder Center"]
```

Code blocks use Expressive Code with separate light and dark palettes so code stays comfortable to read in daylight instead of sitting inside a harsh black slab.

```ts title="src/content.config.ts"
export const postFrontmatter = {
  title: 'Offline evaluation harnesses for tool-using agents',
  category: 'Tech',
  crossPostedAt: 'AWS Builder Center',
  // Defaults to https://heyinwong.github.io/posts/<slug>/
  canonicalUrl: undefined,
};
```

> [!TIP] Cross-posting cleanly
> Every post outputs its own `<link rel="canonical">` tag automatically. When cross-posting technical write-ups to AWS Builder Center, pointing its canonical URL back here keeps search indexing pointed at the original article.

## Small details

A few quiet touches live on top of the static pages:

- **Botanical branch and birds**: A small HTML5 canvas in the hero grows a branch from the top-right margin, sways softly, and occasionally lets a tiny silhouette bird land on a twig before gliding away. It pauses automatically when scrolled out of view and respects `prefers-reduced-motion`.
- **Quick search (`⌘K`)**: Generated at build time into a static JSON index covering posts and photos.
- **Photos and moments**: A separate `/photos/` page accepts local images with simple captions, dates, and optional camera metadata.

If something feels fast and out of the way while you read, it is doing its job.
