// SINGLE-FILE BUILD — dashboard-paste deploy for the Eduvelto WhatsApp Worker. Generated 29 Nov 2026 from workers/whatsapp/src/ (index.ts + firestore.ts + templates.ts) with esbuild. The repo's wrangler deploy from src/ stays canonical; use THIS file only to paste into the Cloudflare dashboard editor (Workers & Pages → eduvelto-whatsapp → Edit code → Save and Deploy) when wrangler deploy cannot reach the API. A dashboard deploy never touches the secrets already set on the Worker.

// workers/whatsapp/src/firestore.ts
var FIRESTORE_PROJECT_ID = "eduvelto";
var FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents`;
var OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
var OAUTH_SCOPE = "https://www.googleapis.com/auth/datastore";
function parseServiceAccount(raw) {
  if (!raw || raw.trim() === "") return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.client_email !== "string" || typeof parsed.private_key !== "string") return null;
    return { client_email: parsed.client_email, private_key: parsed.private_key };
  } catch {
    return null;
  }
}
function base64urlEncode(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function pemToDer(pem) {
  const body = pem.replace(/-----BEGIN [A-Z ]+-----/g, "").replace(/-----END [A-Z ]+-----/g, "").replace(/\s+/g, "");
  const binary = atob(body);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out.buffer;
}
async function buildServiceAccountJwt(sa, nowMs) {
  const header = base64urlEncode(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claims = base64urlEncode(
    new TextEncoder().encode(
      JSON.stringify({
        iss: sa.client_email,
        scope: OAUTH_SCOPE,
        aud: OAUTH_TOKEN_URL,
        iat: Math.floor(nowMs / 1e3),
        exp: Math.floor(nowMs / 1e3) + 3600
      })
    )
  );
  const signingInput = `${header}.${claims}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(signingInput)
  );
  return `${signingInput}.${base64urlEncode(signature)}`;
}
var tokenCache = null;
async function getServiceAccountToken(sa, fetchImpl = fetch) {
  const now = Date.now();
  if (tokenCache !== null && tokenCache.expiresAtMs - 6e4 > now) return tokenCache.token;
  const assertion = await buildServiceAccountJwt(sa, now);
  const res = await fetchImpl(OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`,
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) throw new Error("oauth-token-exchange-failed");
  const json2 = await res.json().catch(() => null);
  const token = json2 !== null && typeof json2.access_token === "string" ? json2.access_token : "";
  const expiresIn = json2 !== null && typeof json2.expires_in === "number" ? json2.expires_in : 3600;
  if (token === "") throw new Error("oauth-token-exchange-failed");
  tokenCache = { token, expiresAtMs: now + expiresIn * 1e3 };
  return token;
}
function toFirestoreValue(value) {
  if (value === null || value === void 0) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    if (Number.isInteger(value)) return { integerValue: String(value) };
    return { stringValue: String(value) };
  }
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  if (typeof value === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(value)) fields[k] = toFirestoreValue(v);
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}
function fromFirestoreValue(value) {
  if (value === void 0) return void 0;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(fromFirestoreValue);
  if ("mapValue" in value) {
    const out = {};
    for (const [k, v] of Object.entries(value.mapValue.fields ?? {})) out[k] = fromFirestoreValue(v);
    return out;
  }
  return void 0;
}
function decodeFirestoreDoc(doc) {
  if (doc === null || typeof doc !== "object") return null;
  const d = doc;
  if (typeof d.name !== "string") return null;
  const rawFields = d.fields ?? {};
  const fields = {};
  for (const [k, v] of Object.entries(rawFields)) fields[k] = fromFirestoreValue(v);
  return { name: d.name, fields };
}
async function firestoreFetch(sa, path, init, fetchImpl = fetch) {
  const token = await getServiceAccountToken(sa, fetchImpl);
  const res = await fetchImpl(`${FIRESTORE_BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers ?? {} },
    signal: AbortSignal.timeout(15e3)
  });
  const json2 = await res.json().catch(() => null);
  return { status: res.status, json: json2 };
}
async function firestoreGetDoc(sa, collection, docId, fetchImpl = fetch) {
  try {
    const { status, json: json2 } = await firestoreFetch(
      sa,
      `/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`,
      { method: "GET" },
      fetchImpl
    );
    if (status === 404) return { ok: false, status, data: null, error: "not-found" };
    if (status !== 200) return { ok: false, status, data: null, error: "firestore-error" };
    const doc = decodeFirestoreDoc(json2);
    if (doc === null) return { ok: false, status, data: null, error: "firestore-error" };
    return { ok: true, status, data: doc, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: "firestore-unreachable" };
  }
}
async function firestoreCreateDoc(sa, collection, docId, fields, fetchImpl = fetch) {
  try {
    const encoded = {};
    for (const [k, v] of Object.entries(fields)) encoded[k] = toFirestoreValue(v);
    const { status, json: json2 } = await firestoreFetch(
      sa,
      `/${encodeURIComponent(collection)}?documentId=${encodeURIComponent(docId)}`,
      { method: "POST", body: JSON.stringify({ fields: encoded }) },
      fetchImpl
    );
    if (status !== 200) return { ok: false, status, data: null, error: "firestore-error" };
    const doc = decodeFirestoreDoc(json2);
    if (doc === null) return { ok: false, status, data: null, error: "firestore-error" };
    return { ok: true, status, data: doc, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: "firestore-unreachable" };
  }
}
async function firestorePatchDoc(sa, collection, docId, fields, fetchImpl = fetch) {
  try {
    const encoded = {};
    for (const [k, v] of Object.entries(fields)) encoded[k] = toFirestoreValue(v);
    const mask = Object.keys(fields).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
    const { status, json: json2 } = await firestoreFetch(
      sa,
      `/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}?${mask}`,
      { method: "PATCH", body: JSON.stringify({ fields: encoded }) },
      fetchImpl
    );
    if (status !== 200) return { ok: false, status, data: null, error: "firestore-error" };
    const doc = decodeFirestoreDoc(json2);
    if (doc === null) return { ok: false, status, data: null, error: "firestore-error" };
    return { ok: true, status, data: doc, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: "firestore-unreachable" };
  }
}
async function firestoreQuery(sa, collection, filters, limit, fetchImpl = fetch) {
  try {
    const where = filters.length === 0 ? void 0 : {
      compositeFilter: {
        op: "AND",
        filters: filters.map((f) => ({
          fieldFilter: { field: { fieldPath: f.field }, op: "EQUAL", value: toFirestoreValue(f.value) }
        }))
      }
    };
    const body = {
      structuredQuery: {
        from: [{ collectionId: collection }],
        ...where !== void 0 ? { where } : {},
        orderBy: [{ field: { fieldPath: "__name__" }, direction: "ASCENDING" }],
        limit
      }
    };
    const { status, json: json2 } = await firestoreFetch(
      sa,
      ":runQuery",
      { method: "POST", body: JSON.stringify(body) },
      fetchImpl
    );
    if (status !== 200 || !Array.isArray(json2)) {
      return { ok: false, status, data: null, error: "firestore-error" };
    }
    const docs = [];
    for (const row of json2) {
      const doc = decodeFirestoreDoc(row.document);
      if (doc !== null) docs.push(doc);
    }
    return { ok: true, status, data: docs, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: "firestore-unreachable" };
  }
}

// workers/whatsapp/src/templates.ts
var RECEIPT_TEMPLATE_NAME = "eduvelto_store_receipt";
var FORWARD_TEMPLATE_NAME = "eduvelto_incoming_alert";
var DAILY_TEMPLATE_NAME = "eduvelto_daily_update";
var MAX_TEMPLATE_PARAMETERS = 10;
var MAX_TEMPLATE_PARAMETER_CHARS = 1024;
var MAX_TEXT_MESSAGE_CHARS = 4096;
var MAX_FORWARD_BODY_CHARS = 500;
var TEMPLATE_NAME_RE = /^[a-z0-9_]{1,128}$/;
function isValidTemplateName(name) {
  return TEMPLATE_NAME_RE.test(name);
}
function normalizeWaId(raw) {
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("0")) digits = `880${digits.slice(1)}`;
  if (!/^\d{8,15}$/.test(digits)) return null;
  return digits;
}
function truncateText(text, maxChars) {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 1)).trimEnd()}\u2026`;
}
function buildTemplateMessage(to, templateName, language, parameters) {
  const digits = normalizeWaId(to);
  if (digits === null) return { ok: false, error: "invalid-recipient" };
  if (!isValidTemplateName(templateName)) return { ok: false, error: "invalid-template-name" };
  if (language !== "bn" && language !== "en") return { ok: false, error: "invalid-language" };
  if (parameters.length > MAX_TEMPLATE_PARAMETERS) return { ok: false, error: "too-many-parameters" };
  for (const p of parameters) {
    if (typeof p !== "string" || p.length > MAX_TEMPLATE_PARAMETER_CHARS) {
      return { ok: false, error: "parameter-too-long" };
    }
  }
  return {
    ok: true,
    value: {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: digits,
      type: "template",
      template: {
        name: templateName,
        language: { code: language },
        components: [
          {
            type: "body",
            parameters: parameters.map((text) => ({ type: "text", text }))
          }
        ]
      }
    }
  };
}
function buildTextMessage(to, text) {
  const digits = normalizeWaId(to);
  if (digits === null) return { ok: false, error: "invalid-recipient" };
  if (typeof text !== "string" || text.trim() === "" || text.length > MAX_TEXT_MESSAGE_CHARS) {
    return { ok: false, error: "invalid-text" };
  }
  return {
    ok: true,
    value: {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: digits,
      type: "text",
      text: { preview_url: false, body: text }
    }
  };
}
function receiptTemplateParameters(order) {
  return [order.productName, `\u09F3${order.amount}`, order.trxId.toUpperCase(), order.orderId];
}
function forwardTemplateParameters(senderWaId, body) {
  return [senderWaId, truncateText(body, MAX_FORWARD_BODY_CHARS)];
}

// workers/whatsapp/src/index.ts
var GRAPH_VERSION = "v21.0";
var DEFAULT_PHONE_NUMBER_ID = "1368986152975057";
var DEFAULT_WABA_ID = "3055928131413645";
var DEFAULT_OWNER_FORWARD_NUMBER = "8801538264070";
var MESSAGES_COLLECTION = "whatsappMessages";
var OPTINS_COLLECTION = "whatsappOptIns";
var STORE_ORDERS_COLLECTION = "storeOrders";
var RECEIPT_WINDOW_MS = 24 * 60 * 60 * 1e3;
var BROADCAST_MAX_RECIPIENTS = 200;
var BROADCAST_SEND_GAP_MS = 300;
var ALLOWED_ORIGINS = /* @__PURE__ */ new Set([
  "https://eduvelto.com",
  "https://www.eduvelto.com",
  "https://eduvelto.pages.dev"
]);
function clientIp(request) {
  const cf = request.headers.get("CF-Connecting-IP");
  if (cf !== null && cf.trim() !== "") return cf.trim();
  const xff = request.headers.get("X-Forwarded-For");
  if (xff !== null && xff.trim() !== "") return xff.split(",")[0].trim();
  return "unknown";
}
var RATE_LIMIT_WINDOW_MS = 6e4;
var rateLimitHits = /* @__PURE__ */ new Map();
function checkRateLimit(key, max, now) {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  let hits = rateLimitHits.get(key);
  if (hits === void 0) {
    hits = [];
    rateLimitHits.set(key, hits);
  }
  while (hits.length > 0 && hits[0] <= cutoff) hits.shift();
  if (hits.length >= max) return Math.ceil((hits[0] + RATE_LIMIT_WINDOW_MS - now) / 1e3);
  hits.push(now);
  return null;
}
function corsHeaders(origin) {
  const allowed = origin !== null && ALLOWED_ORIGINS.has(origin) ? origin : "";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  };
}
function json(body, status, origin, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin), ...extraHeaders }
  });
}
function phoneNumberId(env) {
  const id = (env.PHONE_NUMBER_ID ?? "").trim();
  return id !== "" ? id : DEFAULT_PHONE_NUMBER_ID;
}
function wabaId(env) {
  const id = (env.WABA_ID ?? "").trim();
  return id !== "" ? id : DEFAULT_WABA_ID;
}
function forwardNumber(env) {
  const n = (env.OWNER_FORWARD_NUMBER ?? "").trim();
  return n !== "" ? n : DEFAULT_OWNER_FORWARD_NUMBER;
}
function forwardTemplate(env) {
  const t = (env.FORWARD_TEMPLATE ?? "").trim();
  return t !== "" ? t : FORWARD_TEMPLATE_NAME;
}
function receiptTemplate(env) {
  const t = (env.RECEIPT_TEMPLATE ?? "").trim();
  return t !== "" ? t : RECEIPT_TEMPLATE_NAME;
}
function dailyTemplate(env) {
  const t = (env.DAILY_TEMPLATE ?? "").trim();
  return t !== "" ? t : DAILY_TEMPLATE_NAME;
}
function serviceAccount(env) {
  return parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT);
}
function bearerSecret(request) {
  const auth = request.headers.get("Authorization") ?? "";
  return auth.startsWith("Bearer ") ? auth.slice("Bearer ".length).trim() : "";
}
function checkWorkerSecret(request, env) {
  const secret = (env.WHATSAPP_WORKER_SECRET ?? "").trim();
  if (secret === "") return { ok: false, status: 503, error: "worker-not-configured" };
  if (bearerSecret(request) !== secret) return { ok: false, status: 401, error: "unauthorized" };
  return { ok: true };
}
async function graphSendMessage(env, payload) {
  const token = (env.WHATSAPP_TOKEN ?? "").trim();
  if (token === "") return { ok: false, status: 503, messageId: null, error: "provider-not-configured" };
  let res;
  try {
    res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(phoneNumberId(env))}/messages`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(25e3)
      }
    );
  } catch {
    return { ok: false, status: 502, messageId: null, error: "provider-error" };
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const metaError = body !== null ? body.error : void 0;
    const code = metaError !== void 0 && typeof metaError.code === "number" ? metaError.code : 0;
    if (res.status === 401 || res.status === 403) {
      return { ok: false, status: 502, messageId: null, error: "provider-auth-failed" };
    }
    if (res.status === 429) {
      return { ok: false, status: 429, messageId: null, error: "provider-rate-limited" };
    }
    void code;
    return { ok: false, status: 502, messageId: null, error: "upstream-rejected" };
  }
  const messages = body !== null ? body.messages : void 0;
  const id = messages !== void 0 && messages.length > 0 && typeof messages[0].id === "string" ? messages[0].id : null;
  if (id === null) return { ok: false, status: 502, messageId: null, error: "provider-error" };
  return { ok: true, status: 200, messageId: id, error: null };
}
async function graphSendTemplate(env, to, templateName, language, parameters) {
  const built = buildTemplateMessage(to, templateName, language, parameters);
  if (!built.ok) return { ok: false, status: 400, messageId: null, error: built.error };
  return graphSendMessage(env, built.value);
}
async function graphSendText(env, to, text) {
  const built = buildTextMessage(to, text);
  if (!built.ok) return { ok: false, status: 400, messageId: null, error: built.error };
  return graphSendMessage(env, built.value);
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function verifyMetaSignature(appSecret, rawBody, signatureHeader) {
  if (signatureHeader === null) return false;
  const parts = signatureHeader.split("=");
  if (parts.length !== 2 || parts[0] !== "sha256" || parts[1] === "") return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(appSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return timingSafeEqual(hex, parts[1].toLowerCase());
}
function extractInboundBody(msg) {
  const type = typeof msg.type === "string" ? msg.type : "unknown";
  if (type === "text") {
    const text = msg.text;
    if (text !== void 0 && typeof text.body === "string" && text.body.trim() !== "") return text.body;
  }
  if (type === "button") {
    const button = msg.button;
    if (button !== void 0 && typeof button.text === "string") return button.text;
  }
  if (type === "interactive") {
    const interactive = msg.interactive;
    const reply = interactive !== void 0 ? interactive.button_reply ?? interactive.list_reply : void 0;
    if (reply !== void 0 && typeof reply.title === "string") {
      return reply.title;
    }
  }
  return `[${type} message]`;
}
function parseInboundMessages(payload) {
  const out = [];
  if (payload === null || typeof payload !== "object") return out;
  const entries = payload.entry;
  if (!Array.isArray(entries)) return out;
  for (const entry of entries) {
    const changes = entry.changes;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const value = change.value;
      if (value === void 0 || !Array.isArray(value.messages)) continue;
      for (const raw of value.messages) {
        if (raw === null || typeof raw !== "object") continue;
        const msg = raw;
        const from = typeof msg.from === "string" ? normalizeWaId(msg.from) : null;
        const wamid = typeof msg.id === "string" ? msg.id : "";
        if (from === null || wamid === "") continue;
        const ts = typeof msg.timestamp === "string" ? Number(msg.timestamp) * 1e3 : Date.now();
        out.push({
          waId: from,
          wamid,
          type: typeof msg.type === "string" ? msg.type : "unknown",
          body: extractInboundBody(msg),
          timestampMs: Number.isFinite(ts) ? ts : Date.now()
        });
      }
    }
  }
  return out;
}
function parseStatusUpdates(payload) {
  const out = [];
  if (payload === null || typeof payload !== "object") return out;
  const entries = payload.entry;
  if (!Array.isArray(entries)) return out;
  for (const entry of entries) {
    const changes = entry.changes;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const value = change.value;
      if (value === void 0 || !Array.isArray(value.statuses)) continue;
      for (const raw of value.statuses) {
        if (raw === null || typeof raw !== "object") continue;
        const st = raw;
        if (typeof st.id === "string" && typeof st.status === "string") {
          out.push({ wamid: st.id, status: st.status });
        }
      }
    }
  }
  return out;
}
async function handleWebhookPost(request, env) {
  const rawBody = await request.text();
  const appSecret = (env.WHATSAPP_APP_SECRET ?? "").trim();
  if (appSecret !== "") {
    const ok = await verifyMetaSignature(appSecret, rawBody, request.headers.get("X-Hub-Signature-256"));
    if (!ok) return json({ error: "bad-signature" }, 401, null);
  }
  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: "invalid-json" }, 400, null);
  }
  const inbound = parseInboundMessages(payload);
  const statuses = parseStatusUpdates(payload);
  const sa = serviceAccount(env);
  let stored = 0;
  let forwarded = 0;
  const errors = [];
  for (const msg of inbound) {
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const fields = {
      waId: msg.waId,
      direction: "in",
      type: msg.type,
      body: msg.body,
      templateName: null,
      messageId: msg.wamid,
      status: "received",
      forwardStatus: "pending",
      conversationId: msg.waId,
      timestamp: new Date(msg.timestampMs).toISOString(),
      createdAt: nowIso
    };
    if (sa !== null) {
      const created = await firestoreCreateDoc(sa, MESSAGES_COLLECTION, msg.wamid, fields);
      if (created.ok) stored++;
      else errors.push("store-failed");
    } else {
      errors.push("store-not-configured");
    }
    const sent = await graphSendTemplate(
      env,
      forwardNumber(env),
      forwardTemplate(env),
      "bn",
      forwardTemplateParameters(msg.waId, msg.body)
    );
    if (sent.ok && sent.messageId !== null) {
      forwarded++;
      if (sa !== null) {
        await firestorePatchDoc(sa, MESSAGES_COLLECTION, msg.wamid, {
          forwardStatus: "sent",
          forwardMessageId: sent.messageId,
          forwardedAt: nowIso
        });
      }
    } else if (sent.error === "provider-not-configured") {
      errors.push("forward-not-configured");
    } else {
      errors.push("forward-failed");
      if (sa !== null) {
        await firestorePatchDoc(sa, MESSAGES_COLLECTION, msg.wamid, { forwardStatus: "failed" });
      }
    }
  }
  if (sa !== null) {
    for (const st of statuses) {
      await firestorePatchDoc(sa, MESSAGES_COLLECTION, st.wamid, { status: st.status });
    }
  }
  return json({ received: true, stored, forwarded, statuses: statuses.length, errors }, 200, null);
}
async function handleSend(request, env) {
  const origin = request.headers.get("Origin");
  const secret = checkWorkerSecret(request, env);
  if (!secret.ok) return json({ error: secret.error }, secret.status, origin);
  const limited = checkRateLimit(`send:${clientIp(request)}`, 60, Date.now());
  if (limited !== null) {
    return json({ error: "rate-limited" }, 429, origin, { "Retry-After": String(limited) });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid-json" }, 400, origin);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "invalid-request" }, 400, origin);
  }
  const b = body;
  const to = typeof b.to === "string" ? b.to : "";
  const type = b.type === "template" ? "template" : b.type === "text" ? "text" : "";
  if (to === "" || type === "") return json({ error: "invalid-request" }, 400, origin);
  let result;
  let outFields = null;
  if (type === "text") {
    const text = typeof b.text === "string" ? b.text : "";
    result = await graphSendText(env, to, text);
    if (result.ok) outFields = { body: text };
  } else {
    const template = b.template ?? {};
    const name = typeof template.name === "string" ? template.name : "";
    const language = template.language === "en" ? "en" : "bn";
    const parameters = Array.isArray(template.parameters) ? template.parameters.filter((p) => typeof p === "string") : [];
    result = await graphSendTemplate(env, to, name, language, parameters);
    if (result.ok) outFields = { templateName: name, body: parameters.join(" | ") };
  }
  if (!result.ok || result.messageId === null) {
    const status = result.status === 400 ? 400 : result.status === 429 ? 429 : 502;
    return json({ error: result.error ?? "provider-error" }, status, origin);
  }
  const sa = serviceAccount(env);
  if (sa !== null && outFields !== null) {
    const digits = normalizeWaId(to);
    await firestoreCreateDoc(sa, MESSAGES_COLLECTION, result.messageId, {
      waId: digits ?? "",
      direction: "out",
      type,
      ...outFields,
      messageId: result.messageId,
      status: "sent",
      forwardStatus: "skipped",
      conversationId: digits ?? "",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
  return json({ ok: true, messageId: result.messageId }, 200, origin);
}
async function handleSendReceipt(request, env) {
  const origin = request.headers.get("Origin");
  const limited = checkRateLimit(`receipt:${clientIp(request)}`, 10, Date.now());
  if (limited !== null) {
    return json({ error: "rate-limited" }, 429, origin, { "Retry-After": String(limited) });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid-json" }, 400, origin);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "invalid-request" }, 400, origin);
  }
  const b = body;
  const orderId = typeof b.orderId === "string" ? b.orderId.trim() : "";
  const trxId = typeof b.trxId === "string" ? b.trxId.trim().toUpperCase() : "";
  if (orderId === "" || orderId.length > 128 || !/^[A-Z0-9]{8,10}$/.test(trxId)) {
    return json({ error: "invalid-request" }, 400, origin);
  }
  const token = (env.WHATSAPP_TOKEN ?? "").trim();
  if (token === "") return json({ error: "provider-not-configured" }, 503, origin);
  const sa = serviceAccount(env);
  if (sa === null) return json({ error: "store-not-configured" }, 503, origin);
  const order = await firestoreGetDoc(sa, STORE_ORDERS_COLLECTION, orderId);
  if (!order.ok || order.data === null) {
    return json({ error: order.status === 404 ? "order-not-found" : "store-error" }, order.status === 404 ? 404 : 502, origin);
  }
  const f = order.data.fields;
  const orderTrxId = typeof f.trxId === "string" ? String(f.trxId).toUpperCase() : "";
  const mobile = typeof f.mobile === "string" ? f.mobile : "";
  const productName = typeof f.productName === "string" ? f.productName : "";
  const amount = typeof f.amount === "number" ? f.amount : Number(f.amount ?? 0);
  const createdAt = typeof f.createdAt === "string" ? Date.parse(f.createdAt) : NaN;
  if (orderTrxId === "" || orderTrxId !== trxId) return json({ error: "order-not-found" }, 404, origin);
  if (!Number.isFinite(createdAt) || Date.now() - createdAt > RECEIPT_WINDOW_MS) {
    return json({ error: "receipt-expired" }, 410, origin);
  }
  if (typeof f.receiptSentAt === "string" && f.receiptSentAt !== "") {
    return json(
      {
        ok: true,
        alreadySent: true,
        messageId: typeof f.receiptMessageId === "string" ? f.receiptMessageId : null
      },
      200,
      origin
    );
  }
  const digits = normalizeWaId(mobile);
  if (digits === null || productName === "" || !(amount > 0)) {
    return json({ error: "order-not-found" }, 404, origin);
  }
  const sent = await graphSendTemplate(
    env,
    digits,
    receiptTemplate(env),
    "bn",
    receiptTemplateParameters({ productName, amount, trxId, orderId })
  );
  if (!sent.ok || sent.messageId === null) {
    const status = sent.status === 429 ? 429 : 502;
    return json({ error: sent.error ?? "provider-error" }, status, origin);
  }
  await firestorePatchDoc(sa, STORE_ORDERS_COLLECTION, orderId, {
    receiptSentAt: (/* @__PURE__ */ new Date()).toISOString(),
    receiptMessageId: sent.messageId
  });
  return json({ ok: true, messageId: sent.messageId }, 200, origin);
}
async function handleBroadcast(request, env) {
  const origin = request.headers.get("Origin");
  const secret = checkWorkerSecret(request, env);
  if (!secret.ok) return json({ error: secret.error }, secret.status, origin);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid-json" }, 400, origin);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "invalid-request" }, 400, origin);
  }
  const b = body;
  const templateName = typeof b.template === "string" ? b.template : dailyTemplate(env);
  const language = b.language === "en" ? "en" : "bn";
  const parameters = Array.isArray(b.parameters) ? b.parameters.filter((p) => typeof p === "string") : [];
  const dryRun = b.dryRun === true;
  if (!dryRun && (env.BROADCAST_ENABLED ?? "").trim() !== "true") {
    return json({ error: "broadcast-disabled" }, 403, origin);
  }
  const token = (env.WHATSAPP_TOKEN ?? "").trim();
  if (token === "") return json({ error: "provider-not-configured" }, 503, origin);
  const sa = serviceAccount(env);
  if (sa === null) return json({ error: "store-not-configured" }, 503, origin);
  const optins = await firestoreQuery(sa, OPTINS_COLLECTION, [{ field: "active", value: true }], 250);
  if (!optins.ok || optins.data === null) {
    return json({ error: "store-error" }, 502, origin);
  }
  const phones = optins.data.map((d) => typeof d.fields.phone === "string" ? normalizeWaId(d.fields.phone) : null).filter((p) => p !== null);
  if (dryRun) {
    const sample = phones.slice(0, 3).map((p) => `${p.slice(0, 5)}${"\u2022".repeat(Math.max(0, p.length - 5))}`);
    return json({ ok: true, dryRun: true, recipients: phones.length, sample }, 200, origin);
  }
  let sent = 0;
  let failed = 0;
  const limited = checkRateLimit(`broadcast:${clientIp(request)}`, 5, Date.now());
  if (limited !== null) {
    return json({ error: "rate-limited" }, 429, origin, { "Retry-After": String(limited) });
  }
  for (const phone of phones.slice(0, BROADCAST_MAX_RECIPIENTS)) {
    const r = await graphSendTemplate(env, phone, templateName, language, parameters);
    if (r.ok) sent++;
    else failed++;
    await new Promise((resolve) => setTimeout(resolve, BROADCAST_SEND_GAP_MS));
  }
  return json({ ok: true, sent, failed, skipped: Math.max(0, phones.length - BROADCAST_MAX_RECIPIENTS) }, 200, origin);
}
var index_default = {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (origin !== null && !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: "forbidden-origin" }, 403, origin);
    }
    if (request.method === "GET" && url.pathname === "/") {
      return json({ ok: true, service: "eduvelto-whatsapp" }, 200, origin);
    }
    if (request.method === "GET" && url.pathname === "/status") {
      return json(
        {
          configured: (env.WHATSAPP_TOKEN ?? "").trim() !== "",
          verifyTokenConfigured: (env.WHATSAPP_VERIFY_TOKEN ?? "").trim() !== "",
          workerSecretConfigured: (env.WHATSAPP_WORKER_SECRET ?? "").trim() !== "",
          storeConfigured: parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT) !== null,
          phoneNumberId: phoneNumberId(env),
          wabaId: wabaId(env),
          broadcastEnabled: (env.BROADCAST_ENABLED ?? "").trim() === "true",
          forwardTemplate: forwardTemplate(env),
          receiptTemplate: receiptTemplate(env),
          dailyTemplate: dailyTemplate(env)
        },
        200,
        origin
      );
    }
    if (url.pathname === "/webhook" && request.method === "GET") {
      const mode = url.searchParams.get("hub.mode");
      const token = url.searchParams.get("hub.verify_token");
      const challenge = url.searchParams.get("hub.challenge");
      const configured = (env.WHATSAPP_VERIFY_TOKEN ?? "").trim();
      if (configured === "") return json({ error: "webhook-not-configured" }, 503, origin);
      if (mode === "subscribe" && token === configured && challenge !== null && challenge !== "") {
        return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
      }
      return json({ error: "webhook-verification-failed" }, 403, origin);
    }
    if (url.pathname === "/webhook" && request.method === "POST") {
      return handleWebhookPost(request, env);
    }
    if (url.pathname === "/send" && request.method === "POST") {
      return handleSend(request, env);
    }
    if (url.pathname === "/send-receipt" && request.method === "POST") {
      return handleSendReceipt(request, env);
    }
    if (url.pathname === "/broadcast" && request.method === "POST") {
      return handleBroadcast(request, env);
    }
    return json({ error: "not-found" }, 404, origin);
  }
};
export {
  BROADCAST_MAX_RECIPIENTS,
  BROADCAST_SEND_GAP_MS,
  DEFAULT_OWNER_FORWARD_NUMBER,
  DEFAULT_PHONE_NUMBER_ID,
  DEFAULT_WABA_ID,
  GRAPH_VERSION,
  MESSAGES_COLLECTION,
  OPTINS_COLLECTION,
  RECEIPT_WINDOW_MS,
  STORE_ORDERS_COLLECTION,
  index_default as default,
  verifyMetaSignature
};
