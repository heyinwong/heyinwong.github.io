import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';

export function remarkReadingTime() {
  return (tree, { data }) => {
    const text = toString(tree);
    const stats = getReadingTime(text);
    const minutes = Math.max(1, Math.round(stats.minutes));
    data.astro.frontmatter.readingTime = `${minutes} min read`;
    data.astro.frontmatter.words = stats.words;
  };
}
