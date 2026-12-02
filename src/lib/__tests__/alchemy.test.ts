import { describe, it, expect } from 'vitest';
import {
  ALCHEMY_RECIPES,
  ALCHEMY_START,
  ALCHEMY_TOTAL,
  cleanAlchemyName,
  combineAlchemy,
  alchemyShareText,
} from '../alchemy';

describe('ALCHEMY_RECIPES (AI code, verbatim)', () => {
  it('contains exactly the 62 entries shown in the code', () => {
    expect(Object.keys(ALCHEMY_RECIPES)).toHaveLength(62);
  });

  it('starts from the 4 base elements', () => {
    expect(ALCHEMY_START).toEqual(['💧 Water', '🔥 Fire', '🌍 Earth', '💨 Wind']);
  });

  it('keeps the code counter at 65 (discrepancy replicated, not fixed)', () => {
    expect(ALCHEMY_TOTAL).toBe(65);
  });

  it('combines Water+Fire into Steam, either order', () => {
    expect(combineAlchemy('💧 Water', '🔥 Fire')).toBe('💨 Steam');
    expect(combineAlchemy('🔥 Fire', '💧 Water')).toBe('💨 Steam');
  });

  it('makes Life two ways, exactly as written', () => {
    expect(combineAlchemy('🌊 Ocean', '🌱 Plant')).toBe('🧬 Life');
    expect(combineAlchemy('🌱 Plant', '💩 Mud')).toBe('🧬 Life');
  });

  it('chains to the end of the tree (Empire → Civilization, Family+Home → Happiness)', () => {
    expect(combineAlchemy('🏙️ City', '🏙️ City')).toBe('🌍 Empire');
    expect(combineAlchemy('🌍 Empire', '🧠 Knowledge')).toBe('👑 Civilization');
    expect(combineAlchemy('👨‍👩‍👧 Family', '🏡 Home')).toBe('😊 Happiness');
    expect(combineAlchemy('💻 Computer', '🧠 Knowledge')).toBe('🤖 AI');
  });

  it('returns null for a combination with no recipe', () => {
    expect(combineAlchemy('💧 Water', '🌍 Empire')).toBeNull();
    expect(combineAlchemy('🧬 Life', '🧬 Life')).toBeNull();
  });
});

describe('cleanAlchemyName', () => {
  it('strips the leading emoji and trims', () => {
    expect(cleanAlchemyName('💧 Water')).toBe('Water');
    expect(cleanAlchemyName('👨‍👩‍👧 Family')).toBe('Family');
    expect(cleanAlchemyName('🧬 Life')).toBe('Life');
    expect(cleanAlchemyName('Water')).toBe('Water');
  });
});

describe('alchemyShareText', () => {
  it('carries the count out of 65 and the game link', () => {
    const text = alchemyShareText(12, '💨 Steam', 'en');
    expect(text).toContain('12 out of 65');
    expect(text).toContain('games/infinite-alchemy');
  });
});
