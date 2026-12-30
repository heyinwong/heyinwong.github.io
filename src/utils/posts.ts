import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;
export type PhotoEntry = CollectionEntry<'photos'>;

export function getPostSlug(id: string): string {
  return id.replace(/\.md$/, '');
}

export function getPostUrl(slug: string): string {
  return `/posts/${slug}/`;
}

export function getPostLang(post: PostEntry): 'zh' | 'en' {
  if (post.data.lang) return post.data.lang;
  return /[\u4e00-\u9fff]/.test(post.data.title) ? 'zh' : 'en';
}

export async function getPublishedPosts(): Promise<PostEntry[]> {
  const all = await getCollection('posts');
  return all
    .filter((p) => (import.meta.env.DEV ? true : !p.data.draft))
    .sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

export async function getPublishedPhotos(): Promise<PhotoEntry[]> {
  const all = await getCollection('photos');
  return all
    .filter((p) => (import.meta.env.DEV ? true : !p.data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date, short = false): string {
  return date.toLocaleDateString('en-US', {
    year: short ? undefined : 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatReadingTime(minutes: number): string {
  const m = Math.max(1, Math.round(minutes));
  return `${m} min read`;
}
