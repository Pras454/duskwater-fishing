// Duskwater entry point: game loop, input, scene flow and rendering.
import { VIEW, SPECIES, UPGRADES } from './config.js';
import { createGame, loadProgress, saveProgress, startDay, say, applyShotPreset } from './state.js';
import { beginCast, releaseCast, updateWaiting, hookFish, missBite, updateReel, afterCatch, updateSplashes } from './fishing.js';
import { drawLake, drawAngler, drawLineAndBobber, drawFish, drawSplashes } from './art.js';
import { drawHUD, drawSpotBaitBar, drawBaitChips, drawPrompt, drawPowerMeter, drawBiteMark, drawReelMeters, drawTitle, drawCatchCard, drawDexShop, drawLog, text } from './panels.js';
import { unlockAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const g = createGame(Number(params.get('seed')) || 20261213);
g.buttons = []; g.mouse = { x: -1, y: -1 };
if (shot) applyShotPreset(g, shot);
else { loadProgress(g); g.scene = 'title'; }

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', resize); resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW.w, r.height / VIEW.h);
  const ox = (r.width - VIEW.w * scale) / 2, oy = (r.height - VIEW.h * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}

function pressButton(id) {
  sfx.ui();
  if (id === 'play') { startDay(g); return; }
  if (id === 'dex') { g.prevScene = g.scene; g.scene = 'dex'; g.dexTab = 'dex'; return; }
  if (id === 'log') { g.prevScene = g.scene; g.scene = 'log'; return; }
  if (id === 'close') { g.scene = g.prevScene === 'dex' || g.prevScene === 'log' ? 'aim' : g.prevScene; return; }
  if (id === 'tab-dex') g.dexTab = 'dex';
  if (id === 'tab-shop') g.dexTab = 'shop';
  if (id === 'continue') afterCatch(g);
  if (id === 'nextday') { g.progress.day++; saveProgress(g); startDay(g); }
  if (id.startsWith('spot')) { g.spot = Number(id.slice(4)); }
  if (id.startsWith('bait')) { g.bait = Number(id.slice(4)); }
  if (id.startsWith('buy-')) {
    const up = UPGRADES.find(u => u.id === id.slice(4));
    const tier = g.progress.upgrades[up.id];
    if (up && tier < 3 && g.progress.coins >= up.costs[tier + 1]) {
      g.progress.coins -= up.costs[tier + 1];
      g.progress.upgrades[up.id]++;
      saveProgress(g); sfx.coin();
      say(g, `${up.tiers[tier + 1]} is yours. ${up.note}.`);
    } else say(g, 'Not enough coins yet — land a few more fish.');
  }
}

function press() {
  unlockAudio();
  const hit = [...g.buttons].reverse().find(b =>
    g.mouse.x >= b.x && g.mouse.x <= b.x + b.w && g.mouse.y >= b.y && g.mouse.y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  g.held = true;
  if (g.scene === 'aim') { if (beginCast(g)) sfx.cast(); }
  else if (g.scene === 'waiting') { missBite(g, 'early'); sfx.snap(); }
  else if (g.scene === 'bite') { if (hookFish(g) === 'hooked') sfx.hook(); }
  else if (g.scene === 'catch') afterCatch(g);
}

function release() {
  g.held = false;
  if (g.scene === 'casting') { releaseCast(g); sfx.plip(); }
}

canvas.addEventListener('pointerdown', ev => { g.mouse = toGame(ev); press(); });
addEventListener('pointerup', release);
canvas.addEventListener('pointermove', ev => { g.mouse = toGame(ev); });
addEventListener('keydown', ev => {
  if (ev.repeat) return;
  unlockAudio();
  if (ev.code === 'Space') { ev.preventDefault(); g.mouse = { x: -1, y: -1 }; press(); }
  if (ev.code === 'Enter' && g.scene === 'title') startDay(g);
  if (ev.code === 'Digit1') g.bait = 0;
  if (ev.code === 'Digit2') g.bait = 1;
  if (ev.code === 'Digit3') g.bait = 2;
  if (ev.code === 'KeyQ') g.spot = (g.spot + 2) % 3;
  if (ev.code === 'KeyE') g.spot = (g.spot + 1) % 3;
  if (ev.code === 'KeyD') { g.prevScene = g.scene; g.scene = 'dex'; }
  if (ev.code === 'KeyL') { g.prevScene = g.scene; g.scene = 'log'; }
  if (ev.code === 'Escape' && (g.scene === 'dex' || g.scene === 'log')) g.scene = g.prevScene === 'title' ? 'title' : 'aim';
  if (ev.code === 'KeyM') say(g, toggleMute() ? 'Sound off.' : 'Sound on.');
});
addEventListener('keyup', ev => { if (ev.code === 'Space') release(); });

let reelTickT = 0;
function update(dt) {
  g.t += dt;
  if (g.messageT > 0) g.messageT -= dt;
  updateSplashes(g, dt);
  if (g.scene === 'casting') {
    g.power += g.powerDir * dt * 1.15;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  }
  if (g.scene === 'waiting') updateWaiting(g, dt);
  if (g.scene === 'bite') {
    g.biteT -= dt;
    if (g.biteT <= 0) { missBite(g, 'late'); sfx.snap(); }
  }
  if (g.scene === 'reel') {
    const before = g.fish;
    const result = updateReel(g, dt);
    if (g.held) { reelTickT -= dt; if (reelTickT <= 0) { sfx.reelTick(); reelTickT = .09; } }
    if (result === 'caught') { sfx.catch(before.species.rarity); status.textContent = `Caught a ${before.species.name}, ${before.kg} kilograms.`; }
    if (result === 'lost') sfx.snap();
  }
}

function drawReelFish() {
  if (g.scene !== 'reel' || !g.fish || !g.bobber) return;
  const leap = Math.max(0, Math.sin(g.t * 2.6)) * (14 + g.surge * 30);
  const size = Math.min(300, 140 + g.fish.kg * 12);
  drawFish(ctx, g.fish.species, g.bobber.x + size * .42, VIEW.waterY + 56 - leap, size,
    { flip: true, wiggle: g.t * 9, alpha: .96 });
}

function render() {
  g.buttons = [];
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17102b'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  drawLake(ctx, g);
  const tip = drawAngler(ctx, g);
  const bob = drawLineAndBobber(ctx, g, tip);
  drawReelFish();
  drawSplashes(ctx, g);
  drawBiteMark(ctx, g, bob);
  if (g.scene === 'title') drawTitle(ctx, g);
  else if (g.scene === 'dex') { drawHUD(ctx, g); drawDexShop(ctx, g); }
  else if (g.scene === 'log') { drawHUD(ctx, g); drawLog(ctx, g, false); }
  else if (g.scene === 'dayend') { drawHUD(ctx, g); drawLog(ctx, g, true); }
  else if (g.scene === 'catch') { drawHUD(ctx, g); drawCatchCard(ctx, g); }
  else {
    drawHUD(ctx, g);
    drawSpotBaitBar(ctx, g);
    drawBaitChips(ctx, g);
    drawPowerMeter(ctx, g);
    drawReelMeters(ctx, g);
    drawPrompt(ctx, g);
  }
  if (isMuted()) text(ctx, 'muted (M)', VIEW.w - 24, VIEW.h - 20, 14, '#c9bfe0', 'right');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt); else { g.t += dt; updateSplashes(g, dt); }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
