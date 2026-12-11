# RunBeacon marketing site — AGENTS.md

The full project guide is `CLAUDE.md` in this repo. Read it first (it covers naming rules, positioning,
stack, infrastructure, coding patterns and compliance TODOs), then the newest entry in `PROJECT_LOG.md`.
Keep rules in one place: edit `CLAUDE.md`, not this file.

## Deploys
- Cloudflare Pages project `runbeacon` (runbeacon.net) in the Synertek Cloudflare account.
- Deployed manually (`pnpm release`, with the gitignored `.envrc` loaded via direnv). Cloudflare's
  deployment history shows no git-triggered deploys, so **merging a PR does not publish the site**.
- Run `pnpm exec wrangler whoami` and confirm the Synertek account before deploying. Other projects on
  the same machine target different accounts; direnv switches per directory.

## Estate map

Cross-repo facts (which GitHub org, Cloudflare account and deploy path each product uses)
live in the private repo `synertek-cloud-services/estate` (`ESTATE.md`). If this repo's
docs disagree with it, flag the disagreement instead of choosing a side. Never put account
IDs, tokens or secrets in docs.
