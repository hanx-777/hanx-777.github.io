import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "hanx-777 · Notes",
	subtitle: "AI Research (ICLR 2027), Open Source & Verifiable Agents",
	lang: "zh_CN",
	themeColor: {
		hue: 34,
		fixed: false,
	},
	banner: {
		enable: true,
		src: "assets/images/banner.png",
		position: "center",
		credit: {
			enable: false,
			text: "",
			url: "",
		},
	},
	toc: {
		enable: true,
		depth: 2,
	},
	favicon: [],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.Archive,
		{
			name: "论文与开源",
			url: "/research/",
		},
		LinkPreset.About,
		{
			name: "GitHub",
			url: "https://github.com/hanx-777",
			external: true,
		},
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/avatar.png",
	name: "lxw (@hanx-777)",
	bio: "ICLR 2027 (CovRA) · docling Contributor · AI Agent & Full-Stack Builder",
	links: [
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/hanx-777",
		},
		{
			name: "OpenReview",
			icon: "fa6-solid:graduation-cap",
			url: "https://openreview.net/forum?id=Cmoq84uVjS",
		},
		{
			name: "RSS",
			icon: "fa6-solid:rss",
			url: "https://hanx-777.github.io/rss.xml",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};
