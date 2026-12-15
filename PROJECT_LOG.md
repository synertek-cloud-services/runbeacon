# Project Log

## Session 1 — 2026-07-16

### What we finished
- Scaffolded the full Astro project from scratch, matching the Restrayn stack
- Built the single-page landing: nav, hero with animated radar dot field,
  stat strip, cost comparison grid, pillars section, footer
- Implemented dark/light theme toggle (CSS custom properties, session-only)
- Built `WaitlistForm` component wired to `/api/subscribe`
- Implemented `src/pages/api/subscribe.ts` — D1 insert, duplicate handling,
  Resend confirmation email (both user confirm + team notify)
- Created and provisioned Cloudflare infrastructure:
  - D1 database `runbeacon-db` (schema applied remote)
  - Pages project `runbeacon` deployed
  - `runbeacon.net` custom domain added (cert was provisioning at session end)
- Pushed to https://github.com/synertek-cloud-services/runbeacon

### Key technical decisions
- **CSS custom properties over Tailwind for colors** — the dark/light theme
  toggle swaps `:root` vs `[data-theme="light"]` variable sets; using Tailwind
  color classes would require `dark:` variants everywhere and complicate the
  toggle. CSS vars are cleaner for this pattern.
- **Fonts via `@fontsource`** — avoids Google Fonts network dependency, keeps
  everything self-hosted via Cloudflare Pages CDN.
- **Simpler schema than Restrayn** — no `wants_to_contribute` field. Just
  `email` + `created_at` in `subscribers`. `engagement_log` kept for
  duplicate tracking.
- **Resend via raw `fetch`** — not the Resend SDK. Matches Restrayn pattern,
  avoids an extra dependency.

---

## Session 2 — 2026-07-16

### What we finished
- Added `.envrc` with synertek-cloud-services Cloudflare credentials
  (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`). Token sourced from
  `beacon-docs` project. `direnv allow` applied.
- Switched email provider from Resend to Amazon SES:
  - Installed `aws4fetch` for SigV4 request signing
  - Rewrote `subscribe.ts` to use SES v2 API directly (inline, no adapter layer)
  - Renamed `RESEND_FROM_EMAIL` → `FROM_EMAIL` in `wrangler.toml`
  - Added `AWS_REGION = "us-west-2"` to `wrangler.toml`
  - Set `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` as Pages secrets
  - IAM user `runbeacon-ses` created with `AmazonSESFullAccess`
  - `runbeacon.net` already verified in SES (us-west-2), DKIM enabled
  - SES production access request submitted — awaiting AWS approval
- Rewrote landing page copy to reflect correct positioning:
  - Headline: "RMM that doesn't make you commit before you're ready."
  - Problem framing: no startup commitment / no minimums, not "no per-endpoint fees"
  - Compare grid updated: "no minimums or annual contracts" instead of "flat rate"
- Standardised product naming: **Beacon** (capital B) in all body copy and
  email templates; **RunBeacon** reserved for nav logo and brand references only
- Switched email template from dark theme to light theme colors (inline styles,
  safe across all email clients)

### Key technical decisions
- **SES over Resend** — user's preference; domain already verified in SES
- **aws4fetch not AWS SDK** — lightweight, edge-compatible, matches raw-fetch
  pattern already used for Resend. No adapter abstraction — single deployer SaaS,
  not worth the complexity.
- **us-west-2** — region SES identity was created in; matches `wrangler.toml`
- **Light theme for emails** — email clients don't support CSS vars or
  `data-theme`; hardcoded light palette is safe everywhere

### What's blocked / pending
- **SES production access** — AWS requested more info, response submitted.
  Approval typically same day. Until approved, emails are silently skipped
  (D1 still saves signups — no data lost).
- **SNS bounce/complaint notifications** — set up after production access
  is granted. Routes SES bounce/complaint events to an email alert.

### Next steps
1. **Confirm SES production access** — once approved, test end-to-end by
   submitting the live form and checking inbox + D1
2. **Set up SNS bounce/complaint notifications** — SES → SNS topic →
   email subscription. Protects sender reputation.
3. **Pre-launch email compliance** — before sending the launch email, add:
   - `/api/unsubscribe?token=xxx` endpoint + D1 delete
   - Unsubscribe link in launch email template
   - Physical mailing address in launch email (CAN-SPAM)

---

## Session 4 — 2026-12-02 to 2026-12-09

### What we finished
- **Repositioned the site** for home IT ("the person everyone calls when it
  breaks", 5–10 devices) and small business (30–50 machines), with
  enterprise-grade features on the Cloudflare free tier. MSP/enterprise use is
  mentioned without scale promises. Spirewick hosted and Synertek install/support
  are the paid options, with no prices.
- **Multi-page site with NetLock-style nav:** announcement bar, Features
  mega-menu, Solutions dropdown, hamburger below 1100px. New pages:
  `features.astro`, `solutions/{home-it,small-business,enterprise}.astro`.
  Shared `PageLayout.astro`, `Nav.astro`, `Footer.astro`. Checked at 390px.
- **Accuracy pass against the beacon repo:** AGPL-3.0 (not MIT); Elevate is
  SYSTEM-token relocation with no second window; 4-minute check-ins with
  instant push (~240 devices on the free tier); five opt-in feature flags;
  sign-in screen and Console session for Web Remote. Removed every mention of
  older agents, v0.4.1, 60s polling and fallback, including the calculator's
  "early versions" wording.
- **Product screenshots** (`public/screens/*.jpg`) from the new beacon
  `harry-potter` demo world.
- **Waitlist emails fixed.** They had never sent: the `AWS_ACCESS_KEY_ID` Pages
  secret held stray command output (72 chars starting `np`). A new
  `runbeacon-ses` access key was created, both secrets re-entered, and the old
  never-used key deleted. Verified end to end.
- **Emails restyled** to the site's dark palette (table layout, system fonts,
  flame logo as `public/email-mark.png`). The confirmation has a "reply and we'll
  remove you" line. The team notification escapes the subscriber address.
- **The one outside signup** was sent the confirmation missed in November; the
  original `created_at` was restored.
- **Build fixes:** removed `.npmrc` (`shamefully-hoist=false` made every `npx`
  print `npm warn`); moved `onlyBuiltDependencies` to `allowBuilds` in
  `pnpm-workspace.yaml` (pnpm 11). `pnpm build` and `pnpm release` work again.
- **Windows remote shell** is listed as Experimental on the features page:
  works on Windows Server (`dir` tested in the browser shell), output
  alignment is offset.

### Key technical decisions
- **Dark-theme emails** replace the session-2 light template, to match the
  site. Hardcoded hex values from `global.css`, `bgcolor` attributes, PNG logo
  (no SVG in email). Rendered correctly in Gmail and the user's webmail client.
- **SES errors are logged with the reason** (`subscribe.ts`), and credentials
  are trimmed. The form still returns success when email fails.
- **Waitlist form kept** now that SES works.

### Gotchas
- **Interactive commands can't take input through Claude Code's `!` prefix.**
  `wrangler pages secret put` reads no prompt there and stores junk. Run it in
  a normal terminal from the project directory (direnv loads `.envrc`).
- `git status` shows `ahead N` after pushing to the HTTPS URL directly; the
  tracking ref is stale, not the remote.
- `gh pr checks` here has no `--json` flag.

### Next steps
1. Before the Spirewick launch email: `/api/unsubscribe` endpoint, mailing
   address, SNS bounce/complaint alerts.
2. Optional: social preview (`og:image`), "First Steps" → docs quick-start,
   nav "Pricing" → "Cost".

## Session — 2026-12-12 — Waitlist spam hardening

- **Problem:** three junk signups landed on 2026-12-12 and each triggered a confirmation
  email from `hello@runbeacon.net` to a stranger's address. The form had no bot defenses.
- **Added:** hidden `website` honeypot, minimum 3s fill-time check (`renderedAt`), email
  length cap, and Cloudflare Turnstile (verified server-side only when the Pages secret
  `TURNSTILE_SECRET_KEY` is set; widget renders using the public site key committed as the default in `WaitlistForm.astro`).
- Honeypot and too-fast hits return success without storing or emailing.
- **Not done:** double opt-in confirmation, cleanup of the three junk rows, deploy.
  Merging does not publish; deploy with `pnpm release`.

## Session — 2026-12-12 (later) — Production deploy and cleanup

### What we finished
- **Spam protection is live.** `main` (75264be, PR #4) is deployed to production.
  `TURNSTILE_SECRET_KEY` is set. A real submission passed Turnstile, was stored,
  and sent both the confirmation and the team notification. This supersedes the
  "Not done: deploy, cleanup" line in the entry above.
- **Old deployments deleted.** Every earlier deployment URL still served its old
  build. All were removed, including a stray preview; only the current
  production deployment remained.
- **Waitlist cleaned.** Removed the junk signups and the owner's test entries
  from `subscribers` and `engagement_log`. One outside signup remains.

### Gotchas
- `pnpm release` from a detached HEAD (such as a fresh worktree of
  `origin/main`) deploys a **preview**, not production. Release from `main`.
- Preview deployments use the **production D1** database but have no secrets, so
  they skip Turnstile and send no email.
- Deploying a fix does not close old deployment URLs. After tightening the spam
  checks, delete the older deployments.
- Don't test by POSTing made-up addresses to a deployed `/api/subscribe`.

### Next steps
1. Before the Spirewick launch email: the compliance todos in `CLAUDE.md`.
2. `git fetch` over SSH failed (`publickey`) from the Claude Code shell; check
   the key or agent.

## Session — 2026-12-12 — Waitlist could drop real signups

- **Problem:** the fill-time check subtracted the visitor's clock from the
  server's, so a visitor whose clock ran ahead was silently dropped while seeing
  success. The honeypot name `website` was also open to autofill.
- **Fix:** the browser sends `elapsedMs`; the honeypot is now `hp_check`.
- Merging does not publish; deploy with `pnpm release` from `main`.

## Session — 2026-12-12 — Timing fix deployed

- Deployed `main` (696edaa, PR #6) to production and deleted the previous
  deployment. Supersedes the deploy note in the entry above.
- A test signup was saved with the new form, then removed along with its log
  entry. The one outside signup remains.

## 2026-12-15 — Hosted access moves to Spirewick

- Replaced the hosted signup form with a link to spirewick.com. The live Spirewick homepage says "Now in early access," so the hosted badge now says "EARLY ACCESS."
- One front door now handles access requests: spirewick.com. Retired this site's waitlist form, subscribe endpoint, email dependency, and launch-email compliance todos. The existing D1 binding and subscriber rows remain; no database or cloud resource was changed.
- This change is source-only. runbeacon.net is deployed manually; merging the PR will not publish it.
- Checks: `pnpm check` passed with zero diagnostics; `pnpm build` passed. Searches found no `subscribe` or `WaitlistForm` in `dist`, and no `/api/subscribe` or `WaitlistForm` in `src`. `git diff --check` passed.

## 2026-12-15 — Hosted-access change deployed

- Deployed `main` (7e8d4ad, PR #9) to production with `pnpm release`. Supersedes the "merging will not publish" line in the entry above.
- Verified live: runbeacon.net shows the "EARLY ACCESS" badge and the "Request hosted access" button linking to spirewick.com. The old waitlist text and form are gone, and the site serves no subscribe endpoint. docs.runbeacon.net is unaffected.
- Follow-up, not done yet: the email-sending and bot-check secrets on the Pages project and the AWS user behind them are now unused and should be removed.

## 2026-12-15 — Site wording aligned to "technical beta"

- Beacon's v0.9.0-beta.1 release is a prerelease titled "Technical beta", so the hero badge (`index.astro`) and the enterprise page note now say "technical beta" instead of "public beta". No layout, style, link or other copy changed.
- Source-only. runbeacon.net is deployed manually; merging the PR does not publish it.

## 2026-12-15 — Beta feedback links in the hero

- Added one line under the hero note linking to the bug and feature issue templates, the beta support guide and private vulnerability reporting, because the site never said where testers report problems. No response times or support levels are promised.
- No signup form is planned: GitHub issues are the feedback channel.
- Source-only. runbeacon.net is deployed manually; merging the PR does not publish it.

## 2026-12-15 — Technical-beta wording and feedback links deployed

- Deployed `main` (567866f, PRs #11 and #12) to production with `pnpm release`.
- Verified live: hero badge reads "TECHNICAL BETA", the feedback line with the four GitHub links is present, and the old "PUBLIC BETA" text is gone. The Spirewick link and "EARLY ACCESS" badge are unchanged. No form remains on the site. The feature, solution and calculator pages and docs.runbeacon.net all load.
- Note: the release was started from a feature branch and corrected to `main` before deploying; the tree was clean and the deployed commit is `main`'s head.
