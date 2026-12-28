import { visit } from 'unist-util-visit';

const ADMONITION_MAP = {
  NOTE: { type: 'note', title: 'Note' },
  TIP: { type: 'tip', title: 'Tip' },
  IMPORTANT: { type: 'important', title: 'Important' },
  WARNING: { type: 'warning', title: 'Warning' },
  CAUTION: { type: 'caution', title: 'Caution' },
};

/**
 * Supports GitHub-flavored callouts in Markdown:
 *   > [!NOTE]
 *   > Your note text here.
 */
export function remarkCallouts() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const firstChild = node.children?.[0];
      if (!firstChild || firstChild.type !== 'paragraph') return;
      const firstInline = firstChild.children?.[0];
      if (!firstInline || firstInline.type !== 'text') return;

      const match = firstInline.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+([^\n]+))?(?:\n|$)/i);
      if (!match) return;

      const key = match[1].toUpperCase();
      const meta = ADMONITION_MAP[key];
      const customTitle = match[2]?.trim() || meta.title;

      // Strip marker from first text node
      firstInline.value = firstInline.value.slice(match[0].length);
      if (!firstInline.value && firstChild.children.length === 1) {
        node.children.shift();
      } else if (!firstInline.value) {
        firstChild.children.shift();
        if (firstChild.children[0]?.type === 'break') {
          firstChild.children.shift();
        }
      }

      node.data = node.data || {};
      node.data.hName = 'aside';
      node.data.hProperties = {
        className: ['callout', `callout-${meta.type}`],
        'data-callout': meta.type,
      };

      node.children.unshift({
        type: 'html',
        value: `<div class="callout-title"><span class="callout-dot" aria-hidden="true"></span><span>${customTitle}</span></div>`,
      });
    });
  };
}
