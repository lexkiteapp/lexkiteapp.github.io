# CODEMAP – bản đồ mã nguồn (SINH TỰ ĐỘNG, đừng sửa tay)

> TL;DR: Đọc file này ĐẦU PHIÊN thay vì khám phá repo; tra chính xác bằng `docs/codemap.json` (`node -e` / jq); chỉ grep/mở file mà bản đồ trỏ tới. Sinh bởi `node scripts/codemap.mjs` (workflow codemap.yml). Luật: TOKEN-RULES.md §1.
> Đọc khi: ĐẦU MỖI PHIÊN, trước khi tìm code.

Tra json: `node -e "const g=require('./docs/codemap.json');console.log(g.nodes['web/js/app.js'])"` · `g.routes` · `g.workflows` · `g.tests` · `g.god`. Mỗi node: exports, imports, importedBy.

## Khu vực
- `web/` (4637 file): App (SPA) + landing: shell web/app/index.html nạp web/js/*.js bằng <script> (toàn cục App/UI/Chars, KHÔNG import); lazy: BUNDLES ở web/js/bundles.js; css web/css; trang tĩnh sinh bởi scripts/build-*.mjs → dist
- `extension/` (69 file): Add-on Chrome/Edge (background/content/popup/newtab). extension/app là BẢN SAO dựng từ web/ (scripts/build-extension.sh) – KHÔNG sửa tay, bị bỏ khỏi map
- `functions/` (124 file): Cloudflare Pages Functions = backend /api/* (file _*.js là helper dùng chung)
- `workers/` (17 file): Cloudflare Workers riêng: audio, dict, gemini (AI), mail, media; workers/lib dùng chung
- `scripts/` (2040 file): Công cụ build/gen/ops (mjs); scripts/test = chuỗi `npm test`; thư mục con theo mảng (video, lexicon, dict, ops, jobs, ci, social, seo…)
- `.github/workflows/` (297 file): CI/CD + việc nền theo lịch (xem mục Workflows)
- `infra/` (23 file): Sổ hạ tầng JSON: resources, jobs (nguồn của docs/JOBS.md), media-repos, schema.lock
- `brand/` (1209 file): tokens.json (màu), logo, stitch/ (ref + DTCG), library/ (kho cảnh/clip video)
- `content/` (11622 file): Nội dung nguồn: blog, authority, dict, confidence, explain, brand (dữ liệu lớn – bỏ khỏi map)
- `mobile/` (219 file): Capacitor iOS/Android (ios/ android/ bỏ khỏi map)
- `store/` (48 file): Hồ sơ listing Chrome/Edge/Apple/Play
- `docs/` (366 file): Luật + tài liệu chủ đề (README.md → INDEX.md); cũ: docs/archive
- API `/api/*` (50): account,admin,admin-accounts,admin-clips,admin-prefs,admin-shared,admin-shorts,ads-report,ads-reward,ai,aiearn,backlinks,capacity,challenge…
- Thư mục con (số file; js/=web/js, s/=scripts): js/i18n:932 s/test:908 s/video:140 s/stitch:103 s/lib:87 s/ci:78 js/col:64 js/vimg:64 s/cine:54 js/st:52 s/lexicon:45 s/vocab-img:45 s/target:42 s/native:36 js/notes:27 js/meo:25 s/content-qa:22 s/ops:21 s/pron:21 js/call:17 s/lesson:16 s/social:15 js/get-app:15 js/irv:15 s/muse:14 s/teach:14 s/word-audio:14 s/audio-v3:13 s/sentence-audio:13 s/lipsync:12

## Sửa ở đâu (tác vụ → file)
- **Chuỗi i18n (15 ngôn ngữ)**: Khóa = câu tiếng Việt trong t('…'). Bản dịch web/js/i18n/<lang>.js + web/js/i18n/en/*.js; add-on extension/_locales/<lang>/messages.json. Tool: scripts/i18n-missing.mjs, i18n-qa.mjs, gen-i18n.mjs, i18n-sync.sh. Luật: docs/I18N-PIPELINE.md
- **Design token / màu**: brand/tokens.json → scripts/build-tokens.mjs → :root trong web/css/style.css (+ scripts/lib/site-layout.mjs). Stitch: brand/stitch/tokens.dtcg.json, scripts/build-stitch-css.mjs → web/css/st-*.css. Luật: docs/DESIGN-SYSTEM.md, docs/BRAND-RULES.md
- **Giáo viên Ama/Carlos**: Registry web/teach/characters.json (+ ama/ carlos/); API Chars.* ở web/js/characters.js; lời/khẩu hình web/js/lesson/teacher.js, web/js/st/v2/teacher-call.js; tool scripts/teach, scripts/teacher; luật docs/CHARACTERS.md
- **Luồng bài học**: web/js/lesson/{engine,ui,stories,gold,teacher}.js; màn st: web/js/st/lesson.js, web/js/st/v2/lesson-question.js, lesson-complete.js; lộ trình web/js/path.js, plan.js, next-step.js; build scripts/lesson/; docs/LESSON-ENGINE.md, docs/LEARNING-PATH.md
- **Từ điển / từ vựng**: web/js/dictionary.js (route #/dict), lexis.js, lex.js, wordcard.js, vocab-img.js; dữ liệu sinh: scripts/build-lexicon.mjs, scripts/lexicon/, scripts/dict/, workers/dict; docs/LEXICON.md
- **Cổng Stitch v2**: scripts/stitch-v2-convert.mjs (HTML Stitch → module) → web/js/st/v2/*.js + web/css/st-v2-*.css; ref brand/stitch/v2; docs/STITCH-V2-PORT.md; CI so ảnh: nav-render, dist-ui
- **Pipeline video**: scripts/video/{render,auto,synth,motion}.mjs + remotion/ + motion/; cảnh cine scripts/cine; footage scripts/footage; kho brand/library/cine; docs/VIDEO.md, docs/VIDEO-MOTION.md, docs/CREDIT-RULES.md (tiêu credit); workflow cine-render, footage-*
- **Route / màn hình app**: routes.<tên> = … rải ở web/js/*.js (bảng Routes dưới); alias + route→gói ở web/js/app.js (ROUTE_ALIAS, ROUTE_BUNDLE), đăng ký gói ở web/js/bundles.js (BUNDLES); script toàn cục → web/app/index.html
- **API backend**: functions/api/<tên>.js = /api/<tên>; helper functions/api/_*.js (quota…)
- **Add-on**: extension/{manifest.json,background.js,content.js,popup.js,newtab.js}; build scripts/build-extension.sh (web → extension/app)
- **Blog / SEO**: content/blog + scripts/blog-pipeline.mjs, build-blog.mjs, build-seo.mjs; workflow blog-daily; docs/BLOG-RUNBOOK.md
- **CI / việc nền**: infra/jobs.json → docs/JOBS.md (node scripts/jobs/gen.mjs); lease scripts/jobs/lease.mjs; chuỗi test = scripts/test/suite.txt (npm test → run-suite.mjs); scripts/prepush.sh; docs/CI-RUNNERS.md

## God nodes (15 module được import/nạp nhiều nhất; không tính test)
1. `web/js/app.js` ←133 · App,AI,LK_GETAPP_T,accountMenu…
2. `web/js/st/common.js` ←64 · ST
3. `functions/api/sync.js` ←40 · SHRINK_MIN,cors,json,claims…
4. `functions/api/_body.js` ←39 · BodyError,readBytes,readText,readJSON…
5. `scripts/lexicon/lib.mjs` ←38 · ROOT,rd,wr,PRIORITY…
6. `scripts/lib/is-main.mjs` ←34 · isMain
7. `scripts/ci/gh-api.mjs` ←33 · yieldToGate,retry5xx,FLOOR,REPO…
8. `scripts/target/lib.mjs` ←27 · ROOT,MEAN_LANGS,POS,seedPath…
9. `scripts/video/library.mjs` ←27 · ROOT,LIB,CAND,MANIFEST…
10. `web/js/sync.js` ←26 · Sync,VBBridge
11. `functions/api/_d1guard.js` ←22 · D1_LIMITS,GUARD_PCT,WARN_PCTS,GQL_TIMEOUT_MS…
12. `web/js/data.js` ←21 · script
13. `functions/api/_quota.js` ←19 · DEFAULTS,PROVIDERS,BREAKER,STRIKE…
14. `functions/api/admin.js` ←19 · adminAudit,adminCors,ghApi,_resetAdminMem…
15. `scripts/lib/ai-pool.mjs` ←18 · modelInfo,familyOf,judgeKey,TASKS…

## Routes `#/…` → file xử lý (76)
- `app.js`: home
- `call.js`: call
- `cambridge.js`: cambridge
- `cbt.js`: cbt
- `classroom.js`: class
- `confidence.js`: confidence
- `contact-page.js`: contact
- `courses.js`: course courses
- `criteria.js`: criteria
- `deck-page.js`: deck
- `dict-page.js`: dict
- `fixer.js`: fix
- `goal.js`: goal
- `grammar.js`: grammar
- `handoff.js`: handoff
- `handsfree.js`: handsfree
- `hubs-pages.js`: skill skills tests
- `hubs.js`: me
- `ideas.js`: ideas
- `league.js`: league
- `lesson/ui.js`: lesson
- `letters.js`: letters
- `library-page.js`: library topic
- `listening.js`: dictation listen listen-test listening
- `mediate.js`: mediate
- `method.js`: method
- `mock.js`: mock
- `paraphrase.js`: paraphrase
- `path.js`: day path tracks
- `phrases-model.js`: model models phrases
- `placement.js`: placement
- `plan.js`: mistakes
- `pron.js`: pron
- `qtips.js`: qstats
- `quick.js`: quick style
- `reading.js`: read reading
- `reflex.js`: reflex
- `report-pill.js`: report
- `resources.js`: resources
- `retention.js`: streak
- `roleplay.js`: roleplay
- `rtype.js`: rtype
- `say.js`: say
- `settings.js`: settings
- `speak/app.js`: speak
- `speaking.js`: speaking
- `stats-page.js`: stats
- `study.js`: practice review
- `task1.js`: task1
- `toefl.js`: toefl toefl-p
- `toeic.js`: toeic toeic-r toeic-sw toeic-test
- `usage.js`: usage
- `ux1-lib.js`: library
- `ux1-me.js`: me
- `ux1.js`: train
- `verbs.js`: verb
- `vocab-hub.js`: vocab
- `watch.js`: watch
- `welcome-page.js`: welcome
- `write.js`: write

## Workflows (297) theo trigger – tên + mô tả đủ: json `workflows`
Tra: `node -e "const g=require('./docs/codemap.json');console.log(g.workflows.filter(w=>/regex/.test(w.file)).map(w=>w.file+' ['+w.triggers+'] '+w.desc).join('\n'))"`
[cron,manual] 64 · [manual] 59 · [push:main,pr,manual] 58 · [push:main,manual] 23 · [push:main,cron,manual] 22 · [pr,manual] 14 · [push,manual] 12 · [pr,cron,manual] 9 · [push:main,pr,cron,manual] 7 · [cron,manual,after-wf] 4 · [push,pr,manual] 4 · [pr] 3 · [call] 2 · [manual,call] 2 · [push] 2 · [?] 1 · [after-wf] 1 · [manual,after-wf] 1 · [manual,after-wf,call] 1 · [pr,call] 1 · [pr,cron,manual,after-wf] 1 · [push,cron,manual] 1 · [push:main,cron,manual,after-wf] 1 · [push:main,pr] 1 · [push:main,pr,cron,manual,call] 1 · [push:main,pr,manual,after-wf,call] 1 · [push:main,pr,manual,call] 1

## Test (791) → vùng phủ – tên + file đích đủ: json `tests`
Tra: `node -e "const g=require('./docs/codemap.json');console.log(g.tests.filter(t=>/regex|vùng/.test(t.test+t.area)).map(t=>t.file+' → '+t.targets).join('\n'))"`
`web/js` 185 · `(không rõ)` 119 · `functions/api` 86 · `scripts` 60 · `web/cpack` 47 · `scripts/ci` 42 · `scripts/lib` 16 · `web` 15 · `scripts/target` 12 · `scripts/quality` 11 · `scripts/video` 11 · `brand/stitch` 10 · `web/css` 10 · `content/video` 9 · `extension` 9 · `scripts/native` 7 · `scripts/vocab-img` 7 · `content/seo` 6 · `scripts/content-qa` 6 · `content/lexicon` 5 · `content/target` 5 · `infra` 5 · `web/packs` 5 · `brand` 4 · `content/blog` 4 · `scripts/ops` 4 · `web/app` 4 · `infra/backups` 3 · `mobile/android` 3 · `scripts/audio` 3 · `scripts/audio-v3` 3 · `scripts/pron` 3 · `scripts/sentence-audio` 3 · `scripts/test` 3 · `.github/workflows` 2 · `content/brand` 2 · `content/dict` 2 · `content/exams` 2 · `content/explain` 2 · `content/framework` 2 · `content/legal` 2 · `content/situations` 2 · `mobile/ios` 2 · `scripts/cine` 2 · `scripts/lexicon` 2 · `scripts/seo` 2 · `scripts/social` 2 · `scripts/store` 2 · `scripts/teach` 2 · `content` 1 · `content/i18n` 1 · `content/lesson` 1 · `content/muse-text` 1 · `content/pron` 1 · `content/protection` 1 · `content/qa` 1 · `content/stories` 1 · `content/topic-depth` 1 · `mobile` 1 · `scripts/ai-golden` 1 · `scripts/blog-listen` 1 · `scripts/cdn` 1 · `scripts/dict` 1 · `scripts/explain` 1 · `scripts/factory` 1 · `scripts/free-tier` 1 · `scripts/grammar` 1 · `scripts/jobs` 1 · `scripts/lesson` 1 · `scripts/lipsync` 1 · `scripts/media` 1 · `scripts/muse` 1 · `scripts/ota` 1 · `scripts/scriptbank` 1 · `scripts/sfx` 1 · `scripts/top1` 1 · `web/blog` 1 · `web/data` 1 · `web/fonts` 1 · `web/go` 1 · `web/i18n` 1 · `workers/cronkick` 1 · `workers/dict` 1 · `workers/mail` 1 · `workers/push` 1

## Mô-đun JS chính (103/3261, ngoài god nodes; phần còn lại trong json) – tên: export →nạp/import ←số nơi dùng
- `functions/api/` _abuse.js: abuse,isAbusive,mask,links,riskyLinks… →- ←6 (_cm.js,_triage.js,class.js) · _ads.js: PLATS,PLACES,EVS,COH,CM… →- ←5 (_meta_capi.js,admin.js,ads-report.js) · _clip_logic.js: STATUS,SORTS,CTYPES,SECTIONS,TEXT_KEYS… →_taxonomy.js ←5 (_social_auto.js,_social_mgr.js,admin-clips.js) · _cpm.js: HIGH_CPM,PRIORITY_LANGS,CPM_W,tierOf,tierShare… →- ←5 (admin.js,hit.js,seo-visits.js) · _d1b.js: D1B_DEFAULT_DB,d1bMode,d1bReady,REST_TIMEOUT_MS,restDb… →- ←8 (_jobs.js,admin-shared.js,drive.js) · _distribution.js: SOCIAL_DAY_MAX,MAIN_DAY,PEAK_WINDOWS,peakOk,isMainLang… →- ←8 (_social_audit.js,_social_auto.js,_social_cover.js) · _first_comment.js: SITE,FC_MODE,FC_CODE,CODE_PLAT,FC_MAX… →- ←5 (_role_meta.js,_social_auto.js,_social_preview.js) · _human.js: HUMAN_HDR,TICKET_MS,DEV_RE,humanOn,siteverify… →- ←5 (ai.js,challenge.js,contact.js) · _install_links.js: INSTALL,liveChannels,trackUrl,shortUrl,ctaLabel… →_install_data.js ←9 (_role_meta.js,_social_mgr.js,build-landing.mjs) · _jobs_reg.js: REG →- ←5 (_d1guard.js,_jobs.js,push.js) · _keys.js: ALERT_MIN,MAIL_GAP,PROVIDERS,PROVIDER_IDS,cleanKey… →_aimix.js,_quota.js,_schema.js ←10 (_aichain.js,_meta_oauth.js,_meta_tokens.js) · _role_meta.js: SITE,PLATFORMS,fit,keywordOf,lessonUrl… →_first_comment.js,_install_links.js ←4 (_social_mgr.js,_social_preview.js,distribution.js) · _schema.js: once,_resetSchema →- ←16 (_keys.js,_meta_oauth.js,_quota.js) · _social_auto.js: AUTO_PLATS,AUTO_DEFAULT,PROVIDERS,POLICY,ownerPolicy… →_clip_logic.js,_distribution.js,_drive_state.js ←4 (social-auto.js,social.js,callback.js) · _social_mgr.js: STATES,PLAT,platOf,healthOf,contentKey… →_clip_logic.js,_distribution.js,_install_links.js ←4 (_social_auto.js,_social_preview.js,social.js) · admin-shorts.js: MANIFEST,okPath,signedPack,videoBytes,signed… →_body.js,_d1guard.js,_shorts_data.js ←7 (_social_auto.js,_social_mgr.js,admin-clips.js) · distribution.js: avatarUrl,AV_HOST,fetchAvatar,setupDist,clipOf… →_body.js,_clip_logic.js,_d1guard.js ←3 (_social_auto.js,social-auto.js,dryrun.mjs) · drive.js: isFootageRow,isBackupRow,isShortsRow,shortsCapacity,sha256Hex… →_backup.js,_body.js,_d1b.js ←9 (admin-shorts.js,capacity.js,callback.js) · hit.js: VD_EV,VO_KEYS,voRows,vmRows,aeReadable… →_ads.js,_body.js,_cpm.js ←7 (_retention.js,admin.js,[[path]].js) · report.js: STATUSES,CATS,AREAS,LIM,tid… →_abuse.js,_body.js,_d1b.js ←2 (report-shot.js,gate.mjs) · youtube.js: REDIRECT,SCOPE_UP,SCOPE_MANAGE,SCOPE,canManage… →_body.js,_d1guard.js,_d1limit.js ←4 (_social_auto.js,admin-clips.js,distribution.js)
- `scripts/` build-blog.mjs: toApp,_LK_QZ_S →blog-check.mjs,lib.mjs,links.mjs ←1 (surfaces.mjs) · build-landing.mjs: storeHref,LANGS,copyOf,pageUrl,ROUTE_JS… →home.js,_geo.gen.js,_install_links.js ←3 (build-seo.mjs,build-stitch-css.mjs,content-registry.mjs) · build-lexicon.mjs →lib.mjs,img.mjs,ipa.mjs ←4 (content-score.mjs,publish-free.mjs,publish.mjs) · build-stitch-css.mjs: default,logical →chrome.js,build-landing.mjs,samples-ui.mjs ←2 (fmt-registry.mjs,pr-unconflict.mjs) · content-score.mjs →build-lexicon.mjs,bank-audit.mjs,grammar-map-check.mjs ←2 (merge.mjs,promote.mjs) · i18n-english.mjs: VI_ALL,has,isEnglishKey,englishSegments,missingSegments… →- ←6 (build.mjs,gen-i18n.mjs,i18n-qa.mjs) · pr-unconflict.mjs: TAKE_MAIN,LEGAL_PAGE,NATIVE_GEN,REGEN,UNION… →build-legal.mjs,build-stitch-css.mjs,build-tokens.mjs ←2 (autopilot.mjs,regen-conflicts.mjs) · world-scorecard.mjs: offlineNav,AXES,UXB,NOISE,parseTotal… →content.js,i18n-qa.mjs,floor-seen.mjs ←2 (score.mjs,duolingo-lh.mjs)
- `scripts/audio-v3/` s3.mjs: FAIL,TIERS,readS3,writeS3 →keyset.mjs,lib.mjs ←6 (merge.mjs,rollback.mjs,todo.mjs)
- `scripts/cdn/` hosts.mjs: ACCOUNT,YEAR,IMMUTABLE,LIBRARY_CC,TYPES… →media-repos.mjs ←5 (creds.mjs,cutover.mjs,kokoro-model.mjs)
- `scripts/ci/` zombie.mjs: ZOMBIE_MIN,t0,isZombie,MAX_PAGES,listRuns… →- ←5 (busy-gate.mjs,cron-watch.mjs,dispatch-once.mjs)
- `scripts/content-qa/` lib.mjs: CE,VI,SCRIPT,norm,lvOk… →ai-pool.mjs ←8 (gate.mjs,build.mjs,fix-tr.mjs)
- `scripts/dict/` build.mjs: QUALITY_MIN,POOL,loadSources,dictPool,enrich… →content.js,lib.mjs,shards.mjs ←4 (build-seo-pages.mjs,links.mjs,metrics.mjs)
- `scripts/factory/` lib.mjs: STATE,rd,wj,h8,words… →ai-pool.mjs ←8 (bank-rewrite.mjs,judge-bank.mjs,comm.mjs)
- `scripts/footage/` lib.mjs: ROOT,DEFAULT_ROOT,MANIFEST_NAME,WANT,mimeOf… →library.mjs ←7 (archive.mjs,fetch.mjs,repo-size.mjs)
- `scripts/lexicon/` ipa.mjs: ALLOWED,badChars,ukStyle,ukStyleBad,fixBroken… →- ←12 (build-lexicon.mjs,gate.mjs,gen-wordlist.mjs) · shards.mjs: loadBrowserIndex,mergeExpand,buildShards,writeShards →lib.mjs,lib.mjs,bundles.js ←10 (build-topic-depth.mjs,build.mjs,wordnet.mjs) · syn-file.mjs: SYN_FILE,synMap,hasBaseSyn,synFor →- ←5 (build-lexicon.mjs,build.mjs,lib.mjs)
- `scripts/lexicon/expand/` lib.mjs: LANGS,QUEUE,readQ,TOPIC_CHOICES,btMatch… →lib.mjs,ipa.mjs,lib.mjs ←16 (build-lexicon.mjs,gate.mjs,audit.mjs)
- `scripts/lib/` blog-content.mjs: ROOT,CATEGORIES,config,parse,setField… →blog-images.mjs,url-guard.mjs ←16 (blog-captions.mjs,blog-check.mjs,blog-due.mjs) · content-load.mjs: ROOT,DATA_DIRS,loadContent →scan-roots.mjs ←16 (bank-audit.mjs,bank-balance.mjs,bank-rewrite.mjs) · content-registry.mjs: REGISTRY,GENESIS,sha256,entryHash,readRegistry… →- ←8 (content-registry.mjs,evidence.mjs,ots.mjs) · fixed-json.mjs: fixedText,writeFixed →- ←5 (build.mjs,fmt-stable.mjs,i18n-native-score.mjs) · gz.mjs: existsAny,readText,readJson,listAny,pack →- ←7 (build-notes.mjs,build.mjs,wordnet.mjs) · http.mjs: UA,ciHeaderValue,request,sameOrigin,routeCiHeader… →- ←6 (content-registry.mjs,copy-watch.mjs,swh-save.mjs) · i18n-pack.mjs: ROOT,SRC,OUT,LANGS,LAZY… →- ←14 (preview-resolve.mjs,regen-generated.mjs,build.mjs) · i18n-rules.mjs: VI,BAD,BAD_ES,INFORMAL →- ←6 (i18n-qa.mjs,i18n-rewrite.mjs,lib.mjs) · lex-files.mjs: LEX_DIRS,lexFiles,lexPath →scan-roots.mjs ←11 (gloss-export.mjs,fill-vocab.mjs,gen-academic.mjs) · media-repos.mjs: fnv,loadRepos,openRepos,pickRepo,servingRepos →- ←7 (audio-cdn-check.mjs,hosts.mjs,forecast.mjs) · media-store.mjs: DEFAULT_ACCOUNT,TYPES,IMMUTABLE,r2Config,sha256hex… →r2-freeze.mjs ←7 (blog-images.mjs,kokoro-model.mjs,mirror.mjs) · retry5xx.mjs: RL_BUDGET_MS,quota,noteQuota,quotaPct,quotaLine… →gh-api.mjs ←9 (report.mjs,mirror.mjs,gh-api.mjs) · scan-roots.mjs: SCAN_ROOTS,dataFiles →- ←8 (tts-sites.mjs,gate.mjs,i18n-missing.mjs) · seo-data.mjs: loadWriting,loadSpeaking,loadVocab,vocabMeta,relatedOf… →grammar.js,speaking.js,task1.js ←5 (build-samples-en.mjs,build-samples.mjs,build.mjs) · seo-pages-i18n.mjs: LANGS,S,POS,fill,YOU →- ←8 (build-authority.mjs,build-seo-pages.mjs,build-seo-verbs.mjs) · seo-words.mjs: setOf,idxW,inSet,slug,gloss… →_cpm.js,build-go.mjs,build.mjs ←7 (build-seo-pages.mjs,build-tools.mjs,cognate-check.mjs) · site-layout.mjs: EXT_STORE,EXT_JS,GETAPP_JS,LSW_CSS,LSW_JS… →_install_links.js,authority-links.mjs,samples-visual.mjs ←16 (build-authority.mjs,build-blog.mjs,build-go.mjs) · st-theme-snap.mjs: oklab,roleHex,pick,snapCss,loadTokens →- ←5 (build-stitch-css.mjs,build-stitch-design-md.mjs,build-tokens.mjs) · st-web.mjs: esc,tr,render,protos,PHOTO… →config.js,i18n-pack.mjs,photo.js ←5 (build-go.mjs,build-landing.mjs,build-stitch-css.mjs) · title-fit.mjs: TITLE_MAX,fitTitle,TITLE_MAX_LESSON,fitLessonTitle →- ←6 (build-authority.mjs,build-blog.mjs,build-samples-en.mjs) · tools-links.mjs: TOOL_LANGS,TOOL_SLUGS,toolPath,toolStrings,toolFoot… →- ←7 (build-authority.mjs,build-blog.mjs,build-seo-pages.mjs) · video-web.mjs: LANGS,MANIFEST,CAPTIONS_DIR,APPROVED,RETIRED… →- ←9 (build-blog.mjs,build-video-pages.mjs,embed-publish.mjs) · words-r2.mjs: WORDS_DIR,r2Langs,PRESENT_FILE,r2Key,loadPresent… →- ←6 (build-seo-pages.mjs,build-sitemap-index.mjs,blog-words.mjs)
- `scripts/native/` gen-call.mjs: content,engineVectors,pageVectors,flow,cpg… →chars.mjs,gen-skills.mjs,gen-teach.mjs ←1 (gen.mjs) · gen-skills.mjs: hubVectors,listenVectors,playerVectors,sharedVectors,listenTestVectors… →game-rules.mjs,gen-teach.mjs,gen-vocab.mjs ←5 (gen-call.mjs,gen-learn.mjs,gen-speak.mjs) · gen-speak.mjs: content,SPEAK_PACK_PATH,speakPack,speakStarter,STRING_FILES… →_aitask.js,chars.mjs,gen-skills.mjs ←1 (gen.mjs) · gen-teach.mjs: TEACHERS,BUNDLED_POSES,HEAD_FILE,rigVectorText,teachGen… →cues.js,lipsync.js,characters.js ←7 (gen-call.mjs,gen-learn.mjs,gen-skills.mjs) · gen-vocab.mjs: NOW,slice,miniData,mkEnv,mkApp… →game-rules.mjs,fake-idb.mjs,gen-teach.mjs ←4 (gen-call.mjs,gen-skills.mjs,gen-speak.mjs) · gen.mjs →chars.mjs,content-pack.mjs,content-schema.mjs ←1 (pr-unconflict.mjs)
- `scripts/ops/` lib.mjs: arg,sleep,distinctDrives,sha256File,downloadCopy… →lib.mjs,library.mjs ←14 (backup-health.mjs,code-bundle.mjs,code-mirror.mjs)
- `scripts/quality/` serve.mjs: serve →- ←6 (scan.mjs,lh.mjs,profile.mjs)
- `scripts/scriptbank/` lib.mjs: DIR,h8,TYPES,CAT,HOOK_TYPES… →lib.mjs,ipa.mjs,lib.mjs ←8 (build.mjs,build.mjs,slang.mjs)
- `scripts/sentence-audio/` corpus.mjs: drillNote,collect →lex-files.mjs,scan-roots.mjs,calls-lot3.js ←11 (rollback.mjs,todo.mjs,coverage-s3.mjs) · lib.mjs: IDX,S2,SHARDS,idxFiles,shardOf… →keyset.mjs,audio-index.js ←13 (audio-cdn-check.mjs,s3.mjs,todo.mjs)
- `scripts/target/` drill-lib.mjs: D,levelsOf,GX_LANGS,TLP,build… →conj-fr.mjs,conj-ja.mjs,conjugate.mjs ←3 (corpus-tl.mjs,drill-pack.mjs,path-lib.mjs) · exam-es-lib.mjs: EX_LV,MAXLEN,EXT,SRC,lvsOf… →conj-fr.mjs,conjugate.mjs,exam-ja-reading.mjs ←4 (corpus-tl.mjs,drill-lib.mjs,exam-es-check.mjs) · tl-gen.mjs: csvRows,jlptCands,fetchRetry,koCands,TL_GEN →- ←7 (grammar-map-check.mjs,calls-check.mjs,conj-check.mjs)
- `scripts/vocab-img/` gen.mjs: slug,NEURONS_PER_IMG,PROVIDERS,Safety,MODELS… →cf-paid-deny.mjs,cf-direct.mjs,strict.mjs ←5 (judge.mjs,muse.mjs,photo.mjs) · strict.mjs: fnv,STRICT_V,COLORS,SHAPES,ICONIC… →style.mjs ←8 (cards.mjs,gen.mjs,icons.mjs) · style.mjs: STYLE,PEOPLE,fnv,promptFor,altFor… →- ←13 (cards.mjs,concept-publish.mjs,concept.mjs)
- `scripts/word-audio/` kokoro.mjs: SR,DTYPE,writeWav,loadKokoro,clip… →- ←8 (render.mjs,gen-word-audio.mjs,render-tl.mjs)
- `web/` sw.js →ads.js,app.js,audio.js ←1 (world-scorecard.mjs)
- `web/cpack/es-app/` day-ui.js: esDayMark,tlday,esday,frday,ptday… →dy-ar.js,dy-de.js,dy-en.js ←1 (bundles.js)
- `web/cpack/mediation/` index.js →m01.js,m02.js,m03.js ←1 (bundles.js)
- `web/cpack/speak/s/` bank.js →bank.ar.js,bank.de.js,bank.es.js ←1 (data.js)
- `web/js/` admin-chart.js: AdminChart →- ←6 (admin.html,admin-ads.js,admin-growth.js) · admin-sync.js: AdminSync →- ←6 (admin-accounts.js,admin-clips.js,admin-drive.js) · admin.js: AdminSk,AdminUI →admin-accounts.js,admin-ads.js,admin-backlinks.js ←11 (admin.html,admin-backlinks.js,admin-dist.js) · bundles.js →audio-index-1.js,audio-index-2.js,audio-index-3.js ←5 (shards.mjs,bundles.mjs,fmt-registry.mjs) · core.js →app.js ←9 (content-pack.mjs,gen-lesson.mjs,gen-sync.mjs) · game.js →app.js ←5 (game-rules.mjs,route-skel.mjs,web-ref.mjs) · grammar.js: grammar →ar.js,de.js,es.js ←4 (build-icons.mjs,seo-data.mjs,gen-learn.mjs) · roleplay.js: RP,rp,rpTry,roleplay →app.js,sync.js ←5 (client.mjs,gen-speak.mjs,bundles.js) · speaking.js: SPEAK_MORE,speakBank,speakMerge,cleanup,speaking →app.js ←6 (build-samples-en.mjs,build-samples.mjs,seo-data.mjs) · task1.js: TASK1_MORE,task1,cleanup →app.js,assist.js ←5 (build-samples-en.mjs,seo-data.mjs,gen-vocab.mjs) · ui.js →app.js,human.js ←9 (ipa-audit.mjs,gen-audio.mjs,gen-call.mjs) · ux1.js: Ux1,teacherImg,navOf,crumb,afterRoute… →app.js,league.js,common.js ←7 (build-stitch-css.mjs,app.js,bundles.js) · write.js: WRITE_MORE,WRITE_PROMPTS,cleanup,write →app.js,assist.js ←6 (build-samples-en.mjs,build-samples.mjs,seo-data.mjs)
- `web/js/call/` lipsync.js: default →- ←7 (call_cues.mjs,cues_cli.mjs,drawn_frames.mjs)
- `web/js/lib/` qr.js: LKQR →- ←5 (bundles.js,handoff.js,install-sheet.js)
- `web/js/speak/` data.js →airport-checkin.js,ask-directions.js,bank.js ←3 (gen-speak.mjs,build.mjs,bundles.js)
- `web/js/st/v2/` runtime.js →app.js,ux1.js ←5 (build-stitch-css.mjs,game-end-env.mjs,route-skel.mjs)
- `workers/dict/` render.mjs: SITE,DICT_PATH,ENABLED,hubPath,wordPath… →ad-slot.mjs ←5 (build.mjs,links.mjs,metrics.mjs)
