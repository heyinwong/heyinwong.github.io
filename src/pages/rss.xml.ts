import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '@/site.config';
import { getPublishedPosts, getPostSlug } from '@/utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE.blogName,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.published,
      description: post.data.description,
      categories: [post.data.category, ...post.data.tags],
      link: `/posts/${getPostSlug(post.id)}/`,
    })),
    customData: `<language>en-au</language>`,
  });
}
