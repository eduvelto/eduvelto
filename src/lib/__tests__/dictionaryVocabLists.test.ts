// Eduvelto — vocabulary store list helpers (30 Nov 2026).
//
// Favourite / Difficult are custom lists on the existing VocabCard
// model — no schema change. These tests pin add/remove list behaviour
// and the learned toggle the word card relies on.

import { describe, expect, it } from 'vitest';
import {
  addVocabToList,
  emptyVocabStore,
  loadLocalVocabStore,
  removeVocabFromList,
  removeVocabWord,
  saveVocabWord,
  toggleVocabLearned,
} from '../dictionaryVocab';

describe('dictionaryVocab lists (favourite / difficult)', () => {
  it('favourite is a list add/remove round-trip', () => {
    let store = emptyVocabStore();
    store = saveVocabWord(store, 'time');
    store = addVocabToList(store, 'time', 'favourites');
    expect(store.cards.time.lists).toContain('favourites');
    expect(store.lists).toContain('favourites');
    store = removeVocabFromList(store, 'time', 'favourites');
    expect(store.cards.time.lists).not.toContain('favourites');
    expect(store.cards.time).toBeDefined();
  });

  it('removing a word removes its lists with it', () => {
    let store = emptyVocabStore();
    store = saveVocabWord(store, 'time');
    store = addVocabToList(store, 'time', 'difficult');
    store = removeVocabWord(store, 'time');
    expect(store.cards.time).toBeUndefined();
  });

  it('learned toggles both ways', () => {
    let store = emptyVocabStore();
    store = saveVocabWord(store, 'time');
    expect(store.cards.time.learned).toBe(false);
    store = toggleVocabLearned(store, 'time');
    expect(store.cards.time.learned).toBe(true);
    store = toggleVocabLearned(store, 'time');
    expect(store.cards.time.learned).toBe(false);
  });

  it('local store loads empty without a window', () => {
    expect(loadLocalVocabStore().cards).toEqual({});
  });
});
