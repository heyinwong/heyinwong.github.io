import { visit } from 'unist-util-visit';

/**
 * Converts fenced ```mermaid code blocks into clean semantic HTML containers
 * BEFORE Expressive Code runs, so Mermaid renders as crisp themed SVG client-side
 * with click-to-zoom support.
 */
export function remarkMermaid() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (node.lang !== 'mermaid') return;

      const encoded = Buffer.from(node.value || '', 'utf-8').toString('base64');
      const caption = node.meta ? node.meta.replace(/^caption=["']?|["']?$/g, '').trim() : '';

      parent.children[index] = {
        type: 'html',
        value: `<figure class="mermaid-figure not-prose" data-mermaid-b64="${encoded}">
  <div class="mermaid-toolbar">
    <span class="mermaid-label">${caption ? escapeHtml(caption) : 'Diagram'}</span>
    <button type="button" class="mermaid-zoom-btn" aria-label="Expand diagram" title="Click to expand">Expand ⤢</button>
  </div>
  <div class="mermaid-stage" role="img" aria-label="${caption ? escapeHtml(caption) : 'Mermaid diagram'}">
    <div class="mermaid-loading">Rendering diagram…</div>
  </div>
</figure>`,
      };
    });
  };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
