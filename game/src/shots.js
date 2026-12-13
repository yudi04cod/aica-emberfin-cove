// Deterministic screenshot poses: ?shot=fight|bite|caught|shop
// Each pose seeds a real game state so the render is the game's own code.
import { SPECIES } from './species.js';

function seededLog(g) {
  const picks = [
    ['emberfin', 1.4, 21, 'Reed Shallows', 'Dusk'],
    ['kelprunner', 2.2, 38, 'Kelp Beds', 'Midday'],
    ['moonperch', 0.9, 16, 'Reed Shallows', 'Lantern Night'],
    ['dusk_carp', 3.1, 44, 'Kelp Beds', 'Dusk'],
    ['reedling', 0.6, 9, 'Reed Shallows', 'Dawn'],
    ['lanternfish', 1.7, 71, 'Deep Drop-Off', 'Lantern Night'],
    ['emberfin', 1.1, 18, 'Reed Shallows', 'Dusk'],
  ];
  g.log = picks.map(([id, kg, value, zone, phase]) => ({
    species: SPECIES.find((s) => s.id === id), kg, value, zone, phase, day: 1,
  }));
  g.caughtCount = g.log.length;
  g.coins = 186;
  g.score = 2480;
  g.bestKg = 3.1;
}

export function applyShot(g, name) {
  seededLog(g);
  g.time = 12.4;
  if (name === 'fight') {
    g.dayT = 0.62; // dusk
    g.zone = 1;
    g.mode = 'fight';
    const species = SPECIES.find((s) => s.id === 'kelprunner');
    g.fish = {
      species, kg: 2.4, dist: 430, tension: 68, slack: 0,
      surgeT: 2, surging: 0.5, x: 742, y: 492, angle: -0.12,
    };
    g.bobber = { x: 742, y: 404, landed: true };
    g.message = 'It surges — ease off the reel!';
    g.messageT = 9;
  } else if (name === 'bite') {
    g.dayT = 0.1; // dawn
    g.zone = 0;
    g.mode = 'bite';
    g.biteWindow = 0.9;
    g.bobber = { x: 560, y: 404, landed: true };
    g.message = 'BITE! Tap Space or click — now!';
    g.messageT = 9;
  } else if (name === 'caught') {
    g.dayT = 0.86; // lantern night
    g.zone = 2;
    g.mode = 'caught';
    g.lastCatch = g.log[5];
    g.message = 'Lanternfish landed — 1.7 kg, worth 71 coins.';
    g.messageT = 9;
  } else if (name === 'shop') {
    g.dayT = 0.38; // midday
    g.zone = 1;
    g.mode = 'shop';
    g.gear = { rod: 1, line: 1, bait: 2, lantern: 0 };
    g.message = '';
    g.messageT = 0;
  }
  return g;
}
