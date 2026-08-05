import { defineComponent } from "vue";
import { css } from "../common";
import { isModuleEnabled, modules, setIsModuleEnabled } from "../state";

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
				{ modules.map(key => <>
					<div>
						<b>{ key }</b>
						<input
							type="checkbox"
							onChange={(e)=>{
								setIsModuleEnabled(key, (e.target as HTMLInputElement).checked);
							}}
							checked={isModuleEnabled(key)}
						/>
					</div>
				</>) }
			</dialog>
		</>
	}
});
