import { type CollectionEntry, getCollection } from "astro:content";

export type BlogPost = CollectionEntry<"posts">;

export async function getPublishedPosts(): Promise<BlogPost[]> {
	const posts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
	return posts.sort((a, b) => {
		const diff = b.data.published.getTime() - a.data.published.getTime();
		if (diff !== 0) return diff;
		return a.slug.localeCompare(b.slug);
	});
}

export function formatDate(date: Date): string {
	const y = date.getUTCFullYear();
	const m = String(date.getUTCMonth() + 1).padStart(2, "0");
	const d = String(date.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function formatShortDate(date: Date): string {
	const m = String(date.getUTCMonth() + 1).padStart(2, "0");
	const d = String(date.getUTCDate()).padStart(2, "0");
	return `${m}-${d}`;
}
