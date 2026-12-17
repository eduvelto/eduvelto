// Eduvelto — Mess Meal Rate Calculator (slug: mess-meal-rate-calculator).
//
// The monthly mess/hostel meal account used by students across
// Bangladesh: the meal rate is the month's total bazar (grocery)
// cost divided by the total number of meals eaten. Each member
// then owes meals × rate, plus an equal share of any shared fixed
// cost (cook's salary, gas, water), settled against the deposit
// (joma) they already paid. Pure calculation, nothing stored.

export interface MessMemberInput {
  name: string;
  /** Meals eaten in the month (half meals allowed, e.g. 42.5). */
  meals: number;
  /** Deposit already paid (joma), in taka. */
  deposit: number;
}

export interface MessMealInput {
  /** Total bazar (grocery) cost for the month, in taka. */
  bazarCost: number;
  /** Shared fixed cost split equally (cook, gas, water…), in taka. */
  sharedCost: number;
  members: MessMemberInput[];
}

export interface MessMemberResult {
  name: string;
  meals: number;
  deposit: number;
  mealCost: number;
  sharedShare: number;
  totalCost: number;
  /** deposit − totalCost: positive = refund back, negative = still due. */
  balance: number;
}

export interface MessMealResult {
  totalMeals: number;
  totalDeposit: number;
  mealRate: number;
  sharedSharePerMember: number;
  members: MessMemberResult[];
}

function check(name: string, value: number, max: number): void {
  if (!Number.isFinite(value) || value < 0 || value > max) {
    throw new Error(`${name} out of range`);
  }
}

export function calculateMessMeal(input: MessMealInput): MessMealResult {
  check('bazarCost', input.bazarCost, 100_000_000);
  check('sharedCost', input.sharedCost, 100_000_000);
  if (!Array.isArray(input.members) || input.members.length === 0) {
    throw new Error('at least one member required');
  }
  if (input.members.length > 200) throw new Error('too many members');

  let totalMeals = 0;
  let totalDeposit = 0;
  for (const member of input.members) {
    check('meals', member.meals, 1000);
    check('deposit', member.deposit, 100_000_000);
    totalMeals += member.meals;
    totalDeposit += member.deposit;
  }
  if (totalMeals <= 0) throw new Error('total meals must be above zero');

  const mealRate = input.bazarCost / totalMeals;
  const sharedSharePerMember = input.sharedCost / input.members.length;

  // Paisa-exact allocation (largest remainder): each member's meal
  // cost and shared share are whole paisa and sum EXACTLY to the
  // bazar / shared totals, so rounded figures in the account can
  // never add up to more (or less) than the real money.
  const allocate = (total: number, weights: number[], rotate = 0): number[] => {
    const totalPaisa = Math.round(total * 100);
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const raw = weights.map((w) => (weightSum > 0 ? (totalPaisa * w) / weightSum : 0));
    const base = raw.map((r) => Math.floor(r));
    let left = totalPaisa - base.reduce((a, b) => a + b, 0);
    const order = raw
      .map((r, i) => ({ i, frac: r - Math.floor(r) }))
      .sort((a, b) => b.frac - a.frac || ((a.i - rotate + weights.length) % weights.length) - ((b.i - rotate + weights.length) % weights.length));
    for (const { i } of order) {
      if (left <= 0) break;
      base[i] += 1;
      left -= 1;
    }
    return base.map((p) => p / 100);
  };
  const mealCosts = allocate(input.bazarCost, input.members.map((m) => m.meals));
  const sharedShares = allocate(input.sharedCost, input.members.map(() => 1), 1);

  const members = input.members.map((member, i) => {
    const mealCost = mealCosts[i];
    const sharedShare = sharedShares[i];
    const totalCost = Math.round((mealCost + sharedShare) * 100) / 100;
    return {
      name: member.name,
      meals: member.meals,
      deposit: member.deposit,
      mealCost,
      sharedShare,
      totalCost,
      balance: Math.round((member.deposit - totalCost) * 100) / 100,
    };
  });

  return { totalMeals, totalDeposit, mealRate, sharedSharePerMember, members };
}
