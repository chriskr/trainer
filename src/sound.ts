type Ramps = [time: number, level: number][];
type SoundType = 'sinus' | 'square' | 'triangle' | 'sawtooth';

export type Sound = [frequency: number, type: SoundType, ramps: Ramps];

// The training's sounds are rendered into one audio file and played by an
// <audio> element. Android treats that like music playback: it keeps
// playing with the screen off, while Web Audio and timers are stopped.

// Beeps at 600 and 1000 Hz need no more than this.
const SAMPLE_RATE = 8000;
const BEEP_VOLUME = 0.8;
// A tone too low and too quiet to hear, so the file is never digital
// silence (which a player might treat as nothing playing).
const KEEP_ALIVE_HZ = 20;
const KEEP_ALIVE_VOLUME = 0.002;

/**
 * Renders sounds into a mono 16-bit WAV file.
 * @param sounds - Each sound with its start, in ms from the file's start.
 * @param duration - Length of the file in ms.
 * @return The WAV file.
 */
export const renderAudio = (
  sounds: [at: number, sound: Sound][],
  duration: number
): Blob => {
  const length = Math.ceil((duration / 1000) * SAMPLE_RATE);
  const samples = new Float32Array(length);
  const keepAliveStep = (2 * Math.PI * KEEP_ALIVE_HZ) / SAMPLE_RATE;
  for (let i = 0; i < length; i++) {
    samples[i] = KEEP_ALIVE_VOLUME * Math.sin(i * keepAliveStep);
  }

  for (const [at, [frequency, , ramps]] of sounds) {
    const step = (2 * Math.PI * frequency) / SAMPLE_RATE;
    let i = Math.round((at / 1000) * SAMPLE_RATE);
    let level = 0;
    // Volume ramps linearly to each level over its duration, as before
    // with linearRampToValueAtTime.
    for (const [rampDuration, rampLevel] of ramps) {
      const rampLength = Math.round(rampDuration * SAMPLE_RATE);
      for (let j = 0; j < rampLength && i < length; j++, i++) {
        if (i >= 0) {
          const volume = level + ((rampLevel - level) * j) / rampLength;
          samples[i] += BEEP_VOLUME * volume * Math.sin(i * step);
        }
      }
      level = rampLevel;
    }
  }

  return toWav(samples);
};

const toWav = (samples: Float32Array) => {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const text = (offset: number, value: string) =>
    [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true); // bytes per second
  view.setUint16(32, 2, true); // bytes per frame
  view.setUint16(34, 16, true); // bits per sample
  text(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
};
