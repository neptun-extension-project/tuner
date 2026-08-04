import { createModule, css } from "../common";

export const rankingHighlight = createModule(()=>{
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

	return {
		name: "Ranking Highlight",

		style: css`
			[data-is-within-limit="true"] {
				background-color: rgba(128, 255, 0, 0.2) !important;
			}
			[data-is-within-limit="false"] {
				background-color: rgba(255, 51, 0, 0.2) !important;
			}
		`,

		observeMutations: [{
			element: document.body,
			options: { childList: true, subtree: true },
			callback: update
		}],

		afterEnable() {
			update();
		}
	}
});
