// Interface panels: HUD, title, catch card, Fish Dex + shop, day log.
// Buttons are registered in g.buttons each frame for mouse/touch input.
import { VIEW, SPECIES, SPOTS, BAITS, UPGRADES, RARITIES, PHASES, CASTS_PER_DAY } from './config.js';
import { roundRect, drawFish } from './art.js';
import { dexCount } from './state.js';
import { greenZone } from './fishing.js';

const { w: W, h: H } = VIEW;
const INK = '#f5eedd', DIM = '#c9bfe0', PANEL = 'rgba(19,13,38,.86)', GOLD = '#ffd54f';

export function text(ctx, s, x, y, size = 20, color = INK, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(10,6,24,.38)'; ctx.fillText(s, x + 1.4, y + 1.4);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function panel(ctx, x, y, w, h, r = 18) {
  ctx.fillStyle = PANEL; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,130,.4)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, r); ctx.stroke();
}

export function button(ctx, g, id, x, y, w, h, label, opts = {}) {
  const hover = g.mouse && g.mouse.x >= x && g.mouse.x <= x + w && g.mouse.y >= y && g.mouse.y <= y + h;
  ctx.fillStyle = opts.active ? 'rgba(255,166,88,.92)' : hover ? 'rgba(94,64,140,.95)' : 'rgba(43,30,76,.92)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = opts.active ? '#ffe2b0' : 'rgba(255,200,130,.45)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.active ? '#2b1608' : INK, 'center');
  g.buttons.push({ id, x, y, w, h });
}

export function drawHUD(ctx, g) {
  const p = g.progress;
  panel(ctx, 18, 16, 470, 76);
  text(ctx, 'DUSKWATER', 40, 42, 30, GOLD);
  text(ctx, `Day ${p.day} · ${PHASES[g.phaseIndex % 3].label} · Lv ${p.level}`, 40, 72, 17, DIM);
  text(ctx, `● ${p.coins}`, 300, 42, 27, GOLD, 'center');
  text(ctx, 'coins', 300, 72, 14, DIM, 'center');
  text(ctx, `${g.castsLeft}/${CASTS_PER_DAY}`, 414, 42, 26, INK, 'center');
  text(ctx, 'casts left', 414, 72, 14, DIM, 'center');
  // quest card
  panel(ctx, 908, 16, 354, 118);
  text(ctx, 'TODAY’S QUESTS', 930, 40, 16, GOLD);
  g.quests.forEach((q, i) => {
    const label = `${q.done ? '✓' : '○'} ${q.text}`;
    text(ctx, label, 930, 68 + i * 24, 15.5, q.done ? '#9fe8b0' : INK);
    text(ctx, `${Math.min(q.progress, q.goal)}/${q.goal} · +${q.reward}`, 1240, 68 + i * 24, 14, DIM, 'right');
  });
  // day tally
  const kg = g.dayCatch.reduce((a, c) => a + c.kg, 0);
  panel(ctx, 18, H - 92, 392, 76);
  text(ctx, `Caught today: ${g.dayCatch.length} fish · ${kg.toFixed(1)} kg`, 40, H - 66, 19);
  text(ctx, `Day’s worth so far: ${g.dayCoins} coins · Dex ${dexCount(g)}/12`, 40, H - 38, 16, DIM);
}

export function drawSpotBaitBar(ctx, g) {
  if (!['aim', 'casting'].includes(g.scene)) return;
  panel(ctx, 438, H - 108, 824, 92);
  text(ctx, `SPOT — ${SPOTS[g.spot].note}`, 462, H - 84, 14.5, GOLD);
  SPOTS.forEach((s, i) => button(ctx, g, `spot${i}`, 462 + i * 262, H - 72, 252, 42, `${s.name} · ${s.depth}`, { active: g.spot === i, size: 16 }));
}

export function drawBaitChips(ctx, g) {
  if (!['aim', 'casting'].includes(g.scene)) return;
  panel(ctx, 438, H - 158, 824, 44);
  BAITS.forEach((b, i) => {
    const label = `${i + 1} · ${b.name}${b.price ? ` · ${b.price}c` : ''}`;
    button(ctx, g, `bait${i}`, 462 + i * 262, H - 152, 252, 32, label, { active: g.bait === i, size: 15 });
  });
  button(ctx, g, 'dex', 516, 18, 150, 40, 'Fish Dex', { size: 16 });
  button(ctx, g, 'log', 680, 18, 150, 40, 'Day Log', { size: 16 });
}

export function drawPrompt(ctx, g) {
  let s = '';
  if (g.scene === 'aim') s = 'Hold SPACE or mouse to charge your cast — release near the gold zone';
  if (g.scene === 'casting') s = 'Release to cast!';
  if (g.scene === 'waiting') s = 'Watch the bobber… strike only when the ! appears';
  if (g.scene === 'bite') s = 'STRIKE! Press SPACE / click NOW';
  if (g.scene === 'reel') s = g.held ? 'Reeling… watch the tension!' : 'Hold to reel — release to cool the line';
  if (s) {
    ctx.font = '700 23px Georgia, serif';
    const wdt = ctx.measureText(s).width + 56;
    panel(ctx, (W - wdt) / 2, 104, wdt, 48, 24);
    text(ctx, s, W / 2, 129, 23, g.scene === 'bite' ? GOLD : INK, 'center');
  }
  if (g.messageT > 0 && g.message) {
    ctx.font = '700 20px Georgia, serif';
    const wdt = ctx.measureText(g.message).width + 48;
    panel(ctx, (W - wdt) / 2, 162, wdt, 42, 21);
    text(ctx, g.message, W / 2, 184, 20, '#ffe2b0', 'center');
  }
}

export function drawPowerMeter(ctx, g) {
  if (g.scene !== 'casting') return;
  const x = 196, y = 196, h = 220, wdt = 30;
  panel(ctx, x - 14, y - 44, wdt + 28, h + 74);
  text(ctx, 'CAST', x + wdt / 2, y - 24, 15, GOLD, 'center');
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, '#4fc3f7'); grad.addColorStop(.72, '#9fe8b0'); grad.addColorStop(.86, GOLD); grad.addColorStop(1, '#e5484d');
  ctx.fillStyle = 'rgba(255,255,255,.14)'; roundRect(ctx, x, y, wdt, h, 8); ctx.fill();
  const fh = h * g.power;
  ctx.fillStyle = grad; roundRect(ctx, x, y + h - fh, wdt, fh, 8); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  const goldY = y + h * (1 - .78);
  ctx.beginPath(); ctx.moveTo(x - 8, goldY); ctx.lineTo(x + wdt + 8, goldY); ctx.stroke();
  text(ctx, '★', x + wdt + 24, goldY, 20, GOLD, 'center');
  text(ctx, `${Math.round(g.power * 100)}%`, x + wdt / 2, y + h + 22, 17, INK, 'center');
}

export function drawBiteMark(ctx, g, bob) {
  if (g.scene !== 'bite' || !bob) return;
  const pulse = 1 + Math.sin(g.t * 18) * .14;
  ctx.save(); ctx.translate(bob.bx, bob.by - 74); ctx.scale(pulse, pulse);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a08'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, '!', 0, 2, 44, '#5e3603', 'center', 900);
  ctx.restore();
  // shrinking hook window ring
  ctx.strokeStyle = '#ff8a80'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(bob.bx, bob.by - 74, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (g.biteT / g.biteWindow)); ctx.stroke();
}

export function drawReelMeters(ctx, g) {
  if (g.scene !== 'reel' || !g.fish) return;
  const sp = g.fish.species, rar = RARITIES[sp.rarity];
  panel(ctx, 330, 556, 700, 132);
  text(ctx, `${rar.label.toUpperCase()} ON THE LINE!`, 356, 584, 24, rar.color);
  text(ctx, `~${g.fish.kg.toFixed(1)} kg · ${sp.pattern} fighter`, 1004, 584, 17, DIM, 'right');
  // tension bar with green zone
  const x = 356, y = 606, wdt = 648, h = 24, zone = greenZone(g);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; roundRect(ctx, x, y, wdt, h, 8); ctx.fill();
  ctx.fillStyle = 'rgba(120,230,150,.55)';
  ctx.fillRect(x + wdt * zone.lo, y, wdt * (zone.hi - zone.lo), h);
  ctx.fillStyle = 'rgba(229,72,77,.65)';
  ctx.fillRect(x + wdt * .92, y, wdt * .08, h);
  const tx = x + wdt * Math.min(1, g.tension);
  ctx.fillStyle = g.tension > .92 ? 'rgba(255,82,82,.5)' : 'rgba(255,213,79,.4)';
  roundRect(ctx, x, y, Math.max(8, tx - x), h, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(tx - 3, y - 6, 6, h + 12);
  ctx.fillStyle = g.tension > .92 ? '#ff5252' : GOLD;
  ctx.beginPath(); ctx.moveTo(tx - 9, y - 16); ctx.lineTo(tx + 9, y - 16); ctx.lineTo(tx, y - 5); ctx.closePath(); ctx.fill();
  text(ctx, 'LINE TENSION', x, y + 42, 13, DIM);
  text(ctx, g.tension > .92 ? '⚠ ABOUT TO SNAP — RELEASE!' : g.surge > .9 ? 'It surges! Ease off…' : 'Steady… keep it in the green', x + wdt, y + 42, 15, g.tension > .92 ? '#ff8a80' : INK, 'right');
  // progress
  const py = 662;
  ctx.fillStyle = 'rgba(255,255,255,.14)'; roundRect(ctx, x, py, wdt, 14, 7); ctx.fill();
  ctx.fillStyle = '#4fc3f7'; roundRect(ctx, x, py, Math.max(8, wdt * g.reelProgress), 14, 7); ctx.fill();
  text(ctx, `Reeled in ${Math.round(g.reelProgress * 100)}%`, x + wdt, py + 7, 13, '#eaf6ff', 'right');
}

export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(12,7,30,.34)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'DUSKWATER', W / 2, 168, 104, GOLD, 'center', 900);
  text(ctx, 'a dusk fishing game', W / 2, 232, 30, INK, 'center', 400);
  panel(ctx, 390, 272, 500, 196);
  const lines = [
    'Hold to charge the cast, release in the gold.',
    'Strike when the ! flashes over the bobber.',
    'Hold to reel, release when it surges —',
    'keep the tension in the green or lose it.',
    '12 casts a day · 12 species · quests & upgrades',
  ];
  lines.forEach((s, i) => text(ctx, s, W / 2, 306 + i * 32, 19.5, i === 4 ? GOLD : INK, 'center', i === 4 ? 700 : 400));
  button(ctx, g, 'play', 520, 496, 240, 62, '▶  Start fishing', { active: true, size: 24 });
  button(ctx, g, 'dex', 420, 578, 200, 48, 'Fish Dex', { size: 19 });
  button(ctx, g, 'log', 660, 578, 200, 48, 'Day Log', { size: 19 });
  const p = g.progress;
  text(ctx, `Level ${p.level} angler · ${p.coins} coins · Dex ${dexCount(g)}/12 · best ${p.bestKg ? p.bestKg.toFixed(1) + ' kg' : '—'}`, W / 2, 662, 18, DIM, 'center');
}

export function drawCatchCard(ctx, g) {
  const c = g.lastCatch; if (!c) return;
  const sp = c.species, rar = RARITIES[sp.rarity];
  ctx.fillStyle = 'rgba(10,6,26,.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 108, 600, 500, 26);
  ctx.fillStyle = rar.glow; roundRect(ctx, 356, 124, 568, 252, 20); ctx.fill();
  const bob = Math.sin(g.t * 2.2) * 7;
  drawFish(ctx, sp, W / 2, 252 + bob, 340, { wiggle: g.t * 3 });
  text(ctx, rar.label.toUpperCase(), W / 2, 148, 20, rar.color, 'center', 900);
  text(ctx, sp.name, W / 2, 416, 46, INK, 'center', 900);
  text(ctx, `${c.kg.toFixed(1)} kg · ${c.cm} cm`, W / 2, 462, 27, GOLD, 'center');
  const badges = [];
  if (c.isNew) badges.push('★ NEW SPECIES — added to Fish Dex');
  if (c.isRecord) badges.push('🏆 NEW PERSONAL RECORD');
  badges.forEach((s, i) => text(ctx, s, W / 2, 498 + i * 28, 18, '#9fe8b0', 'center'));
  text(ctx, `Sold for ${c.coins} coins · caught today: ${g.dayCatch.length} · casts left: ${g.castsLeft}`, W / 2, 498 + badges.length * 28 + 6, 17.5, DIM, 'center');
  button(ctx, g, 'continue', 540, 622, 200, 50, 'Keep fishing', { active: true, size: 20 });
}

export function drawDexShop(ctx, g) {
  ctx.fillStyle = 'rgba(10,6,26,.62)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 110, 56, 1060, 608, 24);
  text(ctx, 'FISH DEX', 150, 100, 36, GOLD);
  text(ctx, `${dexCount(g)} of 12 species found`, 1130, 100, 19, DIM, 'right');
  button(ctx, g, 'tab-dex', 150, 128, 150, 42, 'Collection', { active: g.dexTab === 'dex', size: 17 });
  button(ctx, g, 'tab-shop', 314, 128, 150, 42, 'Tackle Shop', { active: g.dexTab === 'shop', size: 17 });
  button(ctx, g, 'close', 1020, 128, 110, 42, 'Close ✕', { size: 17 });
  if (g.dexTab === 'dex') {
    SPECIES.forEach((sp, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 150 + col * 256, y = 196 + row * 148, wdt = 240, h = 134;
      const found = g.progress.dex[sp.id];
      ctx.fillStyle = found ? RARITIES[sp.rarity].glow : 'rgba(255,255,255,.06)';
      roundRect(ctx, x, y, wdt, h, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,130,.3)'; ctx.lineWidth = 1.5; roundRect(ctx, x, y, wdt, h, 14); ctx.stroke();
      drawFish(ctx, sp, x + wdt / 2, y + 44, 132, { silhouette: !found, wiggle: g.t * 2 + i });
      text(ctx, found ? sp.name : '???', x + wdt / 2, y + 96, 17, found ? INK : DIM, 'center');
      const sub = found
        ? `${RARITIES[sp.rarity].label} · ×${found} · best ${(g.progress.records[sp.id] || 0).toFixed(1)} kg`
        : `${RARITIES[sp.rarity].label} · not caught yet`;
      text(ctx, sub, x + wdt / 2, y + 118, 13.5, RARITIES[sp.rarity].color, 'center');
    });
  } else {
    text(ctx, `You have ${g.progress.coins} coins. Better tackle lands heavier fish.`, 150, 206, 19, DIM);
    UPGRADES.forEach((up, i) => {
      const y = 244 + i * 128, tier = g.progress.upgrades[up.id];
      ctx.fillStyle = 'rgba(255,255,255,.06)'; roundRect(ctx, 150, y, 980, 110, 16); ctx.fill();
      text(ctx, up.name.toUpperCase(), 182, y + 32, 17, GOLD);
      text(ctx, up.tiers[tier], 182, y + 64, 27, INK);
      text(ctx, up.note, 182, y + 92, 15.5, DIM);
      for (let t = 0; t < 4; t++) {
        ctx.fillStyle = t <= tier ? GOLD : 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.arc(620 + t * 34, y + 56, 11, 0, 7); ctx.fill();
      }
      if (tier < 3) {
        const cost = up.costs[tier + 1];
        button(ctx, g, `buy-${up.id}`, 830, y + 28, 268, 54,
          `Upgrade: ${up.tiers[tier + 1]} · ${cost}c`, { active: g.progress.coins >= cost, size: 17 });
      } else text(ctx, '★ BEST IN CLASS', 964, y + 56, 20, GOLD, 'center');
    });
  }
}

export function drawLog(ctx, g, dayEnd = false) {
  ctx.fillStyle = 'rgba(10,6,26,.62)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 64, 700, 592, 24);
  text(ctx, dayEnd ? `DAY ${g.progress.day} — THE LAKE AT REST` : 'DAY LOG', W / 2, 112, 34, GOLD, 'center', 900);
  const kg = g.dayCatch.reduce((a, c) => a + c.kg, 0);
  const best = g.dayCatch.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null);
  text(ctx, `${g.dayCatch.length} fish · ${kg.toFixed(1)} kg · ${g.dayCoins} coins earned today`, W / 2, 152, 20, INK, 'center');
  if (best) text(ctx, `Best catch: ${best.species.name}, ${best.kg.toFixed(1)} kg`, W / 2, 182, 18, DIM, 'center');
  let y = 226;
  if (!g.dayCatch.length) { text(ctx, 'Nothing caught yet today. The fish are waiting…', W / 2, y + 20, 19, DIM, 'center'); y += 56; }
  for (const c of g.dayCatch.slice(-8)) {
    drawFish(ctx, c.species, 410, y, 92, { wiggle: g.t * 2 });
    text(ctx, c.species.name, 486, y - 11, 19, INK);
    text(ctx, `${RARITIES[c.species.rarity].label} · ${c.kg.toFixed(1)} kg · ${c.cm} cm`, 486, y + 15, 15, RARITIES[c.species.rarity].color);
    text(ctx, `+${c.coins}c`, 920, y, 19, GOLD, 'right');
    y += 52;
  }
  const done = g.quests.filter(q => q.done).length;
  text(ctx, `Quests completed: ${done}/${g.quests.length} · Dex ${dexCount(g)}/12 · Level ${g.progress.level}`, W / 2, 586, 17.5, DIM, 'center');
  if (dayEnd) button(ctx, g, 'nextday', 520, 610, 240, 52, `Start Day ${g.progress.day + 1} ▶`, { active: true, size: 20 });
  else button(ctx, g, 'close', 565, 610, 150, 46, 'Close ✕', { size: 18 });
}
