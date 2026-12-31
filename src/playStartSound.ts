import { scheduleSound, Sound } from './sound';

const sound1 = [
  600,
  'sinus',
  [
    [0.1, 1],
    [0.2, 0.7],
    [0.4, 0.7],
    [0.1, 0.000001],
  ],
] as Sound;

const sound2 = [
  1000,
  'sinus',
  [
    [0.1, 1],
    [0.2, 0.7],
    [0.4, 0.7],
    [0.1, 0.000001],
  ],
] as Sound;

/**
 * Schedules the count-in: three low beeps one second apart, then a high one
 * at at + 3000. Beeps that are already over are left out (after a pause).
 * @param at - Time of the first beep, as a Date.now() timestamp.
 */
export const scheduleStartSound = (at: number) => {
  const now = Date.now();
  [sound1, sound1, sound1, sound2].forEach((sound, i) => {
    const beepAt = at + i * 1000;
    if (beepAt >= now - 50) {
      scheduleSound(sound, beepAt);
    }
  });
};
