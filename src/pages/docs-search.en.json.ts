import type { APIRoute } from 'astro';
import { buildDocsSearchIndex } from '../data/docsNav';

export const GET: APIRoute = () => {
	return new Response(JSON.stringify(buildDocsSearchIndex('en')), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
};
