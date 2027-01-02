# heyinwong.github.io (MiLin / 密林)

Personal blog and photo journal built with Astro 5, Tailwind CSS v4, Expressive Code, Mermaid, and KaTeX, deployed to GitHub Pages at https://heyinwong.github.io/.

UI chrome stays in English; articles remain in the language they were written in (`lang: "zh"` or `lang: "en"`) under `src/content/posts/`.

## Local Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:4321/`. Drafts (`draft: true`) appear in `pnpm dev` and are excluded from production builds (`pnpm build`).

## Writing a Post

Create a post under `src/content/posts/<slug>.md` (served at `/posts/<slug>/`):

```bash
pnpm new-post "文章标题" --category Tech --lang zh --slug my-article-title
```

Supported Markdown extensions: Expressive Code (light/dark themes), zoomable fenced ```` ```mermaid ```` diagrams, GitHub callouts (`> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`, `> [!CAUTION]`), display KaTeX math (`$$...$$`; single `$` stays literal for currency like `$12`), and optional `canonicalUrl` / `crossPostedAt` metadata.

## Adding a Photo (`/photos/`)

1. Place a resized JPEG (≤2000px long edge) into `src/assets/photos/` (converted to WebP at build time).
2. Create its entry:
   ```bash
   pnpm new-photo "White-faced Heron" --tag Birds --location "New South Wales" --image white-faced-heron.jpg --camera "Fujifilm X-T3 · 137mm f/5.6"
   ```

## Validate & Deploy

```bash
pnpm check-content && pnpm check && pnpm build
git add . && git commit -m "Add post: ..." && git push origin main
```

Pushing to `main` triggers `.github/workflows/deploy.yml` and updates GitHub Pages automatically.
