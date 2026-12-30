import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      published: z.coerce.date(),
      updated: z.coerce.date().optional(),
      category: z.enum(['Tech', 'Essays', 'Notes']).default('Tech'),
      lang: z.enum(['en', 'zh']).optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      canonicalUrl: z.string().url().optional(),
      crossPostedAt: z.string().optional(),
      crossPostedUrl: z.string().url().optional(),
    }),
});

const photos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/photos' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      titleZh: z.string().optional(),
      caption: z.string().default(''),
      captionZh: z.string().optional(),
      date: z.coerce.date(),
      location: z.string().default('Sydney'),
      locationZh: z.string().optional(),
      tag: z.enum(['Birds', 'Sydney', 'Film', 'Moments']).default('Moments'),
      image: image().optional(),
      plateTheme: z.enum(['wren', 'harbour', 'pines']).optional(),
      camera: z.string().optional(),
      aspect: z.enum(['landscape', 'wide', 'portrait', 'square']).default('landscape'),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { posts, photos };
