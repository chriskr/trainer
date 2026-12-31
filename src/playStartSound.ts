import { Sound } from './sound';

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
 * The count-in: three low beeps one second apart, then a high one.
 * @param at - Time of the first beep, in ms.
 * @return Each beep with its time.
 */
export const countIn = (at: number): [number, Sound][] => [
  [at, sound1],
  [at + 1000, sound1],
  [at + 2000, sound1],
  [at + 3000, sound2],
];
