// Eduvelto — Chmod calculator tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CHMOD_MODE,
  allowedActions,
  chmodCommand,
  digitToPermBits,
  modeToOctal,
  modeToRwx,
  parseOctal,
  permBitsToDigit,
  setSpecialBits,
  type ChmodMode,
} from '../../tools/chmodCalculator';

function mode(octal: string): ChmodMode {
  const parsed = parseOctal(octal);
  if (!parsed) throw new Error(`bad fixture octal: ${octal}`);
  return parsed;
}

describe('chmodCalculator', () => {
  it('converts permission bits to digits (4/2/1)', () => {
    expect(permBitsToDigit({ read: true, write: true, execute: true })).toBe(7);
    expect(permBitsToDigit({ read: true, write: true, execute: false })).toBe(6);
    expect(permBitsToDigit({ read: true, write: false, execute: true })).toBe(5);
    expect(permBitsToDigit({ read: false, write: false, execute: false })).toBe(0);
  });

  it('converts digits back to bits', () => {
    expect(digitToPermBits(7)).toEqual({ read: true, write: true, execute: true });
    expect(digitToPermBits(5)).toEqual({ read: true, write: false, execute: true });
    expect(digitToPermBits(0)).toEqual({ read: false, write: false, execute: false });
  });

  it('builds the octal number, 3 digits or 4 with a special bit', () => {
    expect(modeToOctal(mode('644'))).toBe('644');
    expect(modeToOctal(mode('755'))).toBe('755');
    expect(modeToOctal(mode('4755'))).toBe('4755');
    expect(modeToOctal(mode('1777'))).toBe('1777');
    expect(modeToOctal(mode('000'))).toBe('000');
  });

  it('parses 3-digit, 4-digit and leading-zero octal', () => {
    expect(parseOctal('755')?.owner).toEqual({ read: true, write: true, execute: true });
    expect(parseOctal('0644')).not.toBeNull();
    expect(parseOctal('0644')?.group).toEqual({ read: true, write: false, execute: false });
    expect(parseOctal('2755')?.setgid).toBe(true);
    expect(parseOctal('2755')?.setuid).toBe(false);
  });

  it('rejects invalid octal', () => {
    expect(parseOctal('888')).toBeNull();
    expect(parseOctal('75')).toBeNull();
    expect(parseOctal('75555')).toBeNull();
    expect(parseOctal('abc')).toBeNull();
    expect(parseOctal('')).toBeNull();
    expect(parseOctal('77 5')).toBeNull();
  });

  it('builds the rwx form', () => {
    expect(modeToRwx(mode('644'))).toBe('rw-r--r--');
    expect(modeToRwx(mode('755'))).toBe('rwxr-xr-x');
    expect(modeToRwx(mode('777'))).toBe('rwxrwxrwx');
    expect(modeToRwx(mode('000'))).toBe('---------');
  });

  it('shows setuid/setgid/sticky as s/t, and S/T when execute is missing', () => {
    expect(modeToRwx(mode('4755'))).toBe('rwsr-xr-x');
    expect(modeToRwx(mode('2755'))).toBe('rwxr-sr-x');
    expect(modeToRwx(mode('1755'))).toBe('rwxr-xr-t');
    expect(modeToRwx(mode('4644'))).toBe('rwSr--r--');
    expect(modeToRwx(mode('1644'))).toBe('rw-r--r-T');
  });

  it('builds the ready command', () => {
    expect(chmodCommand(mode('644'))).toBe('chmod 644 filename');
    expect(chmodCommand(mode('755'), 'deploy.sh')).toBe('chmod 755 deploy.sh');
  });

  it('lists the allowed actions per class', () => {
    expect(allowedActions(mode('640').owner)).toEqual(['read', 'write']);
    expect(allowedActions(mode('640').group)).toEqual(['read']);
    expect(allowedActions(mode('640').others)).toEqual([]);
  });

  it('lists the set special bits', () => {
    expect(setSpecialBits(mode('644'))).toEqual([]);
    expect(setSpecialBits(mode('6755'))).toEqual(['setuid', 'setgid']);
    expect(setSpecialBits(mode('1777'))).toEqual(['sticky']);
  });

  it('defaults to 644, the usual file setting', () => {
    expect(modeToOctal(DEFAULT_CHMOD_MODE)).toBe('644');
    expect(modeToRwx(DEFAULT_CHMOD_MODE)).toBe('rw-r--r--');
  });
});
