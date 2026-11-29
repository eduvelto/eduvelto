// Cloudflare Pages Function — POST /api/whatsapp/broadcast (29 Nov 2026).
//
// Admin-only. Sends a template broadcast to opted-in numbers via the
// Worker. Body: { template, language?, parameters?, dryRun? }
// Dry-run always works (counts recipients, sends nothing). A real send
// is gated by the Worker: it returns 403 `broadcast-disabled` until the
// owner approves the recipient list + the marketing template and the
// Worker var BROADCAST_ENABLED is set to 'true'.

import { verifyAdmin, callWorker, jsonResponse } from './_auth';

export async function onRequestPost(context) {
  const admin = await verifyAdmin(context.request);
  if (admin.error) return jsonResponse({ error: admin.error }, admin.status);

  const body = await context.request.json().catch(() => null);
  if (!body || typeof body !== 'object') return jsonResponse({ error: 'bad-request' }, 400);
  if (typeof body.template !== 'string' || !/^[a-z0-9_]{1,128}$/.test(body.template)) {
    return jsonResponse({ error: 'bad-template' }, 400);
  }
  const r = await callWorker(context.env, '/broadcast', 'POST', {
    template: body.template,
    language: body.language === 'en' ? 'en' : 'bn',
    parameters: Array.isArray(body.parameters) ? body.parameters.slice(0, 10).map(String) : [],
    dryRun: body.dryRun === true,
  });
  return jsonResponse(r.body, r.status);
}
