import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import MarkdownIt from "markdown-it";
import sanitizeHtml from "sanitize-html";
import { SITE } from "@/data/site";
import { getPostUrl, getPublishedPosts } from "@/utils/posts";

const parser = new MarkdownIt();

function stripInvalidXmlChars(str: string): string {
	return str.replace(
		// biome-ignore lint/suspicious/noControlCharactersInRegex: XML 1.0 valid char filter
		/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\uFDD0-\uFDEF\uFFFE\uFFFF]/g,
		"",
	);
}

export async function GET(context: APIContext) {
	const posts = await getPublishedPosts("en");

	return rss({
		title: `${SITE.siteName} (English)`,
		description: SITE.subtitle.en,
		site: context.site ?? SITE.url,
		items: posts.map((post) => {
			const content =
				typeof post.body === "string" ? post.body : String(post.body || "");
			const cleaned = stripInvalidXmlChars(content);
			return {
				title: post.data.title,
				pubDate: post.data.published,
				description: post.data.description || "",
				link: getPostUrl(post),
				content: sanitizeHtml(parser.render(cleaned), {
					allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
				}),
			};
		}),
		customData: "<language>en</language>",
	});
}
