export interface PagefindResult {
	url: string;
	meta: {
		title: string;
	};
	excerpt: string;
}

export interface PagefindModule {
	init?: () => Promise<void>;
	search: (query: string) => Promise<{
		results: Array<{
			data: () => Promise<PagefindResult>;
		}>;
	}>;
}

declare global {
	interface Window {
		pagefind?: PagefindModule;
	}
}
