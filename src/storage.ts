import { GM } from "vite-plugin-monkey/dist/client"

const modulesKey = "nt/v1/modules";

export async function getEnabledModules() {
	try {
		return JSON.parse(await GM.getValue(modulesKey));
	}
	catch (_) {
		return [];
	}
}
export async function saveEnabledModules(keys: string[]) {
	GM.setValue(modulesKey, JSON.stringify(keys));
}
