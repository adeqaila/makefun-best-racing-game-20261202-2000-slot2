// DUSTLINE 33 — entry point. ?shot=cover|duel|pit|finish renders one
// staged moment of the deterministic race (seed 1, the screenshots).
// With no ?shot the game is playable: arrow keys / WASD drive the
// buggy through the same race, the HUD live from the sim.
import { GAME } from './config.js';
import { stateAt } from './race/race-progress-and-positions.js';
import { drawScene } from './render/render-desert-scene.js';
import { renderShot, SHOTS } from './shots/director.js';
import { createDrive } from './feel/keyboard-drive.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotId = params.get('shot');
const photoVariant = params.get('photo') ?? 'gold';

async function loadPhoto(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`main: cannot load ${src}`));
    img.src = src;
  });
}

if (shotId !== null && SHOTS[shotId] !== undefined) {
  // A staged shot: one deterministic frame, for the screenshots.
  // The help line stays out of the frame.
  document.getElementById('help').style.display = 'none';
  await renderShot(ctx, canvas.width, canvas.height, shotId, photoVariant, 0);
  document.title = `DUSTLINE 33 — ${shotId}`;
} else {
  // Playable: drive the buggy through the race with the keyboard.
  const drive = createDrive();
  let distanceM = 0;
  let lastT = performance.now();
  let frame = 0;
  const photos = {};
  for (const variant of ['gold', 'storm']) {
    photos[variant] = await loadPhoto(
      `assets/bg-${variant}-cover.jpg`,
    );
  }
  function tick(now) {
    const dtS = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    frame += 1;
    drive.tick(dtS);
    const state = stateAt(distanceM);
    const speedKmh = drive.speedKmh(state.speedKmh);
    distanceM += (speedKmh / 3.6) * dtS;
    if (distanceM >= GAME.raceDistanceM) distanceM = GAME.raceDistanceM;
    const photo = state.dustPct >= 65 ? photos.storm : photos.gold;
    drawScene(ctx, canvas.width, canvas.height, photo, stateAt(distanceM), {
      frame, driveKmh: speedKmh, threat: true,
      checklist: true, win: distanceM >= GAME.raceDistanceM,
    });
    if (distanceM < GAME.raceDistanceM) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
