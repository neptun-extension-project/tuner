import { defineComponent } from "vue";
import { css } from "../common";
import { appState, modules, toggleModule } from "../state";

const styles = css`
	dialog {
		position: fixed;
		top: 50%;
		transform: translate(0, -50%);
	}
`;

export const Options = defineComponent({
	render() {
		return <>
			<style>{styles}</style>
			<dialog open>
				{ modules.map(name => <>
					<div>
						<b>{ name }</b>
						<input
							type="checkbox"
							onClick={()=>toggleModule(name)}
							checked={appState.enabledModules.has(name)}
						/>
					</div>
				</>) }
			</dialog>
		</>
	}
});
