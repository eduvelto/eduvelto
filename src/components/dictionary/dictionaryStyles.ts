// Eduvelto — World Dictionary shared styles (deep green + gold).
//
// Inline-style constants shared by the dictionary tab pages so the
// product keeps one identity without touching any global stylesheet.

import type { CSSProperties } from 'react';
import { DICTIONARY_BRAND } from '../../lib/dictionaryWorld';

export const dictCardStyle: CSSProperties = {
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--card)',
  border: `1px solid ${DICTIONARY_BRAND.gold}55`,
  boxShadow: 'var(--shadow-sm)',
  marginBottom: 16,
};

export const dictHeroStyle: CSSProperties = {
  padding: '20px 16px',
  borderRadius: 12,
  background: `linear-gradient(135deg, ${DICTIONARY_BRAND.green} 0%, ${DICTIONARY_BRAND.greenDark} 100%)`,
  color: '#ffffff',
  marginBottom: 16,
};

export const dictInputStyle: CSSProperties = {
  width: '100%',
  minHeight: 48,
  padding: '12px 14px',
  borderRadius: 10,
  border: `1px solid ${DICTIONARY_BRAND.gold}`,
  fontSize: 16,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

export const dictButtonPrimaryStyle: CSSProperties = {
  minHeight: 44,
  padding: '10px 18px',
  borderRadius: 10,
  border: 'none',
  background: DICTIONARY_BRAND.green,
  color: '#ffffff',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
};

export const dictButtonGoldStyle: CSSProperties = {
  minHeight: 44,
  padding: '10px 18px',
  borderRadius: 10,
  border: `1px solid ${DICTIONARY_BRAND.gold}`,
  background: DICTIONARY_BRAND.goldSoft,
  color: DICTIONARY_BRAND.greenDark,
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
};

export const dictButtonGhostStyle: CSSProperties = {
  minHeight: 40,
  padding: '8px 14px',
  borderRadius: 999,
  border: '1px solid var(--line)',
  background: 'var(--card)',
  color: 'var(--heading)',
  fontSize: 14,
  cursor: 'pointer',
};

export const dictMutedStyle: CSSProperties = {
  fontSize: 13,
  color: 'var(--muted)',
  lineHeight: 1.6,
};

export const dictChipStyle: CSSProperties = {
  display: 'inline-block',
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid var(--line)',
  background: 'var(--card)',
  fontSize: 14,
  textDecoration: 'none',
};
