# Ajith Berlin’s portfolio

[Visit the portfolio](https://ajithberlin.github.io/) · [AlphBerlin on GitHub](https://github.com/AlphBerlin/)

A static Astro portfolio featuring enterprise identity work, on-device AI, and interactive products including LangCity, OpenBixel, and Local AI Kit. The homepage opens on a full-width isometric map. Walk with the arrow keys or WASD, or tap a portal to travel directly to its section. Show navigation pauses the map and reveals the standard links. The links also appear below the hero and when motion is reduced or the map is unavailable. Experience details expand in place, and Skill Serpent previews the full skills and interests catalog through autoplay, keyboard, or touch controls.

## Local development

Requires Node.js 22.12 or later. GitHub Actions uses Node.js 24.

```sh
npm ci
npm run dev
npm test
npm run build
```

Use `npm run preview` to serve the production build locally. The optional `npm run sync` refreshes the checked-in public repository snapshot. Set `GITHUB_TOKEN` in your local environment if you need higher API limits.

## GitHub Pages deployment

Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. To publish, open **Actions → Build and deploy portfolio → Run workflow** and select `master`. The workflow runs by manual dispatch and deploys from `master`.

The production site uses `https://ajithberlin.github.io/`. For a custom domain, update `site` in `astro.config.mjs`, the URLs in `public/robots.txt` and `public/sitemap.xml`, and the GitHub Pages domain setting.

## Edit content

| Content | File |
| --- | --- |
| Homepage content and search metadata | `src/pages/index.astro` |
| Visual design and responsive layout | `src/styles/global.css` |
| Project imagery | `public/images/` |
| Résumé details and skills catalog | `src/data/resume.ts` |
| Downloadable résumé | `public/Ajith_Berlin_Resume.pdf`, `public/resume.pdf` |
| Animated map sprites | `public/sprites/` |
| Social sharing image | `public/social.png` |
| Build and deployment | `.github/workflows/deploy.yml` |
