# heyinwong.github.io

Personal writing, engineering notes, and photo moments by Xixian Huang — built with Astro 5 and deployed to GitHub Pages.

## Local Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:4321`. Drafts (`draft: true`) are visible in `pnpm dev` and automatically excluded from production builds (`pnpm build`).

## Publishing a Post

1. Scaffold a new post:
   ```bash
   pnpm new-post "My Article Title" --category Tech
   # Categories: Tech | Essays | Notes
   ```
2. Edit the Markdown file under `src/content/posts/`.
   - Standard code blocks use Expressive Code (auto Daylight / Soft Dark themes).
   - Fenced ```` ```mermaid ```` blocks render as themed zoomable SVG diagrams.
   - GitHub callouts (`> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`) and KaTeX math (`$...$`) work out of the box.
   - Every post automatically emits `<link rel="canonical" href="https://heyinwong.github.io/posts/<slug>/" />`. Add `crossPostedAt: "AWS Builder Center"` and `crossPostedUrl: "..."` in frontmatter if cross-posted.
3. Validate & push:
   ```bash
   pnpm check-content && pnpm build
   git add . && git commit -m "Add post: ..." && git push
   ```

## Posting a Photo / Moment (`/photos/`)

1. Drop your image into `src/assets/photos/` (e.g., `fairy-wren.jpg`).
2. Create its entry:
   ```bash
   pnpm new-photo "Blue Wren at Centennial Park" --tag Birds --location "Centennial Park, Sydney" --image fairy-wren.jpg --camera "85mm"
   ```
3. Add a 1–2 line `caption`, commit, and `git push`.
