// DUSTLINE 33 — desert Dakar rally: one race, one sandstorm.
// The numbers here are the game's own spec sheet; the sim (race-progress-
// and-positions.js) and the pit model (pit-tradeoff-soft-sand-vs-hard.js)
// compute every number the HUD shows from these constants, so no number
// on screen is ever typed by hand.
export const GAME = {
  title: 'DUSTLINE 33',
  track: 'ERG CHEBBI DUNES',
  trackLengthM: 2400,
  corners: 9,
  laps: 3,
  raceDistanceM: 7200,
  rivals: 8,
  weathers: 2, // golden hour, then the sandstorm
  upgrades: 12,
  seed: 1,
  playerNumber: 33,
  playerColor: '#ff7a1a',
};

// The one number that runs the race is DUST. A sandstorm rolls in over
// the three laps: dust rises, sand grip falls, visibility falls, and
// the pit call (soft sand tyres vs hard tyres) decides the race.
export const DUST = {
  startPct: 30, // dust at the start line, lap 1
  endPct: 78, // dust at the finish, lap 3
  stormHitsM: 5400, // the wall of the storm: past here the sky turns orange
};

export const FUEL = {
  startPct: 100,
  burnHardPer100m: 1.4, // % per 100 m on hard tyres
  burnSoftPer100m: 1.6, // % per 100 m on soft sand tyres (more drag)
  pitRefuelPct: 20, // +20 L at the bivouac
};

export const TYRES = {
  hardStartGrip: 88, // grip % on hard tyres in clear air
  hardDustLoss: 0.55, // grip lost per dust point on hard tyres
  hardWearPer100m: 0.37, // grip lost per 100 m of wear on hard tyres
  softStartGrip: 92, // grip % on fresh soft sand tyres
  softDustLoss: 0.17, // soft sand tyres shrug off the dust
  pitTimeS: 6.5, // the pit stop costs 6.5 s
  pitFuelTimeS: 3.2, // refuelling adds 3.2 s on top of the tyre change
};

export const SCORE = {
  finishBase: 300,
  perOvertake: 30,
  winBonus: 120,
  bestLapBonus: 52,
};
