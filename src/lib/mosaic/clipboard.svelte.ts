import { fromAsyncThrowable } from 'neverthrow';
import { onDestroy } from 'svelte';
import { trackCopy } from '#lib/analytics.ts';

// Accessing the clipboard can throw synchronously if the API is unavailable.
const writeText = fromAsyncThrowable((text: string) => navigator.clipboard.writeText(text));

export function createCopyFeedback(initial: 'Copy' | 'Copy rule') {
	let feedback = $state<string>(initial);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let attempt = 0;

	onDestroy(() => {
		attempt++;
		clearTimeout(timer);
	});

	async function copy(text: string, label: string) {
		const current = ++attempt;
		clearTimeout(timer);
		const result = await writeText(text);
		if (current !== attempt) return;
		if (result.isErr()) {
			feedback = 'Retry copy';
			return;
		}
		feedback = 'Copied';
		timer = setTimeout(() => {
			feedback = initial;
		}, 2000);
		trackCopy(label);
	}

	return {
		copy,
		get feedback() {
			return feedback;
		}
	};
}
