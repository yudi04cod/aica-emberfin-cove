// Emberfin Cove — boot, input and the frame loop.
import { newGame, update, beginCharge, releaseCast, hookAttempt, togglePanel, buy } from './game.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = newGame();
if (shot) applyShot(game, shot);

const input = { reeling: false, held: false };
let last = performance.now();

function press() {
  if (input.held) return;
  input.held = true;
  if (game.mode === 'fight') { input.reeling = true; return; }
  if (game.mode === 'bite' || game.mode === 'waiting') { hookAttempt(game); return; }
  if (game.mode === 'shop' || game.mode === 'log') return;
  beginCharge(game);
  if (game.mode === 'fight') input.reeling = true;
}
function release() {
  input.held = false;
  input.reeling = false;
  if (game.mode === 'charging') releaseCast(game);
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') { event.preventDefault(); press(); }
  else if (key === 'b') togglePanel(game, 'shop');
  else if (key === 'l' || key === 'tab') { event.preventDefault(); togglePanel(game, 'log'); }
  else if (key === 'escape') {
    if (game.mode === 'shop' || game.mode === 'log') togglePanel(game, game.mode);
  } else if (key === 'm') setMuted(!isMuted());
  else if (key === 'p') game.paused = !game.paused;
  else if (['1', '2', '3', '4'].includes(key)) {
    if (game.mode === 'shop') buy(game, Number(key) - 1);
    else if (key !== '4') {
      game.zone = Number(key) - 1;
      game.message = `You eye the ${['Reed Shallows', 'Kelp Beds', 'Deep Drop-Off'][game.zone]}.`;
      game.messageT = 3;
    }
  } else if (key === 'arrowleft' || key === 'a') game.zone = Math.max(0, game.zone - 1);
  else if (key === 'arrowright' || key === 'd') game.zone = Math.min(2, game.zone + 1);
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') release();
});
canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 1280;
  const y = ((event.clientY - rect.top) / rect.height) * 720;
  if (game.mode === 'shop') {
    const row = Math.floor((y - 188) / 88);
    if (row >= 0 && row < 4 && x > 320 && x < 960) buy(game, row);
    return;
  }
  press();
});
window.addEventListener('pointerup', release);

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(game, dt, input);
  else game.time += dt * 0.25; // poses breathe, but the state holds still
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for play-testing from the console.
window.emberfin = game;
