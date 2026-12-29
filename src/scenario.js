// Every number the simulator uses lives here. These are design assumptions
// chosen to make trade-offs visible. They are not statistics about real fraud.
// The reasoning behind each group is in docs/MODEL.md.

export const AMOUNT = 480_000;
export const BUDGET = 180_000;
export const MONTHS = [1, 2, 3];
export const MAX_HIRES = 2;

// Rollout capacity, in points per month: what you do alone plus what each hire adds.
export const CAPACITY_BASE = 2;
export const CAPACITY_PER_HIRE = 3;

// How closely people follow a control on day 90, by the month it was launched.
export const ADHERENCE = { 1: 0.95, 2: 0.8, 3: 0.6 };
export const MAX_ADHERENCE = 0.98;

// The campaign. `base` is the chance of stopping the round with no program.
// `weight` is how much credibility the attacker gains by winning the round.
// `hour` counts from the first email.
export const STAGES = [
  { id: 'recon', kind: 'persuasion', hour: -240, base: 0.05, weight: 0.15 },
  { id: 'email', kind: 'persuasion', hour: 0, base: 0.1, weight: 0.2 },
  { id: 'voice', kind: 'persuasion', hour: 3, base: 0.08, weight: 0.35 },
  { id: 'video', kind: 'persuasion', hour: 5, base: 0.05, weight: 0.3 },
  { id: 'change', kind: 'gate', hour: 6, base: 0.05, weight: 0 },
  { id: 'payment', kind: 'gate', hour: 8, base: 0.08, weight: 0 },
];

// Rounds where refusing the attacker also raises the alarm.
export const ALARM_STAGES = ['email', 'voice', 'video'];

// `effect` is the chance that a perfectly followed control stops that round.
export const CONTROLS = {
  callback: { cost: 15_000, effort: 4, friction: 8, process: true, effect: { voice: 0.25, change: 0.75, payment: 0.2 } },
  dual: { cost: 20_000, effort: 5, friction: 10, process: true, effect: { payment: 0.65 } },
  hold: { cost: 10_000, effort: 3, friction: 14, process: true, effect: { change: 0.35, payment: 0.6 } },
  training: { cost: 40_000, effort: 6, friction: 4, process: false, effect: { email: 0.35, voice: 0.45, video: 0.4 } },
  exposure: { cost: 25_000, effort: 4, friction: 3, process: false, effect: { recon: 0.6, voice: 0.15, video: 0.2 } },
};

// `boost` raises adherence to a control. `effect` works like a control's.
export const ROLES = {
  payments: { cost: 55_000, boost: { callback: 0.12, dual: 0.12, hold: 0.12 }, effect: {} },
  awareness: { cost: 45_000, boost: { training: 0.15 }, effect: { email: 0.15 } },
  detection: { cost: 65_000, boost: {}, effect: { email: 0.35 }, lateDetectionHours: 24 },
  aisec: { cost: 70_000, boost: { exposure: 0.15 }, effect: { voice: 0.2, video: 0.3 } },
};

// Decision 1, after the cloned call: someone wants to skip the rules "just once".
// `strength` multiplies every process control in the last two rounds.
export const EXCEPTION = {
  allow: { strength: 0.35, friction: 0 },
  escalate: { strength: 0.8, friction: 3 },
  refuse: { strength: 1, friction: 8 },
};

// Decision 2, before the payment run, only if somebody raised the alarm.
export const RESPONSE = {
  wait: { effect: 0, friction: 0, recoveryDelay: 30 },
  supplier: { effect: 0.7, friction: 6, recoveryDelay: 6 },
  freeze: { effect: 0.9, friction: 25, recoveryDelay: 3 },
};

// With no alarm, the fraud surfaces when the real supplier asks for the money.
export const LATE_DETECTION_HOURS = 72;

// Share recovered = RECOVERY_MAX * exp(-hours since payment / RECOVERY_DECAY).
export const RECOVERY_MAX = 0.8;
export const RECOVERY_DECAY = 36;

export const FRICTION_BANDS = { low: 20, medium: 45 };

export const SUGGESTED_PLAN = {
  roles: ['payments', 'awareness'],
  controls: { callback: 1, hold: 1, training: 2, dual: null, exposure: null },
};
