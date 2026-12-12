# Vulpi website

Static website for [Vulpi](https://github.com/vulpi-apps/vulpi). Plain HTML
and CSS — no build step, no build dependencies.

- `index.html` — English site (canonical)
- `styles.css` — shared styles (accessible contrast, visible focus,
  `prefers-reduced-motion`)
- `es/index.html` — Spanish summary stub that links to the canonical English site
- `.github/workflows/pages.yml` — GitHub Pages deploy (upload-pages-artifact + deploy-pages)

Branding gate: text wordmark `VULPI` only. No fox mascot or logo image until
trademark clearance is resolved (see core `BLOCKERS.md`).

Hosted on GitHub Pages. There is no `vulpi.dev` site; that domain is held by
a third party.

## Local preview

```bash
python3 -m http.server
# open http://localhost:8000/
```

## License

MIT
