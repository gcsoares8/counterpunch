// Turns state into HTML. All texts come from the locale files; nothing typed by a visitor is rendered.
import { AMOUNT, CONTROLS, EXCEPTION, MONTHS, RESPONSE, ROLES, STAGES } from './scenario.js';
import { assumeDecisions, contributions, emptyPlan, forecast, friction, frictionBand, nextControl, planUsage, verdict } from './engine.js';
import { LANGUAGES, language, money, percent, roundMoney, t } from './i18n.js';
import { face, logo, ring } from './art.js';

const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const e = (key, values) => esc(t(key, values));
const button = (action, label, { cls = '', value, off } = {}) =>
  `<button type="button" class="btn ${cls}" id="${action}${value ? `-${value}` : ''}" data-action="${action}"${value ? ` data-value="${value}"` : ''}${off ? ' disabled' : ''}>${label}</button>`;
const nameOf = (id) => e(ROLES[id] ? `role.${id}` : `control.${id}`);
const frictionLabel = (value) => e(`report.friction.${value ? frictionBand(value) : 'none'}`);
const icon = { blocked: '✓', landed: '✕', not_reached: '–' };

export const header = (state) => `
  <a class="brand" href="#" data-action="quit">${logo}<span><b>${e('app.title')}</b><small>${e('app.tagline')}</small></span></a>
  <div class="tools">
    ${state.screen === 'intro' ? '' : button('quit', e('app.quit'), { cls: 'quiet' })}
    <div class="langs" role="group" aria-label="${e('app.language')}">
      ${LANGUAGES.map((l) => `<button type="button" id="lang-${l.code}" data-action="lang" data-value="${l.code}" lang="${l.code}" title="${l.name}" aria-label="${l.name}" aria-pressed="${l.code === language()}">${l.label}</button>`).join('')}
    </div>
  </div>`;

export const footer = () => `<p>${e('app.fiction')}</p><a href="https://github.com/gcsoares8/counterpunch">${e('app.source')}</a>`;

export const intro = () => `
  <section class="hero">
    <div class="picture">${ring(e('intro.picture'))}<span class="tag l">${e('intro.blue')}</span><span class="tag r">${e('intro.red')}</span></div>
    <div class="wrap pitch">
      <h1>${e('intro.title')}</h1>
      <div><p class="lead">${e('intro.lead')}</p><p class="go">${button('start', e('intro.start'), { cls: 'main' })}<span>${e('intro.time')}</span></p></div>
    </div>
  </section>
  <section class="wrap steps">
    ${[1, 2, 3].map((n) => `<div><h2>${e(`intro.step${n}`)}</h2><p>${e(`intro.step${n}.text`)}</p></div>`).join('')}
  </section>`;

const meter = (label, text, share, over) => `
  <div class="meter${over ? ' over' : ''}"><span>${label}</span><b>${text}</b><i><i style="width:${Math.min(100, share * 100)}%"></i></i></div>`;

export function build({ plan }) {
  const use = planUsage(plan);
  const empty = !plan.roles.length && !MONTHS.some((m) => use.effort[m]);
  const problems = use.problems.map((p) =>
    e(`build.problem.${p.type}`, { over: p.over && money(p.over), month: p.month }));
  return `<div class="wrap build">
    <div class="intro"><h1>${e('build.title')}</h1><p>${e('build.lead')}</p></div>
    <div class="cols">
      <div>
        <h2>${e('build.team')}</h2><p class="hint">${e('build.team.hint')}</p>
        <div class="people">${Object.entries(ROLES).map(([id, role]) => `
          <button type="button" id="role-${id}" data-action="role" data-value="${id}" aria-pressed="${plan.roles.includes(id)}">
            <span class="check" aria-hidden="true"></span><b>${e(`role.${id}`)}</b><span>${e(`role.${id}.text`)}</span><em>${money(role.cost)}</em>
          </button>`).join('')}</div>
        <h2>${e('build.controls')}</h2><p class="hint">${e('build.controls.hint')}</p>
        <div class="controls">${Object.entries(CONTROLS).map(([id, c]) => `
          <fieldset><legend>${e(`control.${id}`)}</legend>
            <p>${e(`control.${id}.text`)} <em>${money(c.cost)}, ${e('build.effort', { n: c.effort })}</em></p>
            <div class="months">${[0, ...MONTHS].map((m) => `
              <label><input type="radio" name="${id}" id="${id}-${m}" value="${m}" ${(plan.controls[id] ?? 0) === m ? 'checked' : ''}><span>${e(`build.month${m}`)}</span></label>`).join('')}</div>
          </fieldset>`).join('')}</div>
      </div>
      <aside>
        ${meter(e('build.budget'), e('build.budget.value', { spent: money(use.spent), budget: money(use.budget) }), use.spent / use.budget, use.spent > use.budget)}
        <h3>${e('build.capacity')}</h3>
        ${MONTHS.map((m) => meter(e(`build.month${m}`), e('build.capacity.value', { used: use.effort[m], capacity: use.capacity }), use.effort[m] / use.capacity, use.effort[m] > use.capacity)).join('')}
        <p class="friction">${e('build.friction')} <b>${frictionLabel(friction(plan))}</b></p>
        <div role="status" class="fit${problems.length ? ' bad' : ''}">${problems.map((p) => `<p>${p}</p>`).join('') || `<p>${e(empty ? 'build.empty' : 'build.ok')}</p>`}</div>
        ${button('fight', e('build.fight'), { cls: 'main', off: problems.length > 0 })}
        <div class="pair">${button('suggest', e('build.suggest'))}${button('clear', e('build.clear'))}</div>
      </aside>
    </div>
  </div>`;
}

const scenes = {
  recon: () => `<div class="screen web"><h3>${e('scene.recon.title')}</h3>${[1, 2, 3].map((n) => `
    <div class="clip"><span class="thumb">${n === 2 ? bars(9) : face('cfo')}</span><p><b>${e(`scene.recon.item${n}`)}</b><small>${e(`scene.recon.item${n}.meta`)}</small></p></div>`).join('')}</div>`,
  email: () => `<div class="screen mail"><h3>${e('scene.email.subject')}</h3>
    <p class="from"><b>${e('scene.email.from')}</b> <code>billing@<mark>norvlk</mark>-pallets.example</code><small>${e('scene.email.to')}</small></p>
    ${t('scene.email.body').split('\n\n').map((p) => `<p>${esc(p)}</p>`).join('')}
    <p class="file">${e('scene.email.attachment')}</p><p class="note">${e('scene.email.note')}</p></div>`,
  voice: () => `<div class="phone"><span class="who">${face('cfo')}</span><h3>${e('scene.voice.caller')}</h3><small>${e('scene.voice.status')}</small>${bars(23)}<blockquote>${e('scene.voice.line')}</blockquote></div>`,
  video: () => `<div class="screen call"><h3>${e('scene.video.title')}</h3><div class="tiles">
    ${['cfo', 'lawyer', 'theo'].map((who, i) => `<figure class="${who}">${face(who)}${who === 'cfo' ? `<span class="glitch">${face(who)}</span>` : ''}<figcaption>${e(`scene.video.p${i + 1}`)}</figcaption></figure>`).join('')}</div>
    <blockquote>${e('scene.video.line')}</blockquote></div>`,
  change: () => `<div class="screen form"><h3>${e('scene.change.title')}</h3><dl>
    <dt>${e('scene.change.vendor')}</dt><dd>Norvik Pallets</dd>
    <dt>${e('scene.change.old')}</dt><dd><s>**** 2204</s></dd>
    <dt>${e('scene.change.new')}</dt><dd><mark>**** 9187</mark></dd>
    <dt>${e('scene.change.phone')}</dt><dd><mark>+1 555 0142</mark><small>${e('scene.change.same')}</small></dd></dl></div>`,
  payment: () => `<div class="screen form"><h3>${e('scene.payment.title')}</h3><ul>
    <li><span>${e('scene.payment.other1')}</span><b>${money(61200)}</b></li>
    <li class="hot"><span>Norvik Pallets <mark>${e('scene.payment.flag')}</mark></span><b>${money(AMOUNT)}</b></li>
    <li><span>${e('scene.payment.other2')}</span><b>${money(38500)}</b></li></ul></div>`,
};

const bars = (n) => `<span class="bars" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="height:${20 + ((i * 47) % 13) * 6}%"></i>`).join('')}</span>`;

function corner(title, stage, round, mine) {
  const { status, chance, credit } = round;
  let why = '';
  if (status === 'blocked' && mine) why = credit ? e('fight.credit', { name: t(ROLES[credit] ? `role.${credit}` : `control.${credit}`) }) : e('fight.luck');
  return `<div class="corner ${status}">
    <h3>${title}</h3>
    <p class="result"><span aria-hidden="true">${icon[status]}</span>${e(`fight.${status}`)}</p>
    <p>${e(status === 'not_reached' ? 'fight.over' : `stage.${stage}.${status}`)}</p>
    ${chance === null ? '' : `<div class="odds"><i style="width:${chance * 100}%"></i></div><small>${e('fight.chance', { p: percent(chance) })}</small>`}
    ${why ? `<p class="why">${why}</p>` : ''}</div>`;
}

const choices = (kind, options, chosen) => `
  <section class="decision"><h2>${e('decision.title')}</h2><p>${e(`decision.${kind}.text`)}</p>
    <div>${options.map((id) => `<button type="button" id="${kind}-${id}" data-action="${kind}" data-value="${id}" aria-pressed="${chosen === id}"><b>${e(`decision.${kind}.${id}`)}</b><span>${e(`decision.${kind}.${id}.text`)}</span></button>`).join('')}</div></section>`;

// Which decision, if any, this round puts in front of the player.
export function pendingDecision({ round, plan }, mine) {
  const id = STAGES[round].id;
  if (id === 'voice') return Object.keys(CONTROLS).some((c) => CONTROLS[c].process && plan.controls[c]) ? 'exception' : 'exception.none';
  if (id === 'change' && !mine.stoppedAt) return mine.alarmed ? 'response' : 'response.none';
  return null;
}

export function fight(state, mine, base) {
  const { round, revealed, decisions } = state;
  const stage = STAGES[round];
  const last = round === STAGES.length - 1;
  const ask = revealed ? pendingDecision(state, mine) : null;
  const waiting = ask && !ask.endsWith('none') && !decisions[ask];
  const over = mine.rounds[round].status === 'not_reached';
  return `<div class="wrap fight">
    <ol class="rail" aria-label="${e('fight.progress')}">${STAGES.map((s, i) => {
      const seen = i < round || (i === round && revealed);
      const status = seen ? mine.rounds[i].status : '';
      return `<li class="${status}"${i === round ? ' aria-current="step"' : ''}><span aria-hidden="true">${seen ? icon[status] : i + 1}</span><b>${e(`stage.${s.id}`)}</b>${seen ? `<span class="sr">${e(`fight.${status}`)}</span>` : ''}</li>`;
    }).join('')}</ol>
    <div class="bout">
      <div class="scene">${scenes[stage.id]()}</div>
      <div class="story">
        <p class="when">${e('fight.round', { n: round + 1, total: STAGES.length })}. ${e(`stage.${stage.id}.when`)}</p>
        <h1>${e(`stage.${stage.id}`)}</h1>
        <p class="lead">${e(`stage.${stage.id}.text`, { amount: money(AMOUNT) })}</p>
        ${over && !revealed ? `<p class="aside">${e('fight.continue_without')}</p>` : ''}
        ${revealed
    ? `<div class="corners">${corner(e('fight.before'), stage.id, base.rounds[round])}${corner(e('fight.after'), stage.id, mine.rounds[round], true)}</div>`
    : button('reveal', e('fight.reveal'), { cls: 'main' })}
      </div>
    </div>
    ${ask ? (ask.endsWith('none') ? `<p class="aside">${e(`decision.${ask}`)}</p>` : choices(ask, Object.keys(ask === 'exception' ? EXCEPTION : RESPONSE), decisions[ask])) : ''}
    ${revealed ? `<p class="onward">${button(last ? 'report' : 'next', e(last ? 'fight.report' : 'fight.next'), { cls: 'main', off: waiting })}</p>` : ''}
  </div>`;
}

const hours = (n) => (n < 1 ? e('report.hours.now') : e('report.hours', { n }));

export function report(state, mine, base, { canPrint, canLink }) {
  const { plan, decisions } = state;
  const mess = friction(plan, decisions);
  const ending = verdict(mine, base, mess);
  const assumed = assumeDecisions(plan, decisions);
  const now = forecast(plan, assumed);
  const before = forecast(emptyPlan());
  const worth = contributions(plan, assumed);
  const most = Math.max(1, ...worth.map((w) => w.value));
  const next = nextControl(plan, assumed);
  const row = (label, a, b) => `<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
  const odds = (label, f, cls) => `<div class="${cls}"><p><span>${label}</span><b>${percent(f.paidShare)}</b></p><div class="bar"><i style="width:${f.paidShare * 100}%"></i></div><small>${e('report.odds.mean', { loss: roundMoney(f.meanLoss) })}</small></div>`;
  return `<div class="wrap"><article class="sheet ${mine.paid ? 'lost' : 'held'}">
    <header><p>${e('report.title')}, Quillon Freight</p><h1>${e(`report.${ending}`)}</h1>
      <p class="lead">${e(mine.loss < base.loss ? 'report.summary.saved' : 'report.summary.same', { before: money(base.loss), after: money(mine.loss) })}</p></header>
    <table><thead><tr><td></td><th scope="col">${e('fight.before')}</th><th scope="col">${e('fight.after')}</th></tr></thead><tbody>
      ${row(e('report.loss'), money(base.loss), money(mine.loss))}
      ${row(e('report.detect'), hours(base.detectedHour), hours(mine.detectedHour))}
      ${row(e('report.friction'), frictionLabel(0), frictionLabel(mess))}</tbody></table>
    <section class="odds2"><h2>${e('report.odds')}</h2><p>${e('report.odds.text')}</p><h3>${e('report.odds.label')}</h3>
      ${odds(e('fight.before'), before, 'red')}${odds(e('fight.after'), now, 'blue')}</section>
    <section><h2>${e('report.worth')}</h2>${worth.length ? `<p>${e('report.worth.text')}</p><ul class="worth">${worth.map((w) => `<li><span>${nameOf(w.id)}</span><b>${roundMoney(w.value)}</b><div class="bar"><i style="width:${(w.value / most) * 100}%"></i></div></li>`).join('')}</ul>` : `<p>${e('report.worth.empty')}</p>`}</section>
    <section><h2>${e('report.rounds')}</h2><ol class="rounds">${STAGES.map((s, i) => `<li class="${mine.rounds[i].status}"><span aria-hidden="true">${icon[mine.rounds[i].status]}</span>${e(`stage.${s.id}`)}<b>${e(`fight.${mine.rounds[i].status}`)}</b></li>`).join('')}</ol></section>
    <section><h2>${e('report.decisions')}</h2>${Object.keys(decisions).length ? `<ul>${Object.entries(decisions).map(([k, v]) => `<li>${e(`decision.${k}.${v}`)}</li>`).join('')}</ul>` : `<p>${e('report.decisions.empty')}</p>`}
      <h2>${e('report.next')}</h2><p>${!next ? e('report.next.done') : next.value < 1000 ? e('report.next.small') : e('report.next.text', { name: t(`control.${next.id}`), value: roundMoney(next.value) })}</p></section>
    <p class="fine">${e('report.note')} ${e('app.fiction')}</p>
  </article>
  <div class="after">${button('rematch', e('report.rematch'), { cls: 'main' })}${button('new', e('report.new'))}${canLink ? button('copy', e('report.copy')) : ''}${canPrint ? button('print', e('report.print')) : ''}<p id="link" role="status"></p></div></div>`;
}
