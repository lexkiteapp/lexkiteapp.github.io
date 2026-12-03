# Lexkite – Project status and release audit (2026-12-03)

`main` @ `a63c5ff298` (HEAD has since moved to about `cf79e1c7fe`).

**Sources:**
- CI: GitHub Actions API, read at 07:25 UTC today.
- Code: read-only audit of a `main` snapshot.
- Live site: about 20 requests to lexkite.com.

**Tags:** **[V]** = verified, with the evidence cited. **[A]** = assumption.

Architecture is in [HANDOVER.md](HANDOVER.md); the release gate is in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).

> **Freeze:** the owner has ordered a stop on new features until this audit is approved. Only open PRs that are already in flight may merge.

## 1. Summary
- **Release-ready core [V]:**
  - `npm test` is fully green (8 shards plus fast, heavy-main and smoke; run 47043085449).
  - Type check is green (47053972147).
  - Pages deploy is green (47053972282).
  - Android Capacitor build is green (47053048909).
  - Native iOS and Android builds are green (47044950025, 47044949760).
  - The route→bundle map is intact: every one of 144 lazy bundles resolves, and no route points to a missing module.
- **Security [V]:** no committed secrets, no string-built SQL with user input, no client-only admin protection, no open redirect, no `CORS *` on authenticated APIs. Account deletion exists (store requirement).
- **SEO [V]:** indexable pages are pre-rendered; canonicals, JSON-LD, robots, the sitemap index and real 404s all work. No P0.
- **Blocking right now:** 2 P0s. Both are CI/build problems, not product defects.

## 2. P0 – release blockers

| # | Issue | Evidence | Acceptance criterion | Fix |
|---|---|---|---|---|
| P0-1 | `main` is red on `docs-budget`. The Prod release gate (shard 4) fails, so neither web deploy nor OTA can ship. | PR #2879 merged before CI ran, missing a `docs/INDEX.md` line. main-red-revert failed on 47047477192, 47052996998, 47053048813 and 47053972071; issues #2886 and #2893 **[V]** | `docs-budget` passes on HEAD; Prod release completes green and deploys | PR #2890 (1 line), waiting in the CI queue |
| P0-2 | build-web runs out of memory on macos-15 runners. iOS E2E has failed 13 times since 12-02 19:52, and the OTA iOS E2E schedule run fails too. `store-build-ios` uses the same build path, so no iOS store build is possible. | `FATAL ERROR … heap out of memory` in `build-seo-pages.mjs` at about 2 GB (job 144069506235); last green run 46936581544 **[V]** | iOS E2E and OTA iOS E2E are green on HEAD | PR #2894 (`NODE_OPTIONS --max-old-space-size=5120`) |

## 3. P1 – important (fix before or right after release)

| # | Area | Issue and evidence | Acceptance criterion |
|---|---|---|---|
| P1-1 | Product | Journey E2E is red: B2 level preselect lost on "go back" (jobs `web (vi)` and `web (ar)`), since PR #2825; issue #2891 **[V]** | Journey E2E is green on HEAD |
| P1-2 | Add-on | The last Add-on E2E push run (11-30) failed with `gpuDetect is not a function` in `app/js/klocal.js`. A later dispatch run on 12-02 passed **[V]** | Add-on E2E is green on a run against HEAD |
| P1-3 | Security | The service worker caches authenticated API GETs (`web/sw.js:105-117` stores any same-origin GET, e.g. `/api/notices` with `Authorization`). On a shared device, one user can see another user's notices **[V]** | `sw.js` bypasses `/api/` and any request with `Authorization`; a test proves an offline `/api/notices` request is never served from the cache |
| P1-4 | Security | `/admin*` has no `script-src` CSP (`web/_headers:69-78`) and loads Firebase SDKs without SRI **[V]** | `curl -I /admin.html` shows a CSP with `script-src` limited to self plus pinned gstatic and no `unsafe-inline`; script tags carry `integrity` |
| P1-5 | Security | The app CSP allows `script-src 'unsafe-inline'` (`web/_headers:10`) while about 895 `innerHTML` writes exist. Spot checks escape correctly; no XSS is confirmed **[V]** | No `unsafe-inline` in `script-src`; `csp-probe --strict` reports 0 violations |
| P1-6 | Cost/abuse | `/api/i18nfix` is public with no rate limit and runs a full-table SELECT on every request (`functions/api/i18nfix.js:3-6`), a D1 free-quota drain **[V]** | Response is edge-cached for at least 300 s and rate-limited; 1,000 requests cause at most 1 D1 query per TTL |
| P1-7 | SEO | Blog hreflang lists the same language twice for 4 of 50 en posts (`scripts/build-blog.mjs:335`) **[V]** | A build check fails on a repeated hreflang value; 0 duplicates in all 16 blog sitemaps |
| P1-8 | SEO | Vietnamese word pages on R2 (frozen) serve stale hreflang that does not match the sitemap, affecting about 2,552 URLs **[V]** | For 100 sampled vi word URLs, live hreflang equals the sitemap |
| P1-9 | SEO | x-default is inconsistent: the landing page uses `/en/`, while the sitemap uses `/`, which is a 302. `/app/` has its canonical pointing to `/`, also a 302 **[V]** | 0 sitemap x-default links to `/`; `/app/` is either noindex or has a canonical that returns 200 |
| P1-10 | SEO | Sitemap `lastmod` equals the build date for 87% of word URLs **[V]** | Two deploys with no content change move the lastmod of fewer than 5% of URLs |
| P1-11 | Retention | D1 retention 21%, D7 16%, D30 4%. Only 8% finish one path unit, and the current streak is 0 for 91% of users **[V]** (`docs/reports/learner-analytics-2026-12-03.md`) | Measured in admin. Targets need the owner's sign-off. The fixes were paused by the freeze |
| P1-12 | Admin data | Admin computes study days and streak from `stats.days` in UTC, and it differs from `game.days` for 66% of users **[V]** | PR #2880 merged; admin values match `game.days` in local time |

## 4. P2 – after launch [V unless marked]
- The rate limiter uses the per-colo Cache API and fails open (`functions/api/sync.js:62-73`).
- Turnstile `humanGate` lets requests through when its secret is unset (`_human.js:73`). Confirm the secret is set in prod **[A]**.
- Account deletion leaves the `duel_run` table behind (`account.js:24-40`); `mail_subs` is only cleaned up lazily.
- Function responses (`/c/<id>`, `/api/*`) lack HSTS, nosniff and XFO headers.
- A personal Gmail address is hard-coded in `workers/mail` (`wrangler.toml:10`, `index.js:16,21,66,263`). Move it to a secret.
- CORS allows any `http://localhost:*` on token APIs. Low risk, because auth is by bearer token.
- `/api/community` is deployed but has no client and sits behind a flag.
- Add-on uses broad permissions (`<all_urls>` content script, `scripting`, `search`), which CWS requires to be justified. Add-on source was not audited in this pass **[A]**.
- SEO:
  - `/blog/` sends both noindex and a canonical;
  - FAQPage and Speakable markup earn no rich results;
  - the `/vi/` title is 70 characters;
  - `/app/` metadata is Vietnamese for every visitor.
- JS errors from the 30-day analytics, with fixes in PRs:
  - Review screen null error, 111 occurrences (#2882);
  - `Re is not a function`, 81 (#2888/#2889);
  - settings login popup, 33;
  - dictation `speechSynthesis` / `M_ID`, 23.
- UI/UX audit 70/100 **[A]**: 22 of 71 screens on Stitch, three font families, two icon systems, app LCP 6.1 s. Static skeletons in #2873 measured 1.8–2.0 s.
- Disabled workflows: ci-filler, lighthouse, script-bank, video-tpl1b, video, vocab-img-scene, vocab-img. Check each against `infra/health-expected-off.json`.

## 5. In flight (open PRs, all with auto-merge; none merges until P0-1 lands)
- **CI and main:** #2890 (fixes P0-1), #2894 (fixes P0-2).
- **Bugs and UX:**
  - #2881 reading/listening counters;
  - #2882 Review screen null error;
  - #2888 and #2889 JS errors;
  - #2880 admin streak and study days;
  - #2887 onboarding;
  - #2873 and #2870 performance;
  - #2878 listening audio stopping (bug LX-1014; the owner pastes the Chinese reply in admin after deploy).
- **Content:**
  - exams #2849, #2892, #2895 (#2849 and #2895 wait for the i18n bot);
  - pt #2874, then #2896 (pt packs in the add-on);
  - ja #2840, which loops because a main bot rewrites `scripts/test/cpack-floor.json`; the root cause is in the `ja` handoff.
  - ko #2876 already merged. The next ko batch is held by the freeze.
- **Stitch:** #2869 (listening screen).
- **Owner-blocked:** #2853 (video Muse): the token for that session needs the owner's approval.
- **Stores (12-03):**
  - CWS `mode=check` is green (47055923456); publish is waiting for P0-1.
  - Android Capacitor has new native code (`InstallReferrerPlugin`), so it needs Play review through `store-submit` after main turns green.
  - iOS is web-only, so it goes out by OTA. The Apple LLC migration is done.

## 6. Shortest safe path to a stable release
1. Merge #2890, then confirm `main` is green and Prod release deploys (closes P0-1).
2. Merge #2894, then dispatch iOS E2E and OTA iOS E2E against HEAD and confirm green (closes P0-2).
3. Let the in-flight bug-fix PRs merge only on green CI. No new features (freeze).
4. Fix P1-3 (service worker auth cache) and P1-6 (i18nfix) as small PRs with tests. They are the only security or cost items with real exposure.
5. Re-run Journey E2E and Add-on E2E against HEAD; fix P1-1 if still red.
6. Walk [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md): publish the add-on through CWS, submit Android to Play (1% staged rollout), ship iOS by OTA.
7. After the release: the SEO P1s (7–10), the CSP hardening (P1-4/5) and the P2 list.
