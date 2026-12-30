export interface NavItem {
	label: string;
	enLabel: string;
	href: string;
}

export interface Publication {
	id: string;
	venue: string;
	venueTrack: string;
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
	category: "AI4Education" | "Browser Extension" | "Side Project";
	tagline: string;
	description: string;
	stack: string[];
	badge?: string;
}

export const SITE = {
	title: "lxw · hanx-777",
	siteName: "hanx-777 · Notes",
	subtitle: "AI Research (ICLR 2027), Open Source & Verifiable Agents",
	description:
		"lxw (@hanx-777) 的个人主页与技术博客：ICLR 2027 论文 CovRA、Docling / DeerFlow 开源贡献，以及可验证教育智能体与零后端浏览器工具工程笔记。",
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
		year: 2027,
		title: "CovRA: LoRA Rank Allocation via Conditional Marginal Gain",
		tldr: "提出样本一阶损失响应空间中的条件边际增益，将已选方向覆盖的响应子空间正交投影剔除，解决 LoRA 秩分配中“参数正交但样本响应重叠”的重复计分问题，并复用保留输入方向初始化权重（SelInit）。",
		metrics: [
			{ value: "+5.16 pp", label: "Llama-3.1 GSM8K vs LoRA" },
			{ value: "+6.10 pp", label: "Llama-3.1 HumanEval vs LoRA" },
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
			"在共享 OMML-to-LaTeX 转换器中完整支持 OOXML <m:borderBox> 盒式公式及四边隐藏属性（CT_OnOff），补齐 Word 与 PowerPoint 单元测试，由核心维护者 @DanielNg0729 在 10 小时内零修改直接合入。",
		highlights: [
			"核心转换逻辑 +41 行，Word/PPTX 测试 +125 行",
			"10h 4m 零修改一次性 Approved & Merged",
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
			"修复技能安全扫描器 _shell_code_only 在 Windows CRLF 换行下未剥离尾随 \\r 导致 heredoc 无法闭合、后续 shell 代码绕过静态检查的边界漏洞，并补齐 LF/CRLF 参数化回归测试。",
		highlights: [
			"最小根因补丁 +5 行，参数化回归测试 +94 行",
			"无冲突 · CLA & CI 全绿，等待维护者 Review",
		],
		date: "2026-12-28",
		diffStat: "+97 / -2",
	},
];

export const FEATURED_PROJECTS: ProjectItem[] = [
	{
		name: "magic",
		repo: "hanx-777/magic",
		url: "https://github.com/hanx-777/magic",
		category: "AI4Education",
		tagline: "面向《数据结构与算法》的可验证编程教学智能体平台",
		description:
			"集成 PPT 讲解演示、浏览器端 Pyodide WebAssembly 确定性 Python 判题、规则优先错因归因、SQLite FTS5 引用校验（[S#]/[E#]）与教师异步备课管线，覆盖 108 个 Vitest 单测与 4 个 Playwright E2E 套件。",
		stack: ["Next.js", "TypeScript", "Pyodide WASM", "SQLite FTS5", "Vitest"],
		badge: "Flagship",
	},
	{
		name: "STEMotion",
		repo: "hanx-777/STEMotion",
		url: "https://github.com/hanx-777/STEMotion",
		category: "AI4Education",
		tagline: "基于学科 Skill 与本地 RAG 的垂类大模型助学助教平台",
		description:
			"高校物理力学竞赛展示版（XH202620）：将独立学科 skill.yaml、可追溯本地知识库检索与多 Agent HTML/SVG/Canvas 交互实验生成结合成教学闭环。",
		stack: ["Next.js 16", "React 19", "TF-IDF RAG", "Multi-Agent", "Canvas"],
	},
	{
		name: "PromptQueue",
		repo: "hanx-777/PromptQueue",
		url: "https://github.com/hanx-777/PromptQueue",
		category: "Browser Extension",
		tagline: "ChatGPT / Gemini / Claude 网页端零后端提示词工作流队列",
		description:
			"不依赖 API Key、Cookie 或后端服务，通过 Shadow DOM 隔离侧边栏与保守可见 DOM 状态观测，实现多步提示词自动排队、命名工作流复用与 Steer Next 引导。",
		stack: ["Chrome MV3", "TypeScript", "Shadow DOM", "Vite"],
	},
	{
		name: "HiddenFind",
		repo: "hanx-777/HiddenFind",
		url: "https://github.com/hanx-777/HiddenFind",
		category: "Browser Extension",
		tagline: "穿透 Ctrl+F 盲区的折叠与隐藏 DOM 文本搜索扩展",
		description:
			"基于 activeTab 按需扫描关闭的 <details>、hidden、aria-hidden、display:none 与开放 Shadow Root，高亮定位后支持精准可逆还原页面原始状态。",
		stack: ["Chrome MV3", "TypeScript", "activeTab", "Vitest"],
	},
];

export const SIDE_PROJECTS: ProjectItem[] = [
	{
		name: "weiweimei",
		repo: "hanx-777/weiweimei",
		url: "https://github.com/hanx-777/weiweimei",
		category: "Side Project",
		tagline: "统一尺寸 Lanczos 重建的 Codex v2 桌面宠物图集包",
		description: "9 个标准动作、16 个朝向、8×11 统一基线图集与校验清单。",
		stack: ["Codex v2", "WebP", "Assets"],
	},
	{
		name: "ccnu-dangke-past-exams",
		repo: "hanx-777/ccnu-dangke-past-exams",
		url: "https://github.com/hanx-777/ccnu-dangke-past-exams",
		category: "Side Project",
		tagline: "非官方校园党课学习资料与真题整理",
		description: "往年试卷、参考解析与题库整理，仅供学习交流使用。",
		stack: ["Markdown", "Notes"],
	},
];

export const STACK_GROUPS = [
	{
		title: "Research & AI",
		items: [
			"PyTorch",
			"LoRA / PEFT",
			"Rank Allocation",
			"RAG & Citations",
			"Multi-Agent",
			"LLM Evals",
		],
	},
	{
		title: "Web & Engineering",
		items: [
			"TypeScript",
			"Python",
			"Next.js",
			"React",
			"Astro",
			"Tailwind CSS",
			"SQLite FTS5",
			"Pyodide WASM",
		],
	},
	{
		title: "Browser & Verification",
		items: [
			"Chrome MV3",
			"Shadow DOM",
			"Pytest",
			"Vitest",
			"Playwright",
			"Docker",
			"GitHub Actions",
		],
	},
];
