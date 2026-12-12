# Vulpi Website

Official bilingual (**English** `/` & **Spanish** `/es/`) documentation portal, architecture hub, and ecosystem showcase for [Vulpi](https://github.com/vulpi-apps/vulpi), built with **Astro 5** (`output: 'static'`, `@astrojs/sitemap`) and hosted on GitHub Pages at [`https://vulpi-apps.github.io/`](https://vulpi-apps.github.io/).

- **Brand identity:** Features Veasel (`vlang/v-mascot`, CC BY-NC 4.0) wearing a fox costume alongside configurable `ADR-0005` branding (`vulpi.dev` is operated by an unrelated third party).
- **Accessibility:** Designed and verified for **WCAG 2.2 AA** across System, Light, and Dark themes using `scripts/verify-site.mjs` and Playwright `scripts/verify-browser.mjs`.
- **Canonical truth:** Maturity levels (1–10) and benchmark figures mirror [`vulpi/STATUS.md`](https://github.com/vulpi-apps/vulpi/blob/main/STATUS.md) and [`vulpi-apps/benchmarks`](https://github.com/vulpi-apps/benchmarks) without fabricated claims.

## Local Development & Verification

```bash
npm ci
npm run build
npm run check:links
npm run check:browser
```

Preview locally:

```bash
npm run preview
```

## License

MIT (website code). Veasel mascot vector adapted from [`vlang/v-mascot`](https://github.com/vlang/v-mascot) (CC BY-NC 4.0); V emblem adapted from [`vlang/v-logo`](https://github.com/vlang/v-logo) (MIT).
