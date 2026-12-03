// ERG CHEBBI DUNES — 2.4 km a lap, 9 corners, 3 laps, 7.2 km a race.
// The track is 36 sectors of 200 m. Each sector names its ground and
// the speed a buggy carries through it; the sim reads this table, so a
// corner that rewards braking early is a corner in this file, not a
// claim in a comment.
export const SECTORS = [
  // lap 1 — the run out of the bivouac into the open dunes
  { at: 0, name: 'BIVOUAC STRAIGHT', ground: 'flat', speedKmh: 178 },
  { at: 200, name: 'DUNE 1 — FIRST CREST', ground: 'crest', speedKmh: 138 },
  { at: 400, name: 'DUNE 2 — THE DIP', ground: 'dip', speedKmh: 152 },
  { at: 600, name: 'CANYON GATE', ground: 'canyon', speedKmh: 121 },
  { at: 800, name: 'CANYON FLOOR', ground: 'flat', speedKmh: 168 },
  { at: 1000, name: 'DUNE 3 — LONG CLIMB', ground: 'climb', speedKmh: 129 },
  { at: 1200, name: 'SALT FLAT', ground: 'flat', speedKmh: 186 },
  { at: 1400, name: 'DUNE 4 — BLIND CREST', ground: 'crest', speedKmh: 134 },
  { at: 1600, name: 'WADI BEND', ground: 'bend', speedKmh: 118 },
  { at: 1800, name: 'DUNE 5 — THE WALL', ground: 'climb', speedKmh: 126 },
  { at: 2000, name: 'PALM STRAIGHT', ground: 'flat', speedKmh: 181 },
  { at: 2200, name: 'DUNE 6 — HOME CREST', ground: 'crest', speedKmh: 141 },
  // lap 2 — the storm starts to show on the horizon
  { at: 2400, name: 'BIVOUAC STRAIGHT', ground: 'flat', speedKmh: 176 },
  { at: 2600, name: 'DUNE 1 — FIRST CREST', ground: 'crest', speedKmh: 136 },
  { at: 2800, name: 'DUNE 2 — THE DIP', ground: 'dip', speedKmh: 150 },
  { at: 3000, name: 'CANYON GATE', ground: 'canyon', speedKmh: 119 },
  { at: 3200, name: 'CANYON FLOOR', ground: 'flat', speedKmh: 166 },
  { at: 3400, name: 'DUNE 3 — LONG CLIMB', ground: 'climb', speedKmh: 127 },
  { at: 3600, name: 'SALT FLAT', ground: 'flat', speedKmh: 184 },
  { at: 3800, name: 'DUNE 4 — BLIND CREST', ground: 'crest', speedKmh: 132 },
  { at: 4000, name: 'WADI BEND', ground: 'bend', speedKmh: 116 },
  { at: 4200, name: 'DUNE 5 — THE WALL', ground: 'climb', speedKmh: 124 },
  { at: 4400, name: 'PALM STRAIGHT', ground: 'flat', speedKmh: 179 },
  { at: 4600, name: 'DUNE 6 — HOME CREST', ground: 'crest', speedKmh: 139 },
  // lap 3 — inside the storm wall, the final lap
  { at: 4800, name: 'BIVOUAC STRAIGHT', ground: 'flat', speedKmh: 174 },
  { at: 5000, name: 'DUNE 1 — FIRST CREST', ground: 'crest', speedKmh: 134 },
  { at: 5200, name: 'DUNE 2 — THE DIP', ground: 'dip', speedKmh: 148 },
  { at: 5400, name: 'CANYON GATE', ground: 'canyon', speedKmh: 117 },
  { at: 5600, name: 'CANYON FLOOR', ground: 'flat', speedKmh: 164 },
  { at: 5800, name: 'DUNE 3 — LONG CLIMB', ground: 'climb', speedKmh: 125 },
  { at: 6000, name: 'SALT FLAT', ground: 'flat', speedKmh: 182 },
  { at: 6200, name: 'DUNE 4 — BLIND CREST', ground: 'crest', speedKmh: 130 },
  { at: 6400, name: 'WADI BEND', ground: 'bend', speedKmh: 114 },
  { at: 6600, name: 'DUNE 5 — THE WALL', ground: 'climb', speedKmh: 122 },
  { at: 6800, name: 'PALM STRAIGHT', ground: 'flat', speedKmh: 177 },
  { at: 7000, name: 'DUNE 9 — THE CREST', ground: 'crest', speedKmh: 141 },
];

export function sectorAt(distanceM) {
  let found = SECTORS[0];
  for (const sector of SECTORS) {
    if (sector.at <= distanceM) found = sector;
    else break;
  }
  return found;
}

// The track's shape, for the minimap: a loop of dune ridges, drawn as
// one closed path. Points are in minimap space (0..1).
export const MAP_POINTS = [
  [0.18, 0.72], [0.30, 0.78], [0.44, 0.70], [0.58, 0.76], [0.74, 0.68],
  [0.84, 0.52], [0.80, 0.34], [0.66, 0.24], [0.50, 0.28], [0.36, 0.20],
  [0.22, 0.30], [0.14, 0.48], [0.18, 0.72],
];
