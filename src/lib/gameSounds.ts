// Shared Web Audio sounds for the Eduvelto games (2 Dec 2026).
//
// Blueprint rule (turn 8): sound via Web Audio API (AudioContext
// beeps) — NO mp3 files. Every helper is a no-op outside the
// browser (prerender / tests) and never throws: a failed context
// just means silence. Sounds only ever play from a user gesture
// (tap / click / keypress), so autoplay policy is satisfied.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** One sine/triangle beep. `when` is a delay in seconds from now. */
export function playTone(
  freq: number,
  dur = 0.08,
  type: OscillatorType = 'sine',
  vol = 0.1,
  when = 0,
): void {
  const ac = audio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Silence on any audio failure.
  }
}

/** UI tap / card flip. */
export function playClick(): void {
  playTone(700, 0.05, 'sine', 0.08);
}

/** Correct pick / successful merge — pitch climbs with `step`. */
export function playSuccess(step = 0): void {
  const base = 660 * Math.pow(1.059, Math.min(step, 12));
  playTone(base, 0.09, 'sine', 0.12);
  playTone(base * 1.5, 0.12, 'sine', 0.1, 0.07);
}

/** Wrong pick / rule broken. */
export function playError(): void {
  playTone(220, 0.15, 'sawtooth', 0.06);
}

/** Game over — short descending line. */
export function playGameOver(): void {
  playTone(400, 0.12, 'triangle', 0.1);
  playTone(300, 0.12, 'triangle', 0.1, 0.1);
  playTone(200, 0.2, 'triangle', 0.1, 0.2);
}

/** Win fanfare. */
export function playWin(): void {
  playTone(523, 0.12, 'sine', 0.12);
  playTone(659, 0.12, 'sine', 0.12, 0.1);
  playTone(784, 0.12, 'sine', 0.12, 0.2);
  playTone(1047, 0.22, 'sine', 0.12, 0.3);
}
