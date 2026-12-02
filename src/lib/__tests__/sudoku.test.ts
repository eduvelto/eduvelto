// Sudoku — generation + solving tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  countSudokuSolutions,
  formatSudokuTime,
  generateSudoku,
  generateSolvedSudoku,
  isSudokuSolved,
  isValidSudokuPlacement,
  mulberry32,
  solveSudoku,
  sudokuDifficultyLabel,
  sudokuGivens,
  SUDOKU_GIVENS,
  type SudokuGrid,
} from '../sudoku';

// A known medium puzzle (from the classic example set) and its solution.
const KNOWN_PUZZLE: SudokuGrid = [
  5, 3, 0, 0, 7, 0, 0, 0, 0,
  6, 0, 0, 1, 9, 5, 0, 0, 0,
  0, 9, 8, 0, 0, 0, 0, 6, 0,
  8, 0, 0, 0, 6, 0, 0, 0, 3,
  4, 0, 0, 8, 0, 3, 0, 0, 1,
  7, 0, 0, 0, 2, 0, 0, 0, 6,
  0, 6, 0, 0, 0, 0, 2, 8, 0,
  0, 0, 0, 4, 1, 9, 0, 0, 5,
  0, 0, 0, 0, 8, 0, 0, 7, 9,
];
const KNOWN_SOLUTION: SudokuGrid = [
  5, 3, 4, 6, 7, 8, 9, 1, 2,
  6, 7, 2, 1, 9, 5, 3, 4, 8,
  1, 9, 8, 3, 4, 2, 5, 6, 7,
  8, 5, 9, 7, 6, 1, 4, 2, 3,
  4, 2, 6, 8, 5, 3, 7, 9, 1,
  7, 1, 3, 9, 2, 4, 8, 5, 6,
  9, 6, 1, 5, 3, 7, 2, 8, 4,
  2, 8, 7, 4, 1, 9, 6, 3, 5,
  3, 4, 5, 2, 8, 6, 1, 7, 9,
];

describe('solveSudoku / countSudokuSolutions', () => {
  it('solves a known puzzle to the known solution', () => {
    expect(solveSudoku(KNOWN_PUZZLE, mulberry32(1))).toEqual(KNOWN_SOLUTION);
  });

  it('counts exactly one solution for the known puzzle, many for empty', () => {
    expect(countSudokuSolutions(KNOWN_PUZZLE, 2)).toBe(1);
    expect(countSudokuSolutions(new Array(81).fill(0), 2)).toBe(2);
  });

  it('returns null for a contradictory grid', () => {
    const bad = [...KNOWN_SOLUTION];
    bad[0] = 6; // row 0 already has a 6 at index 3
    expect(solveSudoku(bad)).toBeNull();
  });
});

describe('isValidSudokuPlacement / isSudokuSolved', () => {
  it('rejects values already in the row, column or box', () => {
    expect(isValidSudokuPlacement(KNOWN_PUZZLE, 2, 4)).toBe(true); // the real answer
    expect(isValidSudokuPlacement(KNOWN_PUZZLE, 2, 5)).toBe(false); // 5 in row 0
    expect(isValidSudokuPlacement(KNOWN_PUZZLE, 2, 3)).toBe(false); // 3 in row 0
    expect(isValidSudokuPlacement(KNOWN_PUZZLE, 2, 6)).toBe(false); // 6 in column 2 (row 3)
    expect(isValidSudokuPlacement(KNOWN_PUZZLE, 2, 0)).toBe(false);
    expect(isValidSudokuPlacement(KNOWN_PUZZLE, 2, 10)).toBe(false);
  });

  it('recognises a solved grid and rejects anything else', () => {
    expect(isSudokuSolved(KNOWN_SOLUTION, KNOWN_SOLUTION)).toBe(true);
    expect(isSudokuSolved(KNOWN_PUZZLE, KNOWN_SOLUTION)).toBe(false);
    const almost = [...KNOWN_SOLUTION];
    almost[80] = 8;
    expect(isSudokuSolved(almost, KNOWN_SOLUTION)).toBe(false);
  });
});

describe('generateSudoku', () => {
  it('generates a full valid solution', () => {
    const solved = generateSolvedSudoku(mulberry32(7));
    expect(solved).toHaveLength(81);
    expect(solved.every((v) => v >= 1 && v <= 9)).toBe(true);
    expect(countSudokuSolutions(solved, 2)).toBe(1);
    expect(isSudokuSolved(solved, solved)).toBe(true);
  });

  it.each(['easy', 'medium', 'hard'] as const)(
    'generates a unique-solution %s puzzle at the target givens',
    (difficulty) => {
      const { puzzle, solution, givens } = generateSudoku(difficulty, mulberry32(42));
      expect(givens).toBeGreaterThanOrEqual(SUDOKU_GIVENS[difficulty]);
      expect(givens).toBeLessThanOrEqual(SUDOKU_GIVENS[difficulty] + 10);
      expect(sudokuGivens(puzzle)).toBe(givens);
      // Givens agree with the solution; blanks are really blank.
      for (let i = 0; i < 81; i++) {
        if (puzzle[i] !== 0) expect(puzzle[i]).toBe(solution[i]);
      }
      expect(countSudokuSolutions(puzzle, 2)).toBe(1);
      expect(solveSudoku(puzzle, mulberry32(3))).toEqual(solution);
    },
  );

  it('is deterministic for a fixed seed', () => {
    const a = generateSudoku('medium', mulberry32(99));
    const b = generateSudoku('medium', mulberry32(99));
    expect(a.puzzle).toEqual(b.puzzle);
    expect(a.solution).toEqual(b.solution);
  });
});

describe('sudoku labels and time format', () => {
  it('labels difficulties in both languages', () => {
    expect(sudokuDifficultyLabel('easy', 'bn')).toBe('সহজ');
    expect(sudokuDifficultyLabel('hard', 'en')).toBe('Hard');
  });

  it('formats mm:ss with Bangla digits in Bangla', () => {
    expect(formatSudokuTime(0, 'en')).toBe('00:00');
    expect(formatSudokuTime(65, 'en')).toBe('01:05');
    expect(formatSudokuTime(65, 'bn')).toBe('০১:০৫');
    expect(formatSudokuTime(599, 'bn')).toBe('০৯:৫৯');
  });
});
