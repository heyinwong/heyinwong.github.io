---
project: "MiLin (密林)"
aesthetic: "Monograph notebook with asymmetric editorial rail and real photography"
mode: "dual (light-first)"
tokens:
  colors:
    light:
      bg: "#F8F8F7"
      surface: "#FFFFFF"
      surface_subtle: "#EFEFED"
      ink: "#18191B"
      ink_body: "#2E3136"
      ink_muted: "#636870"
      ink_faint: "#8E949E"
      border: "#E4E5E2"
      border_strong: "#CCCEC9"
      accent: "#1E5B4C"
      warm: "#9A5B13"
    dark:
      bg: "#121413"
      surface: "#181B19"
      surface_subtle: "#202422"
      ink: "#ECEDEB"
      ink_body: "#BFC4C0"
      ink_muted: "#868D88"
      ink_faint: "#5E6560"
      border: "#262B28"
      border_strong: "#3A423D"
      accent: "#6BB8A2"
      warm: "#D99A5B"
  fonts:
    sans: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif"
    mono: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, monospace"
  radius:
    sm: "6px"
    md: "10px"
  spacing_base: "4px"
---

# Design Intent

## Domain & Audience
- **Who uses this**: Technical peers, film/photography readers, and Heyin (Xixian Huang) himself as a long-term personal archive.
- **Primary job**: Make Chinese long-form technical notes, film/book essays, and Fujifilm X-T3 photography effortless to browse and comfortable to read under clean English interface chrome.
- **Visual signature**: Asymmetric two-column desktop monograph (fixed left identity rail with animated Bocchi avatar + vertical nav; open right canvas with left-gutter date column, swaying eucalyptus branch & passing silhouette birds in the upper-right sky, and a 1-large + 2-stacked photo layout).

## Layout Wireframe (Desktop ≥ 960px)
```text
+--------------------+-------------------------------------------------+
| [Bocchi] MiLin 密林 |                                  [branch/birds] |
| 尽量回归现实世界！   |  Writing                   All  Tech  Essays  Notes
|                    |  ---------------------------------------------  |
| Writing            |  2026                                           |
| Photos             |   Dec 29   第一次折腾 AWS，用 $12 搭了台零端口…  |
| About              |   Mar 26   Project Hail Mary 短评               |
|                    |   Jan 19   读《挪威的森林》                      |
|                    |  2025                                           |
| ⌘K  Theme  RSS     |   Dec 30   25 年观影 Top 电影与剧集              |
| GitHub  LinkedIn   |   Aug 07   关于游泳                              |
| Sydney             |                                                 |
|                    |  Photos                             All photos  |
|                    |  +-------------------------+ +---------------+  |
|                    |  |   Featured Landscape    | |  Companion 1  |  |
|                    |  |                         | +---------------+  |
|                    |  |                         | +---------------+  |
|                    |  |                         | |  Companion 2  |  |
|                    |  +-------------------------+ +---------------+  |
+--------------------+-------------------------------------------------+
```

## Typography & Hierarchy
- Unified `Inter Variable` + `PingFang SC` across EN chrome and ZH prose so mixed Latin/CJK lines align with matching x-height and stroke weight.
- Clear step contrast: `28px–30px` article title, `21px` H2, `17px` H3, `15.5px` body (`line-height: 1.88` for Chinese prose), `13px` metadata.
- Monospace strictly reserved for code snippets, inline code, `⌘K` keycaps, and camera EXIF strings. All dates use `tabular-nums` sans.

## Restraint & Motion Guardrails
- Single site: English UI chrome only; posts stay in their native language (primarily Chinese) with zero `/zh/` duplication.
- Subtraction rule: no pulsing live-clock telemetry dots, no `01 ///` section numbers, no uppercase mono eyebrows, no decorative `→` arrows on links/buttons (use `↗` only for external URLs), no tilted Polaroid cards, no AI-generated photo captions.
- Animate strictly `transform` and `opacity` (GPU composited, never `width`/`height`/`top`/`left` or `filter: blur`); always honor `prefers-reduced-motion`; full-height wrappers use `min-h-[100dvh]`.
- Intentional choices: animated Bocchi avatar (`/avatar.webp`) and subtle botanical branch + passing birds canvas (`LivingGroveCanvas`) reflect the site's personal identity (`密林`) and birding interest.
