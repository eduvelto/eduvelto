// Eduvelto — Text Redactor engine tests (Privacy batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import { hasSensitiveData, redactText } from '../../tools/textRedactor';

describe('redactText kinds', () => {
  it('hides an email address with a label', () => {
    const out = redactText('Contact me at ana@example.com please.');
    expect(out.text).toBe('Contact me at [EMAIL] please.');
    expect(out.counts.email).toBe(1);
    expect(out.total).toBe(1);
  });

  it('hides a web link, keeping sentence punctuation', () => {
    const out = redactText('See https://example.com/page, and www.test.org.');
    expect(out.text).toBe('See [URL], and [URL].');
    expect(out.counts.url).toBe(2);
  });

  it('hides a valid IPv4 address but not a bad one', () => {
    const out = redactText('Server 192.168.1.10 and 999.999.999.999 here.');
    expect(out.text).toBe('Server [IP] and 999.999.999.999 here.');
    expect(out.counts.ip).toBe(1);
  });

  it('hides card-like runs of 13 to 19 digits', () => {
    const out = redactText('Card 4111111111111111 and 378282246310005 ok.');
    expect(out.text).toBe('Card [CARD] and [CARD] ok.');
    expect(out.counts.card).toBe(2);
  });

  it('hides a spaced card number as one item', () => {
    const out = redactText('Card 4111 1111 1111 1111 charged.');
    expect(out.text).toBe('Card [CARD] charged.');
    expect(out.counts.card).toBe(1);
  });

  it('hides formatted phone numbers', () => {
    const out = redactText('Call +44 20 7946 0958 or (555) 123-4567.');
    expect(out.text).toBe('Call [PHONE] or [PHONE].');
    expect(out.counts.phone).toBe(2);
  });

  it('hides a Bangladeshi mobile number', () => {
    const out = redactText('ফোন 01712-345678 নম্বরে।');
    expect(out.text).toBe('ফোন [PHONE] নম্বরে।');
    expect(out.counts.phone).toBe(1);
  });

  it('leaves order numbers and dates alone', () => {
    const out = redactText('Order 1234567 on 2026-12-06, ref 12345.');
    expect(out.text).toBe('Order 1234567 on 2026-12-06, ref 12345.');
    expect(out.total).toBe(0);
  });

  it('leaves a space-separated date alone', () => {
    const out = redactText('Meeting on 2026 12 06 at noon.');
    expect(out.text).toBe('Meeting on 2026 12 06 at noon.');
    expect(out.total).toBe(0);
  });

  it('does not read a card number as a phone number', () => {
    const out = redactText('4111111111111111');
    expect(out.text).toBe('[CARD]');
    expect(out.counts.phone).toBe(0);
  });
});

describe('redactText styles', () => {
  const text = 'Mail ana@example.com, call +44 20 7946 0958.';

  it('uses per-kind labels by default', () => {
    expect(redactText(text).text).toBe('Mail [EMAIL], call [PHONE].');
  });

  it('uses one [REDACTED] label in redacted style', () => {
    expect(redactText(text, { style: 'redacted' }).text).toBe('Mail [REDACTED], call [REDACTED].');
  });

  it('uses solid blocks that keep the original length', () => {
    const out = redactText(text, { style: 'block' });
    expect(out.text).toBe(`Mail ${'█'.repeat(15)}, call ${'█'.repeat(16)}.`);
    expect(out.text.length).toBe(text.length);
  });
});

describe('redactText toggles', () => {
  it('only hides the ticked kinds', () => {
    const text = 'ana@example.com and 192.168.0.1';
    const out = redactText(text, { emails: true, ips: false });
    expect(out.text).toBe('[EMAIL] and 192.168.0.1');
    expect(out.counts).toEqual({ email: 1, phone: 0, card: 0, ip: 0, url: 0 });
  });

  it('hides nothing when everything is off', () => {
    const out = redactText('ana@example.com', { emails: false, phones: false, cards: false, ips: false, urls: false });
    expect(out.text).toBe('ana@example.com');
    expect(out.total).toBe(0);
  });
});

describe('hasSensitiveData', () => {
  it('detects and clears', () => {
    expect(hasSensitiveData('no secrets here')).toBe(false);
    expect(hasSensitiveData('call 01712345678')).toBe(true);
  });
});
