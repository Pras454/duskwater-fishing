// All art is drawn with canvas vectors: dusk lake, layered hills, the angler,
// and twelve species-distinct fish. No image assets.
import { VIEW, PHASES } from './config.js';

const { w: W, h: H, waterY } = VIEW;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - s * .05, y - s * .25, s * .1, s * .25);
  for (let i = 0; i < 3; i++) {
    const ww = s * (.62 - i * .15), yy = y - s * .2 - i * s * .3;
    ctx.beginPath(); ctx.moveTo(x - ww / 2, yy); ctx.lineTo(x + ww / 2, yy); ctx.lineTo(x, yy - s * .42); ctx.closePath(); ctx.fill();
  }
}

function hillLayer(ctx, baseY, amp, color, seed, t) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, waterY + 4);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * .004 + seed)) * amp - Math.sin(x * .011 + seed * 2) * amp * .3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, waterY + 4); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + seed * 977) % W;
    const y = baseY - Math.abs(Math.sin(x * .004 + seed)) * amp - Math.sin(x * .011 + seed * 2) * amp * .3;
    pine(ctx, x, y + 6, 34 + ((i * 37 + seed * 10) % 40), color);
  }
}

export function drawLake(ctx, g) {
  const ph = PHASES[g.phaseIndex % 3];
  const sky = ctx.createLinearGradient(0, 0, 0, waterY);
  ph.sky.forEach((c, i) => sky.addColorStop(i / (ph.sky.length - 1), c));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, waterY + 2);
  // stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 130; i++) {
    const x = (i * 389.7) % W, y = (i * 173.3) % (waterY * .72);
    const tw = .35 + .65 * Math.abs(Math.sin(g.t * 1.4 + i));
    ctx.globalAlpha = ph.stars * tw * .9;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // sun / moon with halo
  const sx = ph.sunX * W, sy = ph.sunY * waterY;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
  halo.addColorStop(0, 'rgba(255,220,170,.75)'); halo.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = ph.sun; ctx.beginPath(); ctx.arc(sx, sy, g.phaseIndex % 3 === 1 ? 34 : 46, 0, 7); ctx.fill();
  if (g.phaseIndex % 3 === 1) { ctx.fillStyle = 'rgba(160,175,220,.5)'; ctx.beginPath(); ctx.arc(sx - 12, sy - 8, 7, 0, 7); ctx.arc(sx + 14, sy + 12, 5, 0, 7); ctx.fill(); }
  // clouds
  ctx.fillStyle = 'rgba(255,190,170,.28)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 331 + g.t * 6) % (W + 320)) - 160, cy = 58 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 46], [42, 6, 34], [-44, 8, 32], [8, -14, 30]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * .42, 0, 0, 7); ctx.fill();
    }
  }
  hillLayer(ctx, waterY - 66, 118, 'rgba(58,38,92,.75)', 3, g.t);
  hillLayer(ctx, waterY - 26, 76, 'rgba(34,26,66,.92)', 7, g.t);
  // water
  const water = ctx.createLinearGradient(0, waterY, 0, H);
  ph.water.forEach((c, i) => water.addColorStop(i / (ph.water.length - 1), c));
  ctx.fillStyle = water; ctx.fillRect(0, waterY, W, H - waterY);
  // sun glitter path
  for (let i = 0; i < 90; i++) {
    const yy = waterY + 8 + i * 3.1;
    const spread = 26 + i * 2.4;
    const xx = sx + Math.sin(i * 12.9898) * spread + Math.sin(g.t * 2 + i) * 7;
    ctx.fillStyle = `rgba(255,205,140,${.34 - i * .0032})`;
    ctx.fillRect(xx - (14 + i * .5), yy, 28 + i, 2.2);
  }
  // ripples
  ctx.strokeStyle = 'rgba(190,220,255,.16)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const x = (i * 263.7 + Math.sin(g.t * .7 + i) * 14) % W;
    const y = waterY + 18 + ((i * 97.3) % (H - waterY - 40));
    const r = 14 + (i % 5) * 9 + Math.sin(g.t * 1.6 + i * 2) * 4;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * .2, 0, 0, 7); ctx.stroke();
  }
  drawUnderwaterFish(ctx, g);
  drawDock(ctx, g);
  drawReeds(ctx, g);
  drawFireflies(ctx, g);
}

function drawUnderwaterFish(ctx, g) {
  ctx.save(); ctx.globalAlpha = .34;
  for (let i = 0; i < 7; i++) {
    const speed = 16 + i * 5, dir = i % 2 ? -1 : 1;
    let x = (i * 211 + g.t * speed * dir) % (W + 160); if (x < -80) x += W + 160;
    const y = waterY + 74 + (i * 53) % 170 + Math.sin(g.t * 1.8 + i * 2.4) * 7;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.fillStyle = '#0d1533';
    ctx.beginPath(); ctx.ellipse(0, 0, 34 + i * 3, 11 + i, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-32 - i * 3, 0); ctx.lineTo(-52 - i * 3, -13); ctx.lineTo(-52 - i * 3, 13); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawDock(ctx, g) {
  ctx.fillStyle = '#2a1c33';
  ctx.fillRect(0, waterY + 34, 318, 15);
  ctx.fillStyle = '#3d2947';
  for (let x = 6; x < 318; x += 42) ctx.fillRect(x, waterY + 34, 36, 15);
  ctx.fillStyle = '#241630';
  for (const x of [38, 150, 282]) ctx.fillRect(x, waterY + 49, 14, 92);
  // lantern post
  ctx.fillRect(64, waterY - 96, 7, 132);
  ctx.fillRect(64, waterY - 96, 44, 7);
  const lx = 104, ly = waterY - 72 + Math.sin(g.t * 1.7) * 3;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
  glow.addColorStop(0, 'rgba(255,190,90,.85)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(lx - 70, ly - 70, 140, 140);
  ctx.fillStyle = '#ffd98a'; roundRect(ctx, lx - 9, ly - 12, 18, 24, 4); ctx.fill();
  ctx.strokeStyle = '#241630'; ctx.lineWidth = 3; roundRect(ctx, lx - 9, ly - 12, 18, 24, 4); ctx.stroke();
  // little boat
  const bx = 1128, by = waterY + 30 + Math.sin(g.t * 1.3) * 4;
  ctx.fillStyle = '#33203f';
  ctx.beginPath(); ctx.moveTo(bx - 74, by); ctx.lineTo(bx + 78, by); ctx.lineTo(bx + 48, by + 28); ctx.lineTo(bx - 46, by + 28); ctx.closePath(); ctx.fill();
  ctx.fillRect(bx - 3, by - 62, 6, 62);
  ctx.fillStyle = 'rgba(255,226,190,.92)';
  ctx.beginPath(); ctx.moveTo(bx + 5, by - 60); ctx.lineTo(bx + 5, by - 6); ctx.lineTo(bx + 52, by - 6); ctx.closePath(); ctx.fill();
}

function drawReeds(ctx, g) {
  ctx.strokeStyle = 'rgba(22,40,38,.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const side = i < 24 ? 0 : 1;
    const x = side ? W - (i - 24) * 13 - 6 : i * 13 + 4;
    const hgt = 66 + ((i * 41) % 74);
    const sway = Math.sin(g.t * 1.5 + i * 1.7) * 7;
    ctx.beginPath(); ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway * .4, H - hgt * .6, x + sway, H - hgt); ctx.stroke();
    if (i % 4 === 0) { ctx.fillStyle = '#4a2f22'; ctx.beginPath(); ctx.ellipse(x + sway, H - hgt - 8, 5, 15, sway * .02, 0, 7); ctx.fill(); }
  }
}

function drawFireflies(ctx, g) {
  for (const f of g.fireflies) {
    const x = f.x * W + Math.sin(g.t * f.s + f.p) * 26;
    const y = f.y * H + Math.cos(g.t * f.s * .8 + f.p * 2) * 16;
    const a = .25 + .75 * Math.abs(Math.sin(g.t * 2.1 + f.p * 3));
    ctx.fillStyle = `rgba(255,226,140,${a * .85})`;
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,226,140,${a * .16})`;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
  }
}

// A species-distinct fish. size = body length in px, flip = facing left.
export function drawFish(ctx, sp, x, y, size, opts = {}) {
  const { flip = false, wiggle = 0, silhouette = false, alpha = 1 } = opts;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1); ctx.globalAlpha = alpha;
  ctx.rotate(Math.sin(wiggle) * .06);
  const L = size, Hh = size * (sp.eel ? .11 : sp.long ? .17 : .26);
  const body = silhouette ? '#131a38' : sp.body, fin = silhouette ? '#131a38' : sp.fin, belly = silhouette ? '#131a38' : sp.belly;
  const tailWag = Math.sin(wiggle * 2.2) * L * .05;
  // tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * .42, 0);
  ctx.quadraticCurveTo(-L * .66, -Hh * 1.05 + tailWag, -L * .7, -Hh * 1.15 + tailWag);
  ctx.quadraticCurveTo(-L * .58, 0, -L * .7, Hh * 1.15 + tailWag);
  ctx.quadraticCurveTo(-L * .66, Hh * 1.05 + tailWag, -L * .42, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.beginPath(); ctx.moveTo(-L * .18, -Hh * .8); ctx.quadraticCurveTo(L * .02, -Hh * 1.65, L * .2, -Hh * .78); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L * .08, Hh * .35); ctx.quadraticCurveTo(-L * .04, Hh * 1.25, L * .24, Hh * .72); ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, body); grad.addColorStop(.62, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * .5, 0);
  ctx.quadraticCurveTo(L * .28, -Hh, -L * .1, -Hh * .92);
  ctx.quadraticCurveTo(-L * .44, -Hh * .55, -L * .46, 0);
  ctx.quadraticCurveTo(-L * .44, Hh * .55, -L * .1, Hh * .92);
  ctx.quadraticCurveTo(L * .28, Hh, L * .5, 0);
  ctx.fill();
  if (!silhouette) {
    if (sp.stripes) {
      ctx.save(); ctx.clip(); ctx.fillStyle = fin; ctx.globalAlpha = alpha * .75;
      for (let i = 0; i < sp.stripes; i++) {
        const sx = L * .22 - i * L * .17;
        ctx.beginPath(); ctx.ellipse(sx, 0, L * .045, Hh * 1.05, .25, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    if (sp.spotsMark) {
      ctx.fillStyle = sp.spotsMark;
      for (let i = 0; i < 9; i++) {
        const px = L * .3 - (i % 3) * L * .24 + Math.sin(i * 7.3) * L * .035, py = -Hh * .45 + Math.floor(i / 3) * Hh * .45 + Math.cos(i * 5.1) * Hh * .16;
        ctx.beginPath(); ctx.arc(px, py, Math.max(2, L * .022), 0, 7); ctx.fill();
      }
    }
    if (sp.scales) {
      ctx.strokeStyle = 'rgba(120,80,10,.4)'; ctx.lineWidth = 1.6;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
        ctx.beginPath(); ctx.arc(L * .26 - c * L * .15, -Hh * .4 + r * Hh * .42, L * .075, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
      }
    }
    if (sp.whiskers) {
      ctx.strokeStyle = belly; ctx.lineWidth = Math.max(2, L * .014); ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * .46, Hh * .18 * s);
        ctx.quadraticCurveTo(L * .66, Hh * .5 * s, L * .6, Hh * 1.05 * s); ctx.stroke();
      }
    }
    // gill + eye + mouth
    ctx.strokeStyle = 'rgba(20,16,40,.35)'; ctx.lineWidth = Math.max(1.6, L * .012);
    ctx.beginPath(); ctx.arc(L * .24, 0, Hh * .78, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * .36, -Hh * .28, Math.max(2.4, L * .028), 0, 7); ctx.fill();
    ctx.fillStyle = '#17102b'; ctx.beginPath(); ctx.arc(L * .37, -Hh * .28, Math.max(1.4, L * .016), 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,40,.55)';
    ctx.beginPath(); ctx.arc(L * .47, Hh * .12, L * .045, .4, 2.2); ctx.stroke();
  }
  ctx.restore();
}

// Angler silhouette on the dock; rod bend follows tension/power.
export function rodTip(g) {
  const bend = g.scene === 'reel' ? g.tension * 64 : g.scene === 'casting' ? g.power * 46 : 10;
  return { x: 292 - bend * .35, y: 252 + bend * .8, bend };
}

export function drawAngler(ctx, g) {
  const baseX = 196, baseY = waterY + 34;
  const bob = Math.sin(g.t * 1.8) * 2;
  ctx.save(); ctx.translate(0, bob * .4);
  ctx.fillStyle = '#1d1430'; ctx.strokeStyle = '#1d1430'; ctx.lineCap = 'round';
  // legs + coat
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(baseX, baseY - 62); ctx.lineTo(baseX - 13, baseY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(baseX + 6, baseY - 62); ctx.lineTo(baseX + 24, baseY); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(baseX - 21, baseY - 128); ctx.quadraticCurveTo(baseX + 2, baseY - 142, baseX + 24, baseY - 126);
  ctx.lineTo(baseX + 18, baseY - 52); ctx.quadraticCurveTo(baseX, baseY - 42, baseX - 18, baseY - 52);
  ctx.closePath(); ctx.fill();
  // scarf
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath(); ctx.moveTo(baseX - 14, baseY - 126); ctx.lineTo(baseX + 20, baseY - 122); ctx.lineTo(baseX + 14, baseY - 106); ctx.lineTo(baseX - 12, baseY - 110); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(baseX - 12, baseY - 112);
  ctx.quadraticCurveTo(baseX - 34 - Math.sin(g.t * 2.4) * 6, baseY - 92, baseX - 26, baseY - 66);
  ctx.lineTo(baseX - 8, baseY - 76); ctx.closePath(); ctx.fill();
  // head + hat
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(baseX + 3, baseY - 144, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#241630'; ctx.beginPath(); ctx.arc(baseX + 10, baseY - 146, 2.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e2145';
  ctx.beginPath(); ctx.ellipse(baseX + 3, baseY - 158, 30, 7, -.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(baseX + 3, baseY - 159, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffb36b'; ctx.fillRect(baseX - 13, baseY - 162, 32, 4);
  // arms to rod grip
  ctx.strokeStyle = '#1d1430'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(baseX + 14, baseY - 118); ctx.quadraticCurveTo(baseX + 44, baseY - 104, 252, 356); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(baseX + 10, baseY - 104); ctx.quadraticCurveTo(baseX + 38, baseY - 88, 238, 372); ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(252, 356, 8, 0, 7); ctx.arc(238, 372, 8, 0, 7); ctx.fill();
  ctx.restore();
  // rod
  const tip = rodTip(g);
  ctx.strokeStyle = '#120c22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(226, 386);
  ctx.quadraticCurveTo(272, 312, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,120,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(228, 384); ctx.quadraticCurveTo(273, 311, tip.x, tip.y); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(246, 368, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5c1c'; ctx.beginPath(); ctx.arc(246, 368, 4.5, 0, 7); ctx.fill();
  return tip;
}

export function drawLineAndBobber(ctx, g, tip) {
  if (!g.bobber) return;
  const b = g.bobber;
  let bx = b.x, by = b.y;
  if (b.fly !== undefined && b.fly < 1) {
    const f = b.fly;
    bx = b.fromX + (b.x - b.fromX) * f;
    by = b.fromY + (b.y - b.fromY) * f - Math.sin(f * Math.PI) * 190;
  } else if (g.scene === 'reel') {
    bx -= 18; by = VIEW.waterY + 34 + Math.sin(g.t * 7) * 5;
  } else {
    by += Math.sin(g.t * 2.6) * 3.5;
    if (g.scene === 'bite') by += Math.sin(g.t * 26) * 7 + 8;
    if (g.scene === 'waiting' && g.nibbles) by += Math.sin(g.t * 18) * 3;
  }
  ctx.strokeStyle = g.scene === 'reel' && g.tension > .92 ? 'rgba(255,110,110,.95)' : 'rgba(240,246,255,.8)';
  ctx.lineWidth = g.scene === 'reel' ? 2.2 : 1.5;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = g.scene === 'reel' ? 6 : 54;
  ctx.quadraticCurveTo((tip.x + bx) / 2, Math.max(tip.y, by) + sag, bx, by);
  ctx.stroke();
  // ripples at bobber
  ctx.strokeStyle = 'rgba(210,235,255,.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const r = 13 + i * 13 + Math.sin(g.t * 3 - i) * 3;
    ctx.beginPath(); ctx.ellipse(bx, by + 5, r, r * .24, 0, 0, 7); ctx.stroke();
  }
  // bobber
  ctx.fillStyle = '#f4f6ff'; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(bx, by, 9, Math.PI, 0); ctx.fill();
  ctx.fillRect(bx - 1.6, by - 20, 3.2, 12);
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(bx, by - 21, 3.6, 0, 7); ctx.fill();
  return { bx, by };
}

export function drawSplashes(ctx, g) {
  ctx.fillStyle = 'rgba(220,242,255,.9)';
  for (const s of g.splash) {
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.8));
    ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
