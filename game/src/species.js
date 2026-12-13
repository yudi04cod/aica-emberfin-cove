// The cove's fish: each species has its own look, temper and price.
// zone: 0 reed shallows, 1 kelp beds, 2 the deep drop-off.
// phase: which hours favour it ('dawn' | 'noon' | 'dusk' | 'night' | 'any').
export const SPECIES = [
  { id: 'emberfin', name: 'Emberfin', zone: 0, phase: 'dusk', weight: 30,
    body: '#e8703a', belly: '#ffd9a0', fin: '#b34a1e', pattern: 'bands',
    kg: [0.4, 1.6], coins: 14, fight: 0.55, blurb: 'Warm as a coal, quick as a spark.' },
  { id: 'moonperch', name: 'Moonperch', zone: 0, phase: 'night', weight: 22,
    body: '#b9c8e8', belly: '#eef3ff', fin: '#7d93c4', pattern: 'spots',
    kg: [0.3, 1.1], coins: 12, fight: 0.45, blurb: 'It rises when the lanterns do.' },
  { id: 'reedling', name: 'Reedling', zone: 0, phase: 'dawn', weight: 34,
    body: '#7fae5a', belly: '#e6efc4', fin: '#527a38', pattern: 'stripes',
    kg: [0.2, 0.8], coins: 8, fight: 0.35, blurb: 'Small, green, and forever nibbling.' },
  { id: 'kelprunner', name: 'Kelp Runner', zone: 1, phase: 'noon', weight: 26,
    body: '#2e8f86', belly: '#c9f0e4', fin: '#1c5f5a', pattern: 'bands',
    kg: [0.8, 2.6], coins: 24, fight: 0.8, blurb: 'Runs the kelp like a green road.' },
  { id: 'glass_eel', name: 'Glass Eel', zone: 1, phase: 'night', weight: 14,
    body: '#a8d8e8', belly: '#ffffff', fin: '#6fb3cc', pattern: 'plain', eel: true,
    kg: [0.5, 1.8], coins: 34, fight: 0.7, blurb: 'You see the river through it.' },
  { id: 'dusk_carp', name: 'Dusk Carp', zone: 1, phase: 'dusk', weight: 20,
    body: '#8a5aa8', belly: '#e3ccf5', fin: '#5f3a7d', pattern: 'scales',
    kg: [1.2, 3.8], coins: 30, fight: 0.95, blurb: 'Heavy, patient, and fond of plums.' },
  { id: 'lanternfish', name: 'Lanternfish', zone: 2, phase: 'night', weight: 12,
    body: '#3a4a8f', belly: '#aebdf5', fin: '#26336b', pattern: 'glow',
    kg: [0.6, 2.0], coins: 48, fight: 0.85, blurb: 'Carries its own small evening.' },
  { id: 'stoneback', name: 'Stoneback', zone: 2, phase: 'any', weight: 16,
    body: '#6e6a63', belly: '#c9c2b4', fin: '#4a463f', pattern: 'scales',
    kg: [2.0, 6.5], coins: 44, fight: 1.25, blurb: 'Pulling one up feels like moving house.' },
  { id: 'starkoi', name: 'Star Koi', zone: 2, phase: 'dawn', weight: 5,
    body: '#f2f0e6', belly: '#ffffff', fin: '#d8b25a', pattern: 'stars',
    kg: [1.0, 3.2], coins: 120, fight: 1.1, blurb: 'The cove keeps one wish per dawn.' },
  { id: 'old_boot', name: 'Old Boot', zone: 0, phase: 'any', weight: 6,
    body: '#7a5a3a', belly: '#9a7a52', fin: '#5a4028', pattern: 'plain', boot: true,
    kg: [0.9, 0.9], coins: 1, fight: 0.2, blurb: 'Size nine. Left foot. Again.' },
];

export const ZONES = [
  { name: 'Reed Shallows', x: 560, hint: 'gentle fish, quick bites' },
  { name: 'Kelp Beds', x: 850, hint: 'stronger fish hide in the green' },
  { name: 'Deep Drop-Off', x: 1120, hint: 'rare and heavy, slow to bite' },
];

export const PHASES = [
  { id: 'dawn', name: 'Dawn', sky: ['#2c3e70', '#e88a5a', '#ffd9a0'], sun: 0.12 },
  { id: 'noon', name: 'Midday', sky: ['#3a7bd5', '#7ec8e3', '#dff4ff'], sun: 0.5 },
  { id: 'dusk', name: 'Dusk', sky: ['#3b2a63', '#c65a7a', '#ffb37a'], sun: 0.86 },
  { id: 'night', name: 'Lantern Night', sky: ['#0a1230', '#1c2f5e', '#33507e'], sun: -1 },
];

// Pick a fish for a cast: zone and hour tilt the table, bait sweetens it.
export function rollSpecies(zone, phaseId, baitLevel, rand) {
  const table = SPECIES.map((s) => {
    let w = s.weight;
    if (s.zone === zone) w *= 3.2; else if (Math.abs(s.zone - zone) === 1) w *= 0.7; else w *= 0.12;
    if (s.phase === phaseId) w *= 2.4; else if (s.phase !== 'any') w *= 0.55;
    if (s.boot) w *= Math.max(0.15, 1 - baitLevel * 0.3);
    if (s.coins >= 44) w *= 1 + baitLevel * 0.45;
    return w;
  });
  let total = table.reduce((a, b) => a + b, 0);
  let pick = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    pick -= table[i];
    if (pick <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.kg;
  const kg = lo + (hi - lo) * Math.pow(rand(), 1.6);
  return Math.round(kg * 10) / 10;
}
