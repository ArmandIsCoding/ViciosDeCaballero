import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
export const collections = {
  posts: defineCollection({
    loader: glob({pattern: '**/index.md', base: './src/content/posts'}),
    schema: z.object({
      title: z.string(), description: z.string(), date: z.string().date(),
      section: z.enum(['Relojería','Escritura','Objetos de deseo','El buen beber','Meditaciones']),
      image: z.string(), alt: z.string(), featured: z.boolean().default(false),
      film: z.enum(['color', 'mono', 'plata']).default('color'),
      draft: z.boolean().default(false)
    })
  })
};
