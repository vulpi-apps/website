import type { APIRoute } from 'astro';
import { buildSearchIndex } from '../data/searchIndex';

export const GET: APIRoute = () => {
	return new Response(JSON.stringify(buildSearchIndex('es'), null, 2), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
};
