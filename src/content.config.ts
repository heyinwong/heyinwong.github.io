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
      caption: z.string(),
      date: z.coerce.date(),
      location: z.string().default('Sydney'),
      tag: z.enum(['Birds', 'Sydney', 'Film', 'Moments']).default('Moments'),
      image: image().optional(),
      plateTheme: z.enum(['wren', 'harbour', 'pines']).optional(),
      camera: z.string().optional(),
      aspect: z.enum(['landscape', 'portrait', 'square']).default('landscape'),
      draft: z.boolean().default(false),
    }),
});

export const collections = { posts, photos };
