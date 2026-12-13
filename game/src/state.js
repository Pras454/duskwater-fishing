// Game state: progress, the day, quests, persistence and screenshot presets.
import { SPECIES, QUEST_POOL, CASTS_PER_DAY } from './config.js';

const SAVE_KEY = 'duskwater-save-v1';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function freshProgress() {
  return {
    coins: 35, level: 1, xp: 0, day: 1,
    upgrades: { rod: 0, reel: 0, line: 0 },
    dex: {}, records: {}, totalCaught: 0, bestKg: 0,
  };
}

export function questsForDay(day) {
  const rng = makeRng(day * 7919 + 13);
  const pool = [...QUEST_POOL];
  const picked = [];
  while (picked.length < 3 && pool.length) picked.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return picked.map(q => ({ ...q, progress: 0, done: false, spotsSeen: [] }));
}

export function createGame(seed = 1) {
  const g = {
    rng: makeRng(seed), seed, t: 0,
    scene: 'title', // title | aim | casting | waiting | bite | reel | catch | dex | log | dayend
    prevScene: 'aim',
    progress: freshProgress(),
    spot: 0, bait: 0, phaseIndex: 0,
    castsLeft: CASTS_PER_DAY, dayCatch: [], dayCoins: 0,
    quests: questsForDay(1),
    power: 0, powerDir: 1, castX: 0, castY: 0, bobber: null,
    waitT: 0, biteT: 0, biteWindow: 0, nibbles: 0,
    fish: null, tension: 0, reelProgress: 0, redT: 0, slackT: 0, surge: 0, surgeT: 0,
    lastCatch: null, message: '', messageT: 0, splash: [], fireflies: [],
    held: false, dexTab: 'dex', logLines: [],
  };
  for (let i = 0; i < 42; i++) g.fireflies.push({ x: g.rng(), y: .25 + g.rng() * .6, p: g.rng() * 9, s: .5 + g.rng() });
  return g;
}

export function phaseOf(g) { return ['dusk', 'night', 'dawn'][g.phaseIndex % 3]; }

export function dexCount(g) { return Object.keys(g.progress.dex).length; }

export function saveProgress(g) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(g.progress)); } catch { /* private mode */ }
}

export function loadProgress(g) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const p = JSON.parse(raw);
    if (p && typeof p.coins === 'number') { g.progress = { ...freshProgress(), ...p }; return true; }
  } catch { /* corrupted save: start fresh */ }
  return false;
}

export function startDay(g) {
  g.castsLeft = CASTS_PER_DAY;
  g.dayCatch = []; g.dayCoins = 0;
  g.quests = questsForDay(g.progress.day);
  g.phaseIndex = 0; g.fish = null; g.bobber = null; g.lastCatch = null;
  g.scene = 'aim';
  say(g, `Day ${g.progress.day} on Duskwater — ${CASTS_PER_DAY} casts before dark.`);
}

export function say(g, text, seconds = 3.2) { g.message = text; g.messageT = seconds; }

export function applyCatchToQuests(g, caught) {
  for (const q of g.quests) {
    if (q.done) continue;
    if (q.kind === 'rare' && caught.species.rarity >= 1) q.progress++;
    if (q.kind === 'kg') q.progress = Math.min(q.goal, +(q.progress + caught.kg).toFixed(1));
    if (q.kind === 'count') q.progress++;
    if (q.kind === 'big' && caught.kg >= 2) q.progress = 1;
    if (q.kind === 'epic' && caught.species.rarity >= 2) q.progress = 1;
    if (q.kind === 'spots') {
      if (!q.spotsSeen.includes(g.spot)) q.spotsSeen.push(g.spot);
      q.progress = q.spotsSeen.length;
    }
    if (q.progress >= q.goal) {
      q.done = true;
      g.progress.coins += q.reward; g.dayCoins += q.reward;
      g.logLines.unshift(`Quest complete: ${q.text} (+${q.reward} coins)`);
    }
  }
}

export function recordCatch(g, caught) {
  const p = g.progress, sp = caught.species;
  p.coins += caught.coins; g.dayCoins += caught.coins;
  p.totalCaught++; p.bestKg = Math.max(p.bestKg, caught.kg);
  const isNew = !p.dex[sp.id];
  const isRecord = !p.records[sp.id] || caught.kg > p.records[sp.id];
  p.dex[sp.id] = (p.dex[sp.id] || 0) + 1;
  if (isRecord) p.records[sp.id] = caught.kg;
  p.xp += 4 + sp.rarity * 6 + Math.floor(caught.kg);
  while (p.xp >= p.level * 40) { p.xp -= p.level * 40; p.level++; }
  g.dayCatch.push(caught);
  applyCatchToQuests(g, caught);
  saveProgress(g);
  return { isNew, isRecord };
}

// Deterministic, genuinely reachable states for the maker's screenshots (?shot=...).
export function applyShotPreset(g, shot) {
  const p = g.progress;
  p.coins = 186; p.level = 4; p.xp = 62; p.day = 3; p.totalCaught = 27; p.bestKg = 7.4;
  p.upgrades = { rod: 1, reel: 1, line: 1 };
  for (const id of ['ember-perch', 'reed-dace', 'slate-bream', 'copper-koi', 'violet-tetra', 'jetty-pike', 'gilded-carp'])
    p.dex[id] = 2 + Math.floor(g.rng() * 4);
  p.records = { 'ember-perch': .9, 'reed-dace': .5, 'slate-bream': 1.8, 'copper-koi': 2.8, 'violet-tetra': .4, 'jetty-pike': 4.1, 'gilded-carp': 7.4 };
  g.quests = questsForDay(3);
  g.quests[0].progress = Math.min(2, g.quests[0].goal);
  g.dayCatch = [
    { species: SPECIES[3], kg: 2.8, cm: 54, coins: 31 },
    { species: SPECIES[0], kg: .8, cm: 31, coins: 7 },
    { species: SPECIES[5], kg: 4.1, cm: 78, coins: 39 },
  ];
  g.dayCoins = 77; g.castsLeft = 7; g.spot = 1; g.bait = 1;
  if (shot === 'title') { g.scene = 'title'; g.phaseIndex = 0; }
  if (shot === 'reel') {
    g.scene = 'reel'; g.phaseIndex = 0;
    g.fish = { species: SPECIES[9], kg: 9.6, cm: 112, coins: 214, fight: 1.25 };
    g.tension = .58; g.reelProgress = .46; g.surge = 1; g.held = true;
    g.bobber = { x: 905, y: 520 };
  }
  if (shot === 'catch') {
    g.scene = 'catch'; g.phaseIndex = 1;
    g.lastCatch = { species: SPECIES[9], kg: 9.6, cm: 112, coins: 214, isNew: true, isRecord: true };
    g.fish = g.lastCatch;
  }
  if (shot === 'dex') { g.scene = 'dex'; g.dexTab = 'dex'; g.phaseIndex = 0; }
  if (shot === 'log') { g.scene = 'log'; g.phaseIndex = 2; }
  g.t = 12.4;
}
