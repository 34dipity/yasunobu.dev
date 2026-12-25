# Deployment

`mise x -- npm run build` generates static HTML and copies `public/` into `dist/`.
`mise x -- just check` runs the repository and site checks, including a credential-free Wrangler deployment dry run.
The [contribution guide](../CONTRIBUTING.md) covers local setup and verification.
Pull requests and merge groups run the Checks workflow without Cloudflare credentials.
The Deploy workflow runs when `main` changes or on a manual dispatch from `main`.
The verification job packages `dist/` and `wrangler.jsonc` without production credentials.
The [shared publisher](https://github.com/34dipity/worker-sites/blob/main/docs/publish-static-sites.md) verifies the archive from the same run, checks the live environment rules, and publishes the verified files.
GitHub serializes deployment runs without interrupting an active deployment.

## Credentials

Terraform manages the Custom Domain and the GitHub environment through the [site definition](https://github.com/34dipity/worker-sites/blob/main/catalog/homepage.json).
Restrict the `production` environment to `main`.
Store `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in Doppler project `yasunobu-dev`, config `prd`.
Create a read-only [Doppler Service Token](https://docs.doppler.com/docs/service-tokens) limited to that config and store it as the GitHub `production` environment secret `DOPPLER_TOKEN`.
The caller passes `DOPPLER_TOKEN` by name to the reusable workflow.
The deployment job reads the token from the environment after the checks pass.

Use an API token scoped to the existing `yasunobu-homepage` Worker with [Editor access](https://developers.cloudflare.com/workers/authorization/workers/#routes-and-custom-domains).
Replace the Cloudflare token in Doppler before it expires.
Rotate the Doppler Service Token in the GitHub environment before its expiry.
The existing `yasunobu-homepage` Worker must already serve the `sakashita.yasunobu.dev` Custom Domain.
Wrangler [preserves existing routes](https://developers.cloudflare.com/workers/wrangler/configuration/#source-of-truth) because `wrangler.jsonc` omits route keys and sets `workers_dev` to false.
The deployment token needs no zone permissions.

## Cutover

Configure the production environment and deployment token before merging the workflow.
Before the first Actions deployment, [disconnect Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/#disconnecting-builds) under the Worker's Settings, Builds, Disconnect to prevent competing deployments.
Disconnecting builds leaves the deployed site available.
After merging, confirm the Deploy workflow succeeds and verify the page and response headers at `https://sakashita.yasunobu.dev`.
Remove the repository from the Cloudflare GitHub App's access and revoke the former build token when no other deployment needs them.
