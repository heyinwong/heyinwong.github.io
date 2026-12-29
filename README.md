# heyinwong.github.io

Bilingual (English + 中文) personal writing, engineering notes, and photo moments by Xixian Huang — built with Astro 5 and deployed to GitHub Pages.

## Local Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:4321/` (English) or `http://localhost:4321/zh/` (中文). Drafts (`draft: true`) are visible in `pnpm dev` and automatically excluded from production builds (`pnpm build`).

## Publishing a Post (EN / 中文)

- **English post** (`src/content/posts/<slug>.md` → `/posts/<slug>/`):
  ```bash
  pnpm new-post "My Article Title" --category Tech
  ```
- **Chinese post / translation** (`src/content/posts/zh/<slug>.md` → `/zh/posts/<slug>/`):
  ```bash
  pnpm new-post "文章标题" --category Tech --lang zh --slug my-article-title
  ```
  Using the same `<slug>` filename in `posts/` and `posts/zh/` automatically pairs them in the top-bar `中文 / EN` switcher, adds an inline translation link, and emits `hreflang` alternate tags. Single-language posts also work cleanly on their own.

- **Markdown features**: Expressive Code (auto Daylight / Soft Dark), zoomable fenced ```` ```mermaid ```` diagrams, GitHub callouts (`> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`), KaTeX math (`$$...$$`, single `$` is preserved for currency like `$12`), and automatic `<link rel="canonical">` for AWS Builder Center cross-posting.

## Posting a Photo / Moment (`/photos/` & `/zh/photos/`)

1. Drop your image into `src/assets/photos/` (automatically optimized to WebP at build time).
2. Create its entry:
   ```bash
   pnpm new-photo "Blue Wren at Centennial Park" --tag Birds --location "Centennial Park, Sydney" --image wren.jpg --camera "85mm"
   ```
3. Optional: add `titleZh`, `captionZh`, `locationZh` to localize the Chinese gallery without duplicating images.

## Validate & Deploy

```bash
pnpm check-content && pnpm check && pnpm build
git add . && git commit -m "Add post: ..." && git push
```
