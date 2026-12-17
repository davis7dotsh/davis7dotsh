import { redirect } from '@sveltejs/kit';
import { substack } from '#lib/mosaic/content.ts';

export function load() {
	redirect(308, substack, { external: [new URL(substack).origin] });
}
