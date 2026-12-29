import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/ui';

export type PostEntry = CollectionEntry<'posts'>;
export type PhotoEntry = CollectionEntry<'photos'>;

export function getPostLang(post: PostEntry): Locale {
  if (post.data.lang) return post.data.lang;
  return post.id.startsWith('zh/') ? 'zh' : 'en';
}

export function getPostSlug(id: string): string {
  return id.replace(/^zh\//, '').replace(/\.md$/, '');
}

export function getPostUrl(slug: string, lang: Locale): string {
  return lang === 'zh' ? `/zh/posts/${slug}/` : `/posts/${slug}/`;
}

export async function getPublishedPosts(lang?: Locale): Promise<PostEntry[]> {
  const all = await getCollection('posts');
  return all
    .filter((p) => (import.meta.env.DEV ? true : !p.data.draft))
    .filter((p) => (lang ? getPostLang(p) === lang : true))
    .sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

export async function getPublishedPhotos(): Promise<PhotoEntry[]> {
  const all = await getCollection('photos');
  return all
    .filter((p) => (import.meta.env.DEV ? true : !p.data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date, short = false, lang: Locale = 'en'): string {
  if (lang === 'zh') {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return short ? `${m}月${d}日` : `${y}年${m}月${d}日`;
  }
  return date.toLocaleDateString('en-AU', {
    year: short ? undefined : 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getPhotoText(photo: PhotoEntry, lang: Locale) {
  return {
    title: lang === 'zh' && photo.data.titleZh ? photo.data.titleZh : photo.data.title,
    caption: lang === 'zh' && photo.data.captionZh ? photo.data.captionZh : photo.data.caption,
    location: lang === 'zh' && photo.data.locationZh ? photo.data.locationZh : photo.data.location,
  };
}
