import { createModule } from "../common";
import { originalFetch } from "../interceptor";

export const additionalTerms = createModule(()=>{
	return {
		name: "Additional Terms",
		async onRequest({ request, controller }) {
			const url = new URL(request.url);
			if (url.pathname == "/api/SubjectApplication/Terms") {
				const response = await originalFetch(request);
				type Term = {
					creditSum: number,
					isActualTerm: boolean,
					text: string,
					value: number
				};
				const json = await response.json() as {
					data: Term[]
				};
				const minTermValue = Math.min(...json.data.map(e=>e.value));
				const minTerm = json.data.find(e=>e.value === minTermValue);
				if (!isNaN(minTermValue) && minTerm) {
					const additionalItems: Term[] = [];
					for (let i=1; i <= 10; i++) {
						additionalItems.push({
							text: `${minTerm.text} - ${i}`,
							value: minTermValue - i,
							isActualTerm: false,
							creditSum: 0,
						})
					}
					json.data.push(...additionalItems.filter(newTerm=>!json.data.find(oldTerm=>oldTerm.value === newTerm.value)));
				}

				controller.respondWith(
					new Response(JSON.stringify(json), response)
				);
			}
		},
	}
});
