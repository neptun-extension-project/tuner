import { reactive, watch } from "vue";
import { compactMode } from "./modules/compact-mode";
import { rankingHighlight } from "./modules/ranking-highlight";
import { rowMaxxer } from "./modules/row-maxxer";
import type { Module } from "./common";

const moduleDefs = Object.freeze({
	compactMode,
	rankingHighlight,
	rowMaxxer
} as const);
export const modules = Object.freeze(Object.keys(moduleDefs) as ModuleName[]);
const moduleInstances = Object.freeze(Object.fromEntries(Object.entries(moduleDefs).map(([key, value])=>[key, value()]))) as { readonly [key in ModuleName]: Module };

export type ModuleName = keyof typeof moduleDefs;

export type AppState = {
	enabledModules: Set<ModuleName>,
	moduleStatus: Map<ModuleName, ModuleStatus>
};

export type ModuleStatus = "enabled" | "disabled" | "pending" | "error";

export const appState = reactive<AppState>({
	enabledModules: new Set(),
	moduleStatus: new Map((Object.keys(moduleInstances) as ModuleName[]).map(name=>[name, "disabled"])),
});

async function enableModule(name: ModuleName) {
	try {
		if (appState.moduleStatus.get(name) != "disabled") {
			return;
		}
		appState.moduleStatus.set(name, "pending");
		await moduleInstances[name].enable();
		appState.moduleStatus.set(name, "enabled");
		console.log(`Enabled module '${name}'`);
	} catch (err) {
		console.error(`Could not enable module '${name}'`, err);
	}
}
async function disableModule(name: ModuleName) {
	try {
		if (appState.moduleStatus.get(name) != "enabled") {
			return;
		}
		appState.moduleStatus.set(name, "pending");
		await moduleInstances[name].disable();
		appState.moduleStatus.set(name, "disabled");
		console.log(`Disabled module '${name}'`);
	} catch (err) {
		console.error(`Could not disable module '${name}'`, err);
	}
}

watch(appState.enabledModules, async (values)=>{
	for (const name of Object.keys(moduleInstances) as ModuleName[]) {
		try {
			if (values.has(name)) {
				enableModule(name);
			}
			else {
				disableModule(name);
			}
		}
		catch (err) {
			console.error(err);
		}
	}
});

export function toggleModule(name: ModuleName) {
	if (appState.enabledModules.has(name)) {
		appState.enabledModules.delete(name)
	}
	else {
		appState.enabledModules.add(name)
	}
}
