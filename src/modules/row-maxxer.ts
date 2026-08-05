import { createModule } from "../common";
import { originalFetch } from "../interceptor";

export const rowMaxxer = createModule({
	name: "Row Maxxer",
	async onRequest({ request, controller }) {
		const newUrl = new URL(request.url);
		const lastRow = parseInt(newUrl.searchParams.get("sortAndPage.lastRow") ?? "");
		const limit = lastRow * 2;
		if (!isNaN(lastRow) && lastRow < limit) {
			newUrl.searchParams.set("sortAndPage.lastRow", String(limit));
			const newRequest = new Request(newUrl, request);
			const response = await originalFetch(newRequest);
			const json = await response.json();
			if (json.data.length > lastRow) {
				json.data.push(json.data[json.data.length-1]);
			}
			controller.respondWith(
				new Response(JSON.stringify(json), response)
			);
		}
	}
});
