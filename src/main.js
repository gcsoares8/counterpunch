import { decodeSeed, drawCampaign, emptyPlan, encodeSeed, pickSeed, planUsage, simulate } from './engine.js';
import { CONTROLS, MAX_HIRES, ROLES, STAGES, SUGGESTED_PLAN } from './scenario.js';
import { detectLanguage, language, setLanguage, t } from './i18n.js';
import * as views from './views.js';

const $ = (id) => document.getElementById(id);
const framed = window.self !== window.top;
const abilities = { canPrint: !framed, canLink: !framed && location.protocol.startsWith('http') };

const store = {
  get(key) { try { return localStorage.getItem(`counterpunch.${key}`); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(`counterpunch.${key}`, value); } catch { /* private mode */ } },
};

const fresh = (seed = pickSeed()) => ({ screen: 'intro', seed, plan: emptyPlan(), round: 0, revealed: false, decisions: {} });
let state = fresh(decodeSeed(location.hash) ?? undefined);

function results() {
  const draws = drawCampaign(state.seed);
  return [simulate(state.plan, draws, state.decisions), simulate(emptyPlan(), draws)];
}

function render({ top = false } = {}) {
  const focused = document.activeElement?.id;
  document.documentElement.lang = language();
  document.title = `${t('app.title')}: ${t('app.tagline')}`;
  $('top').innerHTML = views.header(state);
  $('foot').innerHTML = views.footer();
  $('app').innerHTML = {
    intro: () => views.intro(),
    build: () => views.build(state),
    fight: () => views.fight(state, ...results()),
    report: () => views.report(state, ...results(), abilities),
  }[state.screen]();
  $('app').dataset.screen = state.screen;
  if (top) {
    window.scrollTo(0, 0);
    const title = $('app').querySelector('h1');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  } else if (focused) $(focused)?.focus({ preventScroll: true });
}

const go = (changes) => { state = { ...state, ...changes }; render({ top: true }); };
const change = (changes) => { state = { ...state, ...changes }; render(); };

const actions = {
  async lang(code) { store.set('lang', code); await setLanguage(code); render(); },
  start: () => go({ screen: 'build' }),
  quit() { clearLink(); state = fresh(); render({ top: true }); },
  new() { clearLink(); state = { ...fresh(), screen: 'build' }; render({ top: true }); },
  rematch: () => go({ screen: 'build', round: 0, revealed: false, decisions: {} }),
  suggest: () => change({ plan: structuredClone(SUGGESTED_PLAN) }),
  clear: () => change({ plan: emptyPlan() }),
  role(id) {
    if (!(id in ROLES)) return;
    const { roles } = state.plan;
    // A third pick replaces the oldest one, so the player never hits a dead end.
    const next = roles.includes(id) ? roles.filter((r) => r !== id) : [...roles, id].slice(-MAX_HIRES);
    change({ plan: { ...state.plan, roles: next } });
  },
  fight() { if (!planUsage(state.plan).problems.length) go({ screen: 'fight', round: 0, revealed: false, decisions: {} }); },
  reveal() {
    change({ revealed: true });
    const [mine] = results();
    const { id } = STAGES[state.round];
    const { status } = mine.rounds[state.round];
    $('live').textContent = `${t('fight.after')}: ${t(`fight.${status}`)}. ${status === 'not_reached' ? '' : t(`stage.${id}.${status}`)}`;
    // Keep keyboard users moving: focus the decision if there is one, else the next button.
    (document.querySelector('.decision button') ?? $('next') ?? $('report'))?.focus({ preventScroll: true });
  },
  next: () => go({ round: Math.min(state.round + 1, STAGES.length - 1), revealed: false }),
  report: () => go({ screen: 'report' }),
  exception: (id) => change({ decisions: { ...state.decisions, exception: id } }),
  response: (id) => change({ decisions: { ...state.decisions, response: id } }),
  async copy() {
    const url = `${location.origin}${location.pathname}#${encodeSeed(state.seed)}`;
    try { await navigator.clipboard.writeText(url); $('link').textContent = t('report.copied'); }
    catch { $('link').textContent = `${t('report.copy_failed')} ${url}`; }
  },
  print: () => window.print(),
};

function clearLink() {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  event.preventDefault();
  actions[target.dataset.action]?.(target.dataset.value);
});

document.addEventListener('change', ({ target }) => {
  if (target.type !== 'radio' || !(target.name in CONTROLS)) return;
  change({ plan: { ...state.plan, controls: { ...state.plan.controls, [target.name]: Number(target.value) || null } } });
});

window.addEventListener('hashchange', () => {
  const seed = decodeSeed(location.hash);
  if (seed) { state = fresh(seed); render({ top: true }); }
});

try {
  await setLanguage(detectLanguage(store.get('lang'), navigator.languages));
  render();
} catch (error) {
  console.error(error);
  $('app').textContent = 'Counterpunch could not load its texts. Open it through a local server, as the README explains.';
}
