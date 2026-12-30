export type Lang = "zh" | "en";

export interface Bilingual<T = string> {
	zh: T;
	en: T;
}

export interface NavItem {
	label: Bilingual;
	path: string; // canonical zh path without /en prefix
}

export interface Publication {
	id: string;
	venue: string;
	venueTrack: string;
	roleNote: Bilingual;
	year: number;
	title: string;
	tldr: Bilingual;
	metrics: Array<{ value: string; label: Bilingual }>;
	openReviewUrl: string;
	blogSlug: string;
	codeStatus: Bilingual;
	bibtex: string;
}

export interface PullRequestItem {
	repo: string;
	number: number;
	url: string;
	status: "MERGED" | "OPEN";
	starsNote?: string;
	title: string;
	summary: Bilingual;
	highlights: Bilingual<string[]>;
	date: string;
	diffStat: string;
}

export interface ProjectItem {
	name: string;
	repo: string;
	url: string;
	category: Bilingual;
	tagline: Bilingual;
	description: Bilingual;
	stack: string[];
	badge?: string;
}

export const SITE = {
	title: "lxw · hanx-777",
	siteName: "hanx-777 · Research & Systems",
	subtitle: {
		zh: "大模型高效微调（ICLR 2027）、上游开源基础设施与可验证智能体",
		en: "PEFT / LoRA (ICLR 2027), Open-Source AI Tooling & Verifiable Agents",
	},
	description: {
		zh: "lxw (@hanx-777) 的个人主页与技术笔记：ICLR 2027 论文 CovRA 深度拆解、Docling / DeerFlow 上游源码修复，以及可验证智能体系统工程。",
		en: "Personal site and technical notes of lxw (@hanx-777): CovRA (ICLR 2027) deep dive, upstream PR postmortems in Docling & DeerFlow, and verifiable agent systems.",
	},
	author: "lxw",
	handle: "@hanx-777",
	url: "https://hanx-777.github.io",
	github: "https://github.com/hanx-777",
	openReview: "https://openreview.net/forum?id=Cmoq84uVjS",
	motto: "Build things that can be inspected, executed, and trusted.",
	license: {
		name: "CC BY-NC-SA 4.0",
		url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
	},
} as const;

export const NAV_LINKS: NavItem[] = [
	{ label: { zh: "首页", en: "Home" }, path: "/" },
	{ label: { zh: "论文与开源", en: "Research & OSS" }, path: "/research/" },
	{ label: { zh: "归档", en: "Archive" }, path: "/archive/" },
	{ label: { zh: "关于", en: "About" }, path: "/about/" },
];

export const UI = {
	zh: {
		htmlLang: "zh-CN",
		searchBtn: "搜索",
		searchPlaceholder: "搜索论文、开源 PR、技术文章…",
		searchHint:
			"输入关键词实时搜索（如 CovRA、Docling、Pyodide、Gram-Schmidt）",
		searchDevNote:
			"本地开发模式未加载 Pagefind 索引，生产构建（pnpm build）后即可使用全文搜索。",
		searchEmpty: "未找到相关结果",
		themeToggle: "切换深浅色主题",
		menuToggle: "打开菜单",
		langSwitchAria: "Switch to English",
		copyBibtex: "Copy BibTeX",
		copiedBibtex: "已复制 BibTeX ✓",
		heroBadge: "ICLR 2027 First Author · docling (72k★) Contributor",
		heroLeadPrefix: "聚焦",
		heroLead1: "大模型参数高效微调（PEFT / LoRA）",
		heroLead2: "可验证智能体系统",
		heroLead3: "上游开源 AI 基础设施",
		heroSub:
			"只写经得起控制变量检验的算法结论、上游仓库的最小根因补丁，以及带确定性边界的系统工程笔记。",
		ctaCovra: "CovRA 深挖",
		ctaResearch: "论文与开源",
		sec1Eyebrow: "01 · Research & Open Source",
		sec1Title: "论文发表与上游贡献",
		sec1More: "完整记录 →",
		paperDeepDive: "机理与代码深挖",
		prBoxTitle: "上游开源 PR",
		prBoxSub: "Upstream Fixes",
		prPostLink: "阅读源码与安全边界解剖",
		sec2Eyebrow: "02 · Verifiable AI Systems",
		sec2Title: "核心自研系统",
		sec2More: "GitHub Repositories ↗",
		browserDrawerTitle: "▸ Browser Utilities · Chrome MV3 小工具",
		browserDrawerHint: "点击展开",
		sec3Eyebrow: "03 · Technical Writing",
		sec3Title: "深度技术笔记",
		sec3More: "全部归档",
		minRead: "min read",
		researchPageTitle: "论文与开源",
		researchSubtitle:
			"只保留经得起复现和审查的工作：PEFT 算法发表、上游社区 PR 源码修复，以及核心可验证智能体系统。",
		pubHeading: "学术论文 · Publications",
		pubDeepDiveBtn: "阅读公式、α/r 消融与代码深挖 →",
		prHeading: "上游开源贡献 · Open-Source PRs",
		prNoteLink: "源码与安全边界解剖 →",
		systemsHeading: "核心自研系统 · Verifiable AI Systems",
		archivePageTitle: "文章归档",
		archiveHint: "点击下方分类或标签可即时筛选。",
		archiveAll: "全部",
		archiveCategoryLabel: "分类:",
		archiveTagLabel: "标签:",
		archiveCountUnit: "篇",
		archiveEmpty: "该筛选条件下暂无文章。",
		aboutPageTitle: "关于我",
		aboutIntro1: "关注",
		aboutIntro2:
			"。偏爱经得起控制变量检验的算法结论、最小根因的源码补丁，以及有确定性边界的系统架构。",
		aboutStackHeading: "研究与工程栈",
		postBack: "返回文章列表",
		postReadTime: (m: number) => `约 ${m} 分钟阅读`,
		postWordCount: (w: number) => `${w} 字`,
		postTocMobile: "文章目录 · Table of Contents",
		postTocDesktop: "目录",
		postAuthor: "作者",
		postPublished: "发布",
		postLicense: "许可",
		postNewer: "← 较新文章",
		postOlder: "较早文章 →",
		postSwitchLang: "Read in English →",
		footerLicensePrefix: "Content licensed under",
	},
	en: {
		htmlLang: "en",
		searchBtn: "Search",
		searchPlaceholder: "Search papers, upstream PRs, technical notes…",
		searchHint:
			"Type keywords to search (e.g. CovRA, Docling, Pyodide, Gram-Schmidt)",
		searchDevNote:
			"Pagefind index is generated on production build (pnpm build).",
		searchEmpty: "No matching results found",
		themeToggle: "Toggle dark/light theme",
		menuToggle: "Toggle navigation menu",
		langSwitchAria: "切换到中文",
		copyBibtex: "Copy BibTeX",
		copiedBibtex: "BibTeX Copied ✓",
		heroBadge: "ICLR 2027 First Author · docling (72k★) Contributor",
		heroLeadPrefix: "Focused on",
		heroLead1: "Parameter-Efficient Fine-Tuning (PEFT / LoRA)",
		heroLead2: "Verifiable Agent Systems",
		heroLead3: "Upstream Open-Source AI Tooling",
		heroSub:
			"Writing about what actually holds up under controlled ablations, root-cause fixes in upstream OSS, and deterministic verification in agent systems.",
		ctaCovra: "CovRA Deep Dive",
		ctaResearch: "Research & PRs",
		sec1Eyebrow: "01 · Research & Open Source",
		sec1Title: "Publications & Upstream Contributions",
		sec1More: "Full record →",
		paperDeepDive: "Math, Ablations & Code",
		prBoxTitle: "Upstream PRs",
		prBoxSub: "Open-Source Fixes",
		prPostLink: "Read root-cause & security postmortem",
		sec2Eyebrow: "02 · Verifiable AI Systems",
		sec2Title: "Core Engineering Systems",
		sec2More: "GitHub Repositories ↗",
		browserDrawerTitle: "▸ Browser Utilities · Chrome MV3 Extensions",
		browserDrawerHint: "Expand",
		sec3Eyebrow: "03 · Technical Writing",
		sec3Title: "Technical Deep-Dives",
		sec3More: "All posts",
		minRead: "min read",
		researchPageTitle: "Research & Open Source",
		researchSubtitle:
			"Curated work that stands up to reproduction and code review: PEFT research, upstream bug fixes, and verifiable agent infrastructure.",
		pubHeading: "Publications",
		pubDeepDiveBtn: "Read math, α/r ablations & code →",
		prHeading: "Upstream Open-Source PRs",
		prNoteLink: "Code-level postmortem →",
		systemsHeading: "Core Verifiable AI Systems",
		archivePageTitle: "Archive",
		archiveHint: "Filter articles instantaneously by category or tag.",
		archiveAll: "All",
		archiveCategoryLabel: "Category:",
		archiveTagLabel: "Tags:",
		archiveCountUnit: "posts",
		archiveEmpty: "No articles match this filter.",
		aboutPageTitle: "About",
		aboutIntro1: "Focused on",
		aboutIntro2:
			". I value controlled empirical ablations over hype, minimal root-cause patches over sprawling refactors, and deterministic verification in LLM applications.",
		aboutStackHeading: "Research & Engineering Stack",
		postBack: "Back to Archive",
		postReadTime: (m: number) => `${m} min read`,
		postWordCount: (w: number) => `${w} words`,
		postTocMobile: "Table of Contents",
		postTocDesktop: "On this page",
		postAuthor: "Author",
		postPublished: "Published",
		postLicense: "License",
		postNewer: "← Newer post",
		postOlder: "Older post →",
		postSwitchLang: "阅读中文版 →",
		footerLicensePrefix: "Content licensed under",
	},
} as const;

export const PUBLICATIONS: Publication[] = [
	{
		id: "covra-iclr-2027",
		venue: "ICLR 2027",
		venueTrack: "Main Conference",
		roleNote: {
			zh: "First Author · 发明专利已受理",
			en: "First Author · Patent Filed",
		},
		year: 2027,
		title: "CovRA: LoRA Rank Allocation via Conditional Marginal Gain",
		tldr: {
			zh: "揭示微调前 LoRA 秩分配中“参数空间正交 ≠ 样本响应独立”的系统性重叠偏差；在符号拆分响应空间用正交投影残差（Schur 补）度量条件边际增益，并在恒定有效缩放 α/r 与严格同参数预算对照中验证了纯秩分配增益。",
			en: "Demonstrates that parameter-space orthogonality does not imply sample-response independence in pre-fine-tuning LoRA rank allocation. Measures conditional marginal gain via Schur-complement residual energy in a sign-separated response space, verified under matched parameter budgets and constant effective α/r scaling.",
		},
		metrics: [
			{
				value: "+5.16 pp",
				label: {
					zh: "Llama-3.1 GSM8K vs LoRA",
					en: "Llama-3.1 GSM8K vs LoRA",
				},
			},
			{
				value: "+1.23 pp",
				label: {
					zh: "恒定 α/r 控制变量纯估值增益",
					en: "Pure valuation gain at fixed α/r",
				},
			},
			{
				value: "125 / 128",
				label: {
					zh: "模块存在显著响应冗余",
					en: "Modules exceeding permutation null",
				},
			},
		],
		openReviewUrl: "https://openreview.net/forum?id=Cmoq84uVjS",
		blogSlug: "covra-iclr-2027",
		codeStatus: {
			zh: "代码随正式发表开源",
			en: "Code releasing upon publication",
		},
		bibtex: `@inproceedings{covra2027,
  title     = {CovRA: LoRA Rank Allocation via Conditional Marginal Gain},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://openreview.net/forum?id=Cmoq84uVjS}
}`,
	},
];

export const OPEN_SOURCE_PRS: PullRequestItem[] = [
	{
		repo: "docling-project/docling",
		number: 6390,
		url: "https://github.com/docling-project/docling/pull/6390",
		status: "MERGED",
		starsNote: "72k+ ★",
		title: "fix(docx): convert boxed equations (m:borderBox) to LaTeX",
		summary: {
			zh: "在共享 OMML-to-LaTeX 转换器中对齐 OOXML CT_OnOff 省略值语义与四边隐藏属性，修复 Word / PPTX 盒式公式静默丢失问题，10 小时零修改一次合入。",
			en: "Added OOXML <m:borderBox> and CT_OnOff hide-edge support to the shared OMML-to-LaTeX converter so boxed Word & PowerPoint equations are preserved instead of silently dropped. Approved & merged in 10 hours with zero revisions.",
		},
		highlights: {
			zh: [
				"核心转换逻辑 +41 行，Word/PPTX 单元测试 +125 行",
				"10h 4m 零返工一次性 Approved & Merged (@DanielNg0729)",
			],
			en: [
				"+41 lines in omml.py, +125 lines of Word & PPTX unit tests",
				"Merged in 10h 4m with zero requested changes (@DanielNg0729)",
			],
		},
		date: "2026-12-30",
		diffStat: "+165 / -1",
	},
	{
		repo: "bytedance/deer-flow",
		number: 9946,
		url: "https://github.com/bytedance/deer-flow/pull/9946",
		status: "OPEN",
		title:
			"fix(skillscan): close CRLF heredocs before scanning following shell code",
		summary: {
			zh: "修复技能静态安全扫描器 _shell_code_only 在 Windows CRLF 换行下未剥离尾随 \\r 导致 heredoc 永不闭合、后续恶意 shell 代码被跳过的安全绕过边界。",
			en: "Fixed a static security scanner edge case in _shell_code_only where unstripped trailing \\r on Windows CRLF files prevented heredoc delimiters from matching, causing all subsequent shell commands to be skipped.",
		},
		highlights: {
			zh: [
				"最小根因修复 +5 行，LF/CRLF 参数化回归测试 +94 行",
				"无冲突 · CLA & CI 全绿，等待维护者 Review",
			],
			en: [
				"Minimal +5 line root-cause fix with +94 lines of parametrized LF/CRLF tests",
				"Mergeable · CLA & all CI checks green, awaiting review",
			],
		},
		date: "2026-12-28",
		diffStat: "+97 / -2",
	},
];

export const CORE_SYSTEMS: ProjectItem[] = [
	{
		name: "magic",
		repo: "hanx-777/magic",
		url: "https://github.com/hanx-777/magic",
		category: { zh: "Verifiable Agent", en: "Verifiable Agent" },
		tagline: {
			zh: "面向编程教育的可验证智能体平台",
			en: "Verifiable AI Agent Platform for CS Education",
		},
		description: {
			zh: "将浏览器端 Pyodide WebAssembly 确定性 Python 判题、规则优先错因归因、SQLite FTS5 + EvidenceBundle 引用核验（[S#]/[E#]）与可恢复异步生成管线整合为闭环，维护 108 个 Vitest 单测与 4 个 Playwright E2E 套件。",
			en: "Integrates deterministic browser-side Pyodide WASM Python judging, rule-first concept-level error attribution, SQLite FTS5 RAG with immutable EvidenceBundle citation checks ([S#]/[E#]), and resumable async teacher generation — backed by 108 Vitest suites and 4 Playwright E2E suites.",
		},
		stack: [
			"Next.js",
			"TypeScript",
			"Pyodide WASM",
			"SQLite FTS5",
			"Vitest",
			"Playwright",
		],
		badge: "Flagship",
	},
	{
		name: "STEMotion",
		repo: "hanx-777/STEMotion",
		url: "https://github.com/hanx-777/STEMotion",
		category: { zh: "Subject RAG", en: "Subject RAG" },
		tagline: {
			zh: "基于学科 Skill 与本地 RAG 的交互实验助学平台",
			en: "Subject-Guided RAG & Multi-Agent Interactive Lab Platform",
		},
		description: {
			zh: "独立学科 skill.yaml、可追溯本地知识库切片检索与多 Agent HTML/SVG/Canvas 交互物理实验生成底座（含主动交互诊断与多阶段质量评审）。",
			en: "Combines isolated skill.yaml subject configs, citation-grounded local RAG, and a multi-agent HTML/SVG/Canvas interactive physics experiment generator with active runtime diagnostics and quality review.",
		},
		stack: ["Next.js 16", "React 19", "TF-IDF RAG", "Multi-Agent", "Canvas"],
	},
];

export const BROWSER_UTILITIES: ProjectItem[] = [
	{
		name: "PromptQueue",
		repo: "hanx-777/PromptQueue",
		url: "https://github.com/hanx-777/PromptQueue",
		category: { zh: "Chrome MV3", en: "Chrome MV3" },
		tagline: {
			zh: "ChatGPT / Gemini / Claude 零后端提示词工作流队列",
			en: "Zero-backend prompt queue & workflow sidebar for AI web chats",
		},
		description: {
			zh: "不依赖 API Key、Cookie 或后端，通过 Shadow DOM 隔离侧边栏与保守 DOM 状态检测实现多步提示词排队与 Steer Next。",
			en: "Local-only Shadow DOM sidebar for ChatGPT, Gemini, and Claude using visible DOM state observation — no API keys, cookies, or backend.",
		},
		stack: ["Chrome MV3", "TypeScript", "Shadow DOM", "Vite"],
	},
	{
		name: "HiddenFind",
		repo: "hanx-777/HiddenFind",
		url: "https://github.com/hanx-777/HiddenFind",
		category: { zh: "Chrome MV3", en: "Chrome MV3" },
		tagline: {
			zh: "穿透 Ctrl+F 盲区的折叠与隐藏 DOM 文本搜索扩展",
			en: "Search, reveal, and reversibly restore collapsed/hidden DOM text",
		},
		description: {
			zh: "基于 activeTab 按需扫描关闭的 <details>、hidden、aria-hidden 与开放 Shadow Root，高亮定位后支持精准可逆还原。",
			en: "On-demand activeTab search across closed <details>, hidden, aria-hidden, display:none, and open shadow roots with reversible DOM restoration.",
		},
		stack: ["Chrome MV3", "TypeScript", "activeTab", "Vitest"],
	},
];

export const STACK_GROUPS = [
	{
		title: { zh: "大模型与 PEFT 研究", en: "LLM & PEFT Research" },
		items: [
			"PyTorch",
			"LoRA / PEFT",
			"Rank Allocation",
			"Controlled Ablations",
			"RAG & Citations",
			"Agentic Planning",
		],
	},
	{
		title: { zh: "智能体系统与全栈", en: "Agent Systems & Web" },
		items: [
			"Python",
			"TypeScript",
			"Next.js",
			"React",
			"SQLite FTS5",
			"Pyodide WASM",
			"Docker",
		],
	},
	{
		title: { zh: "验证测试与开源工程", en: "Verification & OSS" },
		items: [
			"Pytest",
			"Vitest",
			"Playwright",
			"OOXML / LaTeX",
			"Static Analysis",
			"GitHub Actions",
		],
	},
];

export function localizePath(path: string, lang: Lang): string {
	const normalized = path.startsWith("/") ? path : `/${path}`;
	if (lang === "zh") return normalized;
	return normalized === "/" ? "/en/" : `/en${normalized}`;
}

export function getCounterpartPath(
	pathname: string,
	currentLang: Lang,
): string {
	if (currentLang === "en") {
		const stripped = pathname.replace(/^\/en(\/|$)/, "/");
		return stripped || "/";
	}
	return pathname === "/" ? "/en/" : `/en${pathname}`;
}
