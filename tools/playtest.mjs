// Drive the real game UI in headless Chrome with real mouse and keyboard events until a run ends.
//   node tools/playtest.mjs [seed] [--strong]
// --strong gives the keeper a heavy deck and extra HP so the boss and the win summary are reached;
// without it the keeper plays the starting deck and usually loses somewhere on the way.
import { launch } from './cdp.mjs';
import { fileURLToPath } from 'node:url';

const seed = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '11';
const strong = process.argv.includes('--strong');
const page = await launch({ width: 1280, height: 800 });
const url = 'file://' + fileURLToPath(new URL('../game/index.html', import.meta.url));

/** Click the centre of the first element matching a selector (in window coordinates). Returns false if absent. */
async function clickSel(selector, index = 0) {
  const rect = await page.evaluate(`(() => { const els = document.querySelectorAll(${JSON.stringify(selector)}); const el = els[${index}]; if (!el) return null;
    const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, disabled: el.disabled === true }; })()`);
  if (!rect || rect.disabled) return false;
  await page.click(rect.x, rect.y);
  return true;
}

/** Which screen is showing. */
const screenName = () => page.evaluate(`(() => {
  if (!document.getElementById('overlay').hidden) return 'overlay';
  if (document.querySelector('.combat')) return 'combat';
  if (document.querySelector('.title-screen')) return 'title';
  if (document.querySelector('.map-screen')) return 'map';
  if (document.querySelector('.summary')) return 'summary';
  if (document.querySelector('.shop-grid')) return 'shop';
  if (document.querySelector('.event-box')) return 'event';
  const h1 = document.querySelector('.screen h1'); const t = h1 ? h1.textContent : '';
  if (/Lighthouse/.test(t)) return 'rest';
  if (/Chest/.test(t)) return 'treasure';
  if (/Victory|Elite/.test(t)) return 'reward';
  return 'unknown:' + t;
})()`);

/** Play one keeper turn greedily with real clicks, then press E. */
async function playCombatTurn() {
  for (let guard = 0; guard < 14; guard++) {
    const hand = await page.evaluate(`(() => {
      const energy = Number(document.querySelector('.energy .orb').firstChild.textContent);
      const cards = [...document.querySelectorAll('.hand .card')].map((el, i) => ({ i, id: el.dataset.id, cost: Number(el.querySelector('.cost').textContent || 99), cant: el.classList.contains('cant'),
        x: el.getBoundingClientRect().left + 40, y: el.getBoundingClientRect().top + 60 }));
      const intents = [...document.querySelectorAll('.enemy:not(.dead) .intent.attack .n')].map((n) => parseInt(n.textContent, 10) * (/x(\\d)/.test(n.textContent) ? Number(n.textContent.match(/x(\\d)/)[1]) : 1));
      const ward = (document.querySelector('.player-zone .status.ward') || { textContent: 'Ward 0' }).textContent.replace(/\\D/g, '') || 0;
      return { energy, cards, incoming: intents.reduce((a, b) => a + b, 0), ward: Number(ward) };
    })()`);
    const playable = hand.cards.filter((c) => !c.cant && c.cost <= hand.energy);
    if (!playable.length) break;
    const kind = (id) => (['sea_wall', 'spindrift', 'tide_cloak', 'coral_brace', 'ebb_shelter', 'salt_mirror', 'keepers_vigil', 'pearl_aegis', 'phosphor_bloom'].includes(id) ? 'guard' : 'other');
    const needWard = hand.incoming > hand.ward;
    playable.sort((a, b) => (needWard ? (kind(b.id) === 'guard') - (kind(a.id) === 'guard') : (kind(a.id) === 'guard') - (kind(b.id) === 'guard')));
    await page.click(playable[0].x, playable[0].y);
    await page.sleep(520);
    const over = await screenName();
    if (over !== 'combat') return;
  }
  await page.key('e');
  // Wait out the enemy phase: the End Turn button re-enables when it is the keeper's turn again.
  for (let i = 0; i < 80; i++) {
    await page.sleep(250);
    const state = await page.evaluate(`(() => { const b = document.querySelector('.end-turn .btn'); return !document.querySelector('.combat') || (b && !b.disabled) })()`);
    if (state) break;
  }
}

const report = { fights: 0, turns: 0, screens: {} };
try {
  await page.navigate(url + '?seed=' + seed, 1000);
  if (strong) {
    // The title screen is up; start the run through the real button, then give the keeper a heavy deck.
    await clickSel('.title-screen .btn.amber');
    await page.sleep(400);
    await page.evaluate(`(() => { const run = SG.Flow.getRun(); run.maxHp = 400; run.hp = 400;
      for (let i = 0; i < 5; i++) { run.deck.push(SG.Run.makeCard('lantern_lance', true)); run.deck.push(SG.Run.makeCard('tidal_crush', true)); run.deck.push(SG.Run.makeCard('keepers_vigil', true)); }
      SG.Flow.refreshTopbar(); })()`);
  } else {
    await clickSel('.title-screen .btn.amber');
  }
  const started = Date.now();
  for (let step = 0; step < 900 && Date.now() - started < 12 * 60 * 1000; step++) {
    const screen = await screenName();
    report.screens[screen] = (report.screens[screen] || 0) + 1;
    if (screen === 'summary') break;
    if (screen === 'map') {
      // Prefer rest when hurt, otherwise take the first available room.
      await clickSel('.node.avail', 0);
    } else if (screen === 'combat') {
      await playCombatTurn();
      report.turns++;
    } else if (screen === 'reward') {
      await clickSel('.choice-row .card', step % 3);
    } else if (screen === 'rest') {
      const hurt = await page.evaluate(`SG.Flow.getRun().hp < SG.Flow.getRun().maxHp * 0.7`);
      await clickSel('.panel .btn.amber', hurt ? 0 : 1);
      if (!hurt) { await page.sleep(300); await clickSel('#overlay .card', 0); }
    } else if (screen === 'shop') {
      await clickSel('.shop-col .card.pickable', 0);
      await page.sleep(250);
      await clickSel('.btn.big:not(.amber)', 0);
    } else if (screen === 'event') {
      await clickSel('.event-choices .btn:not([disabled])', 0);
      await page.sleep(300);
      await clickSel('.event-choices .btn.amber', 0);
    } else if (screen === 'treasure') {
      await clickSel('.btn.amber', 0);
    } else if (screen === 'overlay') {
      await page.key('Escape');
    }
    await page.sleep(350);
  }
  const final = await page.evaluate(`(() => { const run = SG.Flow.getRun(); const s = document.querySelector('.summary .headline');
    return { over: run && run.over, cause: run && run.cause, floor: run && run.floor, deck: run && run.deck.length, headline: s && s.textContent }; })()`);
  console.log('seed', seed, strong ? '(strong deck)' : '', 'result', JSON.stringify(final), 'turns', report.turns, 'screens', JSON.stringify(report.screens));
  console.log('page errors:', page.errors.length ? page.errors : 'none');
  if (process.argv.includes('--shot')) await page.screenshot(process.argv[process.argv.indexOf('--shot') + 1]);
} finally {
  await page.close();
}
