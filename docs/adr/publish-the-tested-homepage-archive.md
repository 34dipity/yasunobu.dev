---
date: 2026-12-25
status: proposed
---

# Publish the tested homepage archive

## Context

[Build static assets in GitHub Actions](build-static-assets-in-github-actions.md) keeps domain changes outside Wrangler.
The deployment job also runs the build with access to the production environment.

## Decision

Build and test without production access.
Archive `dist/` and the Worker configuration together.
Pass the artifact ID to the [shared publisher](https://github.com/34dipity/worker-sites) at a fixed commit.
Run publication in the caller's [production environment](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows).

## Alternatives

Separate jobs in the homepage repository would avoid a cross-repository dependency but duplicate archive validation and credential handling.

## Consequences

Review publisher updates as code changes.
A failed artifact transfer stops deployment.

## Confirmation

Check that pull requests run without deployment credentials.
Require a dry run of the archive, then check the public homepage after an approved deployment.
Reconsider the archive format if pages need server code.
