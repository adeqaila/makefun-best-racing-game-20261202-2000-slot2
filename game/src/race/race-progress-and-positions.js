// The race, simulated once from seed 1: 36 sectors of 200 m, one pit
// stop at the bivouac service zone (4,200 m), soft sand tyres after
// it. Every number the HUD shows comes from this timeline — position,
// speed, time, dust, grip, fuel, score, gaps — so the four screenshots
// can never disagree with each other.
import { GAME, FUEL, TYRES, SCORE } from '../config.js';
import { sectorAt } from './track-erg-chebbi.js';
import { dustAt, gripOn, inStormWall } from './dust-storm-grip-model.js';
import { RIVALS } from './rivals-named-with-a-counter.js';

const PIT_AT_M = 4200; // start of sector 21, the bivouac service zone
const PIT_TIME_S = TYRES.pitTimeS + TYRES.pitFuelTimeS; // 6.5 + 3.2

function speedFactor(gripPct) {
  // Grip is the whole race: at 80% grip you carry 94% of the sector's
  // speed; at 20% (dead hard tyres in the storm) you carry 76%.
  // Soft sand in the storm is worth ~1.2 s a sector over dead hards —
  // more than the 9.7 s pit stop costs over lap 3. That is why the pit
  // call wins the race.
  return 0.70 + 0.30 * (gripPct / 100);
}

// Time to cover 200 m at a sector's base speed and a given grip.
function sectorTimeS(baseSpeedKmh, gripPct) {
  return 720 / (baseSpeedKmh * speedFactor(gripPct));
}

function buildTimeline() {
  const sectors = [];
  let playerTime = 0;
  let fuel = FUEL.startPct;
  let wearM = 0;
  let tyre = 'hard';
  let pitted = false;
  let overtakes = 0;
  // Each rival's time to reach a distance: their sector times plus the
  // time their weakness costs them, minus their grid advantage
  // (baseGapS: they started ahead of you, so they reach a distance
  // sooner by that many seconds). A rival whose time is greater than
  // yours at a distance is behind you at that distance.
  const rivalTime = {};
  for (const rival of RIVALS) rivalTime[rival.id] = -rival.baseGapS;

  for (let s = 0; s < 36; s += 1) {
    const at = s * 200;
    const sector = sectorAt(at);
    const dust = dustAt(at, GAME.raceDistanceM);
    const lap = Math.floor(at / GAME.trackLengthM) + 1;

    // The pit stop: at 4,200 m the car stops, takes soft sand tyres
    // and +20 L of fuel, then rejoins. It costs 9.7 s and wins the race:
    // soft sand in the storm is worth more than the stop costs.
    if (!pitted && at >= PIT_AT_M) {
      playerTime += PIT_TIME_S;
      fuel = Math.min(100, fuel + FUEL.pitRefuelPct);
      tyre = 'soft';
      wearM = 0;
      pitted = true;
    }

    const grip = gripOn(tyre, dust, wearM);
    const t = sectorTimeS(sector.speedKmh, grip);
    playerTime += t;
    fuel -= (tyre === 'soft' ? FUEL.burnSoftPer100m : FUEL.burnHardPer100m) * 2;
    wearM += 200;

    // Rivals stay on hard tyres all race — their teams never called
    // the soft sand — and each loses time where their weakness bites.
    const rivalTimesNow = {};
    for (const rival of RIVALS) {
      const rivalGrip = gripOn('hard', dust, at);
      rivalTime[rival.id] += sectorTimeS(sector.speedKmh, rivalGrip)
        + rival.losesS(dust, sector.ground, lap);
      rivalTimesNow[rival.id] = rivalTime[rival.id];
    }

    const ahead = RIVALS.filter((r) => rivalTime[r.id] < playerTime).length;
    const position = ahead + 1; // 1 = first, 9 = last
    const passed = 8 - ahead;
    if (passed > overtakes) overtakes = passed;

    sectors.push({
      at, sector, dust, lap, grip, tyre, fuel,
      playerTime, position, overtakes, fuelPct: fuel,
      speedKmh: Math.round(sector.speedKmh * speedFactor(grip)),
      rivalTimes: { ...rivalTimesNow },
    });
  }

  // Lap times: the pit stop sits inside lap 2 (sector 21's delta).
  const lapTime = [0, 0, 0];
  for (let s = 0; s < 36; s += 1) {
    const lap = Math.floor(s / 12);
    lapTime[lap] += sectors[s].playerTime
      - (s > 0 ? sectors[s - 1].playerTime : 0);
  }
  const bestLapS = Math.min(...lapTime);
  const bestLapIndex = lapTime.indexOf(bestLapS);

  const finalTime = sectors[35].playerTime;
  const finalScore = SCORE.finishBase + SCORE.perOvertake * 8
    + SCORE.winBonus + SCORE.bestLapBonus;
  const azurFinalGapS = sectors[35].rivalTimes['AZUR-7'] - finalTime;
  const azurGapM = azurFinalGapS * (sectors[35].speedKmh / 3.6);

  return {
    sectors, lapTime, bestLapS, bestLapIndex, finalTime, finalScore,
    azurGapM, azurFinalGapS, rivalTime, pitTimeS: PIT_TIME_S,
  };
}

export const TIMELINE = buildTimeline();

function fmtTime(totalS) {
  const m = Math.floor(totalS / 60);
  const s = totalS - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

function fmtLap(totalS) {
  const m = Math.floor(totalS / 60);
  const s = totalS - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, '0')}`;
}

// The full state of the race at a distance: what the HUD draws. Values
// come from the timeline row, interpolated inside the sector for the
// clock, fuel and gaps — so the HUD can never disagree with the sim.
// Every value is a finite number; a missing value throws here, in dev,
// so a broken number can never reach a shot.
export function stateAt(distanceM) {
  const d = Math.max(0, Math.min(GAME.raceDistanceM, distanceM));
  const index = Math.min(35, Math.floor(d / 200));
  const row = TIMELINE.sectors[index];
  const prev = index > 0 ? TIMELINE.sectors[index - 1] : null;
  const f = (d - index * 200) / 200;
  const lerp = (a, b) => a + (b - a) * f;
  const playerTime = lerp(prev ? prev.playerTime : 0, row.playerTime);
  const fuelPct = lerp(prev ? prev.fuelPct : FUEL.startPct, row.fuelPct);
  const lap = Math.min(3, Math.floor(d / GAME.trackLengthM) + 1);
  const toGoM = GAME.raceDistanceM - d;
  const dust = dustAt(d, GAME.raceDistanceM);
  // AZUR-7, the championship rival: gap in seconds and metres.
  // Positive = he is behind you; negative = he is ahead of you.
  const azurTime = lerp(
    prev ? prev.rivalTimes['AZUR-7'] : -RIVALS[0].baseGapS,
    row.rivalTimes['AZUR-7'],
  );
  const azurBehindS = azurTime - playerTime;
  const azurBehindM = Math.round(azurBehindS * (row.speedKmh / 3.6));
  // The rival directly ahead of you and directly behind you, by time.
  const byTime = RIVALS.map((r) => ({
    rival: r,
    t: lerp(
      prev ? prev.rivalTimes[r.id] : -r.baseGapS,
      row.rivalTimes[r.id],
    ),
  }));
  const aheadList = byTime.filter((x) => x.t < playerTime)
    .sort((a, b) => b.t - a.t);
  const behindList = byTime.filter((x) => x.t >= playerTime)
    .sort((a, b) => a.t - b.t);
  // Position and overtakes come from the interpolated times, not the
  // sector-end row — so a moment staged mid-sector shows the position
  // the car actually holds at that distance.
  const position = aheadList.length + 1;
  // Overtakes is a running total: a pit stop can drop you back to
  // last, but it cannot un-pass the cars you already passed. The
  // running max only counts rows up to the PREVIOUS sector — the
  // current row's end value is in the future for a mid-sector moment.
  const overtakes = Math.max(prev ? prev.overtakes : 0, 8 - aheadList.length);
  const score = d >= GAME.raceDistanceM
    ? TIMELINE.finalScore
    : Math.min(
      TIMELINE.finalScore,
      Math.floor(SCORE.finishBase * (d / GAME.raceDistanceM))
        + SCORE.perOvertake * overtakes
        + (position === 1 ? SCORE.winBonus : 0),
    );
  const aheadRival = aheadList.length > 0 ? {
    rival: aheadList[0].rival,
    gapS: playerTime - aheadList[0].t,
    gapM: Math.round((playerTime - aheadList[0].t) * (row.speedKmh / 3.6)),
  } : null;
  const behindRival = behindList.length > 0 ? {
    rival: behindList[0].rival,
    gapS: behindList[0].t - playerTime,
    gapM: Math.round((behindList[0].t - playerTime) * (row.speedKmh / 3.6)),
  } : null;

  const state = {
    distanceM: d,
    lap,
    sector: row.sector,
    position,
    speedKmh: row.speedKmh,
    time: fmtTime(playerTime),
    timeS: playerTime,
    dustPct: Math.round(dust),
    gripPct: Math.round(row.grip),
    fuelPct: Math.max(0, Math.round(fuelPct)),
    score,
    overtakes,
    toGoM,
    toGoKm: (toGoM / 1000).toFixed(1),
    inStorm: inStormWall(d),
    bestLap: fmtLap(TIMELINE.bestLapS),
    bestLapLap: TIMELINE.bestLapIndex + 1,
    finalTime: fmtTime(TIMELINE.finalTime),
    finalScore: TIMELINE.finalScore,
    azurGapS: azurBehindS,
    azurGapM: azurBehindM,
    azurFinalGapM: Math.round(TIMELINE.azurGapM),
    aheadRival,
    behindRival,
    pitted: d >= PIT_AT_M,
    tyre: row.tyre,
  };
  for (const [key, value] of Object.entries(state)) {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error(`race state: ${key} is not finite at ${d} m`);
    }
  }
  return state;
}
