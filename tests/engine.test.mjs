import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adherence, assumeDecisions, contributions, decodeSeed, drawCampaign, emptyPlan, encodeSeed, forecast, friction, nextControl,
  pickSeed, planUsage, simulate, verdict,
} from '../src/engine.js';
import { AMOUNT, CONTROLS, ROLES, SUGGESTED_PLAN } from '../src/scenario.js';

const plan = (controls = {}, roles = []) => ({ roles, controls: { ...emptyPlan().controls, ...controls } });
const NEVER = [1, 1, 1, 1, 1, 1];
const seeds = Array.from({ length: 300 }, (_, i) => i + 1);

test('the same seed always gives the same campaign', () => {
  assert.deepEqual(drawCampaign(42), drawCampaign(42));
  assert.notDeepEqual(drawCampaign(42), drawCampaign(43));
});

test('with no luck and no program the money leaves and little comes back', () => {
  const result = simulate(emptyPlan(), NEVER);
  assert.equal(result.paid, true);
  assert.equal(result.alarmed, false);
  assert.equal(result.detectedHour, 80);
  assert.equal(result.loss + result.recovered, AMOUNT);
  assert.ok(result.loss > AMOUNT * 0.85);
});

test('a blocked gate ends the campaign with no loss', () => {
  const result = simulate(emptyPlan(), [1, 1, 1, 1, 0, 1]);
  assert.equal(result.stoppedAt, 'change');
  assert.equal(result.loss, 0);
  assert.equal(result.rounds.at(-1).status, 'not_reached');
});

test('the strongest defense gets the credit', () => {
  const result = simulate(plan({ callback: 1, hold: 1 }), [1, 1, 1, 1, 0, 1]);
  assert.equal(result.rounds[4].credit, 'callback');
});

test('adding a control or a hire never increases the loss of the same campaign', () => {
  const base = plan({ hold: 3 });
  for (const seed of seeds) {
    const draws = drawCampaign(seed);
    const before = simulate(base, draws).loss;
    for (const id of Object.keys(CONTROLS).filter((c) => c !== 'hold')) {
      assert.ok(simulate(plan({ hold: 3, [id]: 2 }), draws).loss <= before, `${id}, seed ${seed}`);
    }
    for (const id of Object.keys(ROLES)) assert.ok(simulate({ ...base, roles: [id] }, draws).loss <= before);
  }
});

test('launching earlier means better adherence', () => {
  assert.ok(adherence(plan({ callback: 1 }), 'callback') > adherence(plan({ callback: 3 }), 'callback'));
  assert.ok(adherence(plan({ callback: 3 }, ['payments']), 'callback') > adherence(plan({ callback: 3 }), 'callback'));
  assert.ok(adherence(plan({ callback: 1 }, ['payments']), 'callback') < 1);
});

test('bending the rules makes the process controls weaker', () => {
  const p = plan({ callback: 1, dual: 1 });
  const risk = (exception) => forecast(p, { exception }).paidShare;
  assert.ok(risk('refuse') < risk('escalate'));
  assert.ok(risk('escalate') < risk('allow'));
});

test('the response only counts when somebody raised the alarm', () => {
  const quiet = [1, 1, 1, 1, 1, 0.5];
  assert.equal(simulate(emptyPlan(), quiet, { response: 'freeze' }).paid, true);
  assert.equal(simulate(emptyPlan(), [1, 0, 1, 1, 1, 0.5], { response: 'freeze' }).paid, false);
});

test('the budget and the monthly capacity are enforced', () => {
  const all = plan({ callback: 1, dual: 1, hold: 1, training: 1, exposure: 1 }, ['payments', 'awareness']);
  const types = planUsage(all).problems.map((p) => p.type);
  assert.deepEqual(types, ['budget', 'capacity']);
  assert.deepEqual(planUsage(SUGGESTED_PLAN).problems, []);
  assert.deepEqual(planUsage(emptyPlan()).problems, []);
});

test('no plan can buy everything', () => {
  const controls = Object.values(CONTROLS).reduce((sum, c) => sum + c.cost, 0);
  const cheapest = Object.values(ROLES).map((r) => r.cost).sort((a, b) => a - b);
  assert.ok(controls + cheapest[0] + cheapest[1] > planUsage(emptyPlan()).budget);
});

test('the suggested plan clearly beats no program, but is not perfect', () => {
  const before = forecast(emptyPlan());
  const after = forecast(SUGGESTED_PLAN, { exception: 'refuse', response: 'supplier' });
  assert.ok(before.paidShare > 0.7);
  assert.ok(after.paidShare > 0.005 && after.paidShare < 0.2, String(after.paidShare));
});

test('an empty plan is forecast exactly like no program', () => {
  assert.deepEqual(forecast(emptyPlan(), assumeDecisions(emptyPlan(), {})), forecast(emptyPlan()));
  assert.equal(assumeDecisions(SUGGESTED_PLAN, {}).response, 'supplier');
  assert.equal(assumeDecisions(SUGGESTED_PLAN, { response: 'freeze' }).response, 'freeze');
});

test('friction adds up controls and decisions', () => {
  assert.equal(friction(emptyPlan()), 0);
  assert.equal(friction(plan({ callback: 1 }), { exception: 'refuse', response: 'freeze' }), 8 + 8 + 25);
});

test('the verdict looks at money first and friction second', () => {
  const baseline = { loss: 100 };
  assert.equal(verdict({ paid: false, loss: 0 }, baseline, 10), 'clean');
  assert.equal(verdict({ paid: false, loss: 0 }, baseline, 60), 'costly');
  assert.equal(verdict({ paid: true, loss: 50 }, baseline, 10), 'hurt');
  assert.equal(verdict({ paid: true, loss: 100 }, baseline, 10), 'lost');
});

test('the report ranks choices and suggests a missing control', () => {
  const ranked = contributions(SUGGESTED_PLAN, { exception: 'refuse' });
  assert.equal(ranked.length, 5);
  assert.ok(ranked.every((c, i) => i === 0 || ranked[i - 1].value >= c.value));
  assert.ok(['dual', 'exposure'].includes(nextControl(SUGGESTED_PLAN, {}).id));
  assert.equal(nextControl(plan({ callback: 1, dual: 1, hold: 1, training: 1, exposure: 1 }), {}), null);
});

test('every new campaign would succeed against no program', () => {
  let i = 0;
  const seed = pickSeed(() => ((i += 0.137) % 1));
  assert.equal(simulate(emptyPlan(), drawCampaign(seed)).paid, true);
});

test('a campaign survives the trip through the link and bad links are ignored', () => {
  assert.equal(decodeSeed('#' + encodeSeed(0xffffff)), 0xffffff);
  for (const bad of ['', '#x', '#fight-', '#fight-0', '#fight-<b>', '#fight-123456', null]) assert.equal(decodeSeed(bad), null);
});
