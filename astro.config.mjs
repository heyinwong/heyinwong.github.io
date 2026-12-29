import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';
import { remarkCallouts } from './src/plugins/remark-callouts.mjs';
import { remarkReadingTime } from './src/plugins/remark-reading-time.mjs';

export default defineConfig({
  site: 'https://heyinwong.github.io',
  base: '/',
  trailingSlash: 'always',
  integrations: [
    expressiveCode({
      themes: ['github-light', 'github-dark-dimmed'],
      themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
      plugins: [pluginLineNumbers()],
      defaultProps: {
        wrap: true,
        showLineNumbers: true,
        overridesByLang: {
          bash: { showLineNumbers: false },
          sh: { showLineNumbers: false },
          shell: { showLineNumbers: false },
          text: { showLineNumbers: false },
        },
      },
      styleOverrides: {
        borderRadius: '10px',
        borderWidth: '1px',
        borderColor: 'var(--border)',
        codeFontFamily:
          "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        codeFontSize: '0.84rem',
        codeLineHeight: '1.68',
        frames: {
          shadowColor: 'transparent',
          frameBoxShadowCssValue: 'none',
          editorTabBarBackground: 'var(--code-topbar)',
          editorTabBarBorderBottomColor: 'var(--border)',
          editorActiveTabBackground: 'var(--code-bg)',
          editorActiveTabIndicatorTopColor: 'var(--accent)',
          editorBackground: 'var(--code-bg)',
          terminalBackground: 'var(--code-bg)',
          terminalTitlebarBackground: 'var(--code-topbar)',
          terminalTitlebarBorderBottomColor: 'var(--border)',
          tooltipSuccessBackground: 'var(--accent)',
          tooltipSuccessForeground: '#ffffff',
        },
      },
    }),
    sitemap(),
  ],
  markdown: {
    remarkPlugins: [
      remarkMermaid,
      remarkCallouts,
      [remarkMath, { singleDollarTextMath: false }],
      remarkReadingTime,
    ],
    rehypePlugins: [
      rehypeKatex,
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: {
            className: ['heading-anchor'],
            ariaLabel: 'Link to section',
          },
          content: {
            type: 'text',
            value: '#',
          },
        },
      ],
    ],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
