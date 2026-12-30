export interface NavItem {
	label: string;
	enLabel: string;
	href: string;
}

export interface Publication {
	id: string;
	venue: string;
	venueTrack: string;
	roleNote: string;
	year: number;
	title: string;
	tldr: string;
	metrics: Array<{ value: string; label: string }>;
	openReviewUrl: string;
	blogUrl: string;
	codeStatus: string;
	bibtex: string;
}

export interface PullRequestItem {
	repo: string;
	number: number;
	url: string;
	status: "MERGED" | "OPEN";
	starsNote?: string;
	title: string;
	summary: string;
	highlights: string[];
	date: string;
	diffStat: string;
}

export interface ProjectItem {
	name: string;
	repo: string;
	url: string;
	category: "Verifiable Agent" | "Subject RAG" | "Browser Utility";
	tagline: string;
	description: string;
	stack: string[];
	badge?: string;
}

export const SITE = {
	title: "lxw · hanx-777",
	siteName: "hanx-777 · Research & Systems",
	subtitle:
		"PEFT / LoRA (ICLR 2027), Open-Source AI Tooling & Verifiable Agents",
	description:
		"lxw (@hanx-777) 的个人主页与技术笔记：ICLR 2027 论文 CovRA 深度拆解、Docling / DeerFlow 上游源码修复，以及可验证智能体系统工程。",
	author: "lxw",
	handle: "@hanx-777",
	url: "https://hanx-777.github.io",
	github: "https://github.com/hanx-777",
	openReview: "https://openreview.net/forum?id=Cmoq84uVjS",
	rss: "https://hanx-777.github.io/rss.xml",
	motto: "Build things that can be inspected, executed, and trusted.",
	license: {
		name: "CC BY-NC-SA 4.0",
		url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
	},
} as const;

export const NAV_LINKS: NavItem[] = [
	{ label: "首页", enLabel: "Home", href: "/" },
	{ label: "论文与开源", enLabel: "Research & OSS", href: "/research/" },
	{ label: "归档", enLabel: "Archive", href: "/archive/" },
	{ label: "关于", enLabel: "About", href: "/about/" },
];

export const PUBLICATIONS: Publication[] = [
	{
		id: "covra-iclr-2027",
		venue: "ICLR 2027",
		venueTrack: "Main Conference",
		roleNote: "First Author · Patent Filed",
		year: 2027,
		title: "CovRA: LoRA Rank Allocation via Conditional Marginal Gain",
		tldr: "揭示微调前 LoRA 秩分配中“参数空间正交 ≠ 样本响应独立”的系统性重叠偏差；在符号拆分响应空间用正交投影残差（Schur 补）度量条件边际增益，并在恒定有效缩放 α/r 与严格同参数预算对照中验证了纯秩分配增益。",
		metrics: [
			{ value: "+5.16 pp", label: "Llama-3.1 GSM8K vs LoRA" },
			{ value: "+1.23 pp", label: "恒定 α/r 控制变量纯估值增益" },
			{ value: "125 / 128", label: "模块存在显著响应冗余" },
		],
		openReviewUrl: "https://openreview.net/forum?id=Cmoq84uVjS",
		blogUrl: "/posts/covra-iclr-2027/",
		codeStatus: "Code releasing upon publication",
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
		summary:
			"在共享 OMML-to-LaTeX 转换器中对齐 OOXML CT_OnOff 省略值语义与四边隐藏属性，修复 Word / PPTX 盒式公式静默丢失问题，10 小时零修改一次合入。",
		highlights: [
			"核心转换逻辑 +41 行，Word/PPTX 单元测试 +125 行",
			"10h 4m 零返工一次性 Approved & Merged (@DanielNg0729)",
		],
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
		summary:
			"修复技能静态安全扫描器 _shell_code_only 在 Windows CRLF 换行下未剥离尾随 \\r 导致 heredoc 永不闭合、后续恶意 shell 代码被跳过的安全绕过边界。",
		highlights: [
			"最小根因修复 +5 行，LF/CRLF 参数化回归测试 +94 行",
			"无冲突 · CLA & CI 全绿，等待维护者 Review",
		],
		date: "2026-12-28",
		diffStat: "+97 / -2",
	},
];

export const CORE_SYSTEMS: ProjectItem[] = [
	{
		name: "magic",
		repo: "hanx-777/magic",
		url: "https://github.com/hanx-777/magic",
		category: "Verifiable Agent",
		tagline: "面向编程教育的可验证智能体平台",
		description:
			"将浏览器端 Pyodide WebAssembly 确定性 Python 判题、规则优先错因归因、SQLite FTS5 + EvidenceBundle 引用核验（[S#]/[E#]）与可恢复异步生成管线整合为闭环，维护 108 个 Vitest 单测与 4 个 Playwright E2E 套件。",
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
		category: "Subject RAG",
		tagline: "基于学科 Skill 与本地 RAG 的交互实验助学平台",
		description:
			"独立学科 skill.yaml、可追溯本地知识库切片检索与多 Agent HTML/SVG/Canvas 交互物理实验生成底座（含主动交互诊断与多阶段质量评审）。",
		stack: ["Next.js 16", "React 19", "TF-IDF RAG", "Multi-Agent", "Canvas"],
	},
];

export const BROWSER_UTILITIES: ProjectItem[] = [
	{
		name: "PromptQueue",
		repo: "hanx-777/PromptQueue",
		url: "https://github.com/hanx-777/PromptQueue",
		category: "Browser Utility",
		tagline: "ChatGPT / Gemini / Claude 零后端提示词工作流队列",
		description:
			"不依赖 API Key、Cookie 或后端，通过 Shadow DOM 隔离侧边栏与保守 DOM 状态检测实现多步提示词排队与 Steer Next。",
		stack: ["Chrome MV3", "TypeScript", "Shadow DOM", "Vite"],
	},
	{
		name: "HiddenFind",
		repo: "hanx-777/HiddenFind",
		url: "https://github.com/hanx-777/HiddenFind",
		category: "Browser Utility",
		tagline: "穿透 Ctrl+F 盲区的折叠与隐藏 DOM 文本搜索扩展",
		description:
			"基于 activeTab 按需扫描关闭的 <details>、hidden、aria-hidden 与开放 Shadow Root，高亮定位后支持精准可逆还原。",
		stack: ["Chrome MV3", "TypeScript", "activeTab", "Vitest"],
	},
];

export const STACK_GROUPS = [
	{
		title: "LLM & PEFT Research",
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
		title: "Agent Systems & Web",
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
		title: "Verification & OSS",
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
