// Emberfin Cove — all art is canvas shapes and gradients, drawn each frame.
import { W, H, WATER_Y, ROD_TIP, SHOP, phaseOf, shopPrice } from './game.js';
import { ZONES } from './species.js';

const INK = '#fff6e0';
const GOLD = '#ffcf87';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(16, 28, 48, ${alpha})`;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 207, 135, .55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
function text(ctx, str, x, y, size = 20, color = INK, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawFish(ctx, species, x, y, scale, dir, angle = 0, wiggle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(dir * scale, scale);
  if (species.boot) {
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.moveTo(-16, -26); ctx.lineTo(4, -26); ctx.lineTo(4, 8);
    ctx.lineTo(30, 14); ctx.lineTo(30, 26); ctx.lineTo(-16, 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = species.fin;
    ctx.fillRect(-18, 22, 52, 7);
    ctx.fillStyle = '#5a7a4a';
    ctx.beginPath(); ctx.arc(18, 6, 7, 0, 7); ctx.arc(-6, -12, 5, 0, 7); ctx.fill();
    ctx.restore();
    return;
  }
  const tailSwing = Math.sin(wiggle) * 9;
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-58, -20 + tailSwing);
  ctx.lineTo(-52, 0);
  ctx.lineTo(-58, 20 + tailSwing);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -26, 0, 26);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (species.eel) ctx.ellipse(0, 0, 62, 13, 0, 0, 7);
  else ctx.ellipse(0, 0, 46, 25, 0, 0, 7);
  ctx.fill();
  // patterns
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, species.eel ? 62 : 46, species.eel ? 13 : 25, 0, 0, 7);
  ctx.clip();
  if (species.pattern === 'bands') {
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    [-24, -6, 12].forEach((bx) => ctx.fillRect(bx, -28, 8, 56));
  } else if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(30,60,25,.35)';
    [-30, -14, 2, 18].forEach((bx) => ctx.fillRect(bx, -28, 5, 56));
  } else if (species.pattern === 'spots' || species.pattern === 'stars') {
    ctx.fillStyle = species.pattern === 'stars' ? '#e8b84a' : 'rgba(255,255,255,.75)';
    [[-26, -8], [-8, 6], [8, -12], [22, 4], [-16, 12]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, species.pattern === 'stars' ? 5 : 4, 0, 7); ctx.fill();
    });
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 2;
    for (let row = -1; row <= 1; row++) {
      for (let col = -3; col <= 3; col++) {
        ctx.beginPath();
        ctx.arc(col * 13 + (row % 2) * 6, row * 13, 8, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = '#ffe98a';
    [-30, -12, 6, 24].forEach((bx) => {
      ctx.beginPath(); ctx.arc(bx, 12, 4.5, 0, 7); ctx.fill();
    });
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-14, -20); ctx.quadraticCurveTo(2, -38, 18, -18); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 8); ctx.quadraticCurveTo(20, 24, 2, 26); ctx.quadraticCurveTo(-2, 14, 6, 8); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,.28)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(24, 0, 17, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(33, -7, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#16202e';
  ctx.beginPath(); ctx.arc(35, -7, 3.2, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(44, 4, 5, 0.4, 2.4); ctx.stroke();
  if (species.pattern === 'glow') {
    ctx.strokeStyle = species.fin;
    ctx.beginPath(); ctx.moveTo(30, -16); ctx.quadraticCurveTo(48, -34, 58, -26); ctx.stroke();
    const glow = ctx.createRadialGradient(59, -25, 1, 59, -25, 22);
    glow.addColorStop(0, 'rgba(255,233,138,.95)');
    glow.addColorStop(1, 'rgba(255,233,138,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(59, -25, 22, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawSky(ctx, g) {
  const phase = phaseOf(g);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, phase.sky[0]);
  grad.addColorStop(0.62, phase.sky[1]);
  grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);
  if (phase.id === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173) % W;
      const sy = (i * 97) % 300;
      const tw = 0.5 + 0.5 * Math.sin(g.time * 2 + i);
      ctx.globalAlpha = 0.35 + tw * 0.6;
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f5efdc';
    ctx.beginPath(); ctx.arc(1060, 92, 40, 0, 7); ctx.fill();
    ctx.fillStyle = phase.sky[0];
    ctx.beginPath(); ctx.arc(1082, 80, 34, 0, 7); ctx.fill();
  } else {
    const sunX = 180 + phase.sun * 900;
    const sunY = 320 - Math.sin(phase.sun * Math.PI) * 230;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
    glow.addColorStop(0, 'rgba(255,236,180,.95)');
    glow.addColorStop(0.25, 'rgba(255,205,130,.55)');
    glow.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  }
  // far hills + pine silhouettes
  ctx.fillStyle = 'rgba(28, 52, 74, .75)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 300); ctx.quadraticCurveTo(240, 190, 470, 292);
  ctx.quadraticCurveTo(700, 380, 920, 268);
  ctx.quadraticCurveTo(1120, 180, 1280, 286);
  ctx.lineTo(1280, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(18, 40, 52, .9)';
  for (let i = 0; i < 26; i++) {
    const px = 30 + i * 50 + ((i * 37) % 23);
    const ph = 44 + ((i * 53) % 40);
    const base = WATER_Y - 6 - ((i * 29) % 26);
    ctx.beginPath();
    ctx.moveTo(px, base - ph);
    ctx.lineTo(px - 13, base);
    ctx.lineTo(px + 13, base);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, '#2a7a9e');
  grad.addColorStop(0.35, '#175d84');
  grad.addColorStop(1, '#0a3350');
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = 'rgba(255, 220, 160, .16)';
  for (let i = 0; i < 40; i++) {
    const gy = WATER_Y + 8 + i * 7;
    const gw = 30 + ((i * 61) % 90);
    const gx = 760 + Math.sin(g.time * 1.4 + i * 1.7) * 60 + ((i * 47) % 160) - 80;
    ctx.fillRect(gx, gy, gw, 3);
  }
  // zone markers: reed bed, kelp, drop-off rocks
  ctx.strokeStyle = 'rgba(120, 190, 110, .8)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const rx = 470 + i * 22;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y + 90);
    ctx.quadraticCurveTo(rx + Math.sin(g.time + i) * 7, WATER_Y + 20, rx + Math.sin(g.time * 1.3 + i) * 11, WATER_Y - 34 - (i % 3) * 14);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(46, 160, 140, .75)';
  ctx.lineWidth = 7;
  for (let i = 0; i < 7; i++) {
    const kx = 790 + i * 26;
    ctx.beginPath();
    ctx.moveTo(kx, H - 26);
    ctx.bezierCurveTo(kx + 26, H - 130, kx - 26, WATER_Y + 130, kx + Math.sin(g.time * 0.9 + i * 2) * 16, WATER_Y + 44);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(24, 44, 62, .95)';
  ctx.beginPath();
  ctx.moveTo(1020, H); ctx.lineTo(1080, WATER_Y + 150); ctx.lineTo(1160, WATER_Y + 210);
  ctx.lineTo(1280, WATER_Y + 120); ctx.lineTo(1280, H);
  ctx.closePath(); ctx.fill();
  // sandy floor + stones
  ctx.fillStyle = 'rgba(214, 190, 140, .5)';
  ctx.beginPath();
  ctx.ellipse(560, H + 26, 620, 66, 0, 0, 7);
  ctx.fill();
  // surface wave line
  ctx.strokeStyle = 'rgba(230, 248, 255, .85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.02 + g.time * 2.2) * 3.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // zone labels
  ZONES.forEach((z, i) => {
    const active = g.zone === i && ['waiting', 'bite', 'fight'].includes(g.mode);
    text(ctx, `${i + 1} · ${z.name}`, z.x, WATER_Y - 22, 17,
      active ? GOLD : 'rgba(255,246,224,.75)', 'center');
  });
}

function drawDockAndAngler(ctx, g) {
  // dock planks
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(0, WATER_Y + 26, 330, 16);
  ctx.fillStyle = '#7d5836';
  for (let i = 0; i < 8; i++) ctx.fillRect(6 + i * 41, WATER_Y + 26, 36, 16);
  ctx.fillStyle = '#54391f';
  [40, 160, 290].forEach((px) => ctx.fillRect(px, WATER_Y + 42, 16, 130));
  // lantern post
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(56, WATER_Y - 118, 9, 146);
  const flicker = 0.85 + Math.sin(g.time * 9) * 0.08 + Math.sin(g.time * 23) * 0.05;
  const glow = ctx.createRadialGradient(60, WATER_Y - 128, 4, 60, WATER_Y - 128, 92 * flicker);
  glow.addColorStop(0, 'rgba(255, 205, 110, .8)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-40, WATER_Y - 230, 200, 200);
  ctx.fillStyle = '#ffd98a';
  rr(ctx, 46, WATER_Y - 146, 28, 36, 6); ctx.fill();
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 3; ctx.stroke();
  // tackle box + bucket of catches
  ctx.fillStyle = '#a8433a';
  rr(ctx, 96, WATER_Y - 2, 58, 30, 5); ctx.fill();
  ctx.fillStyle = '#7d2f28';
  ctx.fillRect(96, WATER_Y + 8, 58, 5);
  ctx.fillStyle = '#8a97a5';
  ctx.beginPath();
  ctx.moveTo(268, WATER_Y - 6); ctx.lineTo(314, WATER_Y - 6);
  ctx.lineTo(306, WATER_Y + 28); ctx.lineTo(276, WATER_Y + 28);
  ctx.closePath(); ctx.fill();
  if (g.caughtCount > 0) {
    const last = g.log[0]?.species;
    if (last) drawFish(ctx, last, 291, WATER_Y - 14, 0.42, 1, -0.5, g.time * 8);
  }
  // angler: coat, hat, scarf, arms to the rod
  const ax = 196;
  const ay = WATER_Y + 26;
  const lean = g.mode === 'fight' ? -7 : g.mode === 'charging' ? 4 : 0;
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 62); ctx.lineTo(ax - 14, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 62); ctx.lineTo(ax + 20, ay); ctx.stroke();
  ctx.fillStyle = '#c65a3a';
  ctx.beginPath();
  ctx.moveTo(ax - 22, ay - 58);
  ctx.quadraticCurveTo(ax - 26 + lean, ay - 118, ax + lean, ay - 128);
  ctx.quadraticCurveTo(ax + 26 + lean, ay - 118, ax + 22, ay - 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(ax + 4 + lean, ay - 146, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8b84a';
  ctx.beginPath(); ctx.ellipse(ax + 4 + lean, ay - 158, 30, 8, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 4 + lean, ay - 160, 16, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#7fae5a';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(ax - 4 + lean, ay - 130); ctx.quadraticCurveTo(ax - 34, ay - 112 + Math.sin(g.time * 3) * 4, ax - 46, ay - 92); ctx.stroke();
  // rod, bent by charge or tension
  const bend = g.mode === 'charging' ? g.charge * 46
    : g.mode === 'fight' && g.fish ? g.fish.tension * 0.55 : 6;
  const handX = ax + 26 + lean;
  const handY = ay - 104;
  ctx.strokeStyle = '#f2c49b';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(ax + 8 + lean, ay - 116); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 16);
  ctx.quadraticCurveTo((handX + ROD_TIP.x) / 2, (handY + ROD_TIP.y) / 2 - bend * 0.4, ROD_TIP.x, ROD_TIP.y + bend * 0.35);
  ctx.stroke();
  ctx.fillStyle = '#33415e';
  ctx.beginPath(); ctx.arc(handX + 4, handY + 12, 10, 0, 7); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(handX + 4, handY + 12, 4, 0, 7); ctx.fill();
  return { tipX: ROD_TIP.x, tipY: ROD_TIP.y + bend * 0.35 };
}

function drawLineAndBobber(ctx, g, tip) {
  let end = null;
  if (g.mode === 'fight' && g.fish) end = { x: g.fish.x - 40, y: g.fish.y - 6 };
  else if (g.bobber) end = { x: g.bobber.x, y: g.bobber.y };
  if (!end) return;
  const tension = g.mode === 'fight' && g.fish ? g.fish.tension : 10;
  const sag = Math.max(2, 46 - tension * 0.45);
  ctx.strokeStyle = tension > 78 ? 'rgba(255,120,110,.95)' : 'rgba(255,250,235,.9)';
  ctx.lineWidth = tension > 78 ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + end.x) / 2, Math.max(tip.tipY, end.y) + sag, end.x, end.y);
  ctx.stroke();
  if (g.bobber && g.mode !== 'fight') {
    const b = g.bobber;
    const dip = g.mode === 'bite' ? 9 : g.mode === 'waiting' ? Math.sin(g.time * 3.2) * 2.4 : 0;
    ctx.fillStyle = '#e8433a';
    ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e8433a';
    ctx.fillRect(b.x - 1.6, b.y + dip - 20, 3.2, 12);
  }
  if (g.mode === 'bite' && g.bobber) {
    const pulse = 1 + Math.sin(g.time * 14) * 0.14;
    ctx.save();
    ctx.translate(g.bobber.x, WATER_Y - 66);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e8433a';
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '!', 0, 2, 40, '#ffffff', 'center');
    ctx.restore();
  }
}

function drawHud(ctx, g) {
  panel(ctx, 18, 16, 560, 64);
  text(ctx, `Day ${g.day} · ${phaseOf(g).name}`, 38, 38, 23, GOLD);
  // day progress with phase ticks
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  rr(ctx, 38, 58, 300, 10, 5); ctx.fill();
  const grad = ctx.createLinearGradient(38, 0, 338, 0);
  grad.addColorStop(0, '#e88a5a'); grad.addColorStop(0.4, '#7ec8e3');
  grad.addColorStop(0.72, '#c65a7a'); grad.addColorStop(1, '#33507e');
  ctx.fillStyle = grad;
  rr(ctx, 38, 58, Math.max(10, 300 * g.dayT), 10, 5); ctx.fill();
  text(ctx, `Caught: ${g.caughtCount}`, 366, 38, 23);
  text(ctx, `Coins: ${g.coins}`, 366, 64, 19, GOLD);
  text(ctx, `Score ${g.score}`, 486, 64, 19);
  panel(ctx, 928, 16, 334, 64);
  text(ctx, `${ZONES[g.zone].name}`, 948, 38, 21, GOLD);
  text(ctx, 'B shop · L log · M mute', 948, 64, 17, 'rgba(255,246,224,.85)');
  if (g.messageT > 0 && g.message) {
    panel(ctx, 290, H - 58, 700, 42, 0.72);
    text(ctx, g.message, W / 2, H - 37, 20, INK, 'center');
  }
  if (g.mode === 'charging') {
    panel(ctx, 440, 108, 400, 58);
    text(ctx, 'CAST POWER', W / 2, 126, 17, GOLD, 'center');
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    rr(ctx, 470, 140, 340, 16, 8); ctx.fill();
    const grad2 = ctx.createLinearGradient(470, 0, 810, 0);
    grad2.addColorStop(0, '#7fae5a'); grad2.addColorStop(0.65, '#e8b84a'); grad2.addColorStop(1, '#e8433a');
    ctx.fillStyle = grad2;
    rr(ctx, 470, 140, Math.max(12, 340 * g.charge), 16, 8); ctx.fill();
    ZONES.forEach((z, i) => text(ctx, `${i + 1}`, 470 + (i + 0.5) * 113, 172, 15, 'rgba(255,246,224,.8)', 'center'));
  }
  if (g.mode === 'fight' && g.fish) {
    const f = g.fish;
    panel(ctx, 390, 100, 500, 106);
    text(ctx, f.surging > 0 ? 'IT SURGES — RELEASE!' : 'HOLD TO REEL', W / 2, 122, 21,
      f.surging > 0 ? '#ff9a8a' : GOLD, 'center');
    text(ctx, 'LINE TENSION', 430, 150, 15, 'rgba(255,246,224,.85)');
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    rr(ctx, 430, 160, 420, 18, 9); ctx.fill();
    const tGrad = ctx.createLinearGradient(430, 0, 850, 0);
    tGrad.addColorStop(0, '#7fae5a'); tGrad.addColorStop(0.6, '#e8b84a'); tGrad.addColorStop(0.85, '#e8703a'); tGrad.addColorStop(1, '#e8433a');
    ctx.fillStyle = tGrad;
    rr(ctx, 430, 160, Math.max(12, 420 * Math.min(1, f.tension / 100)), 18, 9); ctx.fill();
    ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(430 + 420 * 0.82, 156); ctx.lineTo(430 + 420 * 0.82, 182); ctx.stroke();
    text(ctx, `line out: ${Math.max(0, Math.round(f.dist / 9))} m`, W / 2, 193, 16, 'rgba(255,246,224,.9)', 'center');
  }
}

function drawLogStrip(ctx, g, x, y, w, rows) {
  text(ctx, `CATCH LOG — ${g.caughtCount} landed · best ${g.bestKg.toFixed(1)} kg`, x, y, 19, GOLD);
  if (g.log.length === 0) {
    text(ctx, 'Nothing yet. The first cast is the bravest.', x, y + 34, 18, 'rgba(255,246,224,.8)');
    return;
  }
  g.log.slice(0, rows).forEach((entry, i) => {
    const ry = y + 36 + i * 34;
    drawFish(ctx, entry.species, x + 34, ry, 0.5, 1, 0, g.time * 6 + i);
    text(ctx, entry.species.name, x + 84, ry, 19);
    text(ctx, `${entry.kg.toFixed(1)} kg`, x + w - 190, ry, 18, 'rgba(255,246,224,.9)');
    text(ctx, `+${entry.value} coins`, x + w - 6, ry, 18, GOLD, 'right');
  });
}

function drawCaught(ctx, g) {
  const entry = g.lastCatch;
  if (!entry) return;
  panel(ctx, 330, 120, 620, 400, 0.9);
  text(ctx, 'LANDED!', W / 2, 162, 34, GOLD, 'center');
  drawFish(ctx, entry.species, W / 2, 252, 1.9, 1, Math.sin(g.time * 3) * 0.06, g.time * 9);
  text(ctx, `${entry.species.name} — ${entry.kg.toFixed(1)} kg`, W / 2, 332, 30, INK, 'center');
  text(ctx, entry.species.blurb, W / 2, 366, 19, 'rgba(255,246,224,.88)', 'center', 'normal');
  text(ctx, `+${entry.value} coins · catch #${g.caughtCount} · ${entry.zone}, ${entry.phase}`, W / 2, 398, 20, GOLD, 'center');
  text(ctx, 'Space / click to cast again · B shop · L log', W / 2, 440, 18, 'rgba(255,246,224,.85)', 'center');
  panel(ctx, 330, 536, 620, 132, 0.82);
  drawLogStrip(ctx, g, 362, 562, 556, 2);
}

function drawShop(ctx, g) {
  panel(ctx, 290, 96, 700, 500, 0.93);
  text(ctx, 'THE TACKLE SHOP', W / 2, 140, 34, GOLD, 'center');
  text(ctx, `You carry ${g.coins} coins · press 1–4 or click to buy · B / Esc to close`, W / 2, 176, 18, 'rgba(255,246,224,.88)', 'center');
  SHOP.forEach((item, i) => {
    const y = 222 + i * 88;
    const level = g.gear[item.id];
    const price = shopPrice(g, item);
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    rr(ctx, 330, y - 34, 620, 76, 12); ctx.fill();
    text(ctx, `${i + 1}. ${item.name}`, 356, y - 12, 24);
    text(ctx, item.blurb, 356, y + 18, 17, 'rgba(255,246,224,.82)', 'left', 'normal');
    for (let p = 0; p < item.max; p++) {
      ctx.fillStyle = p < level ? GOLD : 'rgba(255,255,255,.22)';
      ctx.beginPath(); ctx.arc(700 + p * 26, y - 12, 9, 0, 7); ctx.fill();
    }
    text(ctx, level >= item.max ? 'BEST' : `${price} coins`, 924, y + 14, 21,
      level >= item.max ? '#7fae5a' : g.coins >= price ? GOLD : '#ff9a8a', 'right');
  });
  drawLogStrip(ctx, g, 330, 592 - 44, 620, 1);
}

function drawLog(ctx, g) {
  panel(ctx, 300, 92, 680, 520, 0.93);
  text(ctx, 'THE DAY\'S WORTH', W / 2, 136, 34, GOLD, 'center');
  const total = g.log.reduce((a, e) => a + e.value, 0);
  text(ctx, `${g.caughtCount} caught · ${total} coins earned · ${g.escaped} escaped · score ${g.score}`,
    W / 2, 172, 19, 'rgba(255,246,224,.9)', 'center');
  drawLogStrip(ctx, g, 348, 216, 584, 9);
  text(ctx, 'L / Esc to close', W / 2, 580, 17, 'rgba(255,246,224,.8)', 'center');
}

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(8, 18, 34, .38)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 120, 680, 430, 0.88);
  text(ctx, 'EMBERFIN COVE', W / 2, 196, 58, GOLD, 'center');
  text(ctx, 'a lantern-lit fishing day', W / 2, 240, 24, INK, 'center', 'normal');
  drawFish(ctx, { body: '#e8703a', belly: '#ffd9a0', fin: '#b34a1e', pattern: 'bands' },
    W / 2, 318, 1.7, 1, Math.sin(g.time * 2.4) * 0.07, g.time * 8);
  const lines = [
    'Hold Space to charge, release to cast into a zone.',
    'Nibbles lie — strike only on the red !',
    'Hold to reel, release through each surge,',
    'or the line sings and snaps.',
    'Sell the day at the tackle shop (B), read it in the log (L).',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 396 + i * 30, 20, 'rgba(255,246,224,.94)', 'center', 'normal'));
  const pulse = 0.75 + Math.sin(g.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press Space or click to begin Day 1', W / 2, 512, 24, GOLD, 'center');
  ctx.globalAlpha = 1;
}

function drawDayEnd(ctx, g) {
  ctx.fillStyle = 'rgba(8, 14, 30, .55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 320, 150, 640, 400, 0.92);
  text(ctx, `DAY ${g.day} — THE LANTERNS DIM`, W / 2, 210, 36, GOLD, 'center');
  const total = g.log.reduce((a, e) => a + e.value, 0);
  text(ctx, `${g.caughtCount} fish landed · ${total} coins earned · best ${g.bestKg.toFixed(1)} kg`,
    W / 2, 258, 21, INK, 'center');
  drawLogStrip(ctx, g, 368, 300, 544, 4);
  text(ctx, `Score ${g.score} · purse ${g.coins} coins`, W / 2, 486, 22, GOLD, 'center');
  text(ctx, 'Space / click for the next dawn', W / 2, 522, 19, 'rgba(255,246,224,.9)', 'center');
}

export function render(ctx, g) {
  drawSky(ctx, g);
  drawWater(ctx, g);
  // ambient swimmers under the surface
  for (const s of g.swimmers) {
    ctx.globalAlpha = 0.55;
    drawFish(ctx, s.species, s.x, s.y + Math.sin(s.phase) * 7, s.scale, s.dir, 0, s.phase * 2.4);
    ctx.globalAlpha = 1;
  }
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(230,248,255,${Math.max(0, r.life) * 0.7})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, 7);
    ctx.stroke();
  }
  const tip = drawDockAndAngler(ctx, g);
  if (g.mode === 'fight' && g.fish) {
    drawFish(ctx, g.fish.species, g.fish.x, g.fish.y, 1.25 + g.fish.kg * 0.16, -1, g.fish.angle, g.time * 11);
  }
  drawLineAndBobber(ctx, g, tip);
  for (const p of g.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.8));
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud(ctx, g);
  if (g.mode === 'title') drawTitle(ctx, g);
  if (g.mode === 'caught') drawCaught(ctx, g);
  if (g.mode === 'shop') drawShop(ctx, g);
  if (g.mode === 'log') drawLog(ctx, g);
  if (g.mode === 'dayend') drawDayEnd(ctx, g);
  if (g.paused) {
    ctx.fillStyle = 'rgba(8,18,34,.55)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED — P to resume', W / 2, H / 2, 40, GOLD, 'center');
  }
}
