// Store product IDs + BDT prices, split from lib/store.ts so the
// homepage can show real prices without downloading the full store
// catalogue + checkout code in the entry bundle (PageSpeed, 16 Dec 2026).
// lib/store.ts re-exports both names; this file is the single source.

export type StoreProductId = 'p3' | 'p5' | 'p7' | 'p8' | 'p9' | 'p10' | 'p11' | 'p12' | 'p13' | 'p14' | 'p15' | 'p16' | 'p17' | 'p18' | 'p19' | 'p20' | 'p21' | 'p22' | 'p23' | 'p24' | 'p25' | 'p26' | 'p27' | 'p28' | 'p29' | 'p30' | 'p31' | 'p32' | 'p33' | 'p34' | 'p35' | 'p36' | 'p37' | 'p38' | 'p39' | 'p40' | 'p41' | 'p42' | 'p43' | 'p44' | 'p45' | 'p46' | 'p47' | 'p48' | 'p49' | 'p50' | 'p51' | 'p52';

/** BDT prices — owner's 70%-off local model (29 Nov 2026). These
 *  are the MAIN prices on the store; the USD/Gumroad price is only
 *  the secondary international option. */
export const STORE_BDT: Record<StoreProductId, number> = {
  p3: 149,
  p5: 79,
  p7: 49,
  p8: 49,
  p9: 90,
  p10: 150,
  p11: 90,
  p12: 150,
  p13: 150,
  p14: 150,
  p15: 150,
  p16: 150,
  p17: 150,
  p18: 150,
  p19: 150,
  p20: 150,
  p21: 150,
  p22: 150,
  p23: 150,
  p24: 150,
  p25: 150,
  p26: 150,
  p27: 150,
  p28: 150,
  p29: 150,
  p30: 150,
  p31: 150,
  p32: 150,
  p33: 150,
  p34: 399,
  p35: 150,
  p36: 150,
  p37: 150,
  p38: 150,
  p39: 150,
  p40: 150,
  p41: 150,
  p42: 150,
  p43: 150,
  p44: 150,
  p45: 150,
  p46: 150,
  p47: 150,
  p48: 150,
  p49: 150,
  p50: 150,
  p51: 150,
  p52: 150,
};
