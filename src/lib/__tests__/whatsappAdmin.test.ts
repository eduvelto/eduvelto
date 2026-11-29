// Unit tests — WhatsApp shared helpers + admin grouping
// (src/lib/whatsapp.ts, src/lib/whatsappAdmin.ts). Pure functions
// only; the Firestore reads and Pages Function calls are covered by
// the Worker tests and the live admin page, not by unit tests.

import { describe, it, expect } from 'vitest';
import { normalizeWaId, maskWaId, isWithin24h } from '../whatsapp';
import { groupWhatsappConversations, canReplyFreeForm } from '../whatsappAdmin';
import type { WhatsappMessage } from '../whatsapp';

function msg(partial: Partial<WhatsappMessage> & { id: string }): WhatsappMessage {
  return {
    waId: '8801712345678',
    direction: 'in',
    type: 'text',
    body: 'hello',
    templateName: null,
    messageId: partial.id,
    status: 'received',
    forwardStatus: 'sent',
    forwardMessageId: null,
    conversationId: '8801712345678',
    timestamp: '2026-11-29T02:00:00.000Z',
    createdAt: '2026-11-29T02:00:00.000Z',
    repliedAt: null,
    replyMessageId: null,
    forwardedAt: null,
    readAt: null,
    ...partial,
  };
}

describe('normalizeWaId', () => {
  it('treats a leading 0 as a Bangladesh local number', () => {
    expect(normalizeWaId('01712345678')).toBe('8801712345678');
    expect(normalizeWaId('+880 1712-345678')).toBe('8801712345678');
    expect(normalizeWaId('8801712345678')).toBe('8801712345678');
  });

  it('rejects too-short and non-numeric input', () => {
    expect(normalizeWaId('123')).toBeNull();
    expect(normalizeWaId('not-a-number')).toBeNull();
    expect(normalizeWaId('')).toBeNull();
  });
});

describe('maskWaId', () => {
  it('keeps the first 5 digits and masks the rest', () => {
    expect(maskWaId('8801712345678')).toBe('88017••••••••');
    expect(maskWaId('123')).toBe('123');
  });
});

describe('isWithin24h', () => {
  const NOW = Date.parse('2026-11-29T03:00:00.000Z');

  it('is true inside the window and false outside it', () => {
    expect(isWithin24h('2026-11-29T02:00:00.000Z', NOW)).toBe(true);
    expect(isWithin24h('2026-11-28T02:00:00.000Z', NOW)).toBe(false);
    expect(isWithin24h('not-a-date', NOW)).toBe(false);
  });
});

describe('groupWhatsappConversations', () => {
  it('groups by conversation, sorts threads by latest message, counts unread inbound', () => {
    const messages = [
      msg({ id: 'm1', waId: '8801712345678', conversationId: '8801712345678', timestamp: '2026-11-29T01:00:00.000Z' }),
      msg({ id: 'm2', waId: '8801712345678', conversationId: '8801712345678', timestamp: '2026-11-29T02:00:00.000Z', readAt: '2026-11-29T02:05:00.000Z' }),
      msg({ id: 'm3', waId: '8801812345678', conversationId: '8801812345678', timestamp: '2026-11-29T03:00:00.000Z' }),
      msg({ id: 'm4', waId: '8801712345678', conversationId: '8801712345678', direction: 'out', timestamp: '2026-11-29T02:30:00.000Z' }),
    ];
    const groups = groupWhatsappConversations(messages);
    expect(groups).toHaveLength(2);
    // The 03:00 conversation sorts first.
    expect(groups[0].waId).toBe('8801812345678');
    expect(groups[0].unread).toBe(1);
    expect(groups[1].waId).toBe('8801712345678');
    expect(groups[1].unread).toBe(1);
    expect(groups[1].lastInboundAt).toBe('2026-11-29T02:00:00.000Z');
    expect(groups[1].messages.map((m) => m.id)).toEqual(['m1', 'm2', 'm4']);
  });
});

describe('canReplyFreeForm', () => {
  it('is true only inside 24h of the last inbound message', () => {
    const now = Date.parse('2026-11-29T03:00:00.000Z');
    const realNow = Date.now;
    Date.now = () => now;
    try {
      expect(canReplyFreeForm({ lastInboundAt: '2026-11-29T02:00:00.000Z' })).toBe(true);
      expect(canReplyFreeForm({ lastInboundAt: '2026-11-28T02:00:00.000Z' })).toBe(false);
      expect(canReplyFreeForm({ lastInboundAt: null })).toBe(false);
    } finally {
      Date.now = realNow;
    }
  });
});
