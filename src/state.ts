import { reactive, watch } from "vue";
import { compactMode } from "./modules/compact-mode";
import { rankingHighlight } from "./modules/ranking-highlight";
import { rowMaxxer } from "./modules/row-maxxer";
import type { Module } from "./common";
import { saveEnabledModules } from "./storage";
import { additionalTerms } from "./modules/additional-terms";
import { elteTimetable } from "./modules/elteTimetable";

const moduleDefs = Object.freeze({
	compactMode,
	rankingHighlight,
	rowMaxxer,
	additionalTerms,
	elteTimetable
} as const);
export const modules = Object.freeze(Object.keys(moduleDefs) as ModuleName[]);
const moduleInstances = Object.freeze(Object.fromEntries(Object.entries(moduleDefs).map(([key, value])=>[key, value()]))) as { readonly [key in ModuleName]: Module };

export function getModule(name: string): Module | undefined {
	return moduleInstances[name as ModuleName];
}

export type ModuleName = keyof typeof moduleDefs;

export type AppState = {
	moduleStatus: Map<ModuleName, ModuleStatus>
};

export type ModuleStatus = "enabled" | "disabled" | "pending" | "error";

export const enabledModules = reactive(new Set<string>());
export function isModuleEnabled(name: string): boolean {
	return enabledModules.has(name);
}
export function setIsModuleEnabled(name: string, value: boolean) {
	if (value) {
		enabledModules.add(name);
	} else {
		enabledModules.delete(name);
	}
}
const moduleStatus = reactive(new Map<string, ModuleStatus>((Object.keys(moduleInstances) as ModuleName[]).map(name=>[name, "disabled"])));
export function getModuleStatus(name: string): ModuleStatus {
	return moduleStatus.get(name) ?? "disabled";
}

async function enableModule(name: ModuleName) {
	try {
		if (moduleStatus.get(name) != "disabled") {
			return;
		}
		moduleStatus.set(name, "pending");
		await moduleInstances[name].enable();
		moduleStatus.set(name, "enabled");
		console.log(`Enabled module '${name}'`);
	} catch (err) {
		console.error(`Could not enable module '${name}'`, err);
	}
}
async function disableModule(name: ModuleName) {
	try {
		if (moduleStatus.get(name) != "enabled") {
			return;
		}
		moduleStatus.set(name, "pending");
		await moduleInstances[name].disable();
		moduleStatus.set(name, "disabled");
		console.log(`Disabled module '${name}'`);
	} catch (err) {
		console.error(`Could not disable module '${name}'`, err);
	}
}

watch(enabledModules, async (values)=>{
	saveEnabledModules([...values]);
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
