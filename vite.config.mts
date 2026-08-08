import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import monkey from "vite-plugin-monkey";

export default defineConfig({
	define: {
		"process.env.NODE_ENV": JSON.stringify("production"),
	},
	plugins: [
		vue(),
		vueJsx(),
		monkey({
			entry: "src/main.ts",
			userscript: {
				icon: "https://github.com/neptun-extension-project.png",
				namespace: "https://github.com/neptun-extension-project/tuner",
				match: ["https://*.neptun.elte.hu/*"],
				downloadURL: "https://github.com/neptun-extension-project/tuner/releases/latest/download/tuner.user.js",
				updateURL: "https://github.com/neptun-extension-project/tuner/releases/latest/download/tuner.user.js",
				connect: ["tanrend.elte.hu"],
			},
			server: {
				mountGmApi: true
			}
		})
	],
});
