import { Options } from "./components/options";
import { mountComponent, type MountedComponent } from "./component";
import { appState } from "./state";

async function main() {
	let mountedOptions: MountedComponent | undefined;

	GM.registerMenuCommand("Settings", () => {
		mountedOptions = mountComponent(Options, document.body, "closed");
	});

	appState.enabledModules.add("compactMode");
	appState.enabledModules.add("rankingHighlight");
}

main();
