/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme");

module.exports = {
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx,mjs}"],
	darkMode: "class",
	theme: {
		extend: {
			fontFamily: {
				serif: [
					'"Newsreader"',
					'"Noto Serif SC"',
					"Georgia",
					'"Songti SC"',
					'"STSong"',
					...defaultTheme.fontFamily.serif,
				],
				sans: [
					'"Inter"',
					'"PingFang SC"',
					'"Hiragino Sans GB"',
					'"Microsoft YaHei"',
					...defaultTheme.fontFamily.sans,
				],
				mono: [
					'"JetBrains Mono Variable"',
					"ui-monospace",
					"SFMono-Regular",
					"Menlo",
					"Consolas",
					...defaultTheme.fontFamily.mono,
				],
			},
			colors: {
				cream: {
					50: "#FFFDF9",
					100: "#FAF7F2",
					200: "#F2ECE1",
					300: "#E4DBC9",
					400: "#D3C7B2",
				},
				ink: {
					950: "#151311",
					900: "#1F1D1A",
					800: "#27231F",
					700: "#332E29",
					600: "#4E4840",
					500: "#787064",
				},
				terra: {
					400: "#DF7B57",
					500: "#C96442",
					600: "#B05232",
				},
				ochre: {
					400: "#D8A95C",
					500: "#B8863B",
				},
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
