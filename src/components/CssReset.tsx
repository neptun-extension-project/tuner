import { defineComponent } from "vue";
import { css } from "../common";

const styles = css`
	*:not(dialog) {
		margin: 0;
	}
	* {
		padding: 0;
	}
`;

export const CssReset = defineComponent({
	render() {
		return <style>{styles}</style>
	}
});
