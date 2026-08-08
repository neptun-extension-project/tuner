import { isOptionsOpen } from "./components/Options";
import { getEnabledModules } from "./storage";
import { setIsModuleEnabled } from "./state";
import { GM, unsafeWindow } from "vite-plugin-monkey/dist/client";

async function main() {
	unsafeWindow.addEventListener("keydown", event => {
		if (event.key == "F1") {
			event.preventDefault();
			isOptionsOpen.value = true;
		}
	});

	GM.registerMenuCommand("Settings", () => {
		isOptionsOpen.value = true;
	});

	const enabledModules = await getEnabledModules();
	for (const key of enabledModules) {
		setIsModuleEnabled(key, true);
	}
}

main();
