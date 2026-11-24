# Eduvelto Android wrapper — reproducible build recipe

Worktree: `~/workspace/eduorbit/phase2-project-android-wrapper`
Branch: `android/capacitor-wrapper` (staging only — never merge to main without owner approval)

## Toolchain (all installed 23 Nov 2026, sandbox-local)

- **JDK 21** (REQUIRED — Capacitor 8.6.2 sets `sourceCompatibility JavaVersion.VERSION_21`; JDK 17 fails with `invalid source release: 21`):
  `~/workspace/.jdk/jdk-21.0.13.1+2/` (Temurin 21.0.13.1, `javac 21.0.13.1`)
  Also present: JDK 17 at `~/workspace/.jdk/jdk-17.0.21.1+2/` (kept for the web project's rules tests — do NOT use for this Android build).
- **Android SDK:** `/home/hatch/Android/` — cmdline-tools, platform-tools 37.0.3, platforms android-36, build-tools **35.0.0** (AGP default) + **36.0.0** (app module pinned via `buildToolsVersion = "36.0.0"` in `android/app/build.gradle`).
- **Gradle 8.14.3** (wrapper, pre-seeded — see below).
- **Capacitor 8.6.2** (`@capacitor/core`, `cli`, `android` in `android-app/`).

## Environment quirks (all verified 23 Nov 2026 — these are sandbox defects, not project bugs)

1. **JVM `user.home` is `/root`, not `$HOME`** (`java -XshowSettings` proves it). The Gradle wrapper therefore looks in `/root/.gradle`, not `/home/hatch/.gradle`. Always pass `GRADLE_USER_HOME` explicitly. The working build used `GRADLE_USER_HOME=/home/hatch/.gradle-tmpfs` with `daemon/` symlinked to `/tmp/gradle-daemon` (tmpfs).
2. **Gradle wrapper dist hash is NOT the sha256 hex of the URL.** The wrapper's real dir is `10utluxaxniiv4wxiphsi49nj` (read it from `/root/.gradle/wrapper/dists/gradle-8.14.3-all/` after a failed run). Pre-seed the zip + unpacked dir + `.ok` marker there, or the wrapper tries to re-download.
3. **JVM cannot tunnel HTTPS through the egress proxy** (`NoSuchElementException` at `HttpURLConnection.doTunneling0`). `sdkmanager` downloads and Gradle wrapper downloads fail. Workaround: **curl for all downloads** (JDK, SDK zips, Gradle dist). Gradle's own dependency downloads work because they use Apache HttpClient (not HttpURLConnection) — but only with the proxy system properties (see build command).
4. **Gradle daemon ↔ client communication fails unless IPv4 is forced.** The daemon binds/connects via IPv6-mapped `::ffff:127.0.0.1` and the sandbox routes that out via the host's external interface instead of loopback (proven by strace: client's local address became `fd8b:4f84:7d32:99::2`, daemon never accepted the connection). Fix: `-Djava.net.preferIPv4Stack=true` on EVERY JVM (client + daemon). It is set in `android/gradle.properties` (`org.gradle.jvmargs`) AND via `JAVA_TOOL_OPTIONS` in the build command. Same defect class as the Firestore emulator IPv6 issue (see AGENTS.md).
5. **Egress proxy does TLS interception.** The JVM rejects its CA (`PKIX path building failed`). Fix: the egress CA (`/run/hatch/egress-tls/hatch-egress-ca.pem`) is imported into BOTH JDKs' cacerts (`keytool -importcert -cacerts -alias hatch-egress-ca`). Re-import after any JDK re-install. **CA ROTATION (verified 24 Nov 2026): the egress CA itself rotates across runtime restarts — the cacerts entry from before the restart (SHA-256 31:30:9F:15:…) no longer matched the live CA (D3:77:86:EA:…) and Gradle downloads failed with `PKIX … signature check failed`. After ANY runtime restart, re-import the CURRENT `/run/hatch/egress-tls/hatch-egress-ca.pem` (delete the old alias first) before running Gradle.** Verification stays ON — never `--no-check-certificate` / `--no-check-certificates`.
6. **Egress proxy password ROTATES per exec/session.** Never write it to a file (a `~/.gradle/gradle.properties` written in one exec holds a stale password in the next). Always derive it fresh from `$https_proxy` inside the same exec that runs the build (see build command). It appears in `ps` output while the daemon runs — that is the sandbox's own rotating credential, not a user secret.
7. **Daemon heap:** `org.gradle.jvmargs=-Xmx768m -XX:MaxMetaspaceSize=384m` (the Capacitor template's 1536 MB heap gets the daemon OOM-killed in this ~1 GB-free sandbox). `org.gradle.workers.max=2`, `org.gradle.daemon.idletimeout=60000`.
8. **SDK licenses:** `sdkmanager --licenses` works here (it fetched the remote repo fine) — run `yes | sdkmanager --licenses` if a build complains about unaccepted licences. The `android-sdk-license` file must contain the current hashes (4 lines as of 23 Nov 2026).
9. **Build-tools 35.0.0** is required (AGP 8.13 default, used by the `:capacitor-android` library module). It was installed manually via curl + SHA-1 verify against `repository2-1.xml` (zip top dir `android-15` → renamed to `35.0.0`). The app module pins `buildToolsVersion = "36.0.0"`.

## Build command (run from `android-app/android/`)

```bash
export JAVA_HOME=/home/hatch/workspace/.jdk/jdk-21.0.13.1+2
export ANDROID_HOME=/home/hatch/Android
export GRADLE_USER_HOME=/home/hatch/.gradle-tmpfs
export JAVA_TOOL_OPTIONS="-Djava.net.preferIPv4Stack=true"
PASS="${https_proxy#*://*:}"; PASS="${PASS%%@*}"
export GRADLE_OPTS="-Dhttp.proxyHost=hatch-egress-proxy -Dhttp.proxyPort=3128 -Dhttp.proxyUser=hatch-runtime -Dhttp.proxyPassword=$PASS -Dhttps.proxyHost=hatch-egress-proxy -Dhttps.proxyPort=3128 -Dhttps.proxyUser=hatch-runtime -Dhttps.proxyPassword=$PASS"
./gradlew assembleDebug
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk` (4,511,509 bytes, validated 23 Nov 2026 — see `APKPURE-LISTING-AND-KEYSTORE.md` §0).

Notes:
- `/home/hatch/.gradle-tmpfs` must exist with the wrapper dist pre-seeded (see quirk 2) and `daemon/` symlinked to a live `/tmp/gradle-daemon` dir (`/tmp` wipes between exec calls — recreate the symlink target dir in the same exec if needed; the build command above assumes it exists from the earlier setup).
- First build in a fresh Gradle home downloads ~300–500 MB of dependencies (AGP, Capacitor, AndroidX) via the proxy — takes several minutes. Subsequent builds reuse the cache.
- The Gradle daemon is left running after a build; `./gradlew --stop` (same env) stops it.

## What a release build needs (NOT done — owner-gated)

1. Release keystore created + held by the owner (see `APKPURE-LISTING-AND-KEYSTORE.md` §4).
2. `signingConfig` in `android/app/build.gradle` reading the keystore from `~/.gradle/gradle.properties` (never committed) or env vars.
3. `./gradlew assembleRelease` (APK) or `bundleRelease` (AAB) — APKPure accepts APK/XAPK.
4. versionCode +1, versionName in step with site APP_VERSION (currently 0.1.0).
