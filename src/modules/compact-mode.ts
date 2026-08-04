import { createModule, css } from "../common";

export const compactMode = createModule({
	name: "Compact Mode",

	style: css`
		.mat-mdc-row td {
			padding-top: 0 !important;
			padding-bottom: 0 !important;
		}
	`,
});
