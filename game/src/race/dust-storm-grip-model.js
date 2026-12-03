// DUST — the one number that runs the race. A sandstorm rolls in over
// three laps: dust rises, sand grip falls, visibility falls. Every
// number below is computed from the distance the car has covered, so
// the HUD, the pit panel and the rivals all read the same storm.
import { DUST, TYRES } from '../config.js';

export function dustAt(distanceM, raceDistanceM) {
  const t = Math.max(0, Math.min(1, distanceM / raceDistanceM));
  return DUST.startPct + (DUST.endPct - DUST.startPct) * t;
}

export function inStormWall(distanceM) {
  return distanceM >= DUST.stormHitsM;
}

// Grip on the tyres the car is actually wearing. Hard tyres die in the
// dust (they lose grip fast and wear out); soft sand tyres shrug the
// dust off but drag more fuel. `wearM` is metres driven on these tyres.
export function gripOn(tyre, dustPct, wearM) {
  if (tyre === 'soft') {
    return TYRES.softStartGrip - TYRES.softDustLoss * dustPct;
  }
  const wear = TYRES.hardWearPer100m * (wearM / 100);
  return TYRES.hardStartGrip - TYRES.hardDustLoss * dustPct - wear;
}

// Visibility in metres: the storm eats the horizon.
export function visibilityM(dustPct) {
  return Math.round(900 - dustPct * 9);
}

export function weatherLabel(distanceM, raceDistanceM) {
  const dust = dustAt(distanceM, raceDistanceM);
  if (inStormWall(distanceM)) return `SANDSTORM — DUST ${Math.round(dust)}%`;
  if (dust >= 55) return `STORM COMING — DUST ${Math.round(dust)}%`;
  return `GOLDEN HOUR — DUST ${Math.round(dust)}%`;
}
