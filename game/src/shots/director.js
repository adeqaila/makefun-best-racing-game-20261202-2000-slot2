// The director: four moments of one race, staged for the judge.
// Each shot is a distance on the deterministic timeline, a photo of
// that moment, and the panels the shot shows. The cover is the final
// corner at 7,100 m — P1 by a nose, AZUR-7 five metres behind, 0.1 km
// to go. The duel is a genuine side-by-side at 6,600 m — KESTREL-4
// four metres ahead. The pit is the bivouac at 4,100 m, the trade
// panel on screen. The finish is the gantry at 7,200 m, YOU WIN.
// The photo can be overridden with ?photo=storm for the storm set.
import { stateAt } from '../race/race-progress-and-positions.js';
import { drawScene } from '../render/render-desert-scene.js';

export const SHOTS = {
  cover: {
    distanceM: 7100,
    photo: { gold: 'assets/bg-gold-cover.jpg', storm: 'assets/bg-storm-cover.jpg' },
    panels: { threat: true, checklist: true },
  },
  duel: {
    distanceM: 6600,
    photo: { gold: 'assets/bg-gold-duel.jpg', storm: 'assets/bg-storm-duel.jpg' },
    panels: { threat: true, checklist: true },
  },
  pit: {
    distanceM: 4100,
    photo: { gold: 'assets/bg-gold-pit.jpg', storm: 'assets/bg-storm-pit.jpg' },
    panels: { threat: true, trade: true, prePitDistanceM: 4000 },
  },
  finish: {
    distanceM: 7200,
    photo: { gold: 'assets/bg-gold-finish.jpg', storm: 'assets/bg-storm-finish.jpg' },
    panels: { threat: true, checklist: true, win: true },
  },
};

function loadPhoto(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`director: cannot load ${src}`));
    img.src = src;
  });
}

export async function renderShot(ctx, width, height, shotId, photoVariant = 'gold', frame = 0) {
  const shot = SHOTS[shotId];
  if (shot === undefined) throw new Error(`director: no shot ${shotId}`);
  const photo = await loadPhoto(shot.photo[photoVariant] ?? shot.photo.gold);
  const state = stateAt(shot.distanceM);
  const options = { ...shot.panels, frame };
  if (shot.panels.prePitDistanceM !== undefined) {
    options.prePitState = stateAt(shot.panels.prePitDistanceM);
  }
  drawScene(ctx, width, height, photo, state, options);
  return state;
}
