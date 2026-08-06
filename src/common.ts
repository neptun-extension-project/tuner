import type { HttpRequestEvent, RequestController } from "@mswjs/interceptors";
import { interceptor } from "./interceptor";

export interface Module {
	name: string
	enable(): Promise<void>
	disable(): Promise<void>
}

export type ObserveMutationsOptions = {
	element: MaybeGetter<HTMLElement>,
	options: MutationObserverInit,
	callback: MutationCallback
};

export type CreateModuleOptions = {
	name: string,
	style?: string,
	styles?: string[],
	observeMutations?: ObserveMutationsOptions[],
	onRequest?: (event: {
		request: Request,
		controller: RequestController,
	}) => void | Promise<void>,
	afterEnable?: () => void | Promise<void>,
	afterDisable?: () => void | Promise<void>,
	beforeEnable?: () => void | Promise<void>,
	beforeDisable?: () => void | Promise<void>,
};

export function createModule(options: MaybeGetter<CreateModuleOptions>): ()=>Module {
	const makeOptions = getter(options);
	return ()=>{
		const options = makeOptions();
		const styles = [...options.styles ?? [], options.style].filter(e=>e != undefined);
		const observeMutations = options.observeMutations ?? [];
		let mountedStyles: HTMLStyleElement[] = [];
		let observers: MutationObserver[] = [];
		let requestListener: ((event: HttpRequestEvent)=>Promise<void>) | undefined;
		let isEnabled = false;

		return {
			get name() { return options.name; },
			async enable() {
				await options.beforeEnable?.();

				for (const style of styles) {
					const el = document.createElement("style");
					el.textContent = style;
					mountedStyles.push(el);
					document.body.appendChild(el);
				}
				for (const init of observeMutations) {
					const observer = new MutationObserver(init.callback);
					observer.observe(get(init.element), init.options);
				}
				if (options.onRequest) {
					requestListener = async ({ request, controller }: HttpRequestEvent)=>{
						if (isEnabled) {
							await options.onRequest?.({ request, controller });
						}
					}
					interceptor.on("request", requestListener);
				}

				await options.afterEnable?.();
				isEnabled = true;
			},
			async disable() {
				isEnabled = false;

				await options.beforeDisable?.();

				for (const el of mountedStyles) {
					document.body.removeChild(el);
				}
				mountedStyles = [];
				for (const observer of observers) {
					observer.disconnect();
				}
				observers = [];
				if (requestListener) {
					interceptor.removeListener("request", requestListener);
				}

				await options.afterDisable?.();
			},
		};
	};
}

export function singleton<T>(fn: ()=>NonNullable<T>): ()=>NonNullable<T> {
	let value: T | undefined;
	return (): NonNullable<T> =>{
		if (value == undefined) {
			const result = fn();
			value = fn();
			return result;
		}
		return value;
	}
}

export function css(templateStrings: TemplateStringsArray, ...values: unknown[]) {
	let cssString = "";
	const strings = [...templateStrings];
	while (strings.length > 0 || values.length > 0) {
		cssString += (strings.shift() ?? "") + (values.shift() ?? "");
	}
	return cssString;
}

export type MaybeGetter<T> = T | (()=>T);

export function getter<T>(maybeGetter: MaybeGetter<T>): ()=>T {
	return maybeGetter instanceof Function ? maybeGetter : ()=>maybeGetter;
}

export function get<T>(maybeGetter: MaybeGetter<T>): T {
	return maybeGetter instanceof Function ? maybeGetter() : maybeGetter;
}

export function getIfSingle<T,V>(arr: T[], selector: (t: T)=>V): V | undefined {
	const values = new Set(arr.map(t=>selector(t)));
	const value = [...values][0];
	if (value && values.size === 1) {
		return value;
	}
	return undefined;
}
