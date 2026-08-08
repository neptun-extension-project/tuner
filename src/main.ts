import { isOptionsOpen } from "./components/Options";
import { getEnabledModules } from "./storage";
import { setIsModuleEnabled } from "./state";
import { GM } from "vite-plugin-monkey/dist/client";

async function main() {
	GM.registerMenuCommand("Settings", () => {
		isOptionsOpen.value = true;
	});

	const enabledModules = await getEnabledModules();
	for (const key of enabledModules) {
		setIsModuleEnabled(key, true);
	}
}

main();
