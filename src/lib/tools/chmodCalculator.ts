// Eduvelto — Chmod calculator logic (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Turns Unix read/write/execute permissions for owner, group and others
// into the octal number and the rwx form used by chmod, or reads a
// number such as 755 back into plain words. Setuid, setgid and the
// sticky bit are covered. Pure logic, unit-testable in Node.

export interface PermBits {
  read: boolean;
  write: boolean;
  execute: boolean;
}

export interface ChmodMode {
  owner: PermBits;
  group: PermBits;
  others: PermBits;
  setuid: boolean;
  setgid: boolean;
  sticky: boolean;
}

export const EMPTY_PERM_BITS: PermBits = { read: false, write: false, execute: false };

/** The usual setting for a file: owner read+write, everyone else read only. */
export const DEFAULT_CHMOD_MODE: ChmodMode = {
  owner: { read: true, write: true, execute: false },
  group: { read: true, write: false, execute: false },
  others: { read: true, write: false, execute: false },
  setuid: false,
  setgid: false,
  sticky: false,
};

export function permBitsToDigit(bits: PermBits): number {
  return (bits.read ? 4 : 0) + (bits.write ? 2 : 0) + (bits.execute ? 1 : 0);
}

export function digitToPermBits(digit: number): PermBits {
  return {
    read: (digit & 4) !== 0,
    write: (digit & 2) !== 0,
    execute: (digit & 1) !== 0,
  };
}

function specialDigit(mode: ChmodMode): number {
  return (mode.setuid ? 4 : 0) + (mode.setgid ? 2 : 0) + (mode.sticky ? 1 : 0);
}

/** Octal string: 3 digits, or 4 when a special bit is set (e.g. "4755"). */
export function modeToOctal(mode: ChmodMode): string {
  const special = specialDigit(mode);
  const body = `${permBitsToDigit(mode.owner)}${permBitsToDigit(mode.group)}${permBitsToDigit(mode.others)}`;
  return special > 0 ? `${special}${body}` : body;
}

/**
 * Parse an octal permission number: "755", "0644", "4755". Accepts 3 or 4
 * digits, each 0–7, with an optional leading zero. Returns null for
 * anything else (letters, 8/9, wrong length, empty).
 */
export function parseOctal(input: string): ChmodMode | null {
  const text = input
    .trim()
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/^0[oO]/, '')
    .replace(/^0+(?=\d{3}$)/, '');
  if (!/^[0-7]{3}$/.test(text) && !/^[0-7]{4}$/.test(text)) return null;
  const digits = text.split('').map((d) => Number(d));
  const special = digits.length === 4 ? digits[0] : 0;
  const [owner, group, others] = digits.length === 4 ? digits.slice(1) : digits;
  return {
    owner: digitToPermBits(owner),
    group: digitToPermBits(group),
    others: digitToPermBits(others),
    setuid: (special & 4) !== 0,
    setgid: (special & 2) !== 0,
    sticky: (special & 1) !== 0,
  };
}

/**
 * rwx form, e.g. "rwxr-xr-x". A special bit with execute shows as s/t;
 * a special bit without execute shows as capital S/T — usually a mistake.
 */
export function modeToRwx(mode: ChmodMode): string {
  const part = (bits: PermBits, special: boolean, lower: string): string => {
    const r = bits.read ? 'r' : '-';
    const w = bits.write ? 'w' : '-';
    const x = bits.execute ? (special ? lower : 'x') : special ? lower.toUpperCase() : '-';
    return `${r}${w}${x}`;
  };
  return (
    part(mode.owner, mode.setuid, 's') +
    part(mode.group, mode.setgid, 's') +
    part(mode.others, mode.sticky, 't')
  );
}

/** Ready command, e.g. "chmod 644 filename". */
export function chmodCommand(mode: ChmodMode, filename = 'filename'): string {
  const name = filename.trim() || 'filename';
  // Quote names with spaces/shell characters so the copied command
  // cannot run anything beyond the chmod itself.
  const safe = /^[A-Za-z0-9_@%+=:,./-]+$/.test(name)
    ? name
    : `'${name.replace(/'/g, `'\\''`)}'`;
  // Quoting does not stop option parsing: a name like -rf would still
  // be read as flags, so dash-leading names need the -- separator.
  const separator = name.startsWith('-') ? '-- ' : '';
  return `chmod ${modeToOctal(mode)} ${separator}${safe}`;
}

export type PermAction = 'read' | 'write' | 'execute';

/** The actions one class (owner/group/others) is allowed, in rwx order. */
export function allowedActions(bits: PermBits): PermAction[] {
  const actions: PermAction[] = [];
  if (bits.read) actions.push('read');
  if (bits.write) actions.push('write');
  if (bits.execute) actions.push('execute');
  return actions;
}

export type SpecialBit = 'setuid' | 'setgid' | 'sticky';

/** Which special bits are set, in setuid/setgid/sticky order. */
export function setSpecialBits(mode: ChmodMode): SpecialBit[] {
  const bits: SpecialBit[] = [];
  if (mode.setuid) bits.push('setuid');
  if (mode.setgid) bits.push('setgid');
  if (mode.sticky) bits.push('sticky');
  return bits;
}
