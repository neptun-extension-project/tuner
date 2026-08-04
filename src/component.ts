import { createApp, type App, type Component } from "vue";

export type MountedComponent = {
	app: App<Element>,
	container: HTMLElement,
	root: HTMLElement,
};

export function mountComponent(component: Component, parent: HTMLElement, mode?: ShadowRootMode): MountedComponent {
	const container: HTMLElement = document.createElement("div");
	let root = container;
	if (mode) {
		const shadow = container.attachShadow({ mode });
		const child = document.createElement("div");
		shadow.appendChild(child);
		root = child;
	}
	parent.appendChild(container);
	const app = createApp(component);
	app.mount(root);
	return {
		app,
		container,
		root
	};
}
