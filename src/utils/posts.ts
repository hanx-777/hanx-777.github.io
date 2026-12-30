import { type CollectionEntry, getCollection } from "astro:content";
import type { Lang } from "@/data/site";

export type BlogPost = CollectionEntry<"posts">;

export function getPostLang(post: BlogPost): Lang {
	return post.slug.startsWith("en/") ? "en" : "zh";
}

export function getCleanSlug(post: BlogPost): string {
	return post.slug.replace(/^en\//, "");
}

export function getPostUrl(post: BlogPost): string {
	const lang = getPostLang(post);
	const clean = getCleanSlug(post);
	return lang === "en" ? `/en/posts/${clean}/` : `/posts/${clean}/`;
}

export async function getPublishedPosts(
	lang: Lang = "zh",
): Promise<BlogPost[]> {
	const posts = await getCollection("posts", ({ slug, data }) => {
		const isEn = slug.startsWith("en/");
		if (lang === "en" ? !isEn : isEn) return false;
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
