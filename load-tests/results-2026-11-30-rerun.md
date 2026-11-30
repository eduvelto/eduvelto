# Load-test re-run — 30 Nov 2026 (after Dec-4 delivery #2)

Local staging only (`vite preview` on 127.0.0.1:4173, `dist/` built from
main @ `4adaf68` — includes the dictionary/course integration, batch-02
verified words, and the 3,175-AI-checked practice chunks). Zero requests
to production. Same harness (`load-tests/load.mjs`, closed-loop,
keep-alive), same metrics as the first run.

Route mix updated (routes.json v2): the two routes that did not exist
in the first run's dist are now prerendered and in the mix —
`/bn/dictionary/the/` (word page, 5%) and
`/bn/english-course/level-1/lesson/alphabet-sounds/` (lesson page, 7%).
Asset hashes refreshed (main JS `index-BFgsw9_N.js`, 3,515,359 B;
CSS `index-Dj5eZftA.css`, 75,117 B).

## Measured

| Stage | Requests | Errors | Req/s | Median | p95 | p99 | Max |
|---|---|---|---|---|---|---|---|
| Smoke C=10, 5 s | 3,010 | 0 (0%) | 600.7 | 14.82 ms | 28.77 ms | 53.9 ms | 207.7 ms |
| Stage 100, 30 s | 20,265 | 0 (0%) | 672.7 | 129.64 ms | 190.96 ms | 1,305.87 ms | 1,804.47 ms |
| Stage 1,000, 30 s | 19,041 | 0 (0%) | 604.2 | 1,456.95 ms | 1,880.9 ms | 2,117.25 ms | 17,747.23 ms |

No 5xx, no timeouts, no connection errors at any stage. Raw JSONs:
`results/smoke-10-rerun.json`, `results/stage-100-rerun.json`,
`results/stage-1000-rerun.json`.

Per-route (stage 1,000 medians): all 7 HTML routes 1,279–1,477 ms;
CSS 1,279 ms; main JS bundle 15,938 ms (1% of requests — first-load
only; browsers cache it after the first fetch).

## Comparison with the first run (same day, dist @ ce594f3)

| Stage | First run req/s | Re-run req/s | First run p95 | Re-run p95 |
|---|---|---|---|---|
| Smoke C=10 | 144 | 600.7 | 127 ms | 28.77 ms |
| Stage 100 | 275 | 672.7 | 512 ms | 190.96 ms |
| Stage 1,000 | 297 | 604.2 | 5,392 ms | 1,880.9 ms |

The re-run is faster on every stage. The first run's numbers were
depressed by sandbox load (its C=1,000 repeat was labelled
CONTAMINATED, load average 6.45). The bottleneck is the same in both
runs: the single-threaded `vite preview` server on 1.5 shared CPUs
queues requests — throughput is driver/server-bound, not transfer-bound.
These numbers say nothing about Cloudflare Pages capacity; the
Cloudflare-preview re-run is still owed (needs a branch-preview URL
from the coordinator).

## 5,000 / 10,000 — NOT runnable in this sandbox (final)

The FD hard limit is 4096 and `ulimit -n 8192` is refused
("Operation not permitted"). The harness needs roughly one file
descriptor per concurrent connection, so 5,000 concurrent cannot be
driven from here at all — the earlier EMFILE crash at C=3,000 was
the same ceiling, and no retry will change it. Those stages need a
driver machine with a higher FD limit (and the Cloudflare preview
target). Do not attempt them from this sandbox again.
