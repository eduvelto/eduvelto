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

  const members = input.members.map((member) => {
    const mealCost = member.meals * mealRate;
    const totalCost = mealCost + sharedSharePerMember;
    return {
      name: member.name,
      meals: member.meals,
      deposit: member.deposit,
      mealCost,
      sharedShare: sharedSharePerMember,
      totalCost,
      balance: member.deposit - totalCost,
    };
  });

  return { totalMeals, totalDeposit, mealRate, sharedSharePerMember, members };
}
