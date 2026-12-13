// Headless play-test: loads the game's rules scripts (no DOM) and plays many full runs with a
// simple greedy keeper, to prove a run can be won and lost and nothing throws.
//   node tools/simulate.mjs [runs] [startSeed]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const files = ['rng', 'data/cards', 'data/enemies', 'data/keepsakes', 'data/events', 'combat', 'map', 'run'];
const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of files) {
  const url = new URL(`../game/js/${f}.js`, import.meta.url);
  vm.runInContext(readFileSync(url, 'utf8'), sandbox, { filename: `${f}.js` });
}
const SG = sandbox.SG;

/** Score a card for the reward screen: attacks and good rares first, status never. */
function cardWorth(id) {
  const def = SG.CARDS[id];
  const base = { common: 1, uncommon: 2, rare: 3 }[def.rarity] ?? 0;
  return base + (def.kind === 'strike' ? 0.5 : 0) + (def.cost === 0 ? 0.3 : 0);
}

/** One turn of greedy play: block when the incoming damage threatens, otherwise hit. */
function playTurn(st) {
  const incoming = () => SG.Combat.aliveEnemies(st).reduce((sum, e) => {
    const it = e.intent;
    return sum + (it && it.kind === 'attack' ? (it.dmg + e.swell) * it.hits : 0);
  }, 0);
  for (let guard = 0; guard < 20 && !st.over; guard++) {
    const playable = st.hand.filter((c) => SG.Combat.canPlay(st, c));
    if (!playable.length) break;
    const needWard = incoming() > st.player.ward;
    playable.sort((a, b) => {
      const da = SG.CARDS[a.id], db = SG.CARDS[b.id];
      const pa = (needWard && da.kind === 'guard' ? 3 : 0) + (da.kind === 'strike' ? 2 : 0) + (da.kind === 'rite' ? 1 : 0) - SG.cardCost(a) * 0.1;
      const pb = (needWard && db.kind === 'guard' ? 3 : 0) + (db.kind === 'strike' ? 2 : 0) + (db.kind === 'rite' ? 1 : 0) - SG.cardCost(b) * 0.1;
      return pb - pa;
    });
    const alive = SG.Combat.aliveEnemies(st).sort((a, b) => a.hp - b.hp);
    if (!SG.Combat.playCard(st, playable[0].uid, alive[0].uid)) break;
  }
}

/** Fight one room out. Returns 'win' or 'lose'. */
function fight(run, node) {
  const rng = SG.makeRng('combat:' + run.seed + ':' + node.id);
  const st = SG.Combat.create(run, SG.Run.encounterFor(run, node), rng);
  SG.Combat.begin(st);
  for (let turn = 0; turn < 60 && !st.over; turn++) {
    playTurn(st);
    if (st.over) break;
    SG.Combat.endPlayerTurn(st);
    while (SG.Combat.enemyStep(st)) { /* each call is one enemy's act */ }
  }
  if (st.over === 'win') { SG.Combat.finish(st); return { result: 'win', st }; }
  return { result: 'lose', st };
}

function chooseCard(run, node) {
  const choices = SG.Run.cardChoices(run, node);
  const best = choices.sort((a, b) => cardWorth(b) - cardWorth(a))[0];
  if (run.deck.length < 22 || cardWorth(best) >= 2.5) SG.Run.addCard(run, best);
}

function visit(run, node) {
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    const out = fight(run, node);
    if (out.result === 'lose') { SG.Run.finishRun(run, 'lose', out.st.cause); return; }
    if (node.type === 'elite') run.stats.elites += 1;
    run.gold += SG.Run.goldFor(run, node);
    if (node.type === 'boss') { SG.Run.finishRun(run, 'win', 'The Undertow is stilled'); return; }
    chooseCard(run, node);
    if (node.type === 'elite') SG.Run.openTreasure(run, node);
  } else if (node.type === 'rest') {
    if (run.hp < run.maxHp * 0.7) SG.Run.restHealChoice(run);
    else { const list = SG.Run.upgradeable(run); if (list.length) SG.Run.upgradeCard(list[0]); }
  } else if (node.type === 'treasure') {
    SG.Run.openTreasure(run, node);
  } else if (node.type === 'bottle') {
    const ev = SG.Run.eventFor(run, node);
    const R = SG.Run.eventHelpers(run);
    const ok = ev.choices.filter((c) => !c.req || c.req(run));
    ok[0].run(R);
  } else if (node.type === 'market') {
    const shop = SG.Run.buildShop(run, node);
    for (const item of shop.cards) if (!item.sold && run.gold >= item.price && cardWorth(item.id) >= 2) { run.gold -= item.price; SG.Run.addCard(run, item.id); item.sold = true; }
  }
}

function playRun(seed) {
  const run = SG.Run.create(seed);
  let guard = 0;
  while (!run.over && guard++ < 40) {
    const options = SG.Run.availableNodes(run);
    // Prefer rests when hurt, fights otherwise; avoid elites below 60% HP.
    const hurt = run.hp < run.maxHp * 0.6;
    options.sort((a, b) => score(b, hurt) - score(a, hurt));
    SG.Run.enterNode(run, options[0]);
    visit(run, options[0]);
  }
  return run;
}

function score(node, hurt) {
  const table = { rest: hurt ? 5 : 1, market: 2, treasure: 4, bottle: 2.5, fight: 3, elite: hurt ? 0 : 3.2, boss: 9 };
  return table[node.type] ?? 0;
}

const total = Number(process.argv[2] ?? 100);
const first = Number(process.argv[3] ?? 1);
let wins = 0;
let floorSum = 0;
const causes = {};
for (let i = 0; i < total; i++) {
  const run = playRun(first + i);
  if (run.over === 'win') wins++;
  floorSum += run.floor + 1;
  if (run.over === 'lose') causes[run.cause] = (causes[run.cause] || 0) + 1;
}
console.log(`runs ${total}  wins ${wins}  average floors ${(floorSum / total).toFixed(1)}`);
console.log('deaths by cause', causes);
