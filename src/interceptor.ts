export const originalFetch = window.fetch;

import { BatchInterceptor } from "@mswjs/interceptors";
import { FetchInterceptor } from "@mswjs/interceptors/fetch";
import { XMLHttpRequestInterceptor } from "@mswjs/interceptors/XMLHttpRequest";
import { unsafeWindow } from "vite-plugin-monkey/dist/client";

export const interceptor = new BatchInterceptor({
	name: 'interceptor',
	interceptors: [
		new FetchInterceptor(),
		new XMLHttpRequestInterceptor(),
	],
});

interceptor.apply();
unsafeWindow.XMLHttpRequest = window.XMLHttpRequest;
unsafeWindow.fetch = window.fetch;
