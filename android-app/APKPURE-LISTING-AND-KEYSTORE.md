# Eduvelto Android App — APKPure Listing + Keystore Custody Report

Staging only. No store account created, nothing uploaded.
Worktree: `~/workspace/eduorbit/phase2-project-android-wrapper` — branch `android/capacitor-wrapper`
Wrapper: Capacitor 8.6.2 WebView shell around https://eduvelto.com (online only, no offline, no service worker — per owner decision 23 Nov 19:34).
Package: `com.eduvelto.app` (PERMANENT — changing it later breaks updates under that name).
Version: 0.1.0 (versionCode 1; bump versionCode +1 per store upload, keep versionName in step with site APP_VERSION).

## 0. Debug APK — BUILT + VALIDATED 23 Nov 2026 ~14:39 UTC

- **Path:** `~/workspace/eduorbit/phase2-project-android-wrapper/android-app/android/app/build/outputs/apk/debug/app-debug.apk`
- **Size:** 4,511,509 bytes (~4.3 MB) — md5 `8ddc8913c08f4ae0d74d7525f82e7a3c`
- **Build:** `./gradlew assembleDebug` — BUILD SUCCESSFUL in 5m 30s (93 tasks, 56 executed)
- **aapt validation:** package `com.eduvelto.app`, versionCode 1, versionName `0.1.0`, label `Eduvelto`, launchable activity `com.eduvelto.app.MainActivity` (MAIN + LAUNCHER, exported), adaptive icon in all densities
- **Permissions:** only `android.permission.INTERNET` (+ the system dynamic-receiver permission) — no camera/storage/location
- **Bundled config (verified inside the APK):** `assets/capacitor.config.json` = appId `com.eduvelto.app`, `server.url` `https://eduvelto.com`, `cleartext: false`, `allowNavigation` = eduvelto.com + www.eduvelto.com; fallback `assets/public/index.html` present
- **No service worker / offline code in the APK** (no `sw.js` in assets) — loads the live site online, as required
- **Signing:** debug-signed, apksigner verifies (v2 scheme true) — NOT a release signature; do not submit this APK to a store
- **Not yet validated on a real device** (no emulator in this sandbox — no /dev/kvm; on-device install + open + login check is owed on the owner's Android phone)

## 1. APKPure listing copy (Bangla-first, honest)

**App name:** Eduvelto
**Short description (Bangla):**
Eduvelto — বাংলাদেশের শিক্ষার্থীদের জন্য সম্পূর্ণ ফ্রি শেখার প্ল্যাটফর্ম। চাকরির প্রস্তুতি (BCS, ব্যাংক, প্রাইমারি, NTRCA), জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি, একাডেমিক লাইব্রেরি, কুইজ ও মক প্র্যাকটিস — সব ১০০% ফ্রি।

**Full description (Bangla, draft — owner to approve before submission):**
Eduvelto একটি সম্পূর্ণ ফ্রি শিক্ষা প্ল্যাটফর্ম। এখানে পাবেন:
• চাকরির প্রস্তুতি — BCS, ব্যাংক, প্রাইমারি শিক্ষক নিয়োগ, NTRCA — MCQ প্র্যাকটিস, ভুল উত্তর নোটবুক, স্টাডি প্ল্যানার
• জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি — বিষয়ভিত্তিক প্র্যাকটিস ও নির্দেশনা
• লাইব্রেরি — বই, অধ্যায় ও পাঠ (৬০০+ বই)
• প্রগ্রেস ট্র্যাকিং, বুকমার্ক, সার্কুলার ও নোটিফিকেশন
• শিক্ষক রেজিস্ট্রেশন ও অভিভাবক ড্যাশবোর্ড

সব কনটেন্ট ফ্রি — কোনো পেমেন্ট, সাবস্ক্রিপশন বা ইন-অ্যাপ কেনাকাটা নেই। অ্যাপটি ব্যবহার করতে ইন্টারনেট লাগবে (অফলাইন সুবিধা নেই)।

**English (secondary):**
Eduvelto — a 100% free learning platform for students in Bangladesh. Job preparation (BCS, Bank, Primary, NTRCA), National University admission preparation, a library of 600+ books, quizzes and practice tests. No payments, no subscriptions, no in-app purchases. Internet connection required.

**Category:** Education
**Content rating:** Everyone (no user-generated public content; no unrestricted messaging)
**What's honest to claim:** free forever; library + job practice live; teacher publishing in progress (question bank starts empty until teachers publish — do NOT claim "thousands of questions" in the listing).
**Do NOT claim:** offline use, AI teacher (scripted demo only, not live AI), #1 / best / guaranteed results, any mock exam availability beyond what teachers have published.

## 2. Screenshots needed (capture on a real Android phone, 1080×1920)

1. Home — hero + category cards
2. Job preparation hub (`/jobs`) — BCS English practice
3. A practice question screen (MCQ, answer + Bangla explanation)
4. Library — book list / chapter view
5. Progress / dashboard (signed-in student view)
6. Admission hub (`/admissions`)
7. About / Founder page (optional, trust signal)

Icon: approved emblem `eduvelto-app-icon-512.png` (navy #0A1F44 + gold). Feature graphic (if APKPure asks): 1024×500, same emblem + "Eduvelto — ১০০% ফ্রি শিক্ষা".

## 3. APKPure submission checklist

- [ ] Signed release APK (or AAB — APKPure accepts APK/XAPK, max 2 GB) built from this wrapper, versionCode bumped per upload
- [ ] Release keystore created + backed up (see §4 — owner custody)
- [ ] Developer account: owner creates at https://developer.apkpure.com/ (free; identity-bound — owner-side)
- [ ] Listing copy above (Bangla + English) pasted; category Education; rating Everyone
- [ ] Screenshots (§2) + icon (512px) uploaded
- [ ] Privacy Policy URL: https://eduvelto.com/privacy (live) — APKPure requires it
- [ ] Review time: 24–48h (per research report 23 Nov 2026)
- [ ] After approval: verify the public APKPure page loads, package name `com.eduvelto.app`, version 0.1.0, and the APK installs + opens eduvelto.com
- [ ] NOTE: Google's Android developer verification rolls out Jan 2027, full enforcement ~Mar 2027 — after that, apps from unverified developers are blocked on certified Android devices. Full account = $25 + government ID. The free-store route works now but hits this $25 cost in ~3 months. Owner must decide before Mar 2027 (needs a payment method — he currently has no card).

## 4. Keystore custody — DO NOT generate the release keystore yet

**Why not now:** the release keystore is the identity of the app. Whoever holds the keystore file + its passwords controls all future updates under `com.eduvelto.app`. If it is lost, NO future update can ever be published under that package name — the app would have to be re-published under a new package name and all existing users would have to reinstall. It must be created once, by/for the owner, and backed up in at least two places he controls.

**What the owner must decide/hold before a signed release build:**
1. **Keystore file** (`eduvelto-release.keystore` or `.jks`) — owner holds the file; Muse must never keep the only copy.
2. **Keystore password** — owner-chosen, stored by him (password manager / written down), never in chat or in the repo.
3. **Key alias** (e.g. `eduvelto`) **+ key password** (may be the same as the keystore password).
4. **Backup:** two copies in two places he controls (e.g. his phone + Google Drive / a USB). Losing it = no future updates under `com.eduvelto.app`.
5. **Validity:** 25+ years (keytool default is fine; APKPure/Play require the key to outlive the app).

**Build command (for later, once the keystore exists):**
`./gradlew bundleRelease` (AAB) or `assembleRelease` (APK), with `signingConfig` in `android/app/build.gradle` reading the keystore path/passwords from `~/.gradle/gradle.properties` (never committed) or env vars — never hard-code them in the repo.

**What Muse can do alone:** build the debug APK (done/attempted in this task), prepare the listing, screenshots list, checklist. **What needs the owner:** create the APKPure developer account, create + hold the keystore, approve the listing copy, approve the first signed upload.

## 5. Website-only UI flagged inside the wrapper (from the mobile layout check)

- `/install` page tells users to install the PWA from Chrome and its "অ্যাপ ডাউনলোড / আপডেট →" button just links back to `/install` (a loop inside the app). In the installed APK this page is misleading — the user already has the app. Recommend: hide or reword the `/install` page when running inside the Capacitor app (or link it to the APKPure page for updates).
- The AppUpdateSection on the profile page shows "আপনার ভার্সন: v0.1.0" + "সর্বশেষ ভার্সনের তথ্য আনা হচ্ছে…" — inside the APK the "latest version" comes from the store, not from `config/appVersion`. The forced-update gate (`config/appVersion`) still applies to the WebView content, which is correct.
- Header dark-mode toggle, bell, EN button and menu button are site features and are fine inside the app.
- Bottom nav renders (dark navy, white text) and the home/jobs/install pages render correctly at 390×844.
