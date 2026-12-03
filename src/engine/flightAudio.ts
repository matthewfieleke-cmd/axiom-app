/**
 * Procedural Web Audio synthesizer for Odyssey's 2-second bird flight transition:
 * - Soft folded-paper wingbeats on takeoff & dive
 * - Airy band-passed tunnel wind whoosh during the swirling POV vortex
 * - Delicate crystalline two-note chime when the tern settles into the top-right perch
 *
 * 100% procedural (zero external audio downloads, works offline in installed PWAs).
 */

const MUTE_STORAGE_KEY = 'odyssey_flight_sound_muted';

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

export function loadFlightSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveFlightSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore private-mode storage quota errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
    cachedNoiseBuffer = null;
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 2.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Warm pink-tinted noise for organic paper & wind texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.16));
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Must be called synchronously inside a user tap/click event handler so iOS Safari
 * unlocks Web Audio cleanly before the flight sound schedule begins.
 */
export function unlockFlightAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

/**
 * Schedules the prolonged 5.4-second procedural first-person POV flight audio timeline.
 * Returns a cancel function that fades out immediately if navigation aborts.
 */
export function playFlightAudioSequence(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.01;
  const durSec = durationMs / 1000;
  const master = ctx.createGain();
  master.gain.setValueAtTime(1.0, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // 1. Phase 1 (0.00 - 0.21): Deliberate sculptural wingbeats on lift-off & dive toward card
  const flutterFractions = [0.02, 0.09, 0.165];
  flutterFractions.forEach((frac, idx) => {
    const start = now + durSec * frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.85;
    filter.frequency.setValueAtTime(980 - idx * 110, start);
    filter.frequency.exponentialRampToValueAtTime(320, start + 0.28);

    const env = ctx.createGain();
    const peak = idx === 1 ? 0.12 : 0.092;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, idx * 0.24, 0.32);
    src.stop(start + 0.32);
    activeNodes.push(src);
  });

  // 2. Phase 2 -> 4 (0.19 - 0.83): Portal-entry swell, fluid ±22 deg wind glide & prolonged sunlit mist bloom
  {
    const portalStart = now + durSec * 0.19;
    const portalBurst = now + durSec * 0.37;
    const glidePeak = now + durSec * 0.53;
    const mistBloom = now + durSec * 0.70;
    const whooshEnd = now + durSec * 0.83;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.15;
    filter.frequency.setValueAtTime(185, portalStart);
    filter.frequency.exponentialRampToValueAtTime(480, portalBurst);
    filter.frequency.exponentialRampToValueAtTime(780, glidePeak);
    filter.frequency.exponentialRampToValueAtTime(390, mistBloom);
    filter.frequency.exponentialRampToValueAtTime(200, whooshEnd);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, portalStart);
    env.gain.linearRampToValueAtTime(0.072, portalBurst);
    env.gain.linearRampToValueAtTime(0.108, glidePeak);
    env.gain.linearRampToValueAtTime(0.052, mistBloom);
    env.gain.exponentialRampToValueAtTime(0.0001, whooshEnd);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(portalStart, 0.1);
    src.stop(whooshEnd + 0.06);
    activeNodes.push(src);

    // Warm resonant portal harmonic (D4 -> F#4 -> A4 -> E4 soft sunlit release)
    const padOsc = ctx.createOscillator();
    padOsc.type = 'sine';
    padOsc.frequency.setValueAtTime(293.66, portalStart); // D4
    padOsc.frequency.exponentialRampToValueAtTime(369.99, portalBurst); // F#4
    padOsc.frequency.exponentialRampToValueAtTime(440.0, glidePeak); // A4
    padOsc.frequency.exponentialRampToValueAtTime(329.63, whooshEnd); // E4

    const padEnv = ctx.createGain();
    padEnv.gain.setValueAtTime(0.0001, portalStart);
    padEnv.gain.linearRampToValueAtTime(0.014, portalBurst);
    padEnv.gain.linearRampToValueAtTime(0.019, glidePeak);
    padEnv.gain.exponentialRampToValueAtTime(0.0001, whooshEnd);

    padOsc.connect(padEnv);
    padEnv.connect(master);
    padOsc.start(portalStart);
    padOsc.stop(whooshEnd + 0.06);
    activeNodes.push(padOsc);

    // Prolonged warm upper fifth shimmer across sunlit-mist emergence
    const bloomOsc = ctx.createOscillator();
    bloomOsc.type = 'sine';
    bloomOsc.frequency.setValueAtTime(587.33, portalBurst); // D5
    bloomOsc.frequency.exponentialRampToValueAtTime(659.25, mistBloom); // E5

    const bloomEnv = ctx.createGain();
    bloomEnv.gain.setValueAtTime(0.0001, portalBurst);
    bloomEnv.gain.linearRampToValueAtTime(0.009, glidePeak);
    bloomEnv.gain.linearRampToValueAtTime(0.014, mistBloom);
    bloomEnv.gain.exponentialRampToValueAtTime(0.0001, whooshEnd);

    bloomOsc.connect(bloomEnv);
    bloomEnv.connect(master);
    bloomOsc.start(portalBurst);
    bloomOsc.stop(whooshEnd + 0.06);
    activeNodes.push(bloomOsc);
  }

  // 3. Phase 5 (0.90 & 0.95): Delicate crystalline two-note landing chime as tern settles on badge
  const chimeNotes = [
    { offset: durSec * 0.90, freq: 880.0, gain: 0.05 }, // A5
    { offset: durSec * 0.95, freq: 1318.51, gain: 0.062 }, // E6
  ];
  chimeNotes.forEach(({ offset, freq, gain }) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.54);

    const overEnv = ctx.createGain();
    overEnv.gain.setValueAtTime(0.0001, start);
    overEnv.gain.linearRampToValueAtTime(gain * 0.22, start + 0.008);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

    osc.connect(env);
    env.connect(master);
    overtone.connect(overEnv);
    overEnv.connect(master);

    osc.start(start);
    osc.stop(start + 0.58);
    overtone.start(start);
    overtone.stop(start + 0.32);
    activeNodes.push(osc, overtone);
  });

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.06);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 80);
    } catch {
      // Ignore cleanup errors
    }
  };
}
