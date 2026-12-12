import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
	site: 'https://vulpi-apps.github.io',
	output: 'static',
	trailingSlash: 'always',
	build: {
		format: 'directory',
	},
	integrations: [sitemap()],
	markdown: {
		shikiConfig: {
			theme: 'github-dark',
		},
	},
});
