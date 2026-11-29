// Cloudflare Pages Function — GET /api/whatsapp/status (29 Nov 2026).
//
// Admin-only. Returns the Worker config snapshot (token set? webhook
// verify token set? Firestore store ready? broadcast enabled?).
// Public IDs only — no secrets are ever returned.

import { verifyAdmin, callWorker, jsonResponse } from './_auth';

export async function onRequestGet(context) {
  const admin = await verifyAdmin(context.request);
  if (admin.error) return jsonResponse({ error: admin.error }, admin.status);
  const r = await callWorker(context.env, '/status', 'GET');
  return jsonResponse(r.body, r.status);
}
