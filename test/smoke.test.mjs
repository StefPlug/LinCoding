import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const dist = resolve('dist');
const origin = 'https://lincoding.test';

// Astro's default static build uses directory indexes.
function output(pathname) {
  const file = resolve(dist, '.' + decodeURIComponent(pathname));
  assert.ok(file === dist || file.startsWith(dist + sep), 'Outside dist: ' + pathname);
  return statSync(file, { throwIfNoEntry: false })?.isDirectory() ? resolve(file, 'index.html') : file;
}

function attr(tag, name) {
  const match = tag.match(new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))', 'i'));
  return match && (match[1] ?? match[2] ?? match[3]).replaceAll('&amp;', '&');
}

for (const lang of ['ru', 'en']) {
  for (const suffix of ['', 'lessons/', 'lessons/linux-logs/']) {
    const route = '/' + lang + '/' + suffix;
    test(route, () => {
      const file = output(route);
      const html = readFileSync(file, 'utf8')
        .replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
      assert.equal(attr(html.match(/<html\b[^>]*>/i)?.[0] ?? '', 'lang'), lang);
      const links = new Set();
      for (const [tag] of html.matchAll(/<[a-z][^>]*\shref\s*=[^>]*>/gi)) {
        const href = attr(tag, 'href');
        assert.ok(href?.trim(), 'Missing href: ' + tag);
        const url = new URL(href, origin + route);
        if (url.origin !== origin) continue;
        const target = output(url.pathname);
        assert.ok(statSync(target, { throwIfNoEntry: false })?.isFile(), 'Broken href: ' + href);
        if (/^<a\s/i.test(tag)) links.add(target);
        if (url.hash && target.endsWith('.html')) {
          const id = decodeURIComponent(url.hash.slice(1));
          const dest = target === file ? html : readFileSync(target, 'utf8');
          const tags = dest.match(/<[a-z][^>]*\sid\s*=[^>]*>/gi) ?? [];
          assert.ok(tags.some(t => attr(t, 'id') === id), 'Missing fragment: ' + href);
        }
      }
      const other = '/' + (lang === 'ru' ? 'en' : 'ru') + '/' + suffix;
      assert.ok(links.has(output(other)), 'Missing language link to ' + other);
      if (suffix === 'lessons/') {
        assert.ok(links.has(output(route + 'linux-logs/')), 'Lesson is missing from catalogue');
      }
      if (suffix === 'lessons/linux-logs/') {
        const body = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? '';
        assert.match(body.replace(/<[^>]+>/g, ' '), /\bjournalctl\b/);
      }
    });
  }
}
