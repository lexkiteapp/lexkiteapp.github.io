# Lexkite – Handover for a new AI coding agent

**Snapshot:** `main` @ `a63c5ff298`, 2026-12-03. Companion files: [PROJECT_STATUS.md](PROJECT_STATUS.md) (live state, P0/P1/P2) and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).

**Tags:** **[V]** = verified in code or in CI run logs on this date. **[A]** = assumption or summary of a doc, not re-checked.

This file is an entry point. Each topic already has a single source doc in `docs/`, and this file links to it rather than repeating it. Before searching for code, read `docs/CODEMAP.md`, which is auto-generated, and use `docs/codemap.json` to look up routes, imports, workflows and tests.

---

## 1. What Lexkite is

Lexkite is a free language-learning product. Its main track is English for Vietnamese and other L1 speakers. Target-language courses also exist for es, fr, ja, ko and pt.

The UI is in 15 languages: vi, en, es, pt, fr, de, id, th, zh, ja, ko, hi, ar, ru, tr **[V]** (`i18n-leak` script list).

It ships on five surfaces:

| Surface | Where | Notes |
|---|---|---|
| Web app (PWA) | `lexkite.com/app/` | hash-routed SPA **[V]** |
| Static SEO site | `lexkite.com/<lang>/…` | landing, word pages, blog, tools, samples **[V]** |
| Chrome/Edge add-on | `extension/` | `extension/app` is a build copy of `web/`; never hand-edit it **[V]** |
| Mobile app (live in stores) | `mobile/` | Capacitor iOS/Android wrapping the web build; web layer updates via signed OTA **[V]** (`docs/OTA.md`) |
| Native rewrite (in progress) | `native/` | SwiftUI + Jetpack Compose; parity tracked in `native/shared/parity.json` **[V]** |

Store links and status are in `docs/STORE-READINESS.md` and `store/`. The App Store seller is MODIAN LUXURY JEWELRY LLC since the 23/11 migration **[A]**.

## 2. Tech stack **[V]**

- **Frontend:** vanilla JS with classic `<script>` globals (`App`, `UI`, `Chars`). There are no ES-module imports and no framework. Lazy bundles are declared in `web/js/bundles.js`.
  - CSS lives in `web/css`, with the design-system layer in `web/css/tactile.css` and Stitch `st-v2-*` files.
  - esbuild minifies at build time (`scripts/build-web.sh`).
- **Backend:** Cloudflare Pages Functions in `functions/api/*.js`, about 113 files. Files starting with `_` are shared helpers.
- **Workers:** separate Cloudflare Workers in `workers/` for audio, dict, gemini (AI), mail, media, push and cronkick, plus shared code in `workers/lib`.
- **Storage:**
  - D1 database `lexkite-sync`, binding `DB`.
  - R2 bucket `lexkite-words`, binding `WORDS`, which serves word pages. R2 is **frozen** by owner decision.
  - Workers AI binding `AI`. Owner rule: no Workers AI on the main CF account. Check `docs/AI-CHAIN.md` before using it.
  - Static audio and CDN assets are served from GitHub Pages / `lexkiteapp.github.io`.
- **Auth:** Firebase Authentication (Google sign-in), with ID tokens verified server-side. See §5.
- **CI/CD:** GitHub Actions, 271 workflows. Production deploys to Cloudflare Pages via the `Prod release` workflow, gated on `npm test`, which runs in 8 shards.
- **Mobile:** Capacitor (`mobile/`). Native: Swift/SwiftUI (`native/ios`) and Kotlin/Compose (`native/android`).
- **TTS:** one voice, Kokoro, on-device or pre-rendered **[A]** (`docs/AI-LOCAL.md`).

## 3. Repository map **[V]**

Repo: `lexkiteapp/lexkiteapp.github.io` (git remote `real`).

| Path | What it is |
|---|---|
| `web/` | App shell `web/app/index.html`; `web/js/*.js` (app.js = router/loader, sync.js, admin.js, i18n/, st/ = Stitch screens); landing sources; `_headers`, `_redirects`, `robots.txt` |
| `functions/` | `/api/*` backend; `functions/index.js` does the geo redirect for `/` |
| `workers/` | Standalone Workers (see §2) |
| `scripts/` | Build, generators, ops. `scripts/test/` is the `npm test` suite (`suite.txt`); `scripts/ci/` holds CI guards; `scripts/store/` does store submit |
| `content/` | Source content: blog, dict, authority, explain. Large; built into `dist/` |
| `i18n/` | UI string sources |
| `extension/` | Add-on: background/content/popup/newtab plus a generated `app/` |
| `mobile/`, `native/`, `ads-android/` | Apps |
| `infra/` | Infrastructure registry: `resources.json` (every service must be listed), `jobs.json`, `schema.lock.json` (D1 DDL hashes) |
| `brand/` | Tokens, logo, Stitch refs, video asset library |
| `store/` | Listings for Chrome, Edge, Apple and Play |
| `docs/` | Rules and topic docs. Start at `docs/README.md` (read order) and `docs/INDEX.md` (one line per doc, enforced by the `docs-budget` test) |

## 4. Data model

- **No migration files.** Each Function creates its own tables idempotently (`CREATE TABLE IF NOT EXISTS`) and versions them. `infra/schema.lock.json` pins a DDL hash and version per module (e.g. `_keys.js` keys v1, `capacity.js` v2, `hit.js` v3). The test `scripts/test/schema-lock.mjs` fails on silent DDL drift **[V]**. To change a schema, bump the version in code and update the lock in the same PR.
- **Core sync tables** **[V]** (seen in the 2026-12-03 analytics, `docs/reports/learner-analytics-2026-12-03.md`):
  - `users`: account, platform, country.
  - `docs`: per-user JSON documents; a `meta` doc inside a `pack`, sharded.
  - `reports`: user bug reports, e.g. `LX-1014`.
  - `errors`: client JS errors.
  - `vid_attr`: anonymous attribution.
  - `config`: key/value, e.g. `adm_pref:<email>`.
  - `admin_log`.
- **Feature tables:** challenge, class, community, duel, league, notices, quota, rollup, social_*, ads_rev and others, each owned by the Function of the same name **[V]** (schema.lock keys).
- **Sync design:** client progress lives in localStorage and IndexedDB. `web/js/sync.js` pushes and pulls packs to `/api/sync`. Learning stats are in two keys, `stats.days` and `game.days`, and their mismatch is a known bug (see PROJECT_STATUS). Reference: `docs/SYNC-NOTES.md`.
- **Firestore:** `firestore.rules` and `firebase.legacy.json` are legacy; D1 is the source of truth **[A]**.

## 5. Auth, authorization, security

- **Users:** Firebase Google sign-in on web, add-on and native (`prompt=select_account`). Functions verify Firebase ID tokens **[A]** (`docs/ADMIN-SECURITY.md`).
- **Admin:** `adminGate` in `functions/api/admin.js` checks:
  - Origin;
  - rate limit of 120 requests/min/IP;
  - Firebase token, `email_verified`, and membership in `ADMIN_EMAILS`.

  The browser gate is the `whoami` op. `/admin*` is served with noindex, no-store and `frame-ancestors 'none'`. Cloudflare Access is not enabled **[A]** (doc).
- **Bot/abuse protection:** Turnstile plus a 12 h human ticket (`/api/human`), and fixed prompts per task for `/api/ai` (`docs/HUMAN.md`). Also `_abuse.js`, `_d1limit.js` and `_readbudget.js`.
- **Keys:** a vault encrypted with `KEYS_ENC_KEY` that rotates AI and mail keys (`docs/API-KEYS.md`).
- **Content protection:** `docs/CONTENT-PROTECTION.md`.
- **Rule:** never print or commit secrets. `.local.md` files hold account notes and are not committed.

## 6. Features and completion status

There are 76 app routes **[V]** (`codemap.json` `routes`). By group:

- Learning core: home, path, lesson, practice, review, vocab, grammar, dict.
- Skills: listening, reading, speaking, write, pron, dictation, roleplay, rtype.
- Exams: IELTS / Cambridge / TOEFL / TOEIC / mock / cbt.
- Social: league, duel, class, challenge.
- Settings and stats: me, stats, settings.
- Call with AI tutor (`#/call`).

The full list and the file behind each route are in `codemap.json`.

Completion evidence **[V]**:

- **CI.** `npm test` is fully green on `4f2c3e4c68`: 8 shards, fast, heavy-main and smoke (run 47043085449). Native iOS and Android builds pass (47044950025, 47044949760). The Android Capacitor build passes (47053048909). Type check is green (47053972147).
- **E2E.**
  - Green: Journey matrix, Grammar lazy, Word arrange, Selection-translate, Stories and video e2e.
  - Red: Journey E2E (B2 preselect, issue #2891), iOS E2E (out-of-memory, fix in PR #2894) and the Add-on E2E push run. Details are in PROJECT_STATUS.
- **Usage.** 270 accounts, D1 retention 21% / D7 16% / D30 4%, and only 8% finish one path unit (analytics, 2026-12-03).
- **Stitch redesign.** About 22 of 71 screens are on the new Stitch UI. UI audit score is 70/100 **[A]** (audit 3/12).
- **Native parity.** 22 of 31 **[A]**.

## 7. SEO architecture **[V]**

See also `docs/SEO*.md` and `docs/BLOG-RUNBOOK.md`.

- **Static generation.** All indexable pages are pre-rendered at build time by `scripts/build-*.mjs`: seo, landing, blog, seo-pages (word pages), tools, seo-verbs, authority, samples, video-pages and sitemap-index. Only `/app/` is a client-rendered shell.
- **Routing.**
  - `/` returns 302 to `/<lang>/` by geo/IP (`functions/index.js`).
  - Language prefixes are `/vi/`, `/en/` and so on.
  - Word pages are `/<lang>/words/<word>`; some are served from R2 (`scripts/lib/words-r2.mjs`, frozen).
- **Tags.** Self-referencing absolute canonical. Hreflang for 15 languages plus x-default. Titles fitted and checked for uniqueness. JSON-LD types: Organization, WebSite, WebApplication, DefinedTerm, BreadcrumbList, BlogPosting, FAQPage, LearningResource.
- **Sitemaps.** An index of 39 child sitemaps. Thin word pages get `noindex,follow` and are left out of sitemaps. 404s return a real 404. `robots.txt` blocks `/admin`, sandbox/demo params and AI-training bots.
- **Known SEO issues:** see PROJECT_STATUS (hreflang duplicates, stale R2 hreflang, lastmod).

## 8. Integrations and environment variable names

Names only. Values live in Cloudflare Pages/Worker secrets and GitHub Actions secrets, never in the repo. The account ledger is in admin (`docs/ACCOUNTS-LEDGER.md`).

- **Cloudflare bindings:**
  - `DB` (D1), `WORDS` / `WORDS_R2` (R2), `AI`.
  - Services: `MAIL`, `GEM`, `DICT`, `API`, `ASSETS`, `HITS`, `COMMUNITY`, `SEB`.
- **Auth/admin:** `FIREBASE_API_KEY`, `ADMIN_EMAILS`, `UNLIMITED_EMAILS`, `HUMAN_TICKET_KEY`, `TURNSTILE_SECRET_KEY`, `AI_HUMAN_ENFORCE`.
- **Cloudflare API:**
  - `CF_ACCOUNT_ID`, `CF_API_TOKEN`, `CF_ANALYTICS_TOKEN`, `CF_AI_TOKEN`.
  - `D1_DATABASE_ID`, `D1B_*` (backup D1), `AI_B_*`.
- **AI:** `GEMINI_KEY` and the key vault (`KEYS_ENC_KEY`), which holds Gemini, Groq, OpenRouter, Anthropic and OpenAI keys.
- **Mail:** `RESEND_API_KEY`, `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_SECRET`, `MAIL_BASE`, `MAIL_DAY_CAP`, `REPORT_NOTIFY_EMAIL`.
- **Push:** `VAPID_PUBLIC`, `VAPID_PRIVATE_JWK`, `VAPID_SUB`, `FCM_SA`, `FCM_ON`, `PUSH_CRON_SECRET`, `PUSH_PCT`.
- **Social and video:**
  - `META_*`: PAGE_ID, PAGE_TOKEN, IG_ID, IG_TOKEN, CAPI_TOKEN, DATASET_ID, GRAPH_VERSION, LOGIN_CONFIG_ID, CONSENT_DEFAULT, TEST_CODE.
  - `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_SEARCH_KEY`, `YOUTUBE_UPLOAD_MODE`.
  - `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`.
  - `GRABCAST_API_KEY`, `GRABCAST_API_BASE`, `GRABCAST_WORKSPACE`, `GRABCAST_WEBHOOK_SECRET`.
- **Drive backup:** `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `DRIVE_ENC_KEY`, `LEXKITE_DRIVE_CLI_KEY`.
- **Ops:** `GH_DISPATCH_TOKEN`, `GH_ISSUES_TOKEN`, `CRON_KICK_SECRET`, `STUDIO_CALLBACK_SECRET`, `LEXKITE_REPORT_CLI_KEY`, `REPORT_SHOT_KEY`, `SHORTS_READ_TOKEN`.
- **Feature flags:** `SYNC_PACK`, `SYNC_SHARDS_OPEN`, `SAVE2_ON`, `SCHEMA_GATE`, `D1_PLAN`, `CONTENT_HIDE_N`, `SOCIAL_DAY_CAP`, `WATCH_SEARCH_UNITS`, `ADS_SSV`.
- **CI only (GitHub secrets):**
  - Store: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `ANDROID_KEYSTORE_*`, `PLAY_SERVICE_ACCOUNT_JSON`.
  - CWS: `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`, `CWS_PUBLISHER_ID`, `CWS_EXTENSION_ID`.
  - OTA signing key **[A]** (`docs/OTA.md`).

## 9. Commands **[V]** (package.json)

| Purpose | Command | Where to run |
|---|---|---|
| Web build to `dist/` | `npm run build` (`scripts/build-web.sh`) | CI. Heavy; needs about 4 GB of Node heap (see PR #2894) |
| Full test suite | `npm test` (`scripts/test/run-suite.mjs`, list in `scripts/test/suite.txt`) | CI, 8 shards |
| Pre-push check | `npm run prepush` | Locally, before every push |
| Single test | `node scripts/test/<name>.mjs`, e.g. `npm run test:docs` | Locally |
| Mobile build | `scripts/build-mobile.sh` | CI (`android.yml`, `ios-*.yml`) |
| Add-on build | `scripts/build-extension.sh` | CI (`cws-publish.yml`) |

**Deploys** are all workflow_dispatch or automatic on green `main`. Do not deploy from a laptop.

- **Web:** `Prod release` workflow, which runs the npm test gate and deploys to Cloudflare Pages, then publishes the OTA bundle.
- **Add-on:** `cws-publish.yml` with input `mode=check|upload|publish`; see `docs/CWS-RULES.md`.
- **Stores:** `store-submit.yml` with inputs `app=capacitor|native`, `platform`, `bump` and `dry_run`, default true. Play uses a staged rollout through `store-rollout.yml`.

## 10. Key decisions and why **[A]**

The source is `docs/OWNER-DECISIONS.md`.

- **$0 / free tier first.** Cloudflare, GitHub Actions and free AI tiers are watched by `free-tier-guard`. Paid credits need the owner's OK.
- **Vanilla JS with globals, no framework.** This keeps the payload small, avoids a build-time bundler, and lets the same `web/` tree run in the PWA, add-on and Capacitor. Do not introduce a framework.
- **Content is static and pre-rendered** for SEO and cost. The app stays client-side.
- **Web updates for the mobile app go out by OTA**, signed with ECDSA. Store review is only needed for native, permission or large UI changes. CI submits; the owner only handles logo, money and legal clicks.
- **One design system** (Stitch "Lexkite Kit") and one character pair, Ama and Carlos. One TTS voice (Kokoro).
- **Native rewrite** in SwiftUI and Compose, with Capacitor kept until parity.
- **Heavy work only on CI.** The owner's Mac is resource-limited.

## 11. Conventions (from `CLAUDE.md` and `docs/METHODS.md`) **[V]**

1. Read `docs/CODEMAP.md` first, and open only the files it points to.
2. Work from the latest `main`. One branch and one PR per item. Run `npm run prepush` before pushing.
3. Heavy tests, builds and renders run on CI, never on the owner's Mac.
4. **No cuts:** never remove features, content or tests, and never lower thresholds. **Never merge on red CI**, and that includes docs-only PRs (lesson of PR #2879).
5. **Design:** the Stitch Kit and one app frame (`docs/DESIGN-SYSTEM.md` §5d). Visual changes need the owner's OK on screenshots. Logo or icon changes always need the owner's OK.
6. **i18n:** every UI string must be translated properly in all 15 languages (`docs/I18N-PIPELINE.md`). The key is the Vietnamese source string inside `t('…')`.
7. A big feature (3 or more screens, or more than half a day) needs a one-page spec in `docs/specs/`, approved before any code.
8. **Docs:** one source per topic; every `docs/*.md` needs a `> TL;DR:` line and an entry in `docs/INDEX.md`, under 45 KB (enforced by the `docs-budget` test).
9. Never print or commit secrets. Analytics stay anonymized: no personal data in PRs or logs.
10. Every new service must be registered in `infra/resources.json`.

## 12. Do NOT rewrite (working, tested, load-bearing)

- **Build pipeline:** `scripts/build-web.sh` and the static generators (`build-seo-pages`, `build-blog`, `build-landing`, `build-sitemap-index`). SEO depends on their exact output.
- **Sync:** `web/js/sync.js` and `/api/sync` (pack/shard sync). User data depends on them, so fix bugs locally with tests.
- **OTA:** the chain from `web/js/ota.js` to `/api/ota` to the signed release.
- **Store CI:** `store-submit.yml` and `scripts/store/*`.
- **Add-on:** the CWS publish flow, and the `store/chrome/permissions.lock.json` permission lock checked by `cws-check`.
- **Admin security:** `adminGate`, the key vault (`_keys.js`) and `schema.lock` versioning.
- **i18n:** the pipeline and the 15-language string files.
- **CI guards:** the `npm test` suite (`scripts/test/*`), required-gate, main-red-revert and free-tier-guard. Fix a guard rather than disabling it.
- **Lazy loading:** the `web/js/bundles.js` lazy bundles and the `App.need` loading order. The JS error `Re is not a function` came from breaking that order.

## 13. External dependencies and agent coordination
- **GrabCast** is a separate project and repo at `~/Documents/GrabCast` on the owner's Mac. It is the backup social-publishing path for FB, IG, TikTok and YouTube; direct Meta and YouTube APIs are primary (`functions/api/_grabcast.js`, `docs/PR-PLATFORMS.md`, `GRABCAST_*` env names in §8). Its own handover lives in `~/Documents/GrabCast/AGENTS.md` and `HANDOFF.md`. Read those there; do not copy secrets **[V]** (files exist; content not inlined).
- **Antigravity ⇄ Claude split:** see `GEMINI.md` and `docs/agents/BOARD.md`. Antigravity has been limited to UI work, delivered as PRs that Claude reviews, since 30/11 **[A]**. Content stays with Claude/Sonnet. Entry point for any agent: `AGENTS.md`.
