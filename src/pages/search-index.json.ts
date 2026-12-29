import type { APIRoute } from 'astro';
import {
  getPublishedPosts,
  getPublishedPhotos,
  formatDate,
  getPostLang,
  getPostSlug,
  getPostUrl,
  getPhotoText,
} from '@/utils/posts';

export const GET: APIRoute = async () => {
  const [posts, photos] = await Promise.all([getPublishedPosts(), getPublishedPhotos()]);

  const items = [
    ...posts.map((post) => {
      const lang = getPostLang(post);
      const slug = getPostSlug(post.id);
      return {
        type: 'post',
        lang,
        title: post.data.title,
        subtitle: `${post.data.category} · ${formatDate(post.data.published, false, lang)}`,
        url: getPostUrl(slug, lang),
        keywords: [post.data.category, ...post.data.tags, post.data.description].join(' '),
      };
    }),
    ...photos.flatMap((photo) => {
      const id = photo.id.replace(/\.md$/, '');
      const en = getPhotoText(photo, 'en');
      const zh = getPhotoText(photo, 'zh');
      return [
        {
          type: 'photo',
          lang: 'en',
          title: en.title,
          subtitle: `Photo · ${en.location} · ${formatDate(photo.data.date, false, 'en')}`,
          url: `/photos/#${id}`,
          keywords: [photo.data.tag, en.location, en.caption].join(' '),
        },
        {
          type: 'photo',
          lang: 'zh',
          title: zh.title,
          subtitle: `相片 · ${zh.location} · ${formatDate(photo.data.date, false, 'zh')}`,
          url: `/zh/photos/#${id}`,
          keywords: [photo.data.tag, zh.location, zh.caption].join(' '),
        },
      ];
    }),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
