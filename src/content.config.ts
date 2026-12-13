import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);

const lessons = defineCollection({
  loader: glob({
    base: './src/content/lessons',
    pattern: '**/*.md',
    // Two languages share the same URL slug. Keep every file for duplicate checks.
    generateId: ({ entry }) => entry,
  }),
  schema: z.object({
    lang: z.enum(['ru', 'en']),
    slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: text,
    description: text,
    category: text,
    tags: z.array(text),
    commands: z.array(text),
  }),
});

export const collections = { lessons };
