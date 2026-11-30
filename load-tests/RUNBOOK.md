# Load-test runbook — Eduvelto staged tests

Re-run the same stages, with the same route mix and metrics, against
local staging or a Cloudflare branch-preview URL. All commands run from
`~/workspace/eduorbit/merge-locale-fix` (branch `main`).

## Safety rules (non-negotiable)

1. **NEVER test production.** `load.mjs` refuses `eduvelto.com` and
   `www.eduvelto.com` outright (exit 2, no requests sent). It also
   refuses any non-localhost host unless you pass `--allow-remote` with
   a `*.pages.dev` URL.
2. **Verify the target is localhost before every local run** — check the
   `--base` value in the command and the `target` block in the JSON
   output.
3. **Do not run the 5,000 / 10,000 stages in this sandbox.** The FD hard
   limit is 4096 and the local staging server dies of EMFILE at ~3,000
   concurrent connections (observed 2026-11-30). Those stages need a
   bigger driver machine and the Cloudflare preview target.

## Prerequisites

- Node v24+ (`node --version`; v24.22.1 used on 2026-11-30).
- `dist/` present and current. The 2026-11-30 runs used the `dist/`
  built 2026-11-30 00:36 UTC from `main` @ `ce594f3`.
- **Do NOT run `npm run build:pages` to refresh `dist/` while other
  workers have uncommitted edits** — `generate:practice-chunks` rewrites
  `public/practice-questions/*.json` and can clobber their work. If a
  rebuild is ever needed, confirm with the coordinator first and check
  `git status` for uncommitted `public/` / `banks/` changes.

## 1. Local staging run

Start the staging server (background it; keep the log):

```bash
./node_modules/.bin/vite preview --port 4173 --host 127.0.0.1 --strictPort \
  > load-tests/preview-server.log 2>&1 &
sleep 4
```

Smoke-test all 7 routes (expect HTTP 200 with these exact sizes):

```bash
for p in "/" "/bn/tools/word-counter/" "/bn/guides/bcs-english-preparation/" \
  "/bn/jobs/bcs/" "/bn/tools/dictionary/" \
  "/assets/index-BWNF6LLO.css" "/assets/index-D9fpg2Ae.js"; do
  curl -s -o /dev/null -w "%{http_code} %{size_download} $p\n" \
    "http://127.0.0.1:4173$p"
done
# Expected: 200 385697 / | 200 31680 | 200 32552 | 200 31556 | 200 30996
#           200 74964 | 200 3480711
```

Run the stages (each writes a JSON result; keep each stage short):

```bash
# Harness validation (5 s)
node load-tests/load.mjs --base http://127.0.0.1:4173 \
  --concurrency 10 --duration 5 \
  --routes load-tests/routes.json --out load-tests/results/smoke-10.json

# Stage 100 (30 s)
node load-tests/load.mjs --base http://127.0.0.1:4173 \
  --concurrency 100 --duration 30 \
  --routes load-tests/routes.json --out load-tests/results/stage-100.json

# Stage 1000 (30 s)
node load-tests/load.mjs --base http://127.0.0.1:4173 \
  --concurrency 1000 --duration 30 \
  --routes load-tests/routes.json --out load-tests/results/stage-1000.json
```

Stop the server when done (use the bracket trick so `pkill` cannot match
your own shell — a bare `pkill -f 'vite preview'` once killed the
operator's own shell):

```bash
kill $(pgrep -f 'node_modules/.bin/vite preview')
curl -s -o /dev/null -w '%{http_code}\n' --max-time 3 http://127.0.0.1:4173/ \
  || echo "server stopped"
```

## 2. Cloudflare branch-preview run (when the coordinator supplies a URL)

The coordinator must supply the URL — **do not invent one, do not guess
a branch name**. It must look like `https://<branch>.eduvelto.pages.dev`.
If the supplied URL is anything else (especially `eduvelto.com`), stop
and ask.

```bash
PREVIEW='https://<branch>.eduvelto.pages.dev'   # <-- paste supplied URL here

# Guard check first: without --allow-remote a preview URL is refused.
node load-tests/load.mjs --base "$PREVIEW" --concurrency 2 --duration 1
# Expect: "REFUSED: target ... is neither localhost nor a --allow-remote
#          *.pages.dev preview." (exit 2, zero requests sent)

# Then the stages, same route mix, same metrics:
node load-tests/load.mjs --base "$PREVIEW" --allow-remote \
  --concurrency 100 --duration 30 \
  --routes load-tests/routes.json --out load-tests/results/preview-100.json

node load-tests/load.mjs --base "$PREVIEW" --allow-remote \
  --concurrency 1000 --duration 30 \
  --routes load-tests/routes.json --out load-tests/results/preview-1000.json
```

Notes for the preview run:

- No local server is needed; the preview URL is the server.
- The preview run is the first measurement that can speak about real
  hosting capacity. Compare its req/s and p95 against the local numbers
  in `results-2026-11-30.md` — the local staging ceiling (~300 req/s)
  must not be mistaken for a Cloudflare limit.
- Watch the 3.3 MB main JS bundle (`/assets/index-D9fpg2Ae.js`) in the
  per-route table: check whether the CDN serves it compressed and what
  its median/p95 becomes (locally: median 3.5 s at C=100, 19.9 s at
  C=1000).
- If the preview run shows 5xx or a rate-limit page, stop, keep the JSON,
  and report it — do not retry aggressively against the preview.
- 5,000 / 10,000 stages on the preview still need a driver machine with
  an FD limit above the target concurrency (`ulimit -Hn` must exceed it)
  and enough CPU/RAM; check `ulimit -Hn` on the driver before attempting.
  Do not attempt them from this sandbox.

## 3. Reading the results

Each `--out` JSON has:

- `totals`: requests, successful, errors, error_rate_pct,
  requests_per_sec, median_ms / p95_ms / p99_ms / max_ms, bytes_total,
  status_counts.
- `per_route`: the same, broken down by the 7 routes in `routes.json`.
- `driver_resources`: load average and driver CPU/RSS at start/end —
  use these to tell whether the *driver* was the bottleneck (high driver
  CPU + flat throughput = driver-limited, not site-limited).
- `config`: the exact concurrency/duration/timeout used.

Rules for reporting:

- Report measured numbers only. Never extrapolate to 1M users.
- If `error_rate_pct` is non-zero, check whether the *server* died or
  the *driver* hit a limit (EMFILE, ECONNREFUSED after a crash) before
  calling it a site failure — see the probe-3000 case in
  `results-2026-11-30.md`.
- The 10 s timeout is an *idle-socket* timeout, not a wall-clock cap;
  a slowly streaming large response can legitimately exceed it with
  0 timeouts recorded.

## Files

- `load.mjs` — harness (Node stdlib only, no dependencies).
- `routes.json` — route mix; update it if new routes are prerendered
  (per-word dictionary pages, English-course pages) and re-run.
- `sample-cpu.py` — `python3 sample-cpu.py <pid> <seconds> [label]`;
  instantaneous CPU% (100 = one full core) + RSS of a process, for
  bottleneck diagnosis during a run.
- `results-2026-11-30.md` — the 2026-11-30 results and what they do and
  do not prove.
