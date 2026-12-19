# Deployment batching — Cloudflare Pages Free (19 Dec 2026)

Why: December 2026 already has **670 Pages deployments** (648 production
+ 22 preview; 621 success, 44 failure, 5 skipped) against the documented
Free-plan figure of **500 builds/month**. Builds still succeed and the
API reports `has_reached_build_minutes_limit: false` with build minutes
refreshing **2026-12-31T23:59:59.999Z** (1 Jan 2027 05:59 Dhaka), but
enforcement could start without notice. A blocked build during an urgent
fix is the real risk — batching removes it. No paid upgrade.

## Rules (no settings change needed)

1. **Batch pushes.** Accumulate changes locally, tests green locally
   first, then ONE push per deploy window — max 2–3 production pushes
   per day plus a genuine emergency fix. 3/day ≈ 93/month, safely under
   500 with large headroom. Never push to test whether CI passes; a
   failed Cloudflare build still consumes quota (44 in December so far).
2. **Docs/report-only commits** start the commit message with
   `[CF-Pages-Skip]` so they never trigger a build.
3. **Preview branches:** do not push throwaway branches to the remote —
   preview deployments are currently enabled for all branches
   (`preview_deployment_setting: all`, includes `*`), and each push
   builds. Keep experiments local or in worktrees.
4. **Dist budget:** `scripts/check-dist-size.mjs` (postbuild +
   build:pages) hard-fails over 25 MiB/file or 20,000 files and now
   warns at ≥90% asset size / ≥80% file count. Current: 9,436 files
   (47%), largest `dist/models/modnet.onnx` 24.69 MiB (98.8% of cap —
   it must not grow; no new >10 MB asset without checking the cap).
5. If builds ever hard-stop: the live site stays up on the last
   successful deployment; only new deploys wait for the reset. Keep
   every production deploy production-good for exactly this reason.

## Owner-approved settings changes (proposal, not yet applied)

These need the owner's explicit approval in the Cloudflare dashboard
(Pages project `eduvelto` → Settings → Build):

- **Branch control:** Preview deployments → None, or Custom with only
  `release/*` included. Removes the preview-build class entirely
  (22 builds in December).
- **Build watch paths:** exclude `docs/**` and evidence/report folders
  so non-site pushes skip automatically. Note Cloudflare bypasses watch
  paths when a push changes 0 files, ≥3,000 files, or ≥20 commits.
- **Usage/reset check:** dashboard → account Settings → Limits (Manage
  account) shows current usage; the API endpoint
  `GET /accounts/{id}/builds/account/limits` already returns the
  refresh time and limit flag quoted above.
