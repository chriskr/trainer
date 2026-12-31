import { AppState } from './appState';
import { scheduleStartSound } from './playStartSound';
import { cancelSounds, resumeAudio, startKeepAlive, stopKeepAlive } from './sound';
import Timer, { TimerConfig } from './timer';
import { clearTooltip } from './tooltip';
import { updateInfo } from './updateInfo';

type UpdateControls = (
  state: AppState,
  timer: Timer,
  isTouchDevice: boolean
) => void;

type Reset = (
  timer: Timer,
  isTouchDevice: boolean,
  updateControls: UpdateControls
) => void;

// A segment of the training: the count-down before it, then each intense
// and cool-down interval. `offset` is its planned start, in ms after the
// training started (pauses not included).
type Segment = { offset: number; config: TimerConfig };

const START_AFTER = 5000;
// Pause between two intervals.
const GAP = 1000;
// The count-in beeps start this long before an interval ends.
const COUNT_IN = 3000;

type Training = { pause: () => void; resume: () => void; stop: () => void };

let training: Training | null = null;

export const pauseTraining = () => training?.pause();
export const resumeTraining = () => training?.resume();
export const stopTraining = () => {
  training?.stop();
  training = null;
};

export const play = (
  repetitions: number,
  intervalHigh: number,
  intervalLow: number,
  timer: Timer,
  isTouchDevice: boolean,
  updateControls: UpdateControls,
  reset: Reset
) => {
  stopTraining();

  let counter = 1;
  let startTime = Date.now();
  let pausedAt = 0;
  // A segment waiting for its planned start (during a gap), or -1.
  let queuedIndex = -1;
  let queueTimeout = 0;

  const update = (interval: string) =>
    updateInfo([
      ['span', interval],
      ['span', `round ${counter} of ${repetitions}`],
    ]);

  const segments: Segment[] = [];
  let offset = 0;
  const addSegment = (config: TimerConfig, gapAfter: number) => {
    segments.push({ offset, config });
    offset += config.duration + gapAfter;
  };

  addSegment(
    {
      duration: START_AFTER,
      isUpdateDisplay: false,
      callbacks: [
        {
          callback: () => {
            clearTooltip();
            updateControls('running', timer, isTouchDevice);
            queueSegment(1);
          },
        },
      ],
    },
    0
  );

  for (let i = 0; i < repetitions; i++) {
    const index = segments.length;
    addSegment(
      {
        duration: intervalHigh * 1000,
        callbacks: [
          {
            at: 0,
            callback: () => {
              document.body.classList.add('hot');
              update('go intense');
            },
          },
          { callback: () => queueSegment(index + 1) },
        ],
      },
      GAP
    );
    const isLast = i === repetitions - 1;
    addSegment(
      {
        duration: intervalLow * 1000,
        callbacks: [
          {
            at: 0,
            callback: () => {
              document.body.classList.remove('hot');
              update('cool down');
            },
          },
          {
            callback: isLast
              ? () => {
                  clearTooltip();
                  reset(timer, isTouchDevice, updateControls);
                }
              : () => {
                  counter++;
                  queueSegment(index + 2);
                },
          },
        ],
      },
      GAP
    );
  }

  const plannedStart = (segment: Segment) => startTime + segment.offset;

  const startSegment = (index: number) => {
    const segment = segments[index];
    if (segment) {
      timer.setConfig(segment.config);
      timer.start(plannedStart(segment));
    }
  };

  // Starts a segment at its planned time (right away if that has passed).
  const queueSegment = (index: number) => {
    const segment = segments[index];
    if (!segment) {
      return;
    }
    queuedIndex = index;
    queueTimeout = setTimeout(() => {
      queuedIndex = -1;
      startSegment(index);
    }, Math.max(0, plannedStart(segment) - Date.now()));
  };

  // All count-ins that are still to come, on the audio clock.
  const scheduleSounds = () => {
    cancelSounds();
    for (const segment of segments) {
      const countInAt =
        plannedStart(segment) + segment.config.duration - COUNT_IN;
      if (countInAt + COUNT_IN >= Date.now()) {
        scheduleStartSound(countInAt);
      }
    }
  };

  training = {
    pause: () => {
      pausedAt = Date.now();
      timer.pause();
      clearTimeout(queueTimeout);
      cancelSounds();
    },
    resume: () => {
      // Everything still to come moves by the length of the pause.
      startTime += Date.now() - pausedAt;
      timer.resume();
      if (queuedIndex !== -1) {
        queueSegment(queuedIndex);
      }
      scheduleSounds();
    },
    stop: () => {
      clearTimeout(queueTimeout);
      cancelSounds();
      stopKeepAlive();
    },
  };

  resumeAudio();
  startKeepAlive();
  scheduleSounds();

  clearTooltip();
  updateControls('blank', timer, isTouchDevice);

  startSegment(0);
};
