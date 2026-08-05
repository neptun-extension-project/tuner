import { Options } from "./components/options";
import { mountComponent, type MountedComponent } from "./component";
import { getEnabledModules } from "./storage";
import { setIsModuleEnabled } from "./state";

async function main() {
	let mountedOptions: MountedComponent | undefined;

	GM.registerMenuCommand("Settings", () => {
		mountedOptions = mountComponent(Options, document.body, "closed");
	});

	const enabledModules = await getEnabledModules();
	for (const key of enabledModules) {
		setIsModuleEnabled(key, true);
	}
}

main();
