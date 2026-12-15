# RunBeacon — Marketing Site (AGENTS.md)

Single source of truth for Claude Code, Codex and any other agent. This is the only instruction file in the repo.

## Start here
1. Read `~/projects/estate/ESTATE.md` (private repo `synertek-cloud-services/estate`; `git pull` first) for the GitHub org, Cloudflare account and deploy path. If this file disagrees with it, flag the disagreement instead of choosing a side.
2. Read the newest entry in `PROJECT_LOG.md`; append a dated entry when you finish meaningful work.
3. This repo is PUBLIC. Never put account IDs, resource IDs, tokens, secrets or personal email addresses in it.

## Project
Marketing site for Beacon RMM — an open-source (AGPL-3.0), Cloudflare-native RMM
that has shipped a public beta and is self-hosted on the user's own Cloudflare
account. Lives at runbeacon.net. A paid hosted version will be offered by
Spirewick (spirewick.com, a separate commercial platform bundling open-source
MSP tools — Beacon, Keep, etc.), and Synertek Cloud Services offers paid
installation and support. This site may also host a SaaS login later (separate,
in-progress work — not covered here).

## Naming conventions (critical — don't mix these up)
- **Beacon RMM** — the product/brand name. Used everywhere the product is
  named in UI text: nav logo, page title, hero/body copy, section
  descriptions and footer credit.
  This is the RMM agent visitors can self-host or request through Spirewick.
- **runbeacon** / **runbeacon.net** — the literal domain and project
  identifier only. Used in URLs and project config (`package.json` name,
  `wrangler.toml` name field). Never displayed as a brand/product name in page content.
- **beacon** (lowercase) — the OSS repo name on GitHub
  (`synertek-cloud-services/beacon`). Lowercase in URLs and code references only.
- **rmm.cloud.synertekcs.com** — Synertek's internal Beacon instance. Not
  related to this repo.
- **Spirewick** — the hosted/commercial platform (spirewick.com). Mentioned in
  the hosted section only; its billing is undecided, so never state prices.
- **Synertek Cloud Services** — the MSP behind the project; sells installation
  and support. Footer credit and the services section.

## Positioning (rewritten session 4)
**Audience:** the people RMM vendors overlook or force into enterprise pricing —
home IT ("the computer guy" who ends up supporting family; 5–10 devices) and
small businesses (30–50 machines) — with enterprise-grade features. The software
is also used for multi-customer MSPs and enterprise teams, and is auditable; say
that, but don't promise "stable and safe at any scale". Beacon's own docs limit a
single deployment (D1, thousands of devices) and roles aren't company-scoped.
The focus is the underserved end. Don't claim specific large-scale numbers.

**Cost story:** open source, runs in the user's own Cloudflare account, fits the
Cloudflare free tier (calculator model: ~240 devices, with 4-minute check-ins and
instant push). Features that spend budget
are opt-in flags, off on fresh installs (see the Feature Flags section in the `beacon` repo agent instructions).
Don't mention older agents, v0.4.1, or 60s polling — pre-0.4.1 was testing;
the site describes only the current behavior. No subscription, contract, minimums or
device cap, and nothing is paid to us. Advanced features that spend paid
Cloudflare resources are opt-in, flagged before enabling, and billed by
Cloudflare directly. "You pay for what you use. Nobody takes a cut."

**Paid options (not the product):** Synertek installation/support (mailto CTA,
no prices) and Spirewick hosted (early access request link, no prices).
The hosted section links to spirewick.com for access requests.

**License:** AGPL-3.0 (verified from `beacon/LICENSE`). Never say MIT. Don't
claim "no license key / no phone-home" without checking the code first.

**Competitor context:** NetLock RMM is similar (open core, free 25-device
community edition, paid €55/mo). Differences to lean on: no device cap, cost
goes to Cloudflare not the vendor, home/small-biz focus. Don't name them on the
site.

## Stack
- **Framework:** Astro 5 with `@astrojs/cloudflare` adapter; the site pages are static
- **Styles:** Tailwind CSS v4 (CSS-first config) for layout utilities; all
  colors via CSS custom properties (`var(--primary)`, `var(--bg)`, etc.)
- **Fonts:** `@fontsource` packages — Space Grotesk (headings), Inter (body),
  JetBrains Mono (labels/stats/code tags)
- **Deploy:** Cloudflare Pages, `synertek-cloud-services` Cloudflare account

- **Repo:** https://github.com/synertek-cloud-services/runbeacon
- **Reference design:** `/reference/runbeacon-landing.html` — source of truth
  for visual design and layout. Kept in sync for naming (Beacon RMM) and for
  colors (matches `global.css` token values), but its positioning copy and
  section layout predate the session-2 reframe and the session-3 OSS/SaaS
  split — the live `index.astro` copy and structure are authoritative for
  messaging, not this file.

## Infrastructure (fully provisioned)
- **Pages project:** `runbeacon` on Cloudflare Pages
- **Live URL:** https://runbeacon.pages.dev
- **Custom domain:** `runbeacon.net` — active
- **D1 database:** `runbeacon-db` (ID in `wrangler.toml`)
  — schema applied (local and remote)
- **D1 binding:** Retained in `wrangler.toml` with existing subscriber rows; this
  site no longer collects access requests.
- **Cloudflare creds:** `.envrc` at project root sets `CLOUDFLARE_API_TOKEN`
  and `CLOUDFLARE_ACCOUNT_ID` for the synertek account (direnv)

## Architecture
```
src/
  layouts/Layout.astro          HTML shell — data-theme="dark" default,
                                theme toggle script, meta/OG tags
  layouts/PageLayout.astro      Content-page shell (hero + Nav + Footer + shared
                                page styles) for /features and /solutions/*
  pages/
    index.astro                 Home — all sections inline with scoped <style>
    features.astro              Feature detail; anchors match Nav deep links
    solutions/{home-it,small-business,enterprise}.astro
    calculator.astro            Free-tier cost calculator
  components/
    Nav.astro                   Announcement bar, Features mega-menu, Solutions
                                dropdown, mobile hamburger menu (+ its styles)
    Footer.astro                Shared footer
  styles/global.css             CSS custom properties (dark/light themes),
                                @fontsource imports, Tailwind @theme tokens
public/
  favicon.svg                   Primary-blue beacon dot SVG
schema.sql                      subscribers + engagement_log tables
wrangler.toml                   Pages config, D1 binding, plain-text vars
.envrc                          Local Cloudflare creds (gitignored, direnv)
```

## Coding patterns established
- **Theme system:** CSS custom properties on `:root` (dark) and
  `[data-theme="light"]`. Toggle script lives in `Layout.astro` inline
  `<script>`. No localStorage persistence — session only.
- **Colors:** Never use Tailwind color classes for brand colors. Always
  reference `var(--primary)`, `var(--success)`, `var(--warning)`, `var(--bg)`,
  etc. directly in `<style>` blocks or inline styles. The dark-theme palette
  matches the Beacon RMM product dashboard's shipped default theme
  (`beacon/dashboard/src/style.css` + `theme.ts`) 1:1; light-theme values are
  independently derived (the product itself is dark-only).

## Mobile-first
Mobile is the priority. Nav collapses to a hamburger below 1100px. Check any
change at 390px width (no horizontal overflow). Playwright's cached Chromium
works: `~/projects/jaydslist/node_modules/.pnpm/playwright-core@*` — run an
`astro dev` server and screenshot with a script kept in the scratchpad.

## Functional requirements status
- [x] Dark/light theme toggle — session-only
- [x] Responsive to mobile (hamburger nav, verified at 390px)
- [x] Features / Solutions dropdowns and sub-pages
- [ ] Nav menu content must stay limited to features documented in `beacon/README.md`
- [x] Deployed to Cloudflare Pages, runbeacon.net

## Explicitly out of scope for this pass
- Actual product functionality (agent, dashboard, monitoring)
- Auth / accounts
- Hosted service provisioning and access request handling (on spirewick.com)

## Deployment
- Cloudflare Pages project `runbeacon` (runbeacon.net), Synertek Cloudflare account. Deployed manually; Cloudflare shows no git-triggered deploys, so **merging a PR does not publish the site**.
- Run `pnpm exec wrangler whoami` and confirm the Synertek account first. direnv loads the account per directory from the gitignored `.envrc`.
```bash
pnpm release   # builds + deploys to Cloudflare Pages (load .envrc first)
```
Run it on branch `main`: a detached HEAD or another branch deploys a preview, which can access the retained production D1 binding.
Secrets (`wrangler pages secret put ...`) must be entered in a normal terminal: an agent shell has no interactive input and stores junk.
After deploying, verify the change on the live domain and record it in `PROJECT_LOG.md`; if it changes the deploy path, secrets or resources, update `ESTATE.md` by PR.

## Notes
- Keep Synertek's involvement present but secondary — footer credit is fine,
  don't lead with it in the hero or nav.
- No `Co-Authored-By` or AI attribution in commits or PR bodies; commits carry Jeremy identity only. Work on a branch and open a PR.
