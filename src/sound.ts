type Ramps = [time: number, level: number][];
type SoundType = 'sinus' | 'square' | 'triangle' | 'sawtooth';

export type Sound = [frequency: number, type: SoundType, ramps: Ramps];

// Sounds are scheduled on the audio clock ahead of time, so they play on
// time even when the screen is off and Android stops running timers
// (setTimeout, setInterval) for the page.

// A tone too low and too quiet to hear (about -54 dBFS), but loud enough
// for Chrome to count the page as playing audio, which keeps the page from
// being frozen while a training runs with the screen off.
const KEEP_ALIVE_HZ = 20;
const KEEP_ALIVE_GAIN = 0.002;
const SILENT = 0.000001;

let context: AudioContext | null = null;
let gainNode: GainNode | null = null;
let oscillator: OscillatorNode | null = null;
let keepAlive: OscillatorNode | null = null;

const getPrimitives = () => {
  if (!context) {
    context = new AudioContext();
  }
  if (!gainNode) {
    gainNode = context.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(context.destination);
  }
  if (!oscillator) {
    oscillator = context.createOscillator();
    oscillator.connect(gainNode);
    oscillator.start(0);
  }

  return { context, gainNode, oscillator };
};

/** Lets audio start; call it from the click that starts a training. */
export const resumeAudio = () => getPrimitives().context.resume();

/** Converts a Date.now() timestamp into audio clock time. */
const toAudioTime = (context: AudioContext, at: number) =>
  context.currentTime + Math.max(0, at - Date.now()) / 1000;

/**
 * Schedules a sound at a point in time.
 * @param sound - Frequency, type and volume ramps (seconds, level).
 * @param at - When to play it, as a Date.now() timestamp.
 */
export const scheduleSound = ([frequency, , ramps]: Sound, at: number) => {
  const { context, gainNode, oscillator } = getPrimitives();
  let time = toAudioTime(context, at);
  oscillator.frequency.setValueAtTime(frequency, time);
  gainNode.gain.setValueAtTime(0, time);
  for (const [duration, level] of ramps) {
    time += duration;
    gainNode.gain.linearRampToValueAtTime(level, time);
  }
};

/** Drops all scheduled sounds, and stops one that is playing. */
export const cancelSounds = () => {
  if (!(context && gainNode && oscillator)) {
    return;
  }
  const now = context.currentTime;
  gainNode.gain.cancelScheduledValues(now);
  oscillator.frequency.cancelScheduledValues(now);
  gainNode.gain.setValueAtTime(SILENT, now);
};

export const startKeepAlive = () => {
  const { context } = getPrimitives();
  if (keepAlive) {
    return;
  }
  const gain = context.createGain();
  gain.gain.value = KEEP_ALIVE_GAIN;
  gain.connect(context.destination);
  keepAlive = context.createOscillator();
  keepAlive.frequency.value = KEEP_ALIVE_HZ;
  keepAlive.connect(gain);
  keepAlive.start();
};

export const stopKeepAlive = () => {
  if (keepAlive) {
    keepAlive.stop();
    keepAlive.disconnect();
    keepAlive = null;
  }
};
