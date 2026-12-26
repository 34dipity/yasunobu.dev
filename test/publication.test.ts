import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the workflow audit selects offline checks explicitly", (): void => {
	const recipes = readFileSync(new URL("../Justfile", import.meta.url), "utf8");
	assert.match(
		recipes,
		/^\s*zizmor --offline --pedantic \.github\/workflows$/m,
	);
});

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

test("the shared publisher receives the tested Worker archive by ID", (): void => {
	const workflow = readFileSync(
		new URL("../.github/workflows/deploy.yml", import.meta.url),
		"utf8",
	);
	const publish = workflow.split("\n  publish:\n")[1];
	assert.ok(publish);
	const job = publish.split("\n  acceptance:\n")[0];
	assert.ok(job);
	assert.match(
		job,
		/^ {4}uses: 34dipity\/worker-sites\/\.github\/workflows\/publish-static-site\.yml@[a-f0-9]{40}$/m,
	);
	assert.ok(
		workflow.includes(
			"tar --create --file website-candidate.tar dist wrangler.jsonc",
		),
	);
	assert.ok(
		workflow.includes(`artifact: \${{ steps.upload.outputs.artifact-id }}`),
	);
	assert.ok(job.includes(`artifact: \${{ needs.verify.outputs.artifact }}`));
	assert.ok(job.includes("actions: read"));
	assert.ok(!job.includes("environment:"));
	assert.ok(job.includes(`DOPPLER_TOKEN: \${{ secrets.DOPPLER_TOKEN }}`));
	assert.ok(job.includes("github.ref == 'refs/heads/main'"));
	assert.ok(!job.includes("id-token: write"));
	assert.ok(!workflow.includes("secrets: inherit"));
	assert.ok(!workflow.includes("CLOUDFLARE_API_TOKEN"));
});
