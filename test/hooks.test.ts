import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("Git hooks enforce the project checks under strict mise trust", (): void => {
	const result = spawnSync("just", ["hooks"], {
		encoding: "utf8",
		env: { ...process.env, MISE_PARANOID: "1" },
	});
	assert.ifError(result.error);
	assert.equal(result.status, 0, result.stdout + result.stderr);
});
