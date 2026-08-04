import { createModule } from "../common";

const xhrOpen = window.XMLHttpRequest.prototype.open;
type XhrOpen = typeof xhrOpen;

export const rowMaxxer = createModule({
	name: "Row Maxxer",
	afterEnable() {
		window.XMLHttpRequest.prototype.open = function open(this: XMLHttpRequest, ...args: Parameters<XhrOpen>): ReturnType<XhrOpen> {
			const [method, url, ...rest] = args;
			const parsedUrl = new URL(url, window.location.toString());
			const lastRow = parseInt(parsedUrl.searchParams.get("filter.lastRow") ?? "");
			const limit = 20;
			if (!isNaN(lastRow) && lastRow < limit) {
				parsedUrl.searchParams.set("filter.lastRow", String(limit));
			}
			return xhrOpen.call(this, method, parsedUrl.toString(), ...rest);
		} as XhrOpen;
	},
	afterDisable() {
		window.XMLHttpRequest.prototype.open = xhrOpen;
	},
});
