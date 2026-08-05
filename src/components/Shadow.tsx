import {
	defineComponent,
	ref,
	Teleport,
	watch,
	type PropType,
} from "vue";

export const Shadow = defineComponent({
	props: {
		mode: {
			type: String as PropType<ShadowRootMode>,
			required: true,
		},
	},

	setup(props, { slots }) {
		const host = ref<HTMLElement | null>(null);
		const shadow = ref<ShadowRoot | null>(null);

		watch(host, (host)=>{
			if (host) {
				shadow.value = host.attachShadow({ mode: props.mode });
			}
		}, { immediate: true });

		return () => <>
			<div ref={host} />
			{shadow.value && (
				<Teleport to={shadow.value}>
					{slots.default?.()}
				</Teleport>
			)}
		</>
	},
});
