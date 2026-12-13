// Emberfin Cove — game state and rules.
// A day runs dawn -> midday -> dusk -> lantern night. Cast into a zone,
// read the bobber (nibbles lie, the real bite shouts), hook, then fight:
// hold to reel while tension climbs, release through the fish's surges.
import { SPECIES, ZONES, PHASES, rollSpecies, rollWeight } from './species.js';
import { sfx, startPad } from './audio.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 402;
export const ROD_TIP = { x: 252, y: 252 };

export const SHOP = [
  { id: 'rod', name: 'Willow Rod', icon: 'rod', max: 3, base: 60,
    blurb: 'Reels faster, casts farther.' },
  { id: 'line', name: 'Silk Line', icon: 'line', max: 3, base: 50,
    blurb: 'Tension climbs more slowly.' },
  { id: 'bait', name: 'Plum Bait', icon: 'bait', max: 3, base: 45,
    blurb: 'Rarer fish, fewer old boots.' },
  { id: 'lantern', name: 'Bright Lantern', icon: 'lantern', max: 2, base: 70,
    blurb: 'Night bites come sooner.' },
];

export function newGame(rand = Math.random) {
  return {
    rand,
    mode: 'title', // title | idle | charging | flying | waiting | bite | fight | caught | shop | log | dayend
    prevMode: 'idle',
    time: 0,
    day: 1,
    dayT: 0, // 0..1 across the four phases
    zone: 0,
    coins: 25,
    score: 0,
    caughtCount: 0,
    log: [],
    gear: { rod: 0, line: 0, bait: 0, lantern: 0 },
    charge: 0,
    chargeDir: 1,
    bobber: null, // {x, y, vx, vy, landed}
    waitT: 0,
    nibbleT: 0,
    biteWindow: 0,
    fish: null, // hooked fish {species, kg, dist, tension, surgeT, state, x, y, slack}
    lastCatch: null,
    message: 'Hold Space to charge your cast.',
    messageT: 0,
    particles: [],
    ripples: [],
    swimmers: makeSwimmers(rand),
    paused: false,
    bestKg: 0,
    escaped: 0,
  };
}

function makeSwimmers(rand) {
  const swimmers = [];
  for (let i = 0; i < 14; i++) {
    const species = SPECIES[Math.floor(rand() * (SPECIES.length - 1))];
    swimmers.push({
      species,
      x: 380 + rand() * 840,
      y: WATER_Y + 46 + rand() * 220,
      dir: rand() < 0.5 ? -1 : 1,
      speed: 14 + rand() * 30,
      phase: rand() * Math.PI * 2,
      scale: 0.5 + rand() * 0.8,
    });
  }
  return swimmers;
}

export function phaseOf(g) {
  const idx = Math.min(3, Math.floor(g.dayT * 4));
  return PHASES[idx];
}

function say(g, text) {
  g.message = text;
  g.messageT = 4.5;
}

function splash(g, x, y, n = 16, color = '#dff4ff') {
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x, y,
      vx: (g.rand() - 0.5) * 190,
      vy: -60 - g.rand() * 170,
      life: 0.55 + g.rand() * 0.4,
      color,
      r: 2 + g.rand() * 3,
    });
  }
  g.ripples.push({ x, y: WATER_Y + 4, r: 6, life: 1 });
}

export function startDay(g) {
  g.mode = 'idle';
  g.dayT = 0;
  g.bobber = null;
  g.fish = null;
  say(g, `Day ${g.day} at Emberfin Cove. The reeds are waking up.`);
}

export function beginCharge(g) {
  if (g.mode === 'title') { startDay(g); startPad(); return; }
  if (g.mode === 'dayend') { g.day += 1; startDay(g); return; }
  if (g.mode === 'caught') { g.mode = 'idle'; say(g, 'Cast again — the cove is generous today.'); return; }
  if (g.mode !== 'idle') return;
  g.mode = 'charging';
  g.charge = 0;
  g.chargeDir = 1;
}

export function releaseCast(g) {
  if (g.mode !== 'charging') return;
  const power = 0.25 + g.charge * 0.75;
  const reach = 330 + power * (620 + g.gear.rod * 60);
  const targetX = Math.min(1210, ROD_TIP.x + reach);
  g.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / 0.85,
    vy: -330 - power * 130,
    landed: false,
    targetX,
  };
  g.mode = 'flying';
  sfx.cast();
}

function landBobber(g) {
  const b = g.bobber;
  b.landed = true;
  b.y = WATER_Y + 2;
  // The zone you actually landed in is the zone you fish.
  let best = 0;
  ZONES.forEach((z, i) => {
    if (Math.abs(z.x - b.x) < Math.abs(ZONES[best].x - b.x)) best = i;
  });
  g.zone = best;
  g.mode = 'waiting';
  const phase = phaseOf(g);
  let wait = 2.2 + g.rand() * 4.5 + best * 1.1;
  if (phase.id === 'night') wait *= 1 - g.gear.lantern * 0.22;
  if (phase.id === 'dusk' || phase.id === 'dawn') wait *= 0.8;
  g.waitT = wait;
  g.nibbleT = 0.9 + g.rand() * 1.6;
  splash(g, b.x, WATER_Y, 12);
  sfx.plop();
  say(g, `Fishing the ${ZONES[best].name} — ${ZONES[best].hint}.`);
}

export function hookAttempt(g) {
  if (g.mode === 'bite') {
    const species = rollSpecies(g.zone, phaseOf(g).id, g.gear.bait, g.rand);
    const kg = rollWeight(species, g.rand);
    g.fish = {
      species, kg,
      dist: Math.max(120, g.bobber.x - ROD_TIP.x),
      tension: 34,
      slack: 0,
      surgeT: 1.6 + g.rand() * 1.8,
      surging: 0,
      x: g.bobber.x,
      y: WATER_Y + 70 + g.rand() * 90,
      angle: 0,
    };
    g.mode = 'fight';
    splash(g, g.bobber.x, WATER_Y, 26);
    sfx.hook();
    say(g, `Hooked! Hold to reel — release when it surges.`);
  } else if (g.mode === 'waiting') {
    // Struck at a nibble: the fish spooks, cast again.
    g.mode = 'idle';
    g.bobber = null;
    splash(g, g.bobber?.x ?? 600, WATER_Y, 8);
    sfx.nibble();
    say(g, 'Too eager — that was only a nibble. Cast again.');
  }
}

function landFish(g) {
  const f = g.fish;
  const value = Math.round(f.species.coins * (0.7 + f.kg / Math.max(0.6, f.species.kg[1])));
  const entry = {
    species: f.species, kg: f.kg, value,
    zone: ZONES[g.zone].name, phase: phaseOf(g).name, day: g.day,
  };
  g.log.unshift(entry);
  g.caughtCount += 1;
  g.coins += value;
  g.score += value * 10 + Math.round(f.kg * 25);
  g.bestKg = Math.max(g.bestKg, f.kg);
  g.lastCatch = entry;
  g.fish = null;
  g.bobber = null;
  g.mode = 'caught';
  splash(g, 330, WATER_Y, 34, '#ffe9b0');
  sfx.splash();
  sfx.caught(value >= 60);
  say(g, `${f.species.name} landed — ${f.kg.toFixed(1)} kg, worth ${value} coins.`);
}

function loseFish(g, why) {
  g.escaped += 1;
  g.fish = null;
  g.bobber = null;
  g.mode = 'idle';
  sfx.snap();
  say(g, why);
}

export function shopPrice(g, item) {
  return Math.round(item.base * Math.pow(1.9, g.gear[item.id]));
}

export function buy(g, index) {
  const item = SHOP[index];
  if (!item) return;
  if (g.gear[item.id] >= item.max) { say(g, `${item.name} is already the best the cove sells.`); sfx.deny(); return; }
  const price = shopPrice(g, item);
  if (g.coins < price) { say(g, `Not enough coins for the ${item.name} (${price}).`); sfx.deny(); return; }
  g.coins -= price;
  g.gear[item.id] += 1;
  sfx.coin();
  say(g, `${item.name} upgraded to level ${g.gear[item.id]}.`);
}

export function togglePanel(g, panel) {
  if (g.mode === panel) { g.mode = g.prevMode === panel ? 'idle' : g.prevMode; return; }
  if (['idle', 'title', 'caught', 'shop', 'log'].includes(g.mode)) {
    if (g.mode !== 'shop' && g.mode !== 'log') g.prevMode = g.mode;
    g.mode = panel;
  }
}

export function update(g, dt, input) {
  if (g.paused) return;
  g.time += dt;
  if (g.messageT > 0) g.messageT -= dt;

  // The day drifts on while you fish (not on title/shop/log screens).
  if (['idle', 'charging', 'flying', 'waiting', 'bite', 'fight', 'caught'].includes(g.mode)) {
    g.dayT += dt / 240; // a full day in four minutes
    if (g.dayT >= 1) {
      g.dayT = 1;
      g.mode = 'dayend';
      g.bobber = null;
      g.fish = null;
      sfx.dayEnd();
      say(g, 'The lanterns dim. Another day at the cove tomorrow.');
    }
  }

  for (const s of g.swimmers) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 3;
    if (s.x < 360) s.dir = 1;
    if (s.x > 1230) s.dir = -1;
  }
  g.particles = g.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
    return p.life > 0;
  });
  g.ripples = g.ripples.filter((r) => {
    r.life -= dt * 0.7;
    r.r += dt * 46;
    return r.life > 0;
  });

  if (g.mode === 'charging') {
    g.charge += g.chargeDir * dt * 1.15;
    if (g.charge >= 1) { g.charge = 1; g.chargeDir = -1; }
    if (g.charge <= 0) { g.charge = 0; g.chargeDir = 1; }
  }

  if (g.mode === 'flying' && g.bobber) {
    const b = g.bobber;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 640 * dt;
    if (b.y >= WATER_Y && b.vy > 0) landBobber(g);
  }

  if (g.mode === 'waiting') {
    g.waitT -= dt;
    g.nibbleT -= dt;
    if (g.nibbleT <= 0 && g.waitT > 0.7) {
      g.nibbleT = 1.1 + g.rand() * 2.0;
      g.ripples.push({ x: g.bobber.x, y: WATER_Y + 4, r: 4, life: 0.8 });
      sfx.nibble();
    }
    if (g.waitT <= 0) {
      g.mode = 'bite';
      g.biteWindow = 0.95;
      splash(g, g.bobber.x, WATER_Y, 20);
      sfx.bite();
      say(g, 'BITE! Tap Space or click — now!');
    }
  }

  if (g.mode === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) {
      g.mode = 'idle';
      g.bobber = null;
      say(g, 'It slipped the hook. The cove keeps its secrets.');
    }
  }

  if (g.mode === 'fight' && g.fish) {
    const f = g.fish;
    const strength = f.species.fight * (0.7 + f.kg / 4);
    f.surgeT -= dt;
    if (f.surgeT <= 0 && f.surging <= 0) {
      f.surging = 0.85 + g.rand() * 0.6;
      f.surgeT = 1.7 + g.rand() * 1.9;
      sfx.surge();
      say(g, 'It surges — ease off the reel!');
    }
    if (f.surging > 0) f.surging -= dt;

    if (input.reeling) {
      const reelRate = 95 + g.gear.rod * 26;
      f.dist -= reelRate * dt * (f.surging > 0 ? 0.25 : 1);
      f.tension += dt * (26 + strength * 20) * (f.surging > 0 ? 2.1 : 1) / (1 + g.gear.line * 0.35);
      f.slack = Math.max(0, f.slack - dt * 2);
      if (g.rand() < dt * 14) sfx.reelClick();
    } else {
      f.tension -= dt * 34;
      f.dist += dt * (f.surging > 0 ? 46 * strength : 7);
      if (f.tension < 12) f.slack += dt;
      else f.slack = Math.max(0, f.slack - dt);
    }
    f.tension = Math.max(0, Math.min(112, f.tension));
    f.dist = Math.max(0, f.dist);

    // The fish swims where the line holds it: nearer as you win line back.
    const targetX = ROD_TIP.x + 60 + f.dist;
    f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
    f.y = WATER_Y + 78 + Math.sin(g.time * 2.1) * 26 + (f.surging > 0 ? Math.sin(g.time * 17) * 9 : 0);
    f.angle = Math.sin(g.time * 6) * 0.16 + (f.surging > 0 ? Math.sin(g.time * 13) * 0.3 : 0);
    if (g.rand() < dt * 5) g.ripples.push({ x: f.x, y: WATER_Y + 4, r: 5, life: 0.9 });

    if (f.tension >= 100) loseFish(g, 'Snap! The line sang one note too high. It is gone.');
    else if (f.slack > 2.6) loseFish(g, 'Too much slack — it shook the hook free.');
    else if (f.dist <= 26) landFish(g);
  }
}
