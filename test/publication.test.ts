import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the publication archive keeps routing outside the static Worker", (): void => {
	const raw = readFileSync(
		new URL("../wrangler.jsonc", import.meta.url),
		"utf8",
	);
	assert.doesNotThrow((): void => {
		JSON.parse(raw);
	});
	const config: unknown = JSON.parse(raw);
	assert.ok(config && typeof config === "object");
	assert.equal("route" in config, false);
	assert.equal("routes" in config, false);
	assert.ok("workers_dev" in config && config.workers_dev === false);
	assert.ok("preview_urls" in config && config.preview_urls === false);
});
