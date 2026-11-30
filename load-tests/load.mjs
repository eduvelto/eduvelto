#!/usr/bin/env node
/**
 * Eduvelto staged load-test harness — LOCAL STAGING ONLY (plus Cloudflare
 * branch-preview URLs when explicitly allowed).
 *
 * Node stdlib only (node:http / node:https). No dependencies, no paid tools.
 *
 * Safety guards (hard-coded, not configurable):
 *   1. The target hostname must be localhost / 127.0.0.1 / ::1, OR
 *      a *.pages.dev host passed together with --allow-remote.
 *   2. eduvelto.com and www.eduvelto.com are ALWAYS refused, even with
 *      --allow-remote. Production must never be load-tested: it would burn
 *      free-tier quotas and pollute analytics.
 *
 * Model: closed-loop — exactly `concurrency` requests in flight at all
 * times; each worker picks a route by weight from routes.json, issues one
 * GET, drains the full body, records latency/status/bytes, and immediately
 * starts the next request until the duration elapses.
 *
 * Usage:
 *   node load.mjs --base http://127.0.0.1:4173 --concurrency 100 \
 *     --duration 30 --routes routes.json --out results/stage-100.json
 *   node load.mjs --base https://<branch>.eduvelto.pages.dev --allow-remote \
 *     --concurrency 100 --duration 30 --out results/preview-100.json
 */
import http from 'node:http';
import https from 'node:https';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BLOCKED_HOSTS = new Set(['eduvelto.com', 'www.eduvelto.com']);

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) { args[key] = true; }
      else { args[key] = next; i++; }
    }
  }
  return args;
}

function quantile(sorted, q) {
  if (sorted.length === 0) return null;
  const idx = Math.min(sorted.length - 1, Math.floor(q * sorted.length));
  return sorted[idx];
}

function statsFor(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const sum = sorted.reduce((s, v) => s + v, 0);
  return {
    count: sorted.length,
    mean_ms: sorted.length ? +(sum / sorted.length).toFixed(2) : null,
    median_ms: quantile(sorted, 0.5),
    p95_ms: quantile(sorted, 0.95),
    p99_ms: quantile(sorted, 0.99),
    max_ms: sorted.length ? sorted[sorted.length - 1] : null,
    min_ms: sorted.length ? sorted[0] : null,
  };
}

function readLoadAvg() {
  try {
    return readFileSync('/proc/loadavg', 'utf8').trim().split(' ').slice(0, 3).join(' ');
  } catch { return null; }
}

function oneRequest(lib, agent, base, route, timeoutMs) {
  return new Promise((resolve) => {
    const started = process.hrtime.bigint();
    let bytes = 0;
    let settled = false;
    const finish = (rec) => {
      if (settled) return;
      settled = true;
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      resolve({ ...rec, latency_ms: +ms.toFixed(2), bytes });
    };
    let req;
    try {
      req = lib.request(base + route.path, {
        agent,
        method: 'GET',
        headers: { 'User-Agent': 'eduvelto-load-test/1.0', Accept: 'text/html,application/javascript,text/css,*/*' },
      }, (res) => {
        res.on('data', (chunk) => { bytes += chunk.length; });
        res.on('end', () => finish({ ok: res.statusCode >= 200 && res.statusCode < 400, status: res.statusCode, error: null }));
        res.on('error', (e) => finish({ ok: false, status: res.statusCode ?? null, error: `body:${e.code || e.message}` }));
      });
    } catch (e) {
      finish({ ok: false, status: null, error: `request:${e.code || e.message}` });
      return;
    }
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error('request-timeout'));
      finish({ ok: false, status: null, error: 'timeout' });
    });
    req.on('error', (e) => finish({ ok: false, status: null, error: e.code || e.message }));
    req.end();
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const baseRaw = args.base || 'http://127.0.0.1:4173';
  const concurrency = parseInt(args.concurrency || '100', 10);
  const durationSec = parseInt(args.duration || '30', 10);
  const timeoutMs = parseInt(args['timeout-ms'] || '10000', 10);
  const routesFile = args.routes || 'routes.json';
  const outFile = args.out || null;
  const allowRemote = Boolean(args['allow-remote']);

  const base = new URL(baseRaw);
  const host = base.hostname.toLowerCase();

  // ---- Safety guard: never test production. ----
  if (BLOCKED_HOSTS.has(host)) {
    console.error(`REFUSED: ${host} is production. Load-testing eduvelto.com is forbidden (quota burn + analytics pollution).`);
    process.exit(2);
  }
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  const isPagesDev = host.endsWith('.pages.dev');
  if (!isLocal && !(allowRemote && isPagesDev)) {
    console.error(`REFUSED: target ${base.origin} is neither localhost nor a --allow-remote *.pages.dev preview.`);
    console.error('Local staging: --base http://127.0.0.1:4173');
    console.error('Cloudflare preview: --base https://<branch>.eduvelto.pages.dev --allow-remote');
    process.exit(2);
  }

  const routes = JSON.parse(readFileSync(routesFile, 'utf8')).routes;
  const totalWeight = routes.reduce((s, r) => s + r.weight, 0);
  let acc = 0;
  const cumulative = routes.map((r) => { acc += r.weight; return { ...r, upto: acc / totalWeight }; });
  const pickRoute = () => {
    const x = Math.random();
    return cumulative.find((r) => x <= r.upto) || cumulative[cumulative.length - 1];
  };

  const isHttps = base.protocol === 'https:';
  const lib = isHttps ? https : http;
  const Agent = isHttps ? https.Agent : http.Agent;
  const agent = new Agent({ keepAlive: true, maxSockets: Math.max(concurrency * 2, 256), maxFreeSockets: 512 });
  const origin = `${base.protocol}//${base.host}`;

  const perRoute = new Map(routes.map((r) => [r.label, { label: r.label, path: r.path, latencies: [], errors: 0, status: {}, bytes: 0, timeouts: 0 }]));
  const allLatencies = [];
  let completed = 0;
  let errors = 0;
  let timeouts = 0;
  let bytesTotal = 0;
  const statusCounts = {};

  const deadline = Date.now() + durationSec * 1000;
  const startCpu = process.cpuUsage();
  const startMem = process.memoryUsage();
  const startLoad = readLoadAvg();
  const startedAt = new Date().toISOString();

  const worker = async () => {
    while (Date.now() < deadline) {
      const route = pickRoute();
      const rec = await oneRequest(lib, agent, origin, route, timeoutMs);
      const bucket = perRoute.get(route.label);
      bucket.bytes += rec.bytes;
      bytesTotal += rec.bytes;
      if (rec.status !== null) {
        statusCounts[rec.status] = (statusCounts[rec.status] || 0) + 1;
        bucket.status[rec.status] = (bucket.status[rec.status] || 0) + 1;
      }
      if (rec.ok) {
        allLatencies.push(rec.latency_ms);
        bucket.latencies.push(rec.latency_ms);
      } else {
        errors++;
        bucket.errors++;
        if (rec.error === 'timeout') { timeouts++; bucket.timeouts++; }
        else if (rec.error) { bucket[`err_${rec.error}`] = (bucket[`err_${rec.error}`] || 0) + 1; }
      }
      completed++;
    }
  };

  const progress = setInterval(() => {
    const elapsed = (Date.now() - (deadline - durationSec * 1000)) / 1000;
    process.stdout.write(`  [${elapsed.toFixed(0)}s/${durationSec}s] completed=${completed} errors=${errors} approx_req_s=${(completed / Math.max(elapsed, 1)).toFixed(0)}\n`);
  }, 5000);

  const t0 = Date.now();
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  clearInterval(progress);
  const elapsedSec = (Date.now() - t0) / 1000;
  const endCpu = process.cpuUsage(startCpu);
  const endMem = process.memoryUsage();

  const perRouteOut = [...perRoute.values()].map((b) => {
    const { latencies, ...rest } = b;
    return { ...rest, total: latencies.length + b.errors, ...statsFor(latencies) };
  });
  const total = statsFor(allLatencies);
  const result = {
    tool: 'load-tests/load.mjs (Node stdlib http/https, closed-loop, keep-alive)',
    node_version: process.version,
    target: { base: origin, host, remote_preview: !isLocal, routes_file: routesFile },
    config: { concurrency, duration_sec: durationSec, timeout_ms: timeoutMs },
    started_at_utc: startedAt,
    elapsed_sec: +elapsedSec.toFixed(2),
    totals: {
      requests: completed,
      successful: allLatencies.length,
      errors,
      timeouts,
      error_rate_pct: completed ? +(100 * errors / completed).toFixed(3) : 0,
      requests_per_sec: +(completed / elapsedSec).toFixed(1),
      bytes_total: bytesTotal,
      megabytes_total: +(bytesTotal / 1e6).toFixed(1),
      status_counts: statusCounts,
      ...total,
    },
    per_route: perRouteOut,
    driver_resources: {
      loadavg_1_5_15_start: startLoad,
      loadavg_1_5_15_end: readLoadAvg(),
      cpu_user_ms: Math.round(endCpu.user / 1000),
      cpu_system_ms: Math.round(endCpu.system / 1000),
      rss_mb_start: +(startMem.rss / 1e6).toFixed(1),
      rss_mb_end: +(endMem.rss / 1e6).toFixed(1),
      heap_used_mb_end: +(endMem.heapUsed / 1e6).toFixed(1),
    },
  };

  console.log(JSON.stringify(result, null, 2));
  if (outFile) {
    const abs = resolve(outFile);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, JSON.stringify(result, null, 2) + '\n', 'utf8');
    console.error(`Wrote ${abs}`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
