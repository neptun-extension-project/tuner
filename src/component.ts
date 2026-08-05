import { createApp, type App, type Component } from "vue";

export type MountedComponent = {
	app: App<Element>,
	container: HTMLElement,
	unmount(): void
};

export function mountComponent(component: Component, parent: HTMLElement): MountedComponent {
	const container: HTMLElement = document.createElement("div");
	parent.appendChild(container);
	const app = createApp(component);
	app.mount(container);
	function unmount() {
		app.unmount();
		container.parentElement?.removeChild(container);
	}
	return {
		app,
		container,
		unmount
	};
}
