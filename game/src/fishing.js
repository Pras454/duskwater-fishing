// Fishing rules: casting, species choice, the bite, and the reel fight.
import { SPECIES, SPOTS, BAITS, VIEW } from './config.js';
import { phaseOf, say, recordCatch, saveProgress } from './state.js';

export function luckOf(g) {
  return SPOTS[g.spot].luck + BAITS[g.bait].luck + Math.floor(g.progress.level / 3);
}

export function pickSpecies(g, castQuality) {
  const phase = phaseOf(g), luck = luckOf(g) + castQuality * 3;
  const weights = SPECIES.map(sp => {
    let w = [100, 34, 11, 3.2][sp.rarity];
    if (sp.spots.includes(g.spot)) w *= 2.6; else w *= .22;
    if (sp.phase === phase) w *= 2.4; else if (sp.phase !== 'any') w *= .3;
    w *= 1 + luck * [.02, .14, .3, .55][sp.rarity];
    return w;
  });
  let roll = g.rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

export function rollFish(g, castQuality) {
  const sp = pickSpecies(g, castQuality);
  const t = Math.pow(g.rng(), 1.6); // most fish modest, a few monsters
  const kg = +(sp.minKg + (sp.maxKg - sp.minKg) * t).toFixed(1);
  const cm = Math.round(18 + Math.cbrt(kg) * 34 * (sp.long ? 1.35 : sp.eel ? 1.6 : 1));
  const coins = Math.round(sp.coins * (.7 + kg / sp.maxKg * .9));
  return { species: sp, kg, cm, coins, fight: .55 + sp.rarity * .28 + kg / sp.maxKg * .7 };
}

export function beginCast(g) {
  if (g.castsLeft <= 0) { g.scene = 'dayend'; return false; }
  const bait = BAITS[g.bait];
  if (bait.price > 0) {
    if (g.progress.coins < bait.price) { say(g, 'Not enough coins for a Gilded Grub — pick another bait (1-3).'); return false; }
    g.progress.coins -= bait.price;
  }
  g.castsLeft--;
  g.scene = 'casting'; g.power = 0; g.powerDir = 1;
  return true;
}

export function releaseCast(g) {
  const quality = 1 - Math.abs(g.power - .78) / .78; // sweet spot near 78% power
  g.castQuality = Math.max(0, quality);
  const reach = .38 + g.power * .58;
  g.bobber = { x: 300 + reach * 820, y: VIEW.waterY + 26 + g.power * 120, fly: 0, fromX: 268, fromY: 300 };
  g.scene = 'waiting';
  g.waitT = 1.6 + g.rng() * 3.4 - g.castQuality;
  g.nibbles = 0; g.fish = rollFish(g, g.castQuality);
  saveProgress(g);
}

export function updateWaiting(g, dt) {
  if (g.bobber && g.bobber.fly < 1) { g.bobber.fly = Math.min(1, g.bobber.fly + dt * 1.7); return; }
  g.waitT -= dt;
  if (g.waitT < 1.1 && g.nibbles === 0 && g.rng() < dt * 2) { g.nibbles = 1; splash(g, g.bobber.x, g.bobber.y, 5); }
  if (g.waitT <= 0) {
    g.scene = 'bite';
    g.biteWindow = Math.max(.55, 1.05 - g.fish.species.rarity * .12);
    g.biteT = g.biteWindow;
    splash(g, g.bobber.x, g.bobber.y, 16);
  }
}

export function hookFish(g) {
  if (g.scene !== 'bite') return 'early';
  g.scene = 'reel';
  g.tension = .34; g.reelProgress = .06; g.redT = 0; g.slackT = 0; g.surgeT = .8; g.surge = 0;
  splash(g, g.bobber.x, g.bobber.y, 26);
  return 'hooked';
}

export function missBite(g, why) {
  g.fish = null; g.bobber = null; g.scene = 'aim';
  say(g, why === 'early' ? 'Too soon — it was only nibbling.' : 'It slipped the hook. Watch for the ! and strike.');
  advancePhaseMaybe(g);
}

// The reel fight: hold to gain line but raise tension; release to cool the line
// while the fish surges in species-specific patterns. Reading the surge, not
// mashing, is what lands heavy fish.
export function updateReel(g, dt) {
  const rod = g.progress.upgrades.rod, reel = g.progress.upgrades.reel, line = g.progress.upgrades.line;
  g.surgeT -= dt;
  if (g.surgeT <= 0) {
    const pattern = g.fish.species.pattern;
    g.surge = pattern === 'steady' ? .45 + g.rng() * .4
      : pattern === 'darter' ? (g.rng() < .5 ? .15 : 1.25)
      : pattern === 'heavy' ? .8 + g.rng() * .55
      : (g.rng() < .4 ? 0 : 1.15); // trickster: fake calm, then a run
    g.surgeT = pattern === 'darter' ? .45 + g.rng() * .5 : .8 + g.rng() * .9;
  }
  g.fish.fight = Math.max(.45, g.fish.fight - dt * .014); // the fish tires as the fight goes on
  const fight = g.fish.fight;
  if (g.held) {
    g.reelProgress += dt * (.115 + reel * .026) * (1.3 - g.surge * .5);
    g.tension += dt * (.27 + g.surge * .52) * fight;
  } else {
    g.reelProgress -= dt * .016 * (0.4 + g.surge);
    g.tension -= dt * .62;
  }
  g.tension = Math.max(0, Math.min(1.15, g.tension));
  g.reelProgress = Math.max(0, g.reelProgress);
  if (g.tension > .92) g.redT += dt; else g.redT = Math.max(0, g.redT - dt * 2);
  if (g.tension < .1 && g.surge > .9) g.slackT += dt; else g.slackT = Math.max(0, g.slackT - dt * 2);
  if (g.bobber) {
    const targetX = 905 - g.reelProgress * 520;
    g.bobber.x += (targetX - g.bobber.x) * dt * 2.2;
    g.bobber.y = VIEW.waterY + 66 + Math.sin(g.t * 7) * 8 + g.surge * 16;
    if (g.rng() < dt * (4 + g.surge * 10)) splash(g, g.bobber.x, VIEW.waterY + 58, 4);
  }
  if (g.redT > .65 + line * .45) return loseFish(g, 'The line sang, then snapped. Ease off in the red.');
  if (g.slackT > .8) return loseFish(g, 'Slack line on a surge — it shook the hook free.');
  if (g.reelProgress >= 1) return landFish(g);
  return null;
}

export function greenZone(g) {
  const rod = g.progress.upgrades.rod;
  return { lo: .3 - rod * .03, hi: .74 + rod * .05 };
}

function loseFish(g, text) {
  g.fish = null; g.bobber = null; g.scene = 'aim';
  say(g, text);
  advancePhaseMaybe(g);
  return 'lost';
}

function landFish(g) {
  const caught = g.fish;
  const flags = recordCatch(g, caught);
  g.lastCatch = { ...caught, ...flags };
  g.scene = 'catch'; g.bobber = null;
  splash(g, 420, VIEW.waterY + 40, 34);
  return 'caught';
}

export function afterCatch(g) {
  g.fish = null; g.lastCatch = null;
  advancePhaseMaybe(g);
  g.scene = g.castsLeft <= 0 ? 'dayend' : 'aim';
}

function advancePhaseMaybe(g) {
  const used = 12 - g.castsLeft;
  g.phaseIndex = used >= 9 ? 2 : used >= 5 ? 1 : 0;
}

export function splash(g, x, y, n) {
  for (let i = 0; i < n; i++)
    g.splash.push({ x: x + (g.rng() - .5) * 46, y, vx: (g.rng() - .5) * 130, vy: -60 - g.rng() * 150, life: .55 + g.rng() * .4 });
}

export function updateSplashes(g, dt) {
  for (const s of g.splash) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt; s.life -= dt; }
  g.splash = g.splash.filter(s => s.life > 0);
}
