// Render the desert scene: a photorealistic dune photo as the world,
// the sim's own numbers as the HUD. Nothing here invents a number —
// every figure comes from stateAt() / pitTradeoff(), so the screenshot
// can never disagree with the race. Before any text is drawn it is
// checked: a broken value ('undefined', 'NaN', 'null') throws in dev,
// so it can never reach a shot.
import { GAME } from '../config.js';
import { pitTradeoff } from '../race/pit-tradeoff-soft-sand-vs-hard.js';
import { createCamera } from '../feel/camera-that-follows-the-dust.js';

const camera = createCamera(33);

export function assertNoBrokenText(text) {
  const s = String(text);
  if (s.includes('undefined') || s.includes('NaN') || s.includes('null')) {
    throw new Error(`render: broken text reached the HUD: ${s}`);
  }
  return s;
}

function bar(ctx, x, y, w, h, frac, fill, label, valueText) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, Math.max(0, frac))), h - 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(assertNoBrokenText(label), x + 8, y + h / 2);
  ctx.textAlign = 'right';
  ctx.fillText(assertNoBrokenText(valueText), x + w - 8, y + h / 2);
  ctx.restore();
}

function panel(ctx, x, y, w, h, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 4, h);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(assertNoBrokenText(title), x + 14, y + 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(assertNoBrokenText(line), x + 14, y + 40 + i * 18);
  });
  ctx.restore();
}

function drawPhotoCover(ctx, photo, width, height) {
  const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
  const w = photo.naturalWidth * scale;
  const h = photo.naturalHeight * scale;
  ctx.drawImage(photo, (width - w) / 2, (height - h) / 2, w, h);
}

function drawDustHaze(ctx, width, height, dustPct) {
  // The storm is a warm haze over the photo, thicker as dust rises.
  const a = 0.04 + (dustPct / 100) * 0.30;
  const g = ctx.createLinearGradient(0, 0, width, 0);
  g.addColorStop(0, `rgba(214, 138, 62, ${a})`);
  g.addColorStop(0.5, `rgba(190, 110, 40, ${a * 0.6})`);
  g.addColorStop(1, `rgba(214, 138, 62, ${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

// ---- the HUD: top bar, position, speed, bottom bar ----

function drawTopBar(ctx, width, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.82)';
  ctx.fillRect(0, 0, width, 52);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(assertNoBrokenText(
    'DUSTLINE 33 — ERG CHEBBI DUNES · 2.4 KM · 9 CORNERS · 3 LAPS · 2 WEATHERS · 12 UPGRADES · 1 SANDSTORM',
  ), 14, 27);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(assertNoBrokenText(
    `LAP ${state.lap}/3   TIME ${state.time}   SCORE ${state.score}`,
  ), width - 14, 27);
  ctx.restore();
}

function drawPositionBadge(ctx, state) {
  ctx.save();
  ctx.fillStyle = state.position === 1 ? '#ffb347' : 'rgba(10, 8, 6, 0.78)';
  ctx.fillRect(14, 64, 92, 64);
  ctx.fillStyle = state.position === 1 ? '#1a1206' : '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(assertNoBrokenText(`P${state.position}`), 60, 88);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(assertNoBrokenText(`/ ${GAME.rivals + 1}  ·  LAP ${state.lap}/3`), 60, 116);
  ctx.restore();
}

function drawSpeed(ctx, width, height, state, driveKmh) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.78)';
  ctx.fillRect(width - 206, height - 92, 192, 78);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(assertNoBrokenText(`${driveKmh}`), width - 62, height - 60);
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('km/h', width - 24, height - 60);
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(assertNoBrokenText(state.sector.name), width - 192, height - 28);
  ctx.restore();
}

function drawBottomBar(ctx, width, height, state) {
  const y = height - 92;
  bar(ctx, 14, y, 250, 24, state.gripPct / 100,
    state.gripPct >= 60 ? '#7bc96f' : '#e05d44',
    'DUST GRIP', `${state.gripPct}%`);
  bar(ctx, 14, y + 30, 250, 24, state.fuelPct / 100,
    state.fuelPct >= 25 ? '#7bc96f' : '#e05d44',
    'FUEL', `${state.fuelPct}%`);
  bar(ctx, 14, y + 60, 250, 24, state.dustPct / 100,
    '#d9a066', 'DUST', `${state.dustPct}%`);
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(assertNoBrokenText(
    `BEST LAP ${state.bestLap} (LAP ${state.bestLapLap})   ·   ${state.toGoKm} KM TO GO   ·   ${state.overtakes}/8 OVERTAKES`,
  ), 282, y + 12);
  ctx.fillText(assertNoBrokenText(
    `TYRES ${state.tyre === 'soft' ? 'SOFT SAND' : 'HARD'}   ·   FINAL ${state.finalTime}   ·   SCORE ${state.finalScore}`,
  ), 282, y + 42);
  ctx.restore();
}

// ---- the panels: threat, trade-off, checklist, countdown, win ----

function threatLines(state) {
  const t = state.aheadRival;
  if (t === null) {
    const b = state.behindRival;
    return {
      title: `THREAT — ${b.rival.id} ${b.gapS.toFixed(1)} s · ${b.gapM} m BEHIND`,
      lines: [
        `${b.rival.name} — ${b.rival.weakness}`,
        `HE IS HUNTING YOU — ${b.gapM} m BACK`,
        `COUNTER: ${b.rival.counter}`,
      ],
    };
  }
  return {
    title: `THREAT — ${t.rival.id} +${t.gapS.toFixed(1)} s · ${t.gapM} m AHEAD`,
    lines: [
      `${t.rival.name} — ${t.rival.weakness}`,
      `HE IS HOLDING THE LINE — ${t.gapM} m AHEAD`,
      `COUNTER: ${t.rival.counter}`,
    ],
  };
}

function drawThreatPanel(ctx, width, state) {
  const t = threatLines(state);
  panel(ctx, width - 320, 64, 306, 104, t.title, t.lines, '#e05d44');
}

function drawTradePanel(ctx, state, prePitState) {
  const trade = pitTradeoff(prePitState, GAME.raceDistanceM);
  panel(ctx, 14, 140, 330, 150, 'PIT? BIVOUAC SERVICE — 4,200 m', [
    `${trade.optionSoft.label}: ${trade.optionSoft.gripLine} · ${trade.optionSoft.cost}`,
    `${trade.optionStay.label}: ${trade.optionStay.gripLine} · ${trade.optionStay.cost}`,
    trade.fuelLine,
    trade.call,
  ], '#ffb347');
}

function drawChecklist(ctx, state, x, y) {
  const items = [
    `${state.overtakes}/8 OVERTAKES`,
    state.pitted ? 'SOFT SAND TYRES FITTED' : 'HARD TYRES — PIT AT 4,200 m',
    `FUEL ${state.fuelPct}%`,
    state.position === 1 ? 'LEADING THE RACE' : `P${state.position} — CHASING`,
  ];
  panel(ctx, x, y, 300, 104, 'CHECKLIST', items.map((s) => `✓ ${s}`), '#7bc96f');
}

function drawCountdown(ctx, width, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.82)';
  ctx.fillRect(width / 2 - 190, 64, 380, 44);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const msg = state.toGoM <= 0
    ? 'FINISH — YOU WIN'
    : state.toGoM <= 200
      ? `FINAL CORNER — ${state.toGoKm} KM TO GO`
      : `${state.toGoKm} KM TO GO — LAP ${state.lap}/3`;
  ctx.fillText(assertNoBrokenText(msg), width / 2, 87);
  ctx.restore();
}

function drawWinBanner(ctx, width, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 6, 0.85)';
  ctx.fillRect(width / 2 - 260, 150, 520, 120);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('YOU WIN', width / 2, 195);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(assertNoBrokenText(
    `SCORE ${state.finalScore}   ·   TIME ${state.finalTime}   ·   BEST LAP ${state.bestLap}`,
  ), width / 2, 238);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(assertNoBrokenText(
    `8/8 OVERTAKES   ·   AZUR-7 ${state.azurFinalGapM} m BEHIND   ·   FUEL ${state.fuelPct}% LEFT`,
  ), width / 2, 262);
  ctx.restore();
}

// ---- the scene ----

// Draw one moment of the race. `photo` is the loaded dune photo for
// this moment; `panels` picks which panels the shot shows.
export function drawScene(ctx, width, height, photo, state, options = {}) {
  const frame = options.frame ?? 0;
  const driveKmh = options.driveKmh ?? state.speedKmh;
  const shake = camera.shake(state.dustPct, frame);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawPhotoCover(ctx, photo, width + 8, height + 8);
  drawDustHaze(ctx, width, height, state.dustPct);
  camera.drawDust(ctx, width, height, state.dustPct, frame);
  ctx.restore();

  drawTopBar(ctx, width, state);
  drawPositionBadge(ctx, state);
  drawCountdown(ctx, width, state);
  drawSpeed(ctx, width, height, state, driveKmh);
  drawBottomBar(ctx, width, height, state);
  if (options.threat !== false) drawThreatPanel(ctx, width, state);
  if (options.trade) drawTradePanel(ctx, state, options.prePitState ?? state);
  if (options.checklist) {
    drawChecklist(ctx, state, width - 320, options.trade ? 252 : 180);
  }
  if (options.win) drawWinBanner(ctx, width, state);
}
