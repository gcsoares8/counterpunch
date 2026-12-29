// The simulation. Pure functions, no DOM: the same input always gives the same result.
import {
  ADHERENCE, ALARM_STAGES, AMOUNT, BUDGET, CAPACITY_BASE, CAPACITY_PER_HIRE, CONTROLS, EXCEPTION,
  FRICTION_BANDS, LATE_DETECTION_HOURS, MAX_ADHERENCE, MAX_HIRES, MONTHS, RECOVERY_DECAY, RECOVERY_MAX,
  RESPONSE, ROLES, STAGES,
} from './scenario.js';

export const emptyPlan = () => ({
  roles: [],
  controls: Object.fromEntries(Object.keys(CONTROLS).map((id) => [id, null])),
});

// mulberry32: small, fast and repeatable. Not for cryptography.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One random draw per round. Reusing the draws is what makes it "the same campaign".
export function drawCampaign(seed) {
  const next = rng(seed);
  return STAGES.map(() => next());
}

const placed = (plan) => Object.entries(plan.controls).filter(([, month]) => month);

export function planUsage(plan) {
  const capacity = CAPACITY_BASE + CAPACITY_PER_HIRE * plan.roles.length;
  const effort = Object.fromEntries(MONTHS.map((m) => [m, 0]));
  let spent = plan.roles.reduce((sum, id) => sum + ROLES[id].cost, 0);
  for (const [id, month] of placed(plan)) {
    effort[month] += CONTROLS[id].effort;
    spent += CONTROLS[id].cost;
  }
  const problems = [];
  if (plan.roles.length > MAX_HIRES) problems.push({ type: 'hires' });
  if (spent > BUDGET) problems.push({ type: 'budget', over: spent - BUDGET });
  for (const m of MONTHS) if (effort[m] > capacity) problems.push({ type: 'capacity', month: m });
  return { spent, budget: BUDGET, capacity, effort, problems };
}

export function adherence(plan, id) {
  const month = plan.controls[id];
  if (!month) return 0;
  const boost = plan.roles.reduce((sum, role) => sum + (ROLES[role].boost[id] ?? 0), 0);
  return Math.min(MAX_ADHERENCE, ADHERENCE[month] + boost);
}

// Everything that can stop a round, strongest first.
function defenses(plan, stage, decisions, alarmed) {
  const list = [];
  for (const [id] of placed(plan)) {
    const effect = CONTROLS[id].effect[stage.id];
    if (!effect) continue;
    const bent = stage.kind === 'gate' && CONTROLS[id].process && decisions.exception;
    list.push({ id, value: effect * adherence(plan, id) * (bent ? EXCEPTION[decisions.exception].strength : 1) });
  }
  for (const id of plan.roles) {
    const effect = ROLES[id].effect[stage.id];
    if (effect) list.push({ id, value: effect });
  }
  if (stage.id === 'payment' && alarmed) {
    const { effect } = RESPONSE[decisions.response ?? 'wait'];
    if (effect) list.push({ id: 'response', value: effect });
  }
  return list.sort((a, b) => b.value - a.value);
}

// Plays one campaign against one plan.
export function simulate(plan, draws, decisions = {}) {
  let credibility = 0;
  let alarmHour = null;
  let stoppedAt = null;

  const rounds = STAGES.map((stage, i) => {
    if (stoppedAt) return { id: stage.id, status: 'not_reached', chance: null, credit: null };
    const list = defenses(plan, stage, decisions, alarmHour !== null);
    let chance = 1 - list.reduce((miss, d) => miss * (1 - d.value), 1 - stage.base);
    // A less believable story makes the last two rounds harder for the attacker.
    if (stage.kind === 'gate') chance = 1 - (1 - chance) * (0.55 + 0.45 * credibility);
    const blocked = draws[i] < chance;
    if (blocked && ALARM_STAGES.includes(stage.id)) alarmHour ??= stage.hour;
    if (blocked && stage.kind === 'gate') stoppedAt = stage.id;
    if (!blocked) credibility += stage.weight;
    return { id: stage.id, status: blocked ? 'blocked' : 'landed', chance, credit: blocked ? (list[0]?.id ?? null) : null };
  });

  const paid = !stoppedAt;
  const payment = STAGES.at(-1);
  const late = plan.roles.reduce((h, id) => Math.min(h, ROLES[id].lateDetectionHours ?? h), LATE_DETECTION_HOURS);
  const detectedHour = alarmHour ?? (stoppedAt ? STAGES.find((s) => s.id === stoppedAt).hour : payment.hour + late);
  const recoveryDelay = alarmHour === null ? late : Math.min(late, RESPONSE[decisions.response ?? 'wait'].recoveryDelay);
  const recovered = paid ? AMOUNT * RECOVERY_MAX * Math.exp(-recoveryDelay / RECOVERY_DECAY) : 0;

  return {
    rounds, paid, stoppedAt, credibility,
    alarmed: alarmHour !== null,
    detectedHour,
    recovered: Math.round(recovered),
    loss: paid ? Math.round(AMOUNT - recovered) : 0,
  };
}

export function friction(plan, decisions = {}) {
  let total = placed(plan).reduce((sum, [id]) => sum + CONTROLS[id].friction, 0);
  if (decisions.exception) total += EXCEPTION[decisions.exception].friction;
  if (decisions.response) total += RESPONSE[decisions.response].friction;
  return total;
}

export const frictionBand = (value) =>
  value < FRICTION_BANDS.low ? 'low' : value < FRICTION_BANDS.medium ? 'medium' : 'high';

// Many campaigns against one plan: the odds behind the single fight you watched.
export function forecast(plan, decisions = {}, runs = 4000, seed = 90) {
  const next = rng(seed);
  let paid = 0;
  let loss = 0;
  for (let i = 0; i < runs; i++) {
    const result = simulate(plan, STAGES.map(() => next()), decisions);
    if (result.paid) paid++;
    loss += result.loss;
  }
  return { paidShare: paid / runs, meanLoss: loss / runs };
}

// The forecast needs an answer for decisions the player never faced. Someone running a
// program would hold the suspicious supplier; with no program, nobody owns the alarm.
export function assumeDecisions(plan, decisions) {
  const program = plan.roles.length > 0 || placed(plan).length > 0;
  return { response: program ? 'supplier' : 'wait', ...decisions };
}

const without = (plan, id) =>
  plan.roles.includes(id)
    ? { ...plan, roles: plan.roles.filter((r) => r !== id) }
    : { ...plan, controls: { ...plan.controls, [id]: null } };

// What each choice was worth: expected loss without it, minus expected loss with it.
export function contributions(plan, decisions) {
  const { meanLoss } = forecast(plan, decisions);
  return [...plan.roles, ...placed(plan).map(([id]) => id)]
    .map((id) => ({ id, value: Math.max(0, forecast(without(plan, id), decisions).meanLoss - meanLoss) }))
    .sort((a, b) => b.value - a.value);
}

// The missing control that would cut the expected loss the most, launched next month.
export function nextControl(plan, decisions) {
  const { meanLoss } = forecast(plan, decisions);
  return Object.keys(CONTROLS)
    .filter((id) => !plan.controls[id])
    .map((id) => ({
      id,
      value: meanLoss - forecast({ ...plan, controls: { ...plan.controls, [id]: 3 } }, decisions).meanLoss,
    }))
    .sort((a, b) => b.value - a.value)[0] ?? null;
}

export function verdict(result, baseline, frictionValue) {
  if (!result.paid) return frictionBand(frictionValue) === 'high' ? 'costly' : 'clean';
  return result.loss < baseline.loss ? 'hurt' : 'lost';
}

// Picks a campaign that would succeed against a company with no program,
// so the player always faces a fight that matters.
export function pickSeed(random = Math.random) {
  for (;;) {
    const seed = Math.floor(random() * 0xffffff) + 1;
    if (simulate(emptyPlan(), drawCampaign(seed)).paid) return seed;
  }
}

// A challenge link carries only the campaign, so whoever opens it builds their own plan.
export const encodeSeed = (seed) => `fight-${seed.toString(36)}`;

export function decodeSeed(hash) {
  const match = /^#fight-([0-9a-z]{1,5})$/.exec(hash ?? '');
  return match ? parseInt(match[1], 36) || null : null;
}
