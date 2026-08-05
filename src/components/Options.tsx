import { defineComponent, ref, watch } from "vue";
import { css } from "../common";
import { getModule, isModuleEnabled, modules, setIsModuleEnabled } from "../state";
import { Shadow } from "./Shadow";
import { mountComponent, type MountedComponent } from "../component";
import { CssReset } from "./CssReset";

export const isOptionsOpen = ref(false);

const styles = css`
	dialog {
		background-color: #111111;
		color: #FFFFFF;
		border: 1px solid #DDDDDD;
		color-scheme: dark;
		padding: 16px;
	}
`;

export const Options = defineComponent({
	setup(_props, _ctx) {
		const dialogRef = ref<HTMLDialogElement | null>(null);

		watch(dialogRef, el => {
			if (el) {
				el.showModal();
			}
		});

		return () => <Shadow mode="closed">
			<CssReset />
			<style>{styles}</style>
			<dialog ref={dialogRef} onClose={()=>isOptionsOpen.value = false}>
				<h3>Enabled modules</h3>
				{ modules.map(key => <>
					<div>
						<b>{ getModule(key)?.name }</b>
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
		</Shadow>
	}
});

let mountedOptions: MountedComponent | undefined;
watch(isOptionsOpen, (isOpen)=>{
	if (isOpen && !mountedOptions) {
		mountedOptions = mountComponent(Options, document.body);
	}
	else if (!isOpen) {
		mountedOptions?.unmount();
		mountedOptions = undefined;
	}
});
