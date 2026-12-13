# LinCoding

A bilingual, static Linux and DevOps learning site. The first lesson covers reading system logs. Each language version is sourced from a Markdown file.

## Run locally

Requires Node.js 22.23.4 or newer and npm. From the project directory:

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. The root links to Russian and English. Each has a home page, a lesson catalogue and a page for the first lesson.

```sh
npm run check
npm run build
npm test
```

`npm run build` creates static output in `dist/`. The smoke tests inspect that output. No server API or account is required.

## Add a lesson

1. Copy an example from `src/content/lessons/ru/` or `src/content/lessons/en/`.
2. Set its title, description, language, unique slug, category, tags and command list. Write the lesson in Markdown; the template already supplies the page title.
3. For a translation, use the same slug in the other language with the corresponding `lang`.
4. Run `npm run build`. Routes and catalogue entries are generated automatically.

See [the MVP plan](docs/mvp-plan.md), [architecture](docs/architecture.md) and [design system](docs/design-system.md). Stage 02 builds the content and route foundations. Terminal practice, search and deployment are separate stages.

## GitHub Pages

On `StefPlug/LinCoding`, open **Settings → Pages** and set **Source** to
**GitHub Actions**. The workflow builds and deploys a static site on pushes
to `main`. For the first deployment, you can also open **Actions → Deploy
LinCoding to GitHub Pages → Run workflow**. The workflow result links to
the deployed website. Node/npm is not required on your computer to deploy.

The deployment build uses `/LinCoding` as its base path. The default local
build still uses `/`.
