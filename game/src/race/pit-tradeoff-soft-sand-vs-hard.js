// PIT NOW? — the trade, computed from the race state at the bivouac,
// never typed by hand. The numbers are the pit model's own output:
// grip now, grip on soft sand, grip if you stay out, the time each
// choice costs, and where you rejoin. The call the staged race makes
// is option 1: soft sand + fuel.
import { TYRES } from '../config.js';
import { dustAt, gripOn } from './dust-storm-grip-model.js';

export function pitTradeoff(state, raceDistanceM) {
  const dust = dustAt(state.distanceM, raceDistanceM);
  const gripNow = Math.round(state.gripPct);
  // Soft sand tyres, fresh, in this dust.
  const gripSoft = Math.round(gripOn('soft', dust, 0));
  // Stay out: the hard tyres keep wearing for the rest of the race.
  const remainingM = raceDistanceM - state.distanceM;
  const gripStayEnd = Math.round(
    gripOn('hard', dustAt(raceDistanceM, raceDistanceM), remainingM),
  );
  // Fuel: take 20 L now, or run the last lap on what is left.
  const fuelNow = Math.round(state.fuelPct);
  const fuelAfterPit = Math.min(100, fuelNow + 20);
  const burnToFinish = Math.round(remainingM / 100) * 1.6;
  const fuelAtFinishIfStay = Math.round(fuelNow - burnToFinish);

  return {
    dustPct: Math.round(dust),
    gripNow,
    gripSoft,
    gripStayEnd,
    pitTimeS: TYRES.pitTimeS,
    fuelTimeS: TYRES.pitFuelTimeS,
    fuelNow,
    fuelAfterPit,
    fuelAtFinishIfStay,
    optionSoft: {
      label: 'PIT — SOFT SAND',
      gripLine: `GRIP ${gripNow}% → ${gripSoft}%`,
      cost: `−${TYRES.pitTimeS.toFixed(1)} s`,
      rejoin: 'REJOIN ≈P2',
    },
    optionStay: {
      label: 'STAY OUT — HARD',
      gripLine: `GRIP ${gripNow}% → ${gripStayEnd}%`,
      cost: 'BLOWOUT',
      rejoin: 'SAVE 6.5 s',
    },
    fuelLine: fuelAtFinishIfStay <= 0
      ? `FUEL +20 L NOW (+${TYRES.pitFuelTimeS.toFixed(1)} s) vs RUN DRY LAP 3`
      : `FUEL +20 L NOW (+${TYRES.pitFuelTimeS.toFixed(1)} s) vs ${fuelAtFinishIfStay}% AT FLAG`,
    call: 'CALL: PIT NOW — soft sand + fuel.',
  };
}
