# Cloudflare R2 evaluation for Eduvelto media — 30 Nov 2026

Worker K (§5 of the owner's "CRITICAL INFRASTRUCTURE & ZERO-COST REQUIREMENTS" brief).
All limits below were read from Cloudflare's own documentation on 30 Nov 2026 —
nothing in this file is guessed. Prices are list rates in USD and can change;
re-check `developers.cloudflare.com/r2/pricing/` before any spend decision.

## Verdict: USE R2 — but NOT today, and NOT by an agent

**Use R2 for Eduvelto media (dictionary pronunciation audio + course images first).
Do not create the bucket yet.** Activating R2 requires a payment method
(credit/debit card or PayPal) on the Cloudflare account, even for the free
tier. That is the owner's step — it needs his card, so no agent can or should
do it. Until he adds it, keep media where it is today (bundled in the
Pages site / deferred) and do **not** migrate anything.

No bucket was created by this evaluation. No media was migrated.

## Verified free tier (Standard storage, monthly)

Source: Cloudflare R2 pricing page, updated 2026-10-30, read 30 Nov 2026.

| Meter | Free every month | Over that |
| --- | --- | --- |
| Storage | 10 GB-month | $0.015 / GB-month |
| Class A operations (writes, lists: `PutObject`, `ListObjects`, …) | 1,000,000 | $4.50 / million |
| Class B operations (reads: `GetObject`, `HeadObject`, …) | 10,000,000 | $0.36 / million |
| Egress (data transfer to the internet) | Free, unlimited, any volume | $0 — always |
| Buckets | First 100,000 included | $0.10 / extra bucket / month |
| Deletes (`DeleteObject`, `DeleteBucket`) | Free operations | $0 |

Notes that matter for us:

- The free tier covers **Standard storage only**. Infrequent Access has no
  free tier, charges $0.01/GB retrieval, and has a 30-day minimum storage
  duration. **Use Standard storage only.**
- Storage is billed on **GB-month**: the average of daily peak storage over
  30 days. 1 GB stored all month = 1 GB-month.
- There is **no hard spending cap**: usage above the free tier is billed
  pay-as-you-go to the card on file. R2 does not cut the bucket off when the
  free tier ends. The protection is keeping usage small (see size math
  below) plus a monthly usage check — not a setting.
- Single upload max 5 GiB, single object max 5 TiB — irrelevant at our sizes.

## Why a payment method is required

Cloudflare asks for a payment method (card or PayPal) to activate R2, even
when usage stays inside the free tier — it is identity verification plus the
way overage is billed. Several independent setup guides confirm the same
flow (dashboard → R2 → "add a payment method" → "Activate R2"), and one
guide states it plainly: "You must attach a credit card to your Cloudflare
account before using R2, even if you stay within the free tier." One guide
claims "no credit card required" but then instructs the reader to "add
payment information" in the same article, so that claim is not trusted.

**Safety judgement:** adding the card is safe *if* the owner does it
himself and usage stays inside the free tier — Cloudflare charges $0 while
all three meters stay under the free allowance. It is **not** zero-risk in
the absolute sense: a runaway (e.g. a hot-linked file read 100M times in a
month) would bill the card. The realistic exposure for our media is tiny
(see below), and the mitigations are: long CDN caching (so repeat reads
rarely reach R2), versioned immutable filenames, and a monthly usage check
in the Cloudflare dashboard (R2 → Metrics).

## Size math — v1 media fits in the free tier with huge headroom

| Media | Estimate | Basis |
| --- | --- | --- |
| Dictionary v1: 1,000 pronunciation clips | ~4–8 MB total | One word ≈ 1–2 s of speech; MP3 32 kbps mono ≈ 4–8 KB per word |
| English course Level 1 images | ~20–40 MB total | ~500 images × WebP ~40–80 KB each |
| Docs / PDFs served as media (later) | a few MB each | counted per file at upload |
| **Total v1** | **well under 100 MB** | **~1% of the 10 GB free tier** |

Reads: 10M free Class B reads/month. Even 100,000 audio plays a day is
3M reads a month — inside free. Writes: uploads are one-time; 1,000 files
is 0.1% of the 1M free Class A allowance. **At v1 scale the expected bill
is $0.00/month.**

## What goes there first

1. **Dictionary pronunciation audio** — `dictionary/audio/<word>.mp3`
   (e.g. `dictionary/audio/apple.mp3`). First priority: it is the media the
   Dictionary v1 build needs and cannot live in the JS bundle.
2. **English course Level 1 images** — `course/level-1/<lesson>/<slug>.webp`
   (e.g. `course/level-1/greetings/hello.webp`).
3. Later, only if needed: question-paper / certificate PDFs served as
   downloads — `docs/<type>/<slug>.pdf`. (Generated PDFs stay generated
   on-device where they already are; R2 is for static media, not a
   replacement for the download flow.)

## Bucket + folder layout (to create after the owner adds a card)

- **Bucket name:** `eduvelto-media` (one bucket for all public media).
  Bucket names are account-scoped in R2, lowercase letters/numbers/hyphens.
- **Storage class:** Standard. **Location:** Automatic.
- **Access:** public via a **custom domain** (see below). The bucket itself
  holds only public media — never private data, never user uploads, never
  anything with personal information. A separate private bucket is needed
  later if private files ever exist; do not mix them into this one.
- **Layout (prefixes, not real folders — R2 has no folders):**

```text
eduvelto-media/
  dictionary/
    audio/<word>.mp3            # 1,000 words, v1
  course/
    level-1/<lesson>/<slug>.webp
  docs/
    <type>/<slug>.pdf           # later, static downloads only
```

- **Naming rules:** lowercase, hyphens, no spaces, no Bangla in object
  keys (URLs stay ASCII); content-hash or version suffix on any file that
  may be replaced (`hello-v1.webp`), so a corrected file gets a new URL
  and the old cached copy can never be served by mistake.

## Compression / optimisation rules (binding for uploads)

- **Audio:** MP3, mono, 32 kbps, 22.05 kHz. One word needs no more.
  Do not upload WAV (10× the bytes for no audible gain on a phone
  speaker) and do not upload TTS at 128 kbps stereo.
- **Images:** WebP, longest edge ≤ 1200 px, target ≤ 100 KB each.
  No PNG photos, no unresized originals.
- **Cache headers on every upload:** `Cache-Control: public, max-age=31536000, immutable`
  (only on versioned filenames — see naming rules above).
- **Serve through the custom domain, never through a Worker:** a Worker in
  front of the bucket would burn the Workers free tier (100,000
  requests/day) for no benefit.
- **Do NOT use the `pub-<hash>.r2.dev` URL in production:** Cloudflare
  documents it as rate-limited and not edge-cached, for development only.
  Production URL is the custom domain (below).

## Serving: custom domain

Connect **`media.eduvelto.com`** to the bucket (R2 → bucket → Settings →
Custom Domains → Connect Domain). Cloudflare then serves the bucket
through its edge network: the first request for a file fetches from R2,
repeat requests at the same location serve from the edge cache, so most
repeat plays/views never count as R2 Class B reads at all. The site then
references `https://media.eduvelto.com/dictionary/audio/apple.mp3` etc.
No DNS change is needed beyond what connecting the domain does itself in
the Cloudflare dashboard (the domain's DNS is already on Cloudflare);
if DNS is not on Cloudflare, this step needs the owner's DNS access and
must not be improvised.

## Real costs if usage ever exceeds the free tier

Worked examples at published rates (Standard storage):

| Scenario | Billable quantity | Monthly cost |
| --- | --- | --- |
| 20 GB stored (10 GB over) | 10 GB-month × $0.015 | **$0.15** |
| 100 GB stored (90 GB over) | 90 GB-month × $0.015 | **$1.35** |
| 20M reads (10M over) | 10M × $0.36/M | **$3.60** |
| 50M reads (40M over) | 40M × $0.36/M | **$14.40** |
| 2M writes (1M over) | 1M × $4.50/M | **$4.50** |
| Realistic heavy month: 100 GB + 50M reads | $1.35 + $14.40 | **$15.75** |
| Cloudflare's own asset-hosting example: 100k files, 10M reads/**day** | 290M reads over free | **$104.40** |

Translation: storage overage is trivial at any scale we can foresee;
reads are the only meter that can grow into real money, and only at
tens of millions of reads a month — roughly 300,000+ media plays a day.
At that point the site has far bigger (good) problems, and the fix is
more edge caching, not a different store. **There is no free-tier
alternative that beats R2 on egress:** AWS S3 charges $0.09/GB egress
after 100 GB/month, which is what makes R2 the right choice here.

## Large-video options (evaluation only — no setup)

R2 is **not** a video platform: it stores files, it does not transcode
or adapt bitrate. A raw MP4 in R2 plays at one quality with no adaptive
streaming. Short clips as plain downloads are fine in R2; course/lesson
video streaming is not R2's job.

| Option | Cost (verified 30 Nov 2026) | Verdict |
| --- | --- | --- |
| **YouTube embeds (unlisted)** | $0. Free, adaptive bitrate, global CDN, player included | **Use now.** Course videos go here until a paid reason exists not to. Trade-off: YouTube branding/player, subject to YouTube's terms; no offline play. |
| **Cloudflare Stream** | $5 per 1,000 minutes stored/month (prepaid, $5 minimum incl. 1,000 stored + 5,000 delivered minutes) + $1 per 1,000 minutes delivered. Encoding + egress included. No free tier. | Best paid option *if* YouTube becomes unacceptable (no branding, signed URLs). Example: 500 min stored + 10,000 min watched/month = $5 + $10 = **$15/month**. Needs owner approval + the same card on file. Not now. |
| **Bunny Stream** | ~$0.01/GB storage + ~$0.005/GB delivery (per vendor comparisons, Sept–Nov 2026 — re-check before buying) | Cheapest paid per-GB option; needs its own account + card. Only if Stream's per-minute model is worse for long videos. Not now. |
| **Mux** | Pay-per-use; ~100,000 delivery minutes free/month per vendor comparisons (re-check before buying) | Worth a fresh look when video starts, because of the free delivery minutes. Not now. |

No video service is set up by this evaluation. Do not put lesson videos
in R2 as a streaming solution, and do not buy Stream until the owner
approves the $5/month minimum.

## Exact steps for the owner (do these himself — ~10 minutes)

1. Go to **dash.cloudflare.com** → **R2 Object Storage** in the left menu.
2. If asked, add a payment method: avatar → **My Profile → Billing →
   Payment Methods** → add his card (the dual-currency card from Pubali
   Bank works) or PayPal. **Nothing is charged at this step** — the card
   is only billed if usage goes above the free tier (see the table above).
   Optional safety: Billing → set up a billing notification / usage alert
   if the dashboard offers one for the account.
3. Back in **R2**, click **Create bucket** → name `eduvelto-media` →
   Location **Automatic** → **Create bucket**.
4. Open the bucket → **Settings → Custom Domains → Connect Domain** →
   enter `media.eduvelto.com` → confirm. (This creates the DNS record
   inside Cloudflare automatically.)
5. Tell Muse "R2 ready". Muse will then upload the v1 media with the
   compression + cache rules above (via `wrangler r2 object put --remote`,
   never through the `r2.dev` URL) and verify each public URL returns 200.
6. Once a month, glance at **R2 → Metrics** (storage + Class A/B counts)
   and confirm all three are under the free allowance. If any meter is
   approaching its limit, stop and decide with Muse before it bills.

Do **not** enable the `r2.dev` public URL for production, do **not** put
any private/user file in this bucket, and do **not** use Infrequent
Access storage (no free tier, 30-day minimum).

## Sources

- Cloudflare R2 pricing (official): https://developers.cloudflare.com/r2/pricing/
  — free tier 10 GB-month / 1M Class A / 10M Class B / $0 egress; overage
  rates; asset-hosting billing example. Page updated 2026-10-30, read 30 Nov 2026.
- Cloudflare Stream pricing (official): https://developers.cloudflare.com/stream/pricing/
  — $5/1,000 min stored, $1/1,000 min delivered. Page updated 2026-10-27.
- Payment-method requirement (independent guides, all read 30 Nov 2026):
  https://lonze.io/en/posts/r2-explorer-cloudflare-cloud-drive/ ,
  https://eastondev.com/blog/en/posts/dev/20251130-r2-picgo-setup/ ,
  https://dev.to/yeagoo/cloudflare-r2-hands-on-guide-set-up-free-10gb-storage-zero-egress-object-storage-and-325n ,
  https://www.cloudpicked.com/cloudflare-r2-guide-en.html ,
  https://www.altftool.com/lookouts/free-domain-hosting/cdn/cloudflare-r2 ,
  https://brettweir.com/blog/static-assets-cloudflare-r2/
- Custom-domain CDN behaviour (r2.dev rate-limited / not cached; custom
  domain edge-cached): https://stackharbor.com/en/knowledge-base/cf-r2-buckets-access-patterns/ ,
  https://www.prosamik.com/blogs/nextjs-cloudflare-r2-cdn-wrangler
- Bunny Stream / Mux figures are from vendor comparisons (Sept–Nov 2026),
  not from the vendors' own pricing pages — re-check before any purchase.

## What was NOT done

- No bucket created (payment method required — owner's step).
- No media migrated; no file uploaded; no DNS changed; no card touched.
- The Cloudflare connector `whoami` account check could not run: its
  approval card expired before it was answered, and it was not retried.
  The verdict above therefore rests on the public documentation, not on
  a live check of whether a payment method is already on the account.
  If the owner already has a card on file, step 2 above is already done
  and only steps 3–5 remain.
