# WhatsApp message templates — Eduvelto (submit in WhatsApp Manager)

Three templates. The names below are the exact names the Worker and
the site use (`workers/whatsapp/src/templates.ts` is the single
source of truth — change a name there AND in Meta, never in only
one place). Submit them in WhatsApp Manager → Message templates →
Create template. **Nothing is submitted by Muse — the owner submits
these himself** (a template submission needs his Meta session).

Meta's rules that shape these drafts: template names are lowercase
letters, digits and underscores only; a body may have at most 10
`{{n}}` variables; each variable value is at most 1024 characters.
UTILITY templates are for transactional messages (receipts, alerts);
MARKETING templates are for broadcasts and need an opt-in audience.
A template usually takes minutes to a few hours to approve; a
rejected template comes back with a reason — fix that reason, do
not resubmit the same text unchanged.

---

## 1. `eduvelto_store_receipt` — UTILITY — language: Bengali (bn)

The /store order receipt. Sent by the Worker (`POST /send-receipt`)
only after the buyer paid by bKash/Nagad and the order passed the
TrxID checks. The Worker fills the variables in this order:

| Variable | Value | Example |
|---|---|---|
| `{{1}}` | Product title | BCS English Premium Question Bank — 500 Questions with Bangla Explanations |
| `{{2}}` | Price | ৳149 |
| `{{3}}` | TrxID | ABC1234567 |
| `{{4}}` | Order ID | (the Firestore order id) |

**Body (paste exactly):**

```
আসসালামু আলাইকুম! Eduvelto ডিজিটাল স্টোর থেকে আপনার অর্ডারটি সম্পন্ন হয়েছে।

প্রোডাক্ট: {{1}}
মূল্য: {{2}}
TrxID: {{3}}
অর্ডার আইডি: {{4}}

আপনার পেমেন্ট এখনো যাচাই হয়নি — আমাদের টিম bKash/Nagad স্টেটমেন্টের সাথে TrxID মিলিয়ে দেখবে। কোনো সমস্যা হলে এই নম্বরে মেসেজ করুন।
```

**Submission fields:** Name `eduvelto_store_receipt` · Category
`UTILITY` · Language `Bengali` · Body as above. No header, no
footer, no buttons.

**Honesty note (why the "যাচাই হয়নি" line is in the template):**
the store checks TrxID format + duplicate only — it never verifies
that a payment was made. The template must say so, exactly like
the website receipt does.

---

## 2. `eduvelto_incoming_alert` — UTILITY — language: Bengali (bn)

The auto-forward: every message a customer sends to the business
number is forwarded to the owner's personal WhatsApp
+8801538264070 as this template. The Worker fills the variables
in this order:

| Variable | Value | Example |
|---|---|---|
| `{{1}}` | Sender's number | 88017XXXXXXXX |
| `{{2}}` | Message text (truncated to 500 chars) | আসসালামু আলাইকুম, ... |

**Body (paste exactly):**

```
Eduvelto WhatsApp-এ নতুন মেসেজ এসেছে

প্রেরক: {{1}}
মেসেজ: {{2}}
```

**Submission fields:** Name `eduvelto_incoming_alert` · Category
`UTILITY` · Language `Bengali` · Body as above. No header, no
footer, no buttons.

**Why a template (not free-form):** the forward goes to the owner,
who may not have messaged the business number in the last 24
hours — outside that window Meta only allows template messages.
Sending it free-form would risk the number being restricted.

---

## 3. `eduvelto_daily_update` — MARKETING — language: Bengali (bn)

The daily broadcast (website details + yesterday's visitor count),
to opted-in recipients ONLY (`whatsappOptIns`, `active == true`).
Sending is disabled in the Worker until the owner approves the
recipient list AND this template. The Worker fills the variables
in this order:

| Variable | Value | Example |
|---|---|---|
| `{{1}}` | Date (e.g. 29 Nov 2026) | ২৯ নভেম্বর ২০২৬ |
| `{{2}}` | Yesterday's unique visitors | ১২৩ |
| `{{3}}` | Highlight (e.g. new tool/guide of the day) | নতুন: বিসিএস মক টেস্ট |

**Body (paste exactly):**

```
🎓 Eduvelto ডেইলি আপডেট — {{1}}

গতকাল ভিজিটর: {{2}} জন
আজকের নতুন: {{3}}

২৮২টি ফ্রি টুল, ফ্রি কুইজ + সার্টিফিকেট, বিসিএস/ব্যাংক/প্রাইমারি/ভর্তি প্রস্তুতি — সব ফ্রি: eduvelto.com
```

**Submission fields:** Name `eduvelto_daily_update` · Category
`MARKETING` · Language `Bengali` · Body as above. No header, no
footer, no buttons. A sample value must be entered for each
`{{n}}` when submitting (Meta asks for one): use the examples in
the table above.

**Broadcast rules (owner order, 29 Nov 2026):** one message per
day, only to people who opted in; never to a bought/scraped list —
Meta restricts or bans numbers that broadcast without opt-in.
The Worker caps a broadcast at 200 recipients per call and the
account's messaging limit is 250 customers/24h at the starting
tier, so a broadcast above 250 needs the tier to grow first.

---

## After approval

- `eduvelto_store_receipt` approved → enable the /store receipt
  hook (flip `WHATSAPP_API_RECEIPT_ENABLED` in
  `src/lib/whatsappReceipt.ts` to `true`, rebuild, deploy).
- `eduvelto_incoming_alert` approved → forwards start flowing
  automatically (no code change — the Worker already tries the
  template on every incoming message and marks failures on the
  message doc for the admin inbox).
- `eduvelto_daily_update` approved + recipient list approved →
  set `WHATSAPP_BROADCAST_ENABLED` to `'true'` on the Worker and
  in the Pages env vars, then send from /admin/whatsapp (dry-run
  first).
