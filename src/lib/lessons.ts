import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';

export type Lesson = CollectionEntry<'lessons'>;

export async function allLessons(): Promise<Lesson[]> {
  const lessons = await getCollection('lessons');
  const seen = new Map<string, string>();
  for (const { id, data: { lang, slug } } of lessons) {
    const key = `${lang}/${slug}`;
    const previous = seen.get(key);
    if (previous) throw new Error(`Duplicate lesson ${key}: ${previous} and ${id}`);
    seen.set(key, id);
  }
  return lessons;
}

export async function lessonsIn(lang: Lang) {
  return (await allLessons())
    .filter(({ data }) => data.lang === lang)
    .sort((a, b) => a.data.title.localeCompare(b.data.title, lang));
}
