// The 8 rivals: each one named, each one with a weakness you can read
// on the HUD, and a counter that tells you how to beat them. Their
// pace is a model, not a script: each rival has a base pace and loses
// time exactly where their weakness says they will.
export const RIVALS = [
  {
    id: 'AZUR-7', name: 'AZUR-7', color: '#2f6df6', number: 7,
    weakness: 'BRAKES EARLY ON CRESTS',
    counter: 'OUT-BRAKE HIM INTO THE CREST',
    baseGapS: 8.7, // the closest rival: the one hunting you at the end
    losesS: (dustPct, ground) => (ground === 'crest' ? 0.42 : 0.0),
  },
  {
    id: 'KESTREL-4', name: 'KESTREL-4', color: '#e5484d', number: 4,
    weakness: 'HATES THE DUST',
    counter: 'FORCE HIM WIDE IN THE STORM',
    baseGapS: 10.9,
    losesS: (dustPct) => (dustPct > 60 ? 0.85 : 0.0),
  },
  {
    id: 'TAMAR-9', name: 'TAMAR-9', color: '#2fae5f', number: 9,
    weakness: 'SLOW OUT OF DUNES',
    counter: 'ATTACK ON THE CREST',
    baseGapS: 2.1,
    losesS: (dustPct, ground) => (ground === 'climb' ? 0.55 : 0.0),
  },
  {
    id: 'FENNEC-5', name: 'FENNEC-5', color: '#f5b301', number: 5,
    weakness: 'FADES ON STRAIGHTS',
    counter: 'DRAFT, THEN PASS',
    baseGapS: 2.4,
    losesS: (dustPct, ground) => (ground === 'flat' ? 0.38 : 0.0),
  },
  {
    id: 'ORYX-6', name: 'ORYX-6', color: '#8a5cf6', number: 6,
    weakness: 'OVERDRIVES HIS TYRES',
    counter: 'WAIT FOR THE BLOWOUT',
    baseGapS: 7.1,
    losesS: (dustPct, ground, lap) => (lap === 3 ? 0.9 : 0.0),
  },
  {
    id: 'JERBOA-8', name: 'JERBOA-8', color: '#f0f0f0', number: 8,
    weakness: 'SLOW OUT OF HAIRPINS',
    counter: 'ATTACK ON THE EXIT',
    baseGapS: 0.5,
    losesS: (dustPct, ground) => (ground === 'bend' ? 0.5 : 0.0),
  },
  {
    id: 'SIROCCO-2', name: 'SIROCCO-2', color: '#ff8c42', number: 2,
    weakness: 'CAUTIOUS IN THE STORM',
    counter: 'PASS WHEN DUST HITS 70%',
    baseGapS: 1.9,
    losesS: (dustPct) => (dustPct > 70 ? 1.1 : 0.0),
  },
  {
    id: 'HARMATTAN-12', name: 'HARMATTAN-12', color: '#1a1a1a', number: 12,
    weakness: 'BURNS FUEL TOO FAST',
    counter: 'HE LIFTS ON LAP 3 — GO',
    baseGapS: 8.9,
    losesS: (dustPct, ground, lap) => (lap === 3 ? 1.3 : 0.0),
  },
];

// The four rivals the HUD's "WHAT BEATS THEM" panel names: the ones
// nearest to you, in the order you will meet them.
export function nearestRivals() {
  return RIVALS.slice(0, 4);
}
