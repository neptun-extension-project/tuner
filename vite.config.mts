import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";

const banner = `
// ==UserScript==
// @name         nep-fine-tuner
// @namespace    http://tampermonkey.net/
// @version      2026-01-02
// @description  try to take over the world!
// @author       You
// @match        https://*.neptun.elte.hu/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=elte.hu
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.registerMenuCommand
// ==/UserScript==

`.trimStart();

export default defineConfig({
	define: {
		"process.env.NODE_ENV": JSON.stringify("production"),
	},
	plugins: [
		vue(),
		vueJsx(),
		{
			name: 'banner',
			enforce: 'post',
			generateBundle(_, bundle) {
				for (const file of Object.values(bundle)) {
					if (file.type === 'chunk') {
						file.code = banner + file.code;
					}
				}
			},
		},
	],
	build: {
		lib: {
			entry: 'src/main.ts',
			formats: ['iife'],
			name: 'userscript',
			fileName: () => 'userscript.js',
		},
		cssCodeSplit: false,
		rollupOptions: {
			output: {
				inlineDynamicImports: true,
			},
		},
	}
});
