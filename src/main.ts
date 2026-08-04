import { wrapModule } from "./common";
import { compactMode } from "./modules/compact-mode";
import { rankingHighlight } from "./modules/ranking-highlight";

async function main() {
	const plugins = [compactMode(), rankingHighlight()].map(wrapModule);
	for (const plugin of plugins) {
		await plugin.enable();
	}
}

main();
