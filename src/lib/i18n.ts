export const languages = ['ru', 'en'] as const;
export type Lang = (typeof languages)[number];

export function localePaths() {
  return languages.map(lang => ({ params: { lang } }));
}

export const ui = {
  ru: {
    home: 'Главная', catalogue: 'Уроки', navigation: 'Навигация',
    skip: 'К содержанию', noTranslation: 'Перевода на английский пока нет',
    intro: 'База знаний', headline: 'Linux и DevOps на практике',
    summary: 'Разбираем команды из видео, читаем вывод и выясняем, что происходит в системе.',
    browse: 'К урокам', open: 'Открыть урок', example: 'Пример вывода',
    empty: 'Пока нет уроков на русском языке.', contents: 'В уроке',
    all: 'Все уроки', back: 'К списку уроков',
  },
  en: {
    home: 'Home', catalogue: 'Lessons', navigation: 'Navigation',
    skip: 'Skip to content', noTranslation: 'No Russian translation yet',
    intro: 'Knowledge base', headline: 'Linux and DevOps in practice',
    summary: 'Explore commands from the videos, read their output and understand what’s happening on the system.',
    browse: 'Browse lessons', open: 'Open lesson', example: 'Sample output',
    empty: 'No lessons in English yet.', contents: 'In this lesson',
    all: 'All lessons', back: 'Back to lessons',
  },
};

export function url(lang: Lang, path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${lang}/${path}`;
}
