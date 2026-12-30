import type { APIRoute } from 'astro';
import {
  getPublishedPosts,
  getPublishedPhotos,
  formatDate,
  getPostSlug,
  getPostUrl,
} from '@/utils/posts';

export const GET: APIRoute = async () => {
  const [posts, photos] = await Promise.all([getPublishedPosts(), getPublishedPhotos()]);

  const items = [
    ...posts.map((post) => {
      const slug = getPostSlug(post.id);
      return {
        type: 'post',
        title: post.data.title,
        subtitle: `${post.data.category} · ${formatDate(post.data.published, false)}`,
        url: getPostUrl(slug),
        keywords: [post.data.category, ...post.data.tags, post.data.description].join(' '),
      };
    }),
    ...photos.map((photo) => {
      const id = photo.id.replace(/\.md$/, '');
      return {
        type: 'photo',
        title: photo.data.title,
        subtitle: `${photo.data.location} · ${formatDate(photo.data.date, false)}`,
        url: `/photos/#${id}`,
        keywords: [photo.data.tag, photo.data.location, photo.data.titleZh || '', photo.data.caption]
          .filter(Boolean)
          .join(' '),
      };
    }),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
