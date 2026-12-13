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
  named in UI text and email copy: nav logo, page title, hero/body copy,
  section descriptions, footer credit, email subject lines and body copy.
  This is the RMM agent (and optional hosted service) people are signing up for.
- **runbeacon** / **runbeacon.net** — the literal domain and project
  identifier only. Used in URLs, the `hello@runbeacon.net` address, and
  project config (`package.json` name, `wrangler.toml` name field). Never
  displayed as a brand/product name in page or email content.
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
no prices) and Spirewick hosted (waitlist, "not yet launched", no prices).
The waitlist form lives only in the hosted section.

**License:** AGPL-3.0 (verified from `beacon/LICENSE`). Never say MIT. Don't
claim "no license key / no phone-home" without checking the code first.

**Competitor context:** NetLock RMM is similar (open core, free 25-device
community edition, paid €55/mo). Differences to lean on: no device cap, cost
goes to Cloudflare not the vendor, home/small-biz focus. Don't name them on the
site.

## Stack
- **Framework:** Astro 5 with `@astrojs/cloudflare` adapter (SSR mode for the
  API route, static for the index page)
- **Styles:** Tailwind CSS v4 (CSS-first config) for layout utilities; all
  colors via CSS custom properties (`var(--primary)`, `var(--bg)`, etc.)
- **Fonts:** `@fontsource` packages — Space Grotesk (headings), Inter (body),
  JetBrains Mono (labels/stats/code tags)
- **Email:** Amazon SES v2 API via `aws4fetch` — SigV4 signing, raw HTTP,
  no AWS SDK. Region: `us-west-2`. Identity: `runbeacon.net` (verified).
- **Backend:** Cloudflare Pages Functions via Astro API route
  (`src/pages/api/subscribe.ts`) — D1 for storage, SES for email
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
- **Env vars in Pages (plain-text):** `FROM_EMAIL=hello@runbeacon.net`,
  `TEAM_NOTIFY_EMAIL` (set in wrangler.toml), `AWS_REGION=us-west-2`
- **Secrets in Pages (production only):** `AWS_ACCESS_KEY_ID`,
  `AWS_SECRET_ACCESS_KEY`, `TURNSTILE_SECRET_KEY`
- **SES production access:** granted (account is out of the sandbox)
- **IAM user:** `runbeacon-ses` with `AmazonSESFullAccess`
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
    api/subscribe.ts            POST endpoint — D1 insert + SES emails
                                export const prerender = false
  components/
    Nav.astro                   Announcement bar, Features mega-menu, Solutions
                                dropdown, mobile hamburger menu (+ its styles)
    Footer.astro                Shared footer
    WaitlistForm.astro          Email input + submit, fetch to /api/subscribe,
                                inline success/error states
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
- **SES email pattern:** `AwsClient` from `aws4fetch`, instantiated per-request
  in `subscribe.ts`. Endpoint: `https://email.${AWS_REGION}.amazonaws.com/v2/email/outbound-emails`.
  SES v2 JSON body format. Email failures are non-fatal — subscriber already
  saved in D1 before email attempt.
- **Email templates:** Dark-theme values from `global.css`, hardcoded as inline
  styles with `bgcolor` attributes and table layout (email clients don't support
  CSS vars or web fonts). Background `#0c0e16`, card `#141720`, border
  `#282d40`, text `#e6e9f5`/`#a2a8c1`, button `#4169e1`, mono label `#2dcfa0`.
  Logo is `public/email-mark.png` (no SVG in email). Avoid bare domains in body
  text: Gmail auto-links them in default blue.
- **Env access:** `(locals as { runtime?: { env?: Env } }).runtime?.env` —
  Cloudflare adapter pattern.
- **WaitlistForm:** Uses inline styles (not Tailwind classes) to inherit CSS
  custom properties. Plain `<script>` with direct DOM IDs.

## Mobile-first
Mobile is the priority. Nav collapses to a hamburger below 1100px. Check any
change at 390px width (no horizontal overflow). Playwright's cached Chromium
works: `~/projects/jaydslist/node_modules/.pnpm/playwright-core@*` — run an
`astro dev` server and screenshot with a script kept in the scratchpad.

## Functional requirements status
- [x] Email waitlist signup — D1 insert works
- [x] Waitlist spam protection — honeypot, 3s fill-time check, Turnstile (live 2026-12-12)
- [x] SES confirmation + team notification emails — verified end to end (2026-12-02)
- [x] Dark/light theme toggle — session-only
- [x] Responsive to mobile (hamburger nav, verified at 390px)
- [x] Features / Solutions dropdowns and sub-pages
- [ ] Nav menu content must stay limited to features documented in `beacon/README.md`
- [x] Deployed to Cloudflare Pages, runbeacon.net

## Compliance todos (before sending launch email — now a Spirewick hosted launch)
- [ ] Unsubscribe endpoint (`/api/unsubscribe`) + link in launch email
  (the confirmation email already says "reply and we'll remove you")
- [ ] Physical mailing address in launch email (CAN-SPAM)
- [ ] SNS bounce/complaint notifications → email alert
- Deletion requests: honor by removing row from D1, contact via hello@runbeacon.net

## Explicitly out of scope for this pass
- Actual product functionality (agent, dashboard, monitoring)
- Auth / accounts
- Anything beyond the waitlist capture

## Deployment
- Cloudflare Pages project `runbeacon` (runbeacon.net), Synertek Cloudflare account. Deployed manually; Cloudflare shows no git-triggered deploys, so **merging a PR does not publish the site**.
- Run `pnpm exec wrangler whoami` and confirm the Synertek account first. direnv loads the account per directory from the gitignored `.envrc`.
```bash
pnpm release   # builds + deploys to Cloudflare Pages (load .envrc first)
```
Run it on branch `main`: a detached HEAD or another branch deploys a preview, which writes to the production D1 database without Turnstile.
Secrets (`wrangler pages secret put ...`) must be entered in a normal terminal: an agent shell has no interactive input and stores junk.
After deploying, verify the change on the live domain and record it in `PROJECT_LOG.md`; if it changes the deploy path, secrets or resources, update `ESTATE.md` by PR.

## Notes
- Keep Synertek's involvement present but secondary — footer credit is fine,
  don't lead with it in the hero or nav.
- No `Co-Authored-By` or AI attribution in commits or PR bodies; commits carry Jeremy identity only. Work on a branch and open a PR.
- Email provider was Resend in session 1, switched to SES in session 2.
  Do not reintroduce Resend.
