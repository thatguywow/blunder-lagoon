// Short wooden taps, made on the spot.
import { prefs } from './settings.js';

let audio = null;
function tap(freq, at0 = 0, level = .5, len = .07) {
  const t = audio.currentTime + at0, o = audio.createOscillator(), g = audio.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .45, t + len);
  g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
}
export function sound(kind) {
  if (!prefs.sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') return void audio.resume();
    if (kind === 'move') tap(330);
    else if (kind === 'capture') { tap(520, 0, .6, .05); tap(240, .03, .5); }
    else if (kind === 'castle') { tap(330); tap(330, .1); }
    else if (kind === 'check') { tap(330); tap(880, .05, .35, .12); }
    else if (kind === 'premove') tap(700, 0, .2, .04);
    else if (kind === 'bad') tap(140, 0, .4, .12);
    else if (kind === 'end') { tap(520, 0, .4, .2); tap(390, .16, .4, .3); }
  } catch { /* no audio device */ }
}
export const moveSound = (san) => sound(/[+#]/.test(san) ? 'check' : san.includes('x') ? 'capture' : san.startsWith('O') ? 'castle' : 'move');
