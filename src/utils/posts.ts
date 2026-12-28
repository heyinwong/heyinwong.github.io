import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;
export type PhotoEntry = CollectionEntry<'photos'>;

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
  return date.toLocaleDateString('en-AU', {
    year: short ? undefined : 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getPostSlug(id: string): string {
  return id.replace(/\.md$/, '');
}
