/**
 * Attendance Calculator — pure logic.
 * Target default 75% (the usual minimum); the user can change it.
 * Pure functions only: no network, no storage, no DOM.
 */

export interface AttendanceResult {
  attended: number;
  total: number;
  percentage: number;
  /** Consecutive future classes to attend to reach the target. */
  classesNeeded: number;
  /** Future classes that may be missed while staying at/above target. */
  classesCanMiss: number;
  target: number;
}

/**
 * Hand-check: 60/80 = 75%, target 75 -> needed 0, can miss 0.
 * 70/100 = 70%, target 75 -> needed (0.75*100-70)/0.25 = 20 classes.
 */
export function calculateAttendance(attended: number, total: number, target: number = 75): AttendanceResult {
  if (!Number.isInteger(attended) || attended < 0) throw new Error('Attended classes must be 0 or more');
  if (!Number.isInteger(total) || total <= 0) throw new Error('Total classes must be more than 0');
  if (total > 1_000_000) throw new Error('Total classes is too large');
  if (attended > total) throw new Error('Attended classes cannot exceed total classes');
  if (!Number.isFinite(target) || target <= 0 || target >= 100) throw new Error('Target must be above 0 and below 100');
  const percentage = Math.round((attended / total) * 1000) / 10;
  const p = target / 100;
  // Compare the exact ratio, not the rounded display percentage:
  // 1499/2000 = 74.95% displays as 75.0 but is still below a 75 target.
  const exact = attended / total;
  // Float guard (depth-5, 17 Dec 2026): target 80, 0/1 gave
  // (0.8 - 0) / 0.2 = 4.000000000000001, so ceil said 5 classes when
  // 4 already reaches 4/5 = 80%. Nudge by an epsilon, then verify by
  // direct ratio so the answer is always the true minimum/maximum.
  let classesNeeded = exact >= p ? 0 : Math.max(0, Math.ceil((p * total - attended) / (1 - p) - 1e-9));
  while (classesNeeded > 0 && (attended + classesNeeded - 1) / (total + classesNeeded - 1) >= p) classesNeeded -= 1;
  while ((attended + classesNeeded) / (total + classesNeeded) < p) classesNeeded += 1;
  let classesCanMiss = exact < p ? 0 : Math.max(0, Math.floor(attended / p - total + 1e-9));
  while (classesCanMiss > 0 && attended / (total + classesCanMiss) < p) classesCanMiss -= 1;
  while (attended / (total + classesCanMiss + 1) >= p) classesCanMiss += 1;
  return { attended, total, percentage, classesNeeded, classesCanMiss, target };
}
