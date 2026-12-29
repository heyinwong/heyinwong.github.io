import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '@/site.config';
import { UI } from '@/i18n/ui';
import { getPublishedPosts, getPostSlug } from '@/utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts('zh');
  return rss({
    title: UI.zh.siteTitle,
    description: UI.zh.siteDescription,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.published,
      description: post.data.description,
      categories: [post.data.category, ...post.data.tags],
      link: `/zh/posts/${getPostSlug(post.id)}/`,
    })),
    customData: `<language>zh-cn</language>`,
  });
}
