function main() {
	const style = document.createElement("style");
	style.innerHTML = `
		.mat-mdc-row td {
			padding-top: 0 !important;
			padding-bottom: 0 !important;
		}
		[data-is-within-limit="true"] {
			background-color: rgba(128, 255, 0, 0.2) !important;
		}
		[data-is-within-limit="false"] {
			background-color: rgba(255, 51, 0, 0.2) !important;
		}
	`;
	document.body.appendChild(style);

	function update() {
		for (const el of [...document.querySelectorAll(`.mat-column-courseCode`)].filter(e=>e instanceof HTMLElement)) {
			const leafs = [...el.querySelectorAll(`:not(:has(*)):not(:empty)`)].filter(e=>e instanceof HTMLElement);
			const placeEl = leafs.find(e=>e.innerText.includes("Rangsorhelyezés:"));
			const limitEl = leafs.find(e=>e.innerText.includes("Limit:"));
			if (placeEl && limitEl) {
				const place = Number(placeEl.innerText.split(":")[1]);
				const limit = Number(limitEl.innerText.split(":")[1]?.trim().split(" ")[0]);
				const isWithinLimit = place < limit;
				el.dataset.isWithinLimit = String(isWithinLimit);
			}
		}
	}

	const observer = new MutationObserver(()=>{
		update();
	});
	observer.observe(document.body, { childList: true, subtree: true });

	update();

	const ROW_COUNT_PLUGIN_ENABLED = false;
	if (ROW_COUNT_PLUGIN_ENABLED) {
		const xhrOpen = window.XMLHttpRequest.prototype.open;
		type XhrOpen = typeof xhrOpen;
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
	}
}

main();
