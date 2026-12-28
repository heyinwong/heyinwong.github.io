import type { APIRoute } from 'astro';
import { getPublishedPosts, getPublishedPhotos, formatDate, getPostSlug } from '@/utils/posts';

export const GET: APIRoute = async () => {
  const [posts, photos] = await Promise.all([getPublishedPosts(), getPublishedPhotos()]);

  const items = [
    ...posts.map((post) => ({
      type: 'post',
      title: post.data.title,
      subtitle: `${post.data.category} · ${formatDate(post.data.published)}`,
      url: `/posts/${getPostSlug(post.id)}/`,
      keywords: [post.data.category, ...post.data.tags, post.data.description].join(' '),
    })),
    ...photos.map((photo) => ({
      type: 'photo',
      title: photo.data.title,
      subtitle: `Photo · ${photo.data.location} · ${formatDate(photo.data.date)}`,
      url: `/photos/#${photo.id.replace(/\.md$/, '')}`,
      keywords: [photo.data.tag, photo.data.location, photo.data.caption].join(' '),
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
