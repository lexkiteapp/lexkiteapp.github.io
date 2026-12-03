# Lexkite – Release checklist

Use this list for every production release: web, add-on and mobile. Each item is pass or fail against evidence: a CI run id, a command output or a URL. Do not tick an item from memory. Context is in [HANDOVER.md](HANDOVER.md); current blockers are in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## A. Gate: main must be releasable
- [ ] **No open P0 blockers.** Every P0 in PROJECT_STATUS is closed, with its acceptance criterion shown in a run id or URL.
- [ ] **`main` HEAD is green.** The `npm test` gate is green on all 8 shards plus fast, heavy-main and smoke, from `Prod release` or `ci.yml`. Record the run id.
- [ ] **Type check and lint are green.** `ci.yml` covers both: "Kiểm tra kiểu (TypeScript, chế độ JSDoc)" and vi-lint.
- [ ] **main-red-revert is green on HEAD.** No `docs-budget` or cheap-check failure.
- [ ] **E2E is green on HEAD or on a dispatch run against HEAD:**
  - Journey E2E and the Journey matrix;
  - Add-on E2E;
  - iOS E2E and OTA iOS E2E (both need build-web to stay under the Node heap limit);
  - Native iOS and Native Android.
- [ ] **No open `main-red` issue** that is newer than the last green run.
- [ ] **No migrations to apply.** Tables are created idempotently. `schema-lock` is green, and any DDL change bumped its version and updated `infra/schema.lock.json`.
- [ ] **Free tier is within limits.** `free-tier-guard` is under 60% on Workers, Functions, D1 and R2.

## B. Web (Cloudflare Pages)
- [ ] **Prod release** has deployed HEAD. The `/app/` service-worker cache stamp in `dist/sw.js` matches the build hash.
- [ ] **Smoke on live:**
  - `/`, `/en/`, `/vi/`, `/en/words/abandon`, one blog post and `/app/` return 200;
  - an unknown URL returns 404;
  - `/robots.txt` and `/sitemap.xml` are valid.
- [ ] **Core flow on live:** onboarding, then the first lesson, then the review screen, then sign-in and sync. There must be no JS errors in the `errors` table for 30 minutes after the deploy (admin › errors).
- [ ] **OTA bundle** `ota-<ver>` is published and signed, and `minNative` is correct (`docs/OTA.md`).
- [ ] **Rollback path is known:** the `ota-rollback.yml` workflow and the previous Pages deployment.

## C. Chrome add-on (CWS)
- [ ] `cws-publish.yml mode=check` is green: the store version is readable, nothing is `PENDING_REVIEW`, and `cws-check` passes the permissions lock.
- [ ] `extension/manifest.json` version is greater than the store version (`docs/CWS-RULES.md` §8).
- [ ] `cws-publish.yml mode=publish` has run. Record the run id and the submitted version.

## D. Mobile (Capacitor app currently in the stores)
- [ ] **Decide OTA or store review.**
  - Only `web/` changed → OTA, so no store submission is needed.
  - `mobile/android`, `mobile/ios`, plugins, permissions or entitlements changed → store review.
- [ ] `store-submit.yml dry_run=true` is green for each platform that needs review.
- [ ] `store-submit.yml dry_run=false` has run.
  - **Android:** production at 1% staged rollout. `store-rollout.yml` raises it when vitals pass.
  - **iOS:** submitted for review with a phased release.
  - Record the version and build per platform, and the `store-*` tag.
- [ ] **Release notes in 15 languages** are generated and pass `release-notes.mjs --check`.
- [ ] **Owner-only items are not done by an agent:** logo or icon changes, payments, legal agreements.

## E. After release (within 24 h)
- [ ] `store-reviews` shows no new 1-star crash reports.
- [ ] The admin error rate is not above the pre-release baseline.
- [ ] Play rollout has advanced, or is held with a stated reason.
- [ ] Each user bug report fixed by this release (e.g. LX-1014) has been answered in admin `#reports`.
