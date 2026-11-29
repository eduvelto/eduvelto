// Cloudflare Pages Function — POST /api/whatsapp/send (29 Nov 2026).
//
// Admin-only. Sends one text or template message via the WhatsApp Worker.
// Body: { to, type: 'text'|'template', text?, name?, language?, parameters? }
// The 24h free-form window is enforced by the Worker (it reads the
// customer's last inbound from Firestore); outside the window the
// Worker rejects a text reply — use a template instead.

import { verifyAdmin, callWorker, jsonResponse } from './_auth';

export async function onRequestPost(context) {
  const admin = await verifyAdmin(context.request);
  if (admin.error) return jsonResponse({ error: admin.error }, admin.status);

  const body = await context.request.json().catch(() => null);
  if (!body || typeof body !== 'object') return jsonResponse({ error: 'bad-request' }, 400);
  const to = typeof body.to === 'string' ? body.to : '';

  if (body.type === 'text') {
    if (typeof body.text !== 'string' || body.text.trim() === '') {
      return jsonResponse({ error: 'empty-text' }, 400);
    }
    const r = await callWorker(context.env, '/send', 'POST', {
      to,
      type: 'text',
      text: body.text.trim(),
    });
    return jsonResponse(r.body, r.status);
  }

  if (body.type === 'template') {
    if (typeof body.name !== 'string' || !/^[a-z0-9_]{1,128}$/.test(body.name)) {
      return jsonResponse({ error: 'bad-template' }, 400);
    }
    const r = await callWorker(context.env, '/send', 'POST', {
      to,
      type: 'template',
      name: body.name,
      language: body.language === 'en' ? 'en' : 'bn',
      parameters: Array.isArray(body.parameters)
        ? body.parameters.slice(0, 10).map(String)
        : [],
    });
    return jsonResponse(r.body, r.status);
  }

  return jsonResponse({ error: 'bad-request' }, 400);
}
