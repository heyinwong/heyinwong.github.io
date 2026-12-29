import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';

export function remarkReadingTime() {
  return (tree, { data }) => {
    const text = toString(tree);
    // Handle both Latin words and CJK characters accurately
    const cjkCount = (text.match(/[\u4e00-\u9fff]/g) || []).length;
    if (cjkCount > 80) {
      const latinWords = text
        .replace(/[\u4e00-\u9fff]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
      const minutes = Math.max(1, Math.round(cjkCount / 360 + latinWords / 220));
      data.astro.frontmatter.readingMinutes = minutes;
      data.astro.frontmatter.readingTime = `${minutes} min read`;
      data.astro.frontmatter.words = cjkCount + latinWords;
      return;
    }

    const stats = getReadingTime(text);
    const minutes = Math.max(1, Math.round(stats.minutes));
    data.astro.frontmatter.readingMinutes = minutes;
    data.astro.frontmatter.readingTime = `${minutes} min read`;
    data.astro.frontmatter.words = stats.words;
  };
}
