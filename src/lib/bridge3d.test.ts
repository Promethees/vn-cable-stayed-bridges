import { describe, expect, it } from 'vitest';
import type { Model3D } from '../types';
import { buildBridgeGeometry, choosePylonSupports, deckElevation, defaultCablesPerSide, pileCapMesh, stayLightness } from './bridge3d';
import { panelMesh, panelSmoothAt, panelYAt } from './sweep';
import { model3dProblems, pylonCustomProblems } from './validate';

const base: Model3D = {
  spans_m: [150, 550, 150],
  pylon_shape: 'H',
  pylon_heights_m: [125, 125],
  pylon_height_ref: 'above_deck',
  cable_planes: 2,
  cable_pattern: 'fan',
  cables_per_side: 10,
  deck_width_m: 26,
  confidence: 'estimated',
};
const build = (m: Partial<Model3D>, status?: Parameters<typeof buildBridgeGeometry>[1]) => {
  const g = buildBridgeGeometry({ ...base, ...m }, status);
  if (!g) throw new Error('null geometry');
  return g;
};

describe('choosePylonSupports', () => {
  it('(a) every interior support when counts match', () => {
    expect(choosePylonSupports([150, 300, 300, 300, 300, 150], 5)).toEqual([0, 1, 2, 3, 4]);
    expect(choosePylonSupports([195, 195, 195, 195], 3)).toEqual([0, 1, 2]);
  });
  it('(b) ends of the largest spans', () => {
    expect(choosePylonSupports([40, 150, 550, 150, 40], 2)).toEqual([1, 2]);
    expect(choosePylonSupports([200, 100, 50], 1)).toEqual([0]);
    expect(choosePylonSupports([60, 120, 200], 1)).toEqual([1]);
  });
  it('(c) falls back to ranking supports, with a warning', () => {
    const warnings: string[] = [];
    expect(choosePylonSupports([100, 300, 100], 1, (w) => warnings.push(w))).toEqual([0]);
    expect(warnings).toHaveLength(1);
  });
});

describe('buildBridgeGeometry', () => {
  it('H / fan / 2 planes: counts, main span, elevation, symmetry', () => {
    const g = build({});
    expect(g.totalLength).toBe(850);
    expect(g.mainSpan).toBe(550);
    expect(g.deckElevation).toBe(45); // clamp(55, 12, 45)
    expect(g.pylons.map((p) => p.x)).toEqual([150, 700]);
    expect(g.spans.map((s) => s.main)).toEqual([false, true, false]);
    expect(g.cables).toHaveLength(2 * 2 * 2 * 10);
    expect(g.pylons[0].members).toHaveLength(4); // 2 legs + 2 cross-beams
    // H legs and 2-plane cables sit at the deck edges
    expect(g.cables.every((c) => Math.abs(c.deck[2]) === 13 && Math.abs(c.top[2]) === 13)).toBe(true);
    // fan: one anchor point per pylon/plane
    expect(new Set(g.cables.map((c) => c.top[1])).size).toBe(1);
    // mirror symmetry about mid-bridge
    const key = (x: number, y: number, z: number) => `${x.toFixed(3)}|${y.toFixed(3)}|${z}`;
    const set = new Set(g.cables.map((c) => key(c.deck[0], c.top[1], c.deck[2])));
    for (const c of g.cables) expect(set.has(key(g.totalLength - c.deck[0], c.top[1], c.deck[2]))).toBe(true);
  });

  it('deck anchors stay between the pylon and the next pylon / unit end, before mid-span between pylons', () => {
    const cases: Partial<Model3D>[] = [
      {},
      { cable_pattern: 'semi_fan', pylon_shape: 'inverted_Y', spans_m: [40, 150, 550, 150, 40] },
      { spans_m: [150, 300, 300, 300, 300, 150], pylon_heights_m: [110, 110, 110, 110, 110], pylon_shape: 'diamond' },
      { spans_m: [195, 195, 195, 195], pylon_heights_m: [55, 55, 55], cable_pattern: 'harp', cables_per_side: undefined },
      { spans_m: [100, 200, 100], pylon_heights_m: [], extradosed: true, cables_per_side: undefined },
      { spans_m: [200, 100], pylon_heights_m: [113], pylon_shape: 'single', cable_planes: 1 },
    ];
    for (const m of cases) {
      const g = build(m);
      expect(g.cables.length).toBeGreaterThan(0);
      for (const c of g.cables) {
        const p = g.pylons[c.pylon];
        const span = g.spans[c.side < 0 ? p.support : p.support + 1];
        expect(Math.sign(c.deck[0] - p.x)).toBe(c.side);
        // stays stop at the unit ends (they may cross auxiliary piers on a back span)
        expect(c.deck[0]).toBeGreaterThanOrEqual(0);
        expect(c.deck[0]).toBeLessThanOrEqual(g.totalLength);
        const neighbourIsPylon = g.pylons.some((q) => q.support === p.support + c.side);
        if (neighbourIsPylon) {
          expect(c.deck[0]).toBeGreaterThanOrEqual(span.x0);
          expect(c.deck[0]).toBeLessThanOrEqual(span.x1);
          expect(Math.abs(c.deck[0] - p.x)).toBeLessThanOrEqual(span.length / 2 + 1e-9);
        }
        expect(c.deck[1]).toBe(g.deckElevation);
        expect(Math.abs(c.deck[2])).toBeLessThanOrEqual(g.deckWidth / 2);
        expect(c.top[1]).toBeGreaterThan(g.deckElevation);
        expect(c.top[1]).toBeLessThanOrEqual(g.deckElevation + p.heightAboveDeck);
      }
    }
  });

  it('single pylon, 1 plane, asymmetric: centreline cables, longer span is main', () => {
    const g = build({ spans_m: [200, 100], pylon_heights_m: [113], pylon_height_ref: 'total', pylon_shape: 'single', cable_planes: 1 });
    expect(g.pylons.map((p) => p.x)).toEqual([200]);
    expect(g.spans.map((s) => s.main)).toEqual([true, false]);
    expect(g.cables.every((c) => c.deck[2] === 0 && c.top[2] === 0)).toBe(true);
    expect(g.cables).toHaveLength(2 * 10);
    expect(g.pylons[0].heightAboveDeck).toBeCloseTo(113 - 20); // deck elevation clamp(20,12,45)
    expect(g.pylons[0].labelRef).toBe('total');
  });

  it('multi-pylon: Nhật Tân 5 pylons, Thượng Cát 3 pylons', () => {
    const nt = build({ spans_m: [150, 300, 300, 300, 300, 150], pylon_heights_m: [110, 110, 110, 110, 110], pylon_shape: 'diamond' });
    expect(nt.pylons).toHaveLength(5);
    expect(nt.spans.filter((s) => s.main)).toHaveLength(4);
    const tc = build({ spans_m: [195, 195, 195, 195], pylon_heights_m: [55, 55, 55], cables_per_side: undefined });
    expect(tc.pylons.map((p) => p.x)).toEqual([195, 390, 585]);
    expect(tc.cablesPerSide).toBe(8); // round(97.5 / 12)
  });

  it('extradosed: derived low pylons, short stays from 15% to 50% of the reach, deeper deck', () => {
    const g = build({ spans_m: [100, 200, 100], pylon_heights_m: [], extradosed: true, cables_per_side: undefined });
    expect(g.derived).toEqual(expect.arrayContaining(['pylon count', 'pylon height', 'cables per side']));
    expect(g.pylons).toHaveLength(2);
    expect(g.pylons[0].heightAboveDeck).toBeCloseTo(20); // 0.1 × 200
    expect(g.deckDepth).toBeCloseTo(2 * 1.8);
    for (const c of g.cables) {
      const d = Math.abs(c.deck[0] - g.pylons[c.pylon].x);
      expect(d).toBeGreaterThanOrEqual(0.15 * 95 - 1e-9);
      expect(d).toBeLessThanOrEqual(0.5 * 100 + 1e-9);
    }
  });

  it('defaults: pylon height 0.22 × main span; total height converted with the deck elevation', () => {
    expect(build({ pylon_heights_m: [] }).pylons[0].heightAboveDeck).toBeCloseTo(121);
    expect(build({ pylon_heights_m: [175, 175], pylon_height_ref: 'total' }).pylons[0].heightAboveDeck).toBeCloseTo(130);
    expect(deckElevation(100)).toBe(12);
    expect(defaultCablesPerSide(275)).toBe(23);
    expect(defaultCablesPerSide(30)).toBe(6);
    expect(defaultCablesPerSide(1000)).toBe(24);
  });

  it('under construction: cantilevers to 60% of each reach, travellers at tips, cables only on built deck', () => {
    const g = build({}, 'under_construction');
    expect(g.deckSegments).toHaveLength(2);
    expect(g.deckSegments[0].x0).toBeCloseTo(150 - 0.6 * 0.95 * 150);
    expect(g.deckSegments[0].x1).toBeCloseTo(150 + 0.6 * 275);
    expect(g.travellers).toHaveLength(4);
    for (const c of g.cables) expect(g.deckSegments.some((s) => c.deck[0] >= s.x0 && c.deck[0] <= s.x1)).toBe(true);
    expect(g.cables.length).toBeLessThan(80);
  });

  it('G16 deck_closed: an under-construction bridge draws the full deck, no travellers, all stays', () => {
    const g = build({ deck_closed: true }, 'under_construction');
    expect(g.deckSegments).toEqual([{ x0: 0, x1: 850 }]);
    expect(g.travellers).toHaveLength(0);
    expect(g.status).toBe('under_construction');
    expect(g.cables).toHaveLength(build({}).cables.length);
    // false or absent keeps the cantilevers
    expect(build({ deck_closed: false }, 'under_construction').travellers).toHaveLength(4);
    expect(build({ deck_closed: true }).travellers).toHaveLength(0);
    expect(model3dProblems({ ...base, deck_closed: 'yes' as unknown as boolean })).toContain('deck_closed');
    expect(model3dProblems({ ...base, deck_closed: true })).toEqual([]);
  });

  it('every pylon shape reaches the top; unusable data returns null', () => {
    for (const shape of ['H', 'A', 'inverted_Y', 'diamond', 'single', 'inverted_V', 'other'] as const) {
      const g = build({ pylon_shape: shape });
      const top = Math.max(...g.pylons[0].members.flatMap((m) => [m.a[1], m.b[1]]));
      expect(top).toBeCloseTo(g.deckElevation + 125);
    }
    // 'other': portal for 2 planes, single mast for 1 plane
    expect(build({ pylon_shape: 'other' }).pylons[0].members).toHaveLength(6);
    const one = build({ pylon_shape: 'other', cable_planes: 1 });
    expect(one.pylons[0].members.every((m) => m.a[2] === 0 && m.b[2] === 0)).toBe(true);
    expect(buildBridgeGeometry({ ...base, spans_m: [] })).toBeNull();
    expect(buildBridgeGeometry({ ...base, spans_m: [300] })).toBeNull();
  });
});

describe('pylon feet', () => {
  it('inverted_Y and diamond legs converge toward the footing and pass outside the deck edges', () => {
    for (const shape of ['inverted_Y', 'diamond'] as const) {
      const g = build({ pylon_shape: shape });
      const E = g.deckElevation;
      const legs = g.pylons[0].members.filter((mb) => mb.a[1] === 0); // members starting at the footing
      expect(legs.length).toBe(2);
      for (const mb of legs) {
        expect(mb.b[1]).toBeCloseTo(E); // lower leg ends at deck level
        expect(Math.abs(mb.a[2])).toBeLessThan(Math.abs(mb.b[2])); // narrower at the footing
        expect(Math.abs(mb.b[2])).toBeGreaterThan(g.deckWidth / 2); // just outside the deck edge
      }
    }
  });
  it('A legs pass outside the deck edges at deck level', () => {
    const g = build({ pylon_shape: 'A' });
    const E = g.deckElevation;
    const [l] = g.pylons[0].members;
    const zAtDeck = l.a[2] + ((l.b[2] - l.a[2]) * (E - l.a[1])) / (l.b[1] - l.a[1]);
    expect(Math.abs(zAtDeck)).toBeGreaterThan(g.deckWidth / 2);
  });
});

describe('pylon_custom, plan curve and clearance', () => {
  const baSonLike: Partial<Model3D> = {
    spans_m: [200, 115],
    pylon_heights_m: [113],
    pylon_shape: 'other',
    cable_planes: 1,
    cables_per_side: 8,
    pylon_custom: {
      description: 'single leg curving back, tip bending toward the main span',
      legs: [
        {
          centerline: [
            [0, -20, 0],
            [-10, 30, 0],
            [-8, 80, 0],
            [6, 110, 0],
          ],
          width_base_m: 8,
          width_top_m: 3,
          depth_base_m: 6,
          depth_top_m: 2.5,
        },
      ],
      anchor_zone: [{ y_from_m: 45, y_to_m: 105, leg: 0 }],
    },
  };

  it('sweeps a valid, non-degenerate mesh', () => {
    const g = build(baSonLike);
    const sw = g.pylons[0].sweeps[0];
    expect(g.pylons[0].custom).toBe(true);
    expect(sw.positions.length % 3).toBe(0);
    expect(sw.positions.every(Number.isFinite)).toBe(true);
    expect(Math.max(...sw.indices)).toBeLessThan(sw.positions.length / 3);
    const v = (i: number) => sw.positions.slice(i * 3, i * 3 + 3);
    let degenerate = 0;
    for (let i = 0; i < sw.indices.length; i += 3) {
      const [a, b, c] = [v(sw.indices[i]), v(sw.indices[i + 1]), v(sw.indices[i + 2])];
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      if (Math.hypot(...cr) / 2 < 1e-6) degenerate++;
    }
    expect(degenerate).toBe(0);
    // tapers: the first ring is wider than the last
    const ring = (i: number) => Math.hypot(v(i * 4)[2] - v(i * 4 + 2)[2], v(i * 4)[0] - v(i * 4 + 2)[0]);
    expect(ring(0)).toBeGreaterThan(ring(sw.positions.length / 12 - 1));
    // tip height comes from the centerline (local y 110 above deck)
    expect(g.pylons[0].heightAboveDeck).toBeCloseTo(110, 0);
  });

  it('stays attach along the curve inside the anchor zone, not on a vertical line, with stays on both sides', () => {
    const g = build(baSonLike);
    const sw = g.pylons[0].sweeps[0];
    // centre of each ring = mean of its 4 corners; anchors must be within a ring's half-size of the swept centreline
    const centres: number[][] = [];
    for (let i = 0; i < sw.positions.length; i += 12) {
      const c = [0, 0, 0];
      for (let k = 0; k < 4; k++) for (let a = 0; a < 3; a++) c[a] += sw.positions[i + k * 3 + a] / 4;
      centres.push(c);
    }
    for (const c of g.cables) {
      const d = Math.min(...centres.map((p) => Math.hypot(p[0] - c.top[0], p[1] - c.top[1], p[2] - c.top[2])));
      expect(d).toBeLessThan(3);
      expect(c.top[1] - g.deckElevation).toBeGreaterThanOrEqual(45 - 1e-6);
      expect(c.top[1] - g.deckElevation).toBeLessThanOrEqual(105 + 1e-6);
    }
    expect(new Set(g.cables.map((c) => c.top[0].toFixed(2))).size).toBeGreaterThan(3); // follows the curve in x
    expect(g.cables.filter((c) => c.side < 0)).toHaveLength(8);
    expect(g.cables.filter((c) => c.side > 0)).toHaveLength(8);
    // main span is on the left (spans[0]); local +x points to it, so the tip bends toward smaller x
    expect(g.pylons[0].x).toBe(200);
  });

  it('mirror_for_other_pylons: pylons face their own main span', () => {
    const g = build({
      ...baSonLike,
      spans_m: [150, 550, 150],
      cable_planes: 2,
      pylon_heights_m: [125, 125],
      pylon_custom: { ...baSonLike.pylon_custom!, mirror_for_other_pylons: true },
    });
    const meanX = (i: number) => {
      const p = g.pylons[i].sweeps[0].positions;
      let s = 0;
      for (let k = 0; k < p.length; k += 3) s += p[k];
      return s / (p.length / 3) - g.pylons[i].x;
    };
    // the leg leans back (away from the main span): left pylon leans to -x, right pylon to +x
    expect(meanX(0)).toBeLessThan(0);
    expect(meanX(1)).toBeGreaterThan(0);
    expect(meanX(0)).toBeCloseTo(-meanX(1), 6);
  });

  it('a horizontally curved deck keeps the arc length and puts deck anchors on the curve', () => {
    const R = 800;
    const g = build({ deck_plan_radius_m: R });
    const arc = g.deckPieces.reduce((s, p) => s + p.s[0] - 0.3, 0);
    expect(arc).toBeCloseTo(g.totalLength, 6);
    // all deck pieces lie within the chord span and on the circle
    const cx = g.totalLength / 2;
    for (const p of g.deckPieces) {
      expect(p.c[0]).toBeGreaterThanOrEqual(-1e-9);
      expect(p.c[0]).toBeLessThanOrEqual(g.totalLength + 1e-9);
      expect(Math.hypot(p.c[0] - cx, p.c[2] - R)).toBeCloseTo(R, 6);
    }
    for (const c of g.cables) {
      const r = Math.hypot(c.deck[0] - cx, c.deck[2] - R);
      expect(Math.abs(r - R)).toBeLessThanOrEqual(g.deckWidth / 2 + 1e-6);
    }
    expect(g.bounds.max[2] - g.bounds.min[2]).toBeGreaterThan(g.deckWidth); // visibly curved
  });

  it('navigation clearance: envelope under the main span, deck raised above it', () => {
    const g = buildBridgeGeometry({ ...base }, 'completed', { navClearance: { height_m: 50, width_m: 250 } })!;
    expect(g.clearance).toBeDefined();
    expect(g.clearance!.width).toBe(250);
    expect(g.clearance!.height).toBe(50);
    expect(g.clearance!.x0).toBeCloseTo(425 - 125);
    expect(g.deckElevation).toBeGreaterThanOrEqual(50 + g.deckDepth);
    expect(buildBridgeGeometry(base)!.clearance).toBeUndefined();
    // width only: drawn under the deck, height derived
    const w = buildBridgeGeometry({ ...base }, 'completed', { navClearance: { width_m: 300 } })!;
    expect(w.clearance!.givenHeight).toBeUndefined();
    expect(w.clearance!.height).toBeLessThan(w.deckElevation);
  });
});

describe('choosePylonSupports: single-pylon bridges', () => {
  it('puts one pylon between main and back span (Trần Thị Lý 230+120, Ba Son 200+115)', () => {
    expect(choosePylonSupports([230, 120], 1)).toEqual([0]);
    expect(choosePylonSupports([200, 115], 1)).toEqual([0]);
  });
  it('puts two pylons at the ends of the main span when approach spans are listed', () => {
    expect(choosePylonSupports([40, 40, 150, 550, 150, 40, 40], 2)).toEqual([2, 3]);
  });
});

describe('phase 6: aux piers, colours, crest, crowns, struts, twist', () => {
  it('auxiliary piers: drawn as piers; back-span stays run to the unit end and snap onto them', () => {
    const g = build({ spans_m: [125, 270, 125], auxiliary_piers_m: [60, 460], cables_per_side: 12 });
    expect(g.auxiliaryPiers).toEqual([60, 460]);
    const pierX = g.piers.map((p) => p.c[0]).sort((a, b) => a - b);
    expect(pierX).toEqual([0, 60, 460, 520]);
    const back = g.cables.filter((c) => c.back);
    expect(back.length).toBeGreaterThan(0);
    // back-stays reach past the auxiliary pier toward the end
    expect(Math.min(...back.map((c) => c.deck[0]))).toBeLessThan(60);
    // none lands within 4 m of a pier without sitting exactly on it
    for (const c of back) for (const a of g.auxiliaryPiers) {
      const d = Math.abs(c.deck[0] - a);
      expect(d === 0 || d >= 4 - 1e-9).toBe(true);
    }
    // interior supports without pylons count as auxiliary piers too (Cần Thơ 40 + 40 end spans)
    const ct = build({ spans_m: [40, 40, 150, 550, 150, 40, 40] });
    expect(ct.auxiliaryPiers).toEqual([40, 80, 930, 970]);
    expect(Math.min(...ct.cables.map((c) => c.deck[0]))).toBeLessThan(40);
  });

  it('back flag marks stays toward the unit end, not the main span', () => {
    const g = build({ spans_m: [230, 120], pylon_heights_m: [120], pylon_shape: 'single', cable_planes: 1 });
    expect(g.cables.filter((c) => c.back).every((c) => c.side === 1)).toBe(true);
    expect(g.cables.filter((c) => !c.back).every((c) => c.side === -1)).toBe(true);
    expect(build({}).cables.filter((c) => c.back).every((c) => c.deck[0] < 150 || c.deck[0] > 700)).toBe(true);
  });

  it('colours pass through to the geometry; back-stays default to the stay colour', () => {
    const g = build({ pylon_colour: 'yellow', stay_colour: 'white', back_stay_colour: 'red', deck_colour: '#aa3322' });
    expect(g.colours).toEqual({ pylon: 'yellow', stay: 'white', backStay: 'red', deck: '#aa3322' });
    expect(build({ stay_colour: 'orange' }).colours.backStay).toBe('orange');
  });

  it('deck crest: parabolic rise at mid-unit, zero at the ends; stays and pylons follow', () => {
    const flat = build({});
    const g = build({ deck_crest_m: 6 });
    expect(g.deckY(0)).toBeCloseTo(g.deckElevation);
    expect(g.deckY(g.totalLength / 2)).toBeCloseTo(g.deckElevation + 6);
    expect(g.deckY(150)).toBeCloseTo(g.deckElevation + 6 * (1 - (275 / 425) ** 2));
    for (const c of g.cables) expect(c.deck[1]).toBeCloseTo(g.deckY(c.deck[0]), 6);
    // pylon tops lifted by the crest at the pylon
    expect(g.cables[0].top[1] - flat.cables[0].top[1]).toBeCloseTo(g.deckY(150) - g.deckElevation, 6);
    // deck pieces are pitched and sit on the curve
    for (const p of g.deckPieces) expect(p.c[1] + g.deckDepth / 2).toBeCloseTo(g.deckY(p.c[0]), 6);
    expect(g.deckPieces.some((p) => Math.abs(p.pitch ?? 0) > 0)).toBe(true);
    // continuous deck mesh follows the crest; straight decks have none
    expect(g.deckMeshes).toHaveLength(1);
    const pos = g.deckMeshes[0].positions;
    const topMid = Math.max(...pos.filter((_, i) => i % 3 === 1));
    expect(topMid).toBeCloseTo(g.deckElevation + 6, 1);
    expect(build({}).deckMeshes).toHaveLength(0);
  });

  const arch = (crown?: 'pointed' | 'rounded' | 'flat'): Partial<Model3D> => ({
    spans_m: [200, 115],
    pylon_heights_m: [100],
    pylon_shape: 'other',
    cable_planes: 2,
    cables_per_side: 6,
    pylon_custom: {
      description: 'arch',
      crown,
      legs: [
        { centerline: [[0, -20, -14], [0, 40, -12], [0, 80, -6], [0, 100, 0]], width_base_m: 4, width_top_m: 2.5 },
        { centerline: [[0, -20, 14], [0, 40, 12], [0, 80, 6], [0, 100, 0]], width_base_m: 4, width_top_m: 2.5 },
      ],
      anchor_zone: [
        { y_from_m: 40, y_to_m: 90, leg: 0 },
        { y_from_m: 40, y_to_m: 90, leg: 1 },
      ],
    },
  });
  const ringCentres = (sw: { positions: number[] }) => {
    const out: number[][] = [];
    for (let i = 0; i < sw.positions.length; i += 12) {
      const c = [0, 0, 0];
      for (let k = 0; k < 4; k++) for (let a = 0; a < 3; a++) c[a] += sw.positions[i + k * 3 + a] / 4;
      out.push(c);
    }
    return out;
  };

  it('rounded crown: the legs arrive at the apex horizontally (smooth arc), pointed ones steeply', () => {
    const slopeAtTip = (crown?: 'pointed' | 'rounded') => {
      const c = ringCentres(build(arch(crown)).pylons[0].sweeps[0]);
      const [a, b] = [c[c.length - 2], c[c.length - 1]];
      return Math.abs(b[1] - a[1]) / Math.max(1e-9, Math.abs(b[2] - a[2]));
    };
    expect(slopeAtTip('rounded')).toBeLessThan(0.35);
    expect(slopeAtTip('pointed')).toBeGreaterThan(0.6);
    // apex height kept
    expect(build(arch('rounded')).pylons[0].heightAboveDeck).toBeCloseTo(100, 0);
  });

  it('flat crown: legs stop below the apex and a head beam joins them', () => {
    const g = build(arch('flat'));
    const tops = g.pylons[0].sweeps.map((sw) => Math.max(...ringCentres(sw).map((c) => c[1])));
    for (const t of tops) expect(t).toBeLessThan(g.deckElevation + 100 - 1);
    const beam = g.pylons[0].members.find((m) => Math.abs(m.a[1] - m.b[1]) < 1e-6 && Math.abs(m.a[2] - m.b[2]) > 1);
    expect(beam).toBeDefined();
  });

  it('struts become members in the pylon frame (mirrored toward the main span)', () => {
    const m = arch();
    m.pylon_custom!.struts = [{ a: [-4, -20, -13], b: [-35, -2, -10], width: 2.5 }];
    const g = build(m);
    const strut = g.pylons[0].members.find((mb) => mb.size === 2.5)!;
    // main span is spans[0] (left), so local -x (away from the main span) is +station x
    expect(strut.b[0]).toBeCloseTo(200 + 35);
    expect(strut.b[1]).toBeCloseTo(g.deckElevation - 2);
  });

  it('twist_deg rotates the section progressively along the sweep', () => {
    const m = arch();
    m.pylon_custom!.legs = [
      { centerline: [[0, 0, 0], [0, 50, 0], [0, 100, 0]], width_base_m: 6, width_top_m: 6, depth_base_m: 2, depth_top_m: 2, twist_deg: 90 },
    ];
    m.pylon_custom!.anchor_zone = [{ y_from_m: 40, y_to_m: 90, leg: 0 }];
    m.cable_planes = 1;
    const sw = build(m).pylons[0].sweeps[0];
    const v = (i: number) => sw.positions.slice(i * 3, i * 3 + 3);
    const n = sw.positions.length / 12;
    // first ring: the 6 m width runs across (z); last ring: rotated 90°, so it runs along x
    const w0 = [v(0), v(1)];
    const w1 = [v((n - 1) * 4), v((n - 1) * 4 + 1)];
    expect(Math.abs(w0[0][2] - w0[1][2])).toBeCloseTo(6, 3);
    expect(Math.abs(w1[0][0] - w1[1][0])).toBeCloseTo(6, 3);
  });
});

describe('model review round 1: deck elevation, harp, back-stay planes, per-pylon custom heights, truss', () => {
  const curvedLeg: Model3D['pylon_custom'] = {
    description: 'two legs leaning toward the main span',
    legs: [
      { centerline: [[0, -20, -12], [2, 20, -11], [6, 50, -9], [9, 70, -7]], width_base_m: 4, width_top_m: 2.5 },
      { centerline: [[0, -20, 12], [2, 20, 11], [6, 50, 9], [9, 70, 7]], width_base_m: 4, width_top_m: 2.5 },
    ],
    anchor_zone: [
      { y_from_m: 25, y_to_m: 66, leg: 0 },
      { y_from_m: 25, y_to_m: 66, leg: 1 },
    ],
  };
  const slopeDeg = (c: { top: number[]; deck: number[] }) =>
    (Math.atan2(c.top[1] - c.deck[1], Math.abs(c.top[0] - c.deck[0])) * 180) / Math.PI;
  /** max angle difference between stays of one pylon / side / plane */
  const harpSpread = (g: ReturnType<typeof build>) => {
    const groups = new Map<string, number[]>();
    for (const c of g.cables) {
      const k = `${c.pylon}|${c.side}|${c.plane}`;
      groups.set(k, [...(groups.get(k) ?? []), slopeDeg(c)]);
    }
    return Math.max(...[...groups.values()].map((a) => Math.max(...a) - Math.min(...a)));
  };

  it('deck_elevation_m sets the deck height; navigation clearance still raises it, with a warning', () => {
    expect(build({ deck_elevation_m: 25 }).deckElevation).toBe(25);
    const g = buildBridgeGeometry({ ...base, deck_elevation_m: 25 }, 'completed', { navClearance: { height_m: 40 } })!;
    expect(g.deckElevation).toBeCloseTo(40 + g.deckDepth + 1, 6);
    expect(g.warnings).toContain('deck_elevation_m below navigation clearance');
    // custom pylon tips stay at the local y above the given deck
    const c = build({ deck_elevation_m: 25, pylon_custom: curvedLeg });
    expect(c.pylons[0].heightAboveDeck + c.deckElevation).toBeCloseTo(95, 0);
  });

  it('harp: stays on each side of a pylon are parallel (built-in, extradosed and custom pylons)', () => {
    for (const m of [
      { cable_pattern: 'harp' as const, cables_per_side: 9 },
      { cable_pattern: 'harp' as const, cables_per_side: 12, extradosed: true, pylon_heights_m: [30, 30] },
      { cable_pattern: 'harp' as const, cables_per_side: 6, pylon_custom: curvedLeg },
      { cable_pattern: 'harp' as const, cables_per_side: 8, extradosed: true, pylon_custom: curvedLeg },
    ]) {
      const g = build(m);
      expect(g.cables.length).toBeGreaterThan(0);
      expect(harpSpread(g)).toBeLessThan(0.5);
    }
    // a semi-fan is not parallel
    expect(harpSpread(build({ cable_pattern: 'semi_fan' }))).toBeGreaterThan(5);
  });

  it('harp: outermost stay still reaches the end of the reach, inner stays stay between pylon and reach', () => {
    const g = build({ cable_pattern: 'harp', cables_per_side: 9 });
    const left = g.cables.filter((c) => c.pylon === 0 && c.side === -1 && c.plane === 0);
    const xs = left.map((c) => c.deck[0]);
    expect(Math.min(...xs)).toBeCloseTo(150 - 0.95 * 150, 3);
    expect(Math.max(...xs)).toBeLessThan(150);
    // anchors rise with distance from the pylon
    const byX = [...left].sort((a, b) => b.deck[0] - a.deck[0]);
    for (let i = 1; i < byX.length; i++) expect(byX[i].top[1]).toBeGreaterThan(byX[i - 1].top[1]);
  });

  it('back_stay_planes = 2: one central plane in the main span, back stays split to both deck edges', () => {
    const g = build({ spans_m: [230, 120], pylon_shape: 'single', pylon_heights_m: [100], cable_planes: 1, back_stay_planes: 2, deck_width_m: 30 });
    const main = g.cables.filter((c) => !c.back);
    const back = g.cables.filter((c) => c.back);
    expect(main).toHaveLength(10);
    expect(main.every((c) => c.deck[2] === 0 && c.top[2] === 0)).toBe(true);
    expect(back).toHaveLength(20);
    expect(new Set(back.map((c) => c.deck[2]))).toEqual(new Set([-15, 15]));
    // they leave the mast from its two faces (small offset), not from the deck edges
    for (const c of back) {
      expect(Math.sign(c.top[2])).toBe(Math.sign(c.deck[2]));
      expect(Math.abs(c.top[2])).toBeLessThan(5);
    }
    // without the flag: everything in one plane
    expect(build({ spans_m: [230, 120], pylon_shape: 'single', pylon_heights_m: [100], cable_planes: 1 }).cables.every((c) => c.deck[2] === 0)).toBe(true);
  });

  it('back_stay_planes = 2 with a custom single mast anchors the split stays on the mast faces', () => {
    const g = build({
      spans_m: [230, 120],
      pylon_shape: 'single',
      pylon_heights_m: [145],
      pylon_height_ref: 'total',
      cable_planes: 1,
      back_stay_planes: 2,
      pylon_custom: {
        description: 'leaning mast',
        legs: [{ centerline: [[0, -8, 0], [-10, 40, 0], [-20, 88, 0], [-27, 120, 0]], width_base_m: 6, width_top_m: 2.5 }],
        anchor_zone: [{ y_from_m: 55, y_to_m: 118, leg: 0 }],
      },
    });
    const back = g.cables.filter((c) => c.back);
    expect(back.length).toBe(2 * g.cablesPerSide);
    for (const c of back) expect(Math.abs(c.top[2])).toBeGreaterThan(0.5);
    for (const c of back) expect(Math.abs(c.top[2])).toBeLessThan(3);
  });

  it('per-pylon heights scale a shared custom geometry (centre pylon taller), incl. crossbeams and anchors', () => {
    const pc = { ...curvedLeg!, crossbeams_y_m: [-3, 40] };
    const g = build({ spans_m: [110, 240, 240, 110], pylon_heights_m: [94.5, 99.74, 94.5], pylon_height_ref: 'total', pylon_custom: pc });
    const [a, b, c] = g.pylons.map((p) => p.heightAboveDeck);
    expect(b).toBeCloseTo(70, 0);
    expect(a).toBeCloseTo((70 * 94.5) / 99.74, 0);
    expect(c).toBeCloseTo(a, 6);
    // the upper crossbeam of a side pylon sits lower than the centre one
    const beamY = (pi: number) => Math.max(...g.pylons[pi].members.map((mb) => mb.a[1]));
    expect(beamY(0)).toBeLessThan(beamY(1));
    const topAnchor = (pi: number) => Math.max(...g.cables.filter((x) => x.pylon === pi).map((x) => x.top[1]));
    expect(topAnchor(0)).toBeLessThan(topAnchor(1));
    // equal heights: unscaled
    expect(build({ pylon_custom: pc }).pylons[0].heightAboveDeck).toBeCloseTo(70, 0);
  });

  it('custom pylon label: total (water to tip) when heights are given as total, else above deck', () => {
    const t = build({ pylon_height_ref: 'total', pylon_custom: curvedLeg });
    expect(t.pylons[0].labelRef).toBe('total');
    expect(t.pylons[0].labelHeight).toBeCloseTo(t.pylons[0].heightAboveDeck + t.deckElevation, 6);
    const a = build({ pylon_custom: curvedLeg });
    expect(a.pylons[0].labelRef).toBe('above_deck');
    expect(a.pylons[0].labelHeight).toBeCloseTo(a.pylons[0].heightAboveDeck, 6);
  });

  it('truss deck: two chord slabs deck_depth_m apart plus a web on both faces; deeper deck raises E over navigation', () => {
    const box = build({});
    const g = buildBridgeGeometry({ ...base, deck_section: 'truss', deck_depth_m: 14 }, 'completed', { navClearance: { height_m: 40 } })!;
    expect(g.deckSection).toBe('truss');
    expect(g.deckDepth).toBe(14);
    expect(g.deckPieces).toHaveLength(2 * box.deckPieces.length);
    const tops = g.deckPieces.map((p) => p.c[1] + p.s[1] / 2);
    expect(Math.max(...tops)).toBeCloseTo(g.deckElevation, 6);
    expect(Math.min(...g.deckPieces.map((p) => p.c[1] - p.s[1] / 2))).toBeCloseTo(g.deckElevation - 14, 6);
    expect(g.deckMembers.length).toBeGreaterThan(100);
    expect(new Set(g.deckMembers.map((mb) => Math.sign(mb.a[2])))).toEqual(new Set([-1, 1]));
    expect(g.deckElevation).toBeCloseTo(40 + 14 + 1, 6);
    // stays still anchor at the top chord edge
    expect(g.cables.every((c) => c.deck[1] === g.deckElevation && Math.abs(c.deck[2]) === 13)).toBe(true);
    expect(box.deckMembers).toHaveLength(0);
  });

  it('stay lightness clamp keeps white stays visible on a light sky and dark stays on a dark sky', () => {
    expect(stayLightness(0.91, false)).toBe(0.7);
    expect(stayLightness(0.4, false)).toBe(0.4);
    expect(stayLightness(0.2, true)).toBe(0.45);
    expect(stayLightness(0.9, true)).toBe(0.9);
  });
});

describe('pile caps (pylon_custom.pile_cap)', () => {
  const ext = (pos: number[]) => {
    const r = { x: [Infinity, -Infinity], y: [Infinity, -Infinity], z: [Infinity, -Infinity] };
    for (let i = 0; i < pos.length; i += 3)
      (['x', 'y', 'z'] as const).forEach((k, a) => {
        r[k][0] = Math.min(r[k][0], pos[i + a]);
        r[k][1] = Math.max(r[k][1], pos[i + a]);
      });
    return r;
  };
  it('box and stadium prisms span the given extents, with valid indices', () => {
    for (const rounded of [false, true]) {
      const m = pileCapMesh(20, 32, -25, -20, rounded);
      const e = ext(m.positions);
      expect(e.x[0]).toBeCloseTo(-10, 6);
      expect(e.x[1]).toBeCloseTo(10, 6);
      expect(e.z[0]).toBeCloseTo(-16, 6);
      expect(e.z[1]).toBeCloseTo(16, 6);
      expect(e.y).toEqual([-25, -20]);
      expect(Math.max(...m.indices)).toBeLessThan(m.positions.length / 3);
      expect(m.indices.length % 3).toBe(0);
    }
    // stadium: the ±z ends are semicircles, so a corner point (x = ±L/2, z = ±W/2) is not part of the outline
    const st = pileCapMesh(20, 32, -25, -20, true).positions;
    let corner = false;
    for (let i = 0; i < st.length; i += 3) if (Math.abs(Math.abs(st[i]) - 10) < 1e-6 && Math.abs(Math.abs(st[i + 2]) - 16) < 1e-6) corner = true;
    expect(corner).toBe(false);
  });

  it('drawn at every custom pylon in the pylon frame, included in the bounds; plain pylons have none', () => {
    const g = build({
      spans_m: [90, 160, 160, 90],
      pylon_heights_m: [18, 18, 18],
      deck_elevation_m: 22,
      deck_width_m: 21.5,
      pylon_custom: {
        description: 'columns on a cap',
        legs: [
          { centerline: [[0, -20, -11], [0, 0, -12], [0, 18, -20]], width_base_m: 2.5, width_top_m: 2, depth_base_m: 5, depth_top_m: 5.5 },
          { centerline: [[0, -20, 11], [0, 0, 12], [0, 18, 20]], width_base_m: 2.5, width_top_m: 2, depth_base_m: 5, depth_top_m: 5.5 },
        ],
        pile_cap: { length_x_m: 20, width_z_m: 32, top_y_m: -20, thickness_m: 5, rounded_ends: true },
        anchor_zone: [
          { y_from_m: 6, y_to_m: 17, leg: 0 },
          { y_from_m: 6, y_to_m: 17, leg: 1 },
        ],
      },
    });
    expect(g.pylons.every((p) => p.caps.length === 1)).toBe(true);
    for (const p of g.pylons) {
      const e = ext(p.caps[0].positions);
      expect(e.y[1]).toBeCloseTo(2, 6); // 22 m deck, top 20 m below it
      expect(e.y[0]).toBeCloseTo(-3, 6);
      expect(e.x[0]).toBeCloseTo(p.x - 10, 6);
      expect(e.x[1]).toBeCloseTo(p.x + 10, 6);
    }
    expect(g.bounds.max[2]).toBeGreaterThanOrEqual(16 - 1e-6);
    expect(build({}).pylons.every((p) => p.caps.length === 0)).toBe(true);
  });
});

describe('G18 pile_cap.chamfer_m', () => {
  const outline = (pos: number[]) => {
    // top ring: the vertices at y1 except the trailing centre points
    const n = (pos.length / 3 - 2) / 2;
    const pts: [number, number][] = [];
    for (let i = 0; i < n; i++) pts.push([pos[3 * (n + i)], pos[3 * (n + i) + 2]]);
    return pts;
  };
  it('no chamfer (absent or 0) is the plain box, identical arrays', () => {
    const a = pileCapMesh(30, 60, -43.5, -37.5);
    expect(pileCapMesh(30, 60, -43.5, -37.5, false, 12, 0)).toEqual(a);
    expect(outline(a.positions)).toHaveLength(4);
  });
  it('octagon: 8 vertices, corners cut by c, extents kept, valid indices', () => {
    const m = pileCapMesh(30, 60, -43.5, -37.5, false, 12, 8);
    const pts = outline(m.positions);
    expect(pts).toHaveLength(8);
    expect(Math.max(...pts.map((p) => p[0]))).toBeCloseTo(15, 9);
    expect(Math.max(...pts.map((p) => p[1]))).toBeCloseTo(30, 9);
    // no point at a full corner, and the cut corner points lie on the 45° chamfer
    expect(pts.some(([x, z]) => Math.abs(x) === 15 && Math.abs(z) === 30)).toBe(false);
    expect(pts).toContainEqual([15, -22]);
    expect(pts).toContainEqual([7, -30]);
    expect(Math.max(...m.indices)).toBeLessThan(m.positions.length / 3);
    expect(m.indices.length % 3).toBe(0);
    expect(m.indices.length / 3).toBe(8 * 4);
  });
  it('c = L/2 gives an elongated hexagon pointed at ±z; larger c is clamped', () => {
    for (const c of [15, 40]) {
      const pts = outline(pileCapMesh(30, 60, -43.5, -37.5, false, 12, c).positions);
      expect(pts).toHaveLength(6);
      expect(pts).toContainEqual([0, -30]);
      expect(pts).toContainEqual([0, 30]);
    }
  });
  it('validation: positive, ≤ min(L, W)/2, box caps only', () => {
    const leg = { centerline: [[0, -20, 0], [0, 50, 0], [0, 100, 0]], width_base_m: 3, width_top_m: 3 };
    const pc = (cap: Record<string, unknown>) => ({
      description: 'x',
      legs: [leg],
      anchor_zone: [{ y_from_m: 40, y_to_m: 90, leg: 0 }],
      pile_cap: { length_x_m: 30, width_z_m: 60, top_y_m: -20, thickness_m: 6, ...cap },
    });
    expect(pylonCustomProblems(pc({}))).toEqual([]);
    expect(pylonCustomProblems(pc({ chamfer_m: 9 }))).toEqual([]);
    expect(pylonCustomProblems(pc({ chamfer_m: 15 }))).toEqual([]);
    expect(pylonCustomProblems(pc({ chamfer_m: 15.5 }))).toEqual(['pile_cap']);
    expect(pylonCustomProblems(pc({ chamfer_m: 0 }))).toEqual(['pile_cap']);
    expect(pylonCustomProblems(pc({ chamfer_m: '9' }))).toEqual(['pile_cap']);
    expect(pylonCustomProblems(pc({ chamfer_m: 9, rounded_ends: true }))).toEqual(['pile_cap']);
  });
  it('carried to the drawn caps: 8-sided at every pylon', () => {
    const g = build({
      spans_m: [90, 160, 90],
      pylon_heights_m: [40, 40],
      deck_elevation_m: 22,
      deck_width_m: 21.5,
      pylon_custom: {
        description: 'A on a chamfered cap',
        legs: [
          { centerline: [[0, -20, -12], [0, 0, -12], [0, 40, -1]], width_base_m: 3, width_top_m: 2 },
          { centerline: [[0, -20, 12], [0, 0, 12], [0, 40, 1]], width_base_m: 3, width_top_m: 2 },
        ],
        pile_cap: { length_x_m: 20, width_z_m: 34, top_y_m: -20, thickness_m: 4, chamfer_m: 5 },
        anchor_zone: [
          { y_from_m: 25, y_to_m: 38, leg: 0 },
          { y_from_m: 25, y_to_m: 38, leg: 1 },
        ],
      },
    });
    for (const p of g.pylons) expect(p.caps[0].positions.length / 3).toBe(2 * 8 + 2);
  });
});

describe('per-side anchor zones (G8)', () => {
  const sail: Partial<Model3D> = {
    spans_m: [125, 300, 125],
    pylon_heights_m: [111, 111],
    pylon_height_ref: 'total',
    cable_planes: 1,
    back_stay_planes: 2,
    cable_pattern: 'semi_fan',
    cables_per_side: 20,
    deck_width_m: 26.5,
    deck_elevation_m: 30,
    pylon_custom: {
      description: 'mast + two rear columns',
      legs: [
        { centerline: [[-9, -28, -11], [-9, 0, -12], [-8, 30, -8], [-6, 67, -2]], width_base_m: 2.5, width_top_m: 1.8 },
        { centerline: [[7, -28, 0], [8, 0, 0], [8.5, 25, 0], [2, 68, 0], [-4, 79.5, 0]], width_base_m: 4, width_top_m: 2.5 },
        { centerline: [[-9, -28, 11], [-9, 0, 12], [-8, 30, 8], [-6, 67, 2]], width_base_m: 2.5, width_top_m: 1.8 },
      ],
      anchor_zone: [
        { y_from_m: 30, y_to_m: 76, leg: 1, side: 'main' },
        { y_from_m: 24, y_to_m: 64, leg: 0, side: 'back' },
        { y_from_m: 24, y_to_m: 64, leg: 2, side: 'back' },
      ],
    },
  };

  it('main-span stays anchor on the mast in the central plane; side-span stays on the rear columns in two planes', () => {
    const g = build(sail);
    const main = g.cables.filter((c) => !c.back);
    const back = g.cables.filter((c) => c.back);
    expect(main).toHaveLength(2 * 20); // 2 pylons × 1 plane × 20
    expect(back).toHaveLength(2 * 2 * 20); // 2 pylons × 2 planes × 20
    for (const c of main) {
      expect(c.deck[2]).toBe(0);
      expect(Math.abs(c.top[2])).toBeLessThan(1e-6); // the mast is on the centreline
      expect(c.top[1] - g.deckElevation).toBeGreaterThanOrEqual(30 - 1e-6);
    }
    for (const c of back) {
      expect(Math.abs(c.deck[2])).toBe(13.25);
      // on the rear column of the same side: inside the deck edge, well away from the centreline
      expect(Math.sign(c.top[2])).toBe(Math.sign(c.deck[2]));
      expect(Math.abs(c.top[2])).toBeGreaterThan(1.5);
      expect(Math.abs(c.top[2])).toBeLessThan(13);
      expect(c.top[1] - g.deckElevation).toBeLessThanOrEqual(64 + 1e-6);
    }
    // rear-column anchors sit behind the mast (toward the side span), mast anchors in front of the columns at mid-height
    const p0 = g.pylons[0];
    const mainX = main.filter((c) => c.pylon === 0).map((c) => c.top[0]);
    const backX = back.filter((c) => c.pylon === 0).map((c) => c.top[0]);
    expect(Math.min(...backX)).toBeLessThan(p0.x - 4); // pylon 0 faces +x: rear columns at local −x
    expect(Math.max(...mainX)).toBeGreaterThan(p0.x + 4);
  });

  it('zones without a side serve both sides; without any side the old single-plane behaviour holds', () => {
    const noSide = build({
      ...sail,
      pylon_custom: { ...sail.pylon_custom!, anchor_zone: sail.pylon_custom!.anchor_zone.map((z) => ({ y_from_m: z.y_from_m, y_to_m: z.y_to_m, leg: z.leg })) },
    });
    // without sides, a single-plane bridge anchors on the centreline (plus the split-back face offset)
    expect(noSide.cables.filter((c) => !c.back).every((c) => c.top[2] === 0)).toBe(true);
  });
});

describe('back-stay count and deck range (G11)', () => {
  const ttl: Partial<Model3D> = {
    spans_m: [200, 230],
    auxiliary_piers_m: [50, 100, 150],
    pylon_shape: 'single',
    pylon_heights_m: [145],
    pylon_height_ref: 'total',
    deck_elevation_m: 11,
    deck_width_m: 34.5,
    cable_planes: 1,
    back_stay_planes: 2,
    cable_pattern: 'semi_fan',
    cables_per_side: 33,
    back_stay_count: 15,
    back_stay_deck_m: [181, 195],
    pylon_custom: {
      description: 'leaning blade',
      legs: [
        { centerline: [[0.4, -2, 0], [-13.8, 65, 0], [-28.5, 134, 0]], width_base_m: 6, width_top_m: 4, depth_base_m: 11, depth_top_m: 4.5 },
        { centerline: [[0, -10.5, 0], [0, -6, 0], [0, -2, 0]], width_base_m: 12, width_top_m: 12, depth_base_m: 15, depth_top_m: 15 },
      ],
      anchor_zone: [
        { y_from_m: 48, y_to_m: 126, leg: 0, side: 'main' },
        { y_from_m: 68, y_to_m: 126, leg: 0, side: 'back' },
      ],
    },
  };

  it('Trần Thị Lý-like: 33 central main stays, 2 × 15 back stays converging on the far end', () => {
    const g = build(ttl);
    const hw = 34.5 / 2;
    const main = g.cables.filter((c) => !c.back);
    const back = g.cables.filter((c) => c.back);
    expect(main).toHaveLength(33);
    expect(main.every((c) => c.deck[2] === 0 && Math.abs(c.top[2]) < 1e-6)).toBe(true);
    expect(back).toHaveLength(30);
    expect(back.filter((c) => c.deck[2] === -hw)).toHaveLength(15);
    expect(back.filter((c) => c.deck[2] === hw)).toHaveLength(15);
    // back planes leave the mast faces, not the centreline
    for (const c of back) expect(Math.sign(c.top[2])).toBe(Math.sign(c.deck[2]));
    const E = g.deckY(100);
    expect(E).toBeCloseTo(11, 6);
    for (const c of back) {
      expect(c.deck[0]).toBeGreaterThanOrEqual(5 - 0.5);
      expect(c.deck[0]).toBeLessThanOrEqual(19 + 0.5);
      expect(c.top[1] - E).toBeGreaterThanOrEqual(68 - 0.5);
      expect(c.top[1] - E).toBeLessThanOrEqual(126 + 0.5);
    }
    for (const c of main) {
      expect(c.deck[0]).toBeGreaterThanOrEqual(200 + 17 - 0.5);
      expect(c.deck[0]).toBeLessThanOrEqual(200 + 219 + 0.5);
    }
    // nesting: the lowest back anchor lands nearest the pylon (no crossing)
    const plane0 = back.filter((c) => c.plane === 0).sort((a, b) => a.j - b.j);
    for (let i = 1; i < plane0.length; i++) {
      expect(plane0[i].deck[0]).toBeLessThan(plane0[i - 1].deck[0]);
      expect(plane0[i].top[1]).toBeGreaterThan(plane0[i - 1].top[1]);
    }
    expect(g.warnings.some((w) => w.includes('back_stay_deck_m'))).toBe(false);
  });

  it('swaps a reversed range with a warning, clamps to the unit end, ignores the range for harp', () => {
    const rev = build({ ...ttl, back_stay_deck_m: [195, 181] });
    expect(rev.warnings.some((w) => w.includes('swapped'))).toBe(true);
    expect(rev.cables.filter((c) => c.back).every((c) => c.deck[0] >= 4.5 && c.deck[0] <= 19.5)).toBe(true);
    const far = build({ ...ttl, back_stay_deck_m: [190, 500] });
    expect(Math.min(...far.cables.filter((c) => c.back).map((c) => c.deck[0]))).toBeCloseTo(1, 6);
    const harp = build({ ...ttl, cable_pattern: 'harp' });
    expect(harp.warnings.some((w) => w.includes('ignored for harp'))).toBe(true);
    expect(harp.cables.filter((c) => c.back)).toHaveLength(30);
  });

  it('without the fields the back side uses cables_per_side and the reach spread (unchanged)', () => {
    const plain: Partial<Model3D> = { ...ttl };
    delete plain.back_stay_count;
    delete plain.back_stay_deck_m;
    const g = build(plain);
    const back = g.cables.filter((c) => c.back);
    expect(back).toHaveLength(66);
    expect(Math.max(...back.map((c) => c.deck[0]))).toBeGreaterThan(150);
    // the count alone keeps the reach spread
    expect(build({ ...plain, back_stay_count: 15 }).cables.filter((c) => c.back)).toHaveLength(30);
  });
});

describe('deck crest vs navigation clearance (G9) and crossbeam depth (G10)', () => {
  const hPylon: Model3D['pylon_custom'] = {
    description: 'H: two vertical columns, lower and upper crossbeams',
    legs: [
      { centerline: [[0, -34, -11], [0, 0, -11], [0, 35, -11], [0, 66, -11]], width_base_m: 4, width_top_m: 3 },
      { centerline: [[0, -34, 11], [0, 0, 11], [0, 35, 11], [0, 66, 11]], width_base_m: 4, width_top_m: 3 },
    ],
    crossbeams_y_m: [-3, 35],
    anchor_zone: [
      { y_from_m: 31, y_to_m: 61, leg: 0 },
      { y_from_m: 31, y_to_m: 61, leg: 1 },
    ],
  };
  // Rạch Miễu 2-like: 120 + 270 + 120, deck 36 m at the ends + 6 m crest, 37.5 m channel
  const rm2: Model3D = {
    ...base,
    spans_m: [120, 270, 120],
    pylon_heights_m: [116.5, 116.5],
    pylon_height_ref: 'total',
    deck_width_m: 17.5,
    deck_elevation_m: 36,
    deck_crest_m: 6,
    pylon_custom: hPylon,
  };
  const nav = { navClearance: { height_m: 37.5, width_m: 220 } };

  it('the clearance is checked at the main-span centre including the crest: E stays at the given value, no warning', () => {
    const g = buildBridgeGeometry(rm2, 'completed', nav)!;
    expect(g.deckDepth).toBeCloseTo(2.25, 6);
    expect(g.deckElevation).toBe(36);
    expect(g.deckY(255)).toBeCloseTo(42, 1);
    expect(g.deckY(255) - g.deckDepth).toBeGreaterThan(37.5 + 1 - 1e-9);
    expect(g.warnings).not.toContain('deck_elevation_m below navigation clearance');
  });

  it('a given deck too low even with the crest is raised just enough at the main-span centre, with a warning', () => {
    const g = buildBridgeGeometry({ ...rm2, deck_elevation_m: 30 }, 'completed', nav)!;
    expect(g.deckY(255)).toBeCloseTo(37.5 + g.deckDepth + 1, 6);
    expect(g.deckElevation).toBeCloseTo(37.5 + g.deckDepth + 1 - 6, 6);
    expect(g.warnings).toContain('deck_elevation_m below navigation clearance');
  });

  it('the heuristic deck elevation is lowered by the crest at the main-span centre', () => {
    const g = buildBridgeGeometry({ ...rm2, deck_elevation_m: undefined }, 'completed', { navClearance: { height_m: 50 } })!;
    expect(g.deckElevation).toBeCloseTo(50 + g.deckDepth + 1 - 6, 6);
  });

  it('without a crest the clearance floor is unchanged', () => {
    const g = buildBridgeGeometry({ ...base, deck_elevation_m: 25 }, 'completed', { navClearance: { height_m: 40 } })!;
    expect(g.deckElevation).toBeCloseTo(40 + g.deckDepth + 1, 6);
    const flat = buildBridgeGeometry({ ...rm2, deck_crest_m: undefined }, 'completed', nav)!;
    expect(flat.deckElevation).toBeCloseTo(37.5 + flat.deckDepth + 1, 6);
  });

  it('pylon labels (total) include the crest at the pylon: label = drawn water-to-tip', () => {
    const g = buildBridgeGeometry(rm2, 'completed', nav)!;
    for (const p of g.pylons) {
      const tip = Math.max(...p.sweeps.flatMap((sw) => sw.positions.filter((_, i) => i % 3 === 1)));
      expect(p.labelHeight).toBeCloseTo(tip, 1); // sweep corners sit ±1.5 m off the pylon station, on a slightly different crest
      expect(p.labelHeight).toBeCloseTo(66 + g.deckY(p.x), 1);
    }
    // built-in pylons: the drawn tip (lifted by the crest at the pylon) matches the given total height
    const b = buildBridgeGeometry({ ...rm2, pylon_custom: undefined }, 'completed', nav)!;
    for (const p of b.pylons) {
      expect(p.labelHeight).toBe(116.5);
      expect(b.deckY(p.x) + p.heightAboveDeck).toBeCloseTo(116.5, 6);
    }
  });

  it('crossbeam_depth_m sets the vertical depth of the crossbeams (default: square members)', () => {
    const g = buildBridgeGeometry({ ...rm2, pylon_custom: { ...hPylon, crossbeam_depth_m: 5 } }, 'completed', nav)!;
    const beams = g.pylons[0].members;
    expect(beams).toHaveLength(2);
    expect(beams.every((mb) => mb.depth === 5 && Math.abs(mb.size - 2.4) < 1e-9)).toBe(true);
    // the upper strut at local y 35 above the (crested) deck at the pylon
    expect(Math.max(...beams.map((mb) => mb.a[1]))).toBeCloseTo(g.deckY(g.pylons[0].x) + 35, 1);
    const plain = buildBridgeGeometry(rm2, 'completed', nav)!;
    expect(plain.pylons[0].members.every((mb) => mb.depth === undefined)).toBe(true);
  });
});

describe('per-member colours (G12) and gate panels (G13)', () => {
  type PC = NonNullable<Model3D['pylon_custom']>;
  const legs: PC['legs'] = [
    { centerline: [[0, -25, -20], [0, 40, -20], [0, 100, -20]], width_base_m: 3, width_top_m: 3, colour: '#cf5a32' },
    { centerline: [[0, -25, 20], [0, 40, 20], [0, 100, 20]], width_base_m: 3, width_top_m: 3 },
  ];
  const gate = (extra: Partial<PC> = {}): Partial<Model3D> => ({
    spans_m: [165, 350, 165],
    pylon_heights_m: [100, 100],
    pylon_shape: 'H',
    deck_elevation_m: 25,
    pylon_custom: {
      description: 'two free posts with a gate panel',
      legs,
      struts: [
        { a: [-8, -25, -20], b: [0, 0, -20], width: 3, colour: 'grey' },
        { a: [8, -25, 20], b: [0, 0, 20], width: 3 },
      ],
      panels: [
        {
          depth_m: 4,
          colour: '#cf5a32',
          top: [[-20, 70], [-15, 40], [0, 28], [15, 40], [20, 70]],
          bottom: [[-20, 0], [-15, 0], [-14, 10], [0, 23], [14, 10], [15, 0], [20, 0]],
        },
      ],
      anchor_zone: [
        { y_from_m: 36, y_to_m: 90, leg: 0 },
        { y_from_m: 36, y_to_m: 90, leg: 1 },
      ],
      mirror_for_other_pylons: true,
      ...extra,
    },
  });

  it('G12: a coloured leg gives exactly one coloured sweep; struts carry their own colour; the rest fall back', () => {
    const g = build(gate({ panels: undefined }));
    for (const p of g.pylons) {
      expect(p.sweeps).toHaveLength(2);
      expect(p.sweeps.filter((sw) => sw.colour === '#cf5a32')).toHaveLength(1);
      expect(p.sweeps[1].colour).toBeUndefined();
      expect(p.members.map((mb) => mb.colour)).toEqual(['grey', undefined]);
    }
  });

  it('G12: pylons without per-member colours carry no colour field at all (render unchanged)', () => {
    const g = build(gate({ panels: undefined, struts: undefined, legs: legs.map((l) => ({ ...l, colour: undefined })) }));
    for (const p of g.pylons) {
      expect(p.sweeps.every((sw) => sw.colour === undefined && !('colour' in sw))).toBe(true);
      expect(p.members.every((mb) => !('colour' in mb))).toBe(true);
    }
  });

  it('G13: one panel mesh per pylon after the legs, between its curves, extruded over depth_m, inside the bounds', () => {
    const g = build(gate());
    for (const p of g.pylons) {
      expect(p.sweeps).toHaveLength(3);
      const pn = p.sweeps[2];
      expect(pn.colour).toBe('#cf5a32');
      expect(pn.positions.every(Number.isFinite)).toBe(true);
      expect(Math.max(...pn.indices)).toBeLessThan(pn.positions.length / 3);
      const v = Array.from({ length: pn.positions.length / 3 }, (_, i) => pn.positions.slice(i * 3, i * 3 + 3));
      const xs = v.map((q) => q[0] - p.x);
      expect(Math.min(...xs)).toBeCloseTo(-2, 6);
      expect(Math.max(...xs)).toBeCloseTo(2, 6);
      const ys = v.map((q) => q[1] - g.deckY(p.x));
      expect(Math.max(...ys)).toBeCloseTo(70, 0);
      expect(Math.min(...ys)).toBeCloseTo(0, 0);
      // the opening at z = 0 runs from the arch crown (23 m) to the bottom of the U (28 m)
      const mid = v.filter((q) => Math.abs(q[2]) < 1e-9).map((q) => q[1] - g.deckY(p.x));
      expect(Math.min(...mid)).toBeCloseTo(23, 0);
      expect(Math.max(...mid)).toBeCloseTo(28, 0);
      expect(v.every((q) => q[2] >= -20 - 1e-9 && q[2] <= 20 + 1e-9)).toBe(true);
      for (const q of v) {
        expect(q[0]).toBeGreaterThanOrEqual(g.bounds.min[0] - 1e-6);
        expect(q[0]).toBeLessThanOrEqual(g.bounds.max[0] + 1e-6);
        expect(q[1]).toBeLessThanOrEqual(g.bounds.max[1] + 1e-6);
      }
    }
    // panels never set the tip: it still comes from the legs
    expect(g.pylons[0].heightAboveDeck).toBeCloseTo(100, 0);
  });

  it('G13: the bottom of the U is smoothed without overshoot (flat at the low point, never below the data)', () => {
    const g = build(gate());
    const p = g.pylons[0];
    const pn = p.sweeps[2];
    // every column is 4 vertices: front bottom, front top, back bottom, back top
    const tops: number[][] = [];
    for (let i = 0; i < pn.positions.length; i += 12) tops.push([pn.positions[i + 2], pn.positions[i + 4] - g.deckY(p.x)]);
    const inner = tops.filter(([z]) => Math.abs(z) < 15);
    expect(Math.min(...inner.map((t) => t[1]))).toBeGreaterThanOrEqual(28 - 1e-6);
    // just beside the low point the edge is nearly flat (the linear edge rises 0.8 m per m)
    const near = inner.filter(([z]) => Math.abs(z) > 0 && Math.abs(z) < 3);
    expect(near.length).toBeGreaterThan(0);
    for (const [z, y] of near) expect((y - 28) / Math.abs(z)).toBeLessThan(0.5);
  });

  it('G13: panels follow the per-pylon height scale like the legs', () => {
    const g = build({ ...gate(), pylon_heights_m: [100, 50] });
    const top = (pi: number) => {
      const p = g.pylons[pi];
      return Math.max(...p.sweeps[2].positions.filter((_, i) => i % 3 === 1)) - g.deckY(p.x);
    };
    expect(top(0)).toBeCloseTo(70, 0);
    expect(top(1)).toBeCloseTo(35, 0);
  });
});

describe('validation of G12 colours and G13 panels', () => {
  const leg = { centerline: [[0, 0, 0], [0, 50, 0], [0, 100, 0]], width_base_m: 3, width_top_m: 3 };
  const pc = (extra: Record<string, unknown>) => ({ description: 'x', legs: [leg], anchor_zone: [{ y_from_m: 40, y_to_m: 90, leg: 0 }], ...extra });
  const panel = { depth_m: 4, top: [[-10, 30], [0, 20], [10, 30]], bottom: [[-10, 0], [0, 15], [10, 0]] };

  it('accepts colours and a well-formed panel', () => {
    expect(pylonCustomProblems(pc({ panels: [panel], struts: [{ a: [0, 0, 0], b: [0, 1, 0], width: 1, colour: 'red' }] }))).toEqual([]);
    expect(pylonCustomProblems(pc({ legs: [{ ...leg, colour: '#cf5a32' }] }))).toEqual([]);
  });

  it('rejects bad colours and malformed panels', () => {
    expect(pylonCustomProblems(pc({ legs: [{ ...leg, colour: 'copper' }] }))).toEqual(['legs[0].colour']);
    expect(pylonCustomProblems(pc({ struts: [{ a: [0, 0, 0], b: [0, 1, 0], width: 1, colour: '#12' }] }))).toEqual(['struts']);
    expect(pylonCustomProblems(pc({ panels: [{ ...panel, colour: 'nope' }] }))).toEqual(['panels[0].colour']);
    expect(pylonCustomProblems(pc({ panels: [{ ...panel, top: [[-10, 30], [9, 30]] }] }))).toEqual(['panels[0].ends']);
    expect(pylonCustomProblems(pc({ panels: [{ ...panel, top: [[0, 30], [-10, 30], [10, 30]] }] }))).toEqual(['panels[0].top']);
    expect(pylonCustomProblems(pc({ panels: [{ ...panel, top: [[-10, 30]] }] }))).toEqual(['panels[0].top']);
    expect(pylonCustomProblems(pc({ panels: [{ ...panel, top: [[-10, 30], [0, 10], [10, 30]] }] }))).toEqual(['panels[0].top below bottom']);
    expect(pylonCustomProblems(pc({ panels: [{ ...panel, depth_m: 0 }] }))).toEqual(['panels[0].depth_m']);
    expect(pylonCustomProblems(pc({ panels: {} }))).toEqual(['panels']);
  });

  it('G14 colour_mode: muted | vivid, carried to the geometry only when vivid', () => {
    expect(model3dProblems({ ...base, colour_mode: 'vivid' })).toEqual([]);
    expect(model3dProblems({ ...base, colour_mode: 'muted' })).toEqual([]);
    expect(model3dProblems({ ...base, colour_mode: 'bright' })).toEqual(['colour_mode']);
    expect(build({ colour_mode: 'vivid', stay_colour: '#d4a24c' }).colours).toEqual({ stay: '#d4a24c', backStay: '#d4a24c', vivid: true });
    expect('vivid' in build({ stay_colour: '#d4a24c' }).colours).toBe(false);
    expect('vivid' in build({ colour_mode: 'muted' }).colours).toBe(false);
  });

  it('G13 panel edges have no notch where only the other curve has a breakpoint', () => {
    const top: [number, number][] = [[-10, 40], [-5, 25], [0, 20], [5, 25], [10, 40]];
    const bottom: [number, number][] = [[-10, 0], [-7, 0], [-3, 12], [3, 12], [7, 0], [10, 0]];
    const m = panelMesh(top, bottom, -1, 1);
    // every column's top lies on the smooth top curve (bottom-only breakpoints at ±7, ±3 included)
    for (let i = 0; i < m.positions.length; i += 12) {
      const z = m.positions[i + 2];
      const yTop = m.positions[i + 4];
      const own = top.some((q) => q[0] === z);
      expect(yTop).toBeCloseTo(own ? panelYAt(top, z) : panelSmoothAt(top, z), 9);
    }
  });

  it('panelYAt takes vertical steps from either side; panelSmoothAt passes through the points', () => {
    const c: [number, number][] = [[0, 0], [5, 0], [5, 10], [10, 10]];
    expect(panelYAt(c, 5, -1)).toBe(0);
    expect(panelYAt(c, 5, 1)).toBe(10);
    expect(panelYAt(c, 2.5)).toBe(0);
    expect(panelYAt(c, 20)).toBe(10);
    const u: [number, number][] = [[-10, 30], [-5, 22], [0, 20], [5, 22], [10, 30]];
    for (const [z, y] of u) expect(panelSmoothAt(u, z)).toBeCloseTo(y, 9);
    expect(panelSmoothAt(u, 0.5)).toBeGreaterThanOrEqual(20);
    expect(panelSmoothAt(u, 0.5)).toBeLessThan(panelYAt(u, 0.5));
  });
});

describe('main-side stay deck range (G15)', () => {
  const pa: Partial<Model3D> = {
    spans_m: [137.5, 250, 137.5],
    pylon_heights_m: [60, 60],
    cable_pattern: 'semi_fan',
    cables_per_side: 12,
    main_stay_deck_m: [24, 105],
  };
  const mainOf = (g: ReturnType<typeof build>, pi: number) => g.cables.filter((c) => c.pylon === pi && !c.back);

  it('main-side anchors of pylon 0 run from station 161.5 to 242.5, lowest pylon anchor nearest', () => {
    const g = build(pa);
    const m0 = mainOf(g, 0);
    expect(m0).toHaveLength(24);
    const xs = m0.map((c) => c.deck[0]);
    expect(Math.min(...xs)).toBeCloseTo(161.5, 6);
    expect(Math.max(...xs)).toBeCloseTo(242.5, 6);
    const p0 = m0.filter((c) => c.plane === 0).sort((a, b) => a.j - b.j);
    expect(p0[0].deck[0]).toBeCloseTo(161.5, 6);
    for (let i = 1; i < p0.length; i++) {
      expect(p0[i].deck[0]).toBeGreaterThan(p0[i - 1].deck[0]);
      expect(p0[i].top[1]).toBeGreaterThan(p0[i - 1].top[1]);
    }
    // pylon 1 mirrors it
    const x1 = mainOf(g, 1).map((c) => c.deck[0]);
    expect(Math.min(...x1)).toBeCloseTo(525 - 242.5, 6);
    expect(Math.max(...x1)).toBeCloseTo(525 - 161.5, 6);
    expect(g.warnings.some((w) => w.includes('main_stay_deck_m'))).toBe(false);
    // back sides are untouched
    const plain = build({ ...pa, main_stay_deck_m: undefined });
    expect(g.cables.filter((c) => c.back).map((c) => c.deck[0])).toEqual(plain.cables.filter((c) => c.back).map((c) => c.deck[0]));
  });

  it('clamps to the reach with a warning, swaps a reversed range, ignores harp, validates', () => {
    const far = build({ ...pa, main_stay_deck_m: [24, 200] });
    expect(Math.max(...mainOf(far, 0).map((c) => c.deck[0]))).toBeCloseTo(137.5 + 124, 6);
    expect(far.warnings.some((w) => w.includes('main_stay_deck_m clamped'))).toBe(true);
    const rev = build({ ...pa, main_stay_deck_m: [105, 24] });
    expect(rev.warnings.some((w) => w.includes('main_stay_deck_m: from > to, swapped'))).toBe(true);
    expect(Math.min(...mainOf(rev, 0).map((c) => c.deck[0]))).toBeCloseTo(161.5, 6);
    const harp = build({ ...pa, cable_pattern: 'harp' });
    expect(harp.warnings.some((w) => w.includes('main_stay_deck_m ignored for harp'))).toBe(true);
    expect(model3dProblems({ ...base, main_stay_deck_m: [24] as unknown as [number, number] })).toContain('main_stay_deck_m');
    expect(model3dProblems({ ...base, main_stay_deck_m: [24, 105] })).toEqual([]);
  });

  it('without the field the main side uses the reach spread (unchanged)', () => {
    const g = build({ ...pa, main_stay_deck_m: undefined });
    const xs = mainOf(g, 0).map((c) => c.deck[0]);
    expect(Math.min(...xs)).toBeCloseTo(137.5 + 125 * 0.08, 6);
    expect(Math.max(...xs)).toBeCloseTo(137.5 + 125, 6);
  });
});

describe('G17 deck_haunch (Thuận An)', () => {
  const ta: Partial<Model3D> = {
    spans_m: [120, 218, 120],
    pylon_shape: 'A',
    pylon_heights_m: [27.5, 27.5],
    cable_planes: 1,
    cable_pattern: 'semi_fan',
    deck_depth_m: 4,
    deck_elevation_m: 40.5,
    deck_crest_m: 5,
    extradosed: true,
    deck_haunch: { depth_at_pylon_m: 9.5, length_m: 85 },
  };
  const soffitAt = (g: ReturnType<typeof build>, x: number) => {
    // lowest mesh vertex at station x (meshes are not plan-curved here, so x is the station)
    const ys: number[] = [];
    for (const dm of g.deckMeshes)
      for (let i = 0; i < dm.positions.length; i += 3) if (Math.abs(dm.positions[i] - x) < 1e-6) ys.push(dm.positions[i + 1]);
    return Math.min(...ys);
  };
  const maxTop = (g: ReturnType<typeof build>) => Math.max(...g.deckMeshes[0].positions.filter((_, i) => i % 3 === 1));

  it('deepens the soffit toward each pylon on a parabola; the deck top is unchanged', () => {
    const g = build(ta);
    const plain = build({ ...ta, deck_haunch: undefined });
    expect(g.warnings.some((w) => w.includes('deck_haunch'))).toBe(false);
    for (const px of [120, 338]) {
      expect(g.deckDepthAt(px)).toBeCloseTo(9.5, 9);
      expect(soffitAt(g, px)).toBeCloseTo(g.deckY(px) - 9.5, 6);
      // parabola: half-way out, a quarter of the extra depth
      expect(g.deckDepthAt(px + 42.5)).toBeCloseTo(4 + 5.5 * 0.25, 9);
      expect(g.deckDepthAt(px - 42.5)).toBeCloseTo(4 + 5.5 * 0.25, 9);
      expect(g.deckDepthAt(px - 85)).toBeCloseTo(4, 9);
    }
    expect(g.deckDepthAt(229)).toBe(4); // mid-span: normal depth
    expect(g.deckDepthAt(10)).toBe(4);
    expect(g.deckDepth).toBe(4);
    // deck top, cables and E untouched
    expect(g.deckElevation).toBe(plain.deckElevation);
    expect(g.cables).toEqual(plain.cables);
    expect(maxTop(g)).toBeCloseTo(maxTop(plain), 6);
    for (const dm of g.deckMeshes) expect(dm.positions.every(Number.isFinite)).toBe(true);
  });

  it('draws a continuous mesh even on a flat straight deck, and leaves bridges without it unchanged', () => {
    const flat = build({ ...ta, deck_crest_m: undefined });
    expect(flat.deckMeshes).toHaveLength(1);
    expect(soffitAt(flat, 120)).toBeCloseTo(40.5 - 9.5, 6);
    const none = build({ ...ta, deck_crest_m: undefined, deck_haunch: undefined });
    expect(none.deckMeshes).toHaveLength(0);
    expect(none.deckDepthAt(120)).toBe(4);
  });

  it('clamps at mid-span / unit end with a warning, ignores truss and too-shallow values, validates', () => {
    const long = build({ ...ta, deck_haunch: { depth_at_pylon_m: 9.5, length_m: 200 } });
    expect(long.warnings).toContain('deck_haunch clamped: it reaches mid-span or the unit end');
    expect(long.deckDepthAt(229)).toBeCloseTo(4, 9); // half-way between the pylons
    expect(long.deckDepthAt(0)).toBeCloseTo(4, 9); // unit end
    const truss = build({ ...ta, deck_section: 'truss', deck_depth_m: 10 });
    expect(truss.warnings).toContain('deck_haunch ignored for a truss deck');
    expect(truss.deckDepthAt(120)).toBe(10);
    const shallow = build({ ...ta, deck_haunch: { depth_at_pylon_m: 3, length_m: 85 } });
    expect(shallow.warnings.some((w) => w.includes('not deeper'))).toBe(true);
    expect(model3dProblems({ ...base, deck_haunch: { depth_at_pylon_m: 9.5, length_m: 85 } })).toEqual([]);
    expect(model3dProblems({ ...base, deck_haunch: { depth_at_pylon_m: 9.5 } as never })).toContain('deck_haunch');
    expect(model3dProblems({ ...base, deck_haunch: { depth_at_pylon_m: -1, length_m: 85 } })).toContain('deck_haunch');
    expect(model3dProblems({ ...base, deck_haunch: { depth_at_pylon_m: 9.5, length_m: 85, x: 1 } as never })).toContain('deck_haunch');
  });

  it('under construction the cantilever meshes are haunched too', () => {
    const g = build(ta, 'under_construction');
    expect(g.deckMeshes).toHaveLength(2);
    expect(soffitAt(g, 120)).toBeCloseTo(g.deckY(120) - 9.5, 6);
  });
});

describe('stay order (G19)', () => {
  const sf: Partial<Model3D> = { cable_pattern: 'semi_fan', cables_per_side: 8, back_stay_deck_m: [20, 140], main_stay_deck_m: [20, 260] };
  type C = { pylon: number; side: number; plane: number; j: number };
  const key = (c: C) => `${c.pylon}/${c.side}/${c.plane}/${c.j}`;
  const groupsOf = <T extends C>(cs: T[]) => {
    const g = new Map<string, T[]>();
    for (const c of cs) {
      const k = `${c.pylon}/${c.side}/${c.plane}`;
      g.set(k, [...(g.get(k) ?? []), c]);
    }
    return g;
  };

  it('reversed: the nearest deck anchor goes highest and the farthest lowest, on every side and plane', () => {
    const n = build(sf);
    const r = build({ ...sf, stay_order: 'reversed' });
    expect(r.cables).toHaveLength(n.cables.length);
    expect(r.warnings.some((w) => w.includes('stay_order'))).toBe(false);
    const groups = groupsOf(r.cables);
    expect(groups.size).toBe(8); // 2 pylons × 2 sides × 2 planes
    for (const cs of groups.values()) {
      const byDeck = [...cs].sort((a, b) => Math.abs(a.deck[0] - a.top[0]) - Math.abs(b.deck[0] - b.top[0]));
      for (let i = 1; i < byDeck.length; i++) expect(byDeck[i].top[1]).toBeLessThan(byDeck[i - 1].top[1]);
    }
  });

  it('reversed only re-pairs: deck anchors unchanged, pylon anchors are the normal set mirrored in j', () => {
    const n = build(sf);
    const r = build({ ...sf, stay_order: 'reversed' });
    const nm = new Map(n.cables.map((c) => [key(c), c]));
    for (const c of r.cables) {
      const a = nm.get(key(c))!;
      expect(c.deck).toEqual(a.deck);
      expect(c.back).toBe(a.back);
      const mirror = nm.get(key({ ...c, j: 8 - 1 - c.j }))!;
      expect(c.top[1]).toBeCloseTo(mirror.top[1], 6);
      expect(c.top[2]).toBeCloseTo(mirror.top[2], 6);
    }
  });

  it('normal is the default; harp ignores reversed with a warning', () => {
    const nrm = build({ ...sf, stay_order: 'normal' });
    const omit = build(sf);
    expect(nrm.cables).toEqual(omit.cables);
    expect(nrm.warnings).toEqual(omit.warnings);
    expect(nrm.pylons).toEqual(omit.pylons);
    const harp = build({ cable_pattern: 'harp', stay_order: 'reversed' });
    expect(harp.warnings).toContain('stay_order ignored for harp stays');
    const plain = build({ cable_pattern: 'harp' });
    expect(harp.cables).toEqual(plain.cables);
    expect(harp.warnings.filter((w) => w !== 'stay_order ignored for harp stays')).toEqual(plain.warnings);
  });

  it('fan: reversed gives the same anchor heights', () => {
    expect(build({ stay_order: 'reversed' }).cables.map((c) => c.top[1])).toEqual(build({}).cables.map((c) => c.top[1]));
  });

  it('validation accepts only normal / reversed', () => {
    expect(model3dProblems({ ...base, stay_order: 'twisted' } as unknown as Model3D)).toContain('stay_order');
    expect(model3dProblems({ ...base, stay_order: 'reversed' })).not.toContain('stay_order');
    expect(model3dProblems({ ...base, stay_order: 'normal' })).not.toContain('stay_order');
  });

  it('custom pylon (Tứ Liên-like posts): reversed per plane, no plane crossing, j 0 at the top of the zone', () => {
    const tl: Partial<Model3D> = {
      spans_m: [250, 500, 250], pylon_shape: 'other', pylon_heights_m: [159.5, 159.5], pylon_height_ref: 'above_deck',
      cable_pattern: 'semi_fan', cables_per_side: 19, deck_width_m: 43, deck_elevation_m: 24.5, auxiliary_piers_m: [50, 950],
      back_stay_deck_m: [28, 244], main_stay_deck_m: [28, 244], stay_order: 'reversed',
      pylon_custom: {
        description: 'Tứ Liên-like diamond-X with two parallel posts',
        legs: [
          { centerline: [[0, -25, -16], [0, -8.5, -33], [0, 30, -15], [0, 62, 0], [1.5, 74, 4.25]], width_base_m: 8, width_top_m: 5.5 },
          { centerline: [[0, -25, 16], [0, -8.5, 33], [0, 30, 15], [0, 62, 0], [-1.5, 74, -4.25]], width_base_m: 8, width_top_m: 5.5 },
          { centerline: [[-1.5, 74, -4.25], [-1.5, 115, -4.25], [-1.5, 159.5, -4.25]], width_base_m: 5, width_top_m: 4.5 },
          { centerline: [[1.5, 74, 4.25], [1.5, 112, 4.25], [1.5, 150, 4.25]], width_base_m: 5, width_top_m: 4.5 },
        ],
        anchor_zone: [{ leg: 2, y_from_m: 92, y_to_m: 141 }, { leg: 3, y_from_m: 92, y_to_m: 141 }],
      },
    };
    const g = build(tl);
    expect(g.warnings).toEqual([]);
    expect(g.cables).toHaveLength(19 * 2 * 2 * 2);
    for (const p of g.pylons) {
      const E = g.deckY(p.x);
      for (const cs of groupsOf(g.cables.filter((c) => c.pylon === p.index)).values()) {
        expect(cs).toHaveLength(19);
        const byJ = [...cs].sort((a, b) => a.j - b.j);
        expect(byJ[0].top[1]).toBeCloseTo(E + 141, 6);
        expect(byJ[18].top[1]).toBeCloseTo(E + 92, 6);
        for (let i = 1; i < 19; i++) {
          expect(byJ[i].top[1]).toBeLessThan(byJ[i - 1].top[1]);
          expect(Math.abs(byJ[i].deck[0] - p.x)).toBeGreaterThan(Math.abs(byJ[i - 1].deck[0] - p.x));
        }
        for (const c of cs) {
          expect(Math.sign(c.top[2])).toBe(Math.sign(c.deck[2]));
          if (c.plane === 0) expect(c.top[2]).toBeLessThan(0);
        }
        const d = cs.map((c) => Math.abs(c.deck[0] - p.x));
        expect(Math.min(...d)).toBeCloseTo(28, 6);
        expect(Math.max(...d)).toBeCloseTo(244, 6);
      }
    }
  });
});

describe('back stay order (G20)', () => {
  // Trần Thị Lý-like: 4 × 50 + 230 unit, 12° leaning blade at station 200, 33 main stays in one plane, 2 × 15 back
  const ttl: Partial<Model3D> = {
    spans_m: [200, 230], auxiliary_piers_m: [50, 100, 150], pylon_shape: 'single', pylon_heights_m: [145], pylon_height_ref: 'total',
    deck_elevation_m: 11, deck_width_m: 34.5, cable_planes: 1, back_stay_planes: 2, cable_pattern: 'semi_fan', cables_per_side: 33,
    back_stay_count: 15, back_stay_deck_m: [181, 195], back_stay_order: 'reversed',
    pylon_custom: {
      description: 'TTL-like leaning blade',
      legs: [
        { centerline: [[0.4, -2, 0], [-13.8, 65, 0], [-28.5, 134, 0]], width_base_m: 6, width_top_m: 4, depth_base_m: 11, depth_top_m: 4.5 },
        { centerline: [[0, -10.5, 0], [0, -6, 0], [0, -2, 0]], width_base_m: 12, width_top_m: 12, depth_base_m: 15, depth_top_m: 15 },
      ],
      anchor_zone: [{ y_from_m: 48, y_to_m: 126, leg: 0, side: 'main' }, { y_from_m: 68, y_to_m: 126, leg: 0, side: 'back' }],
    },
  };
  type C = { deck: number[]; top: number[] };
  /** proper intersection of the two cables projected on the elevation (x–y) */
  const crossInElevation = (a: C, b: C) => {
    const o = (p: number[], q: number[], r: number[]) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return o(a.deck, a.top, b.deck) * o(a.deck, a.top, b.top) < 0 && o(b.deck, b.top, a.deck) * o(b.deck, b.top, a.top) < 0;
  };
  const dist = (c: C, px: number) => Math.abs(c.deck[0] - px);

  it('TTL: crossed back planes (nearest deck anchor highest), every back pair crosses in elevation, main nested', () => {
    const g = build(ttl);
    expect(g.warnings).toEqual([]);
    const px = g.pylons[0].x;
    const E = g.deckY(px);
    const back = g.cables.filter((c) => c.back);
    const main = g.cables.filter((c) => !c.back);
    expect(back).toHaveLength(30);
    expect(main).toHaveLength(33);
    for (const z of [-17.25, 17.25]) {
      const plane = back.filter((c) => c.deck[2] === z).sort((a, b) => dist(a, px) - dist(b, px));
      expect(plane).toHaveLength(15);
      expect(plane[0].top[1] - E).toBeCloseTo(126, 6);
      expect(plane[14].top[1] - E).toBeCloseTo(68, 6);
      for (let i = 1; i < 15; i++) expect(plane[i].top[1]).toBeLessThan(plane[i - 1].top[1]);
      for (let i = 0; i < 15; i++) for (let k = i + 1; k < 15; k++) expect(crossInElevation(plane[i], plane[k])).toBe(true);
    }
    const m = [...main].sort((a, b) => dist(a, px) - dist(b, px));
    expect(m[0].top[1] - E).toBeCloseTo(48, 6);
    for (let i = 1; i < m.length; i++) expect(m[i].top[1]).toBeGreaterThan(m[i - 1].top[1]);
  });

  it('only re-pairs the back side: deck anchors and main stays unchanged vs normal', () => {
    const r = build(ttl);
    const n = build({ ...ttl, back_stay_order: 'normal' });
    expect(r.cables.map((c) => c.deck)).toEqual(n.cables.map((c) => c.deck));
    expect(r.cables.filter((c) => !c.back)).toEqual(n.cables.filter((c) => !c.back));
    expect(r.cables.filter((c) => c.back).map((c) => c.top)).not.toEqual(n.cables.filter((c) => c.back).map((c) => c.top));
    // normal: nested (nearest deck anchor lowest)
    const px = n.pylons[0].x;
    for (const z of [-17.25, 17.25]) {
      const plane = n.cables.filter((c) => c.back && c.deck[2] === z).sort((a, b) => dist(a, px) - dist(b, px));
      for (let i = 1; i < 15; i++) expect(plane[i].top[1]).toBeGreaterThan(plane[i - 1].top[1]);
    }
  });

  it('overrides stay_order on back sides only: stay_order reversed + back_stay_order normal', () => {
    const sf: Partial<Model3D> = { cable_pattern: 'semi_fan', cables_per_side: 8, back_stay_deck_m: [20, 140], main_stay_deck_m: [20, 260] };
    const g = build({ ...sf, stay_order: 'reversed', back_stay_order: 'normal' });
    const all = build({ ...sf, stay_order: 'reversed' });
    const none = build(sf);
    expect(g.cables.filter((c) => !c.back)).toEqual(all.cables.filter((c) => !c.back));
    expect(g.cables.filter((c) => c.back)).toEqual(none.cables.filter((c) => c.back));
  });

  it('unset is identical to before (Tứ Liên-like stay_order reversed on all sides)', () => {
    const sf: Partial<Model3D> = { cable_pattern: 'semi_fan', cables_per_side: 8, back_stay_deck_m: [20, 140], stay_order: 'reversed' };
    const omit = build(sf);
    expect(JSON.stringify(build({ ...sf, back_stay_order: undefined }))).toBe(JSON.stringify(omit));
    expect(build({ ...sf, back_stay_order: 'reversed' }).cables).toEqual(omit.cables);
  });

  it('harp ignores it with a warning and keeps the normal pairing', () => {
    const harp = build({ cable_pattern: 'harp', back_stay_order: 'reversed' });
    const plain = build({ cable_pattern: 'harp' });
    expect(harp.warnings).toContain('back_stay_order ignored for harp stays');
    expect(harp.cables).toEqual(plain.cables);
    expect(harp.warnings.filter((w) => w !== 'back_stay_order ignored for harp stays')).toEqual(plain.warnings);
  });

  it('validation accepts only normal / reversed', () => {
    expect(model3dProblems({ ...base, back_stay_order: 'twisted' } as unknown as Model3D)).toContain('back_stay_order');
    expect(model3dProblems({ ...base, back_stay_order: 'reversed' })).not.toContain('back_stay_order');
    expect(model3dProblems({ ...base, back_stay_order: 'normal' })).not.toContain('back_stay_order');
  });
});

describe('bank into the unit (G21)', () => {
  const ttl: Partial<Model3D> = {
    spans_m: [200, 230], auxiliary_piers_m: [50, 100, 150], pylon_shape: 'single', pylon_heights_m: [145], pylon_height_ref: 'total',
    deck_elevation_m: 11, deck_width_m: 34.5, cable_planes: 1, cable_pattern: 'semi_fan', cables_per_side: 33,
  };
  const ext = (b: { c: number[]; s: number[] }) => [b.c[0] - b.s[0] / 2, b.c[0] + b.s[0] / 2];

  it('[55, 0]: the start bank runs from −bankL to 55, the end bank is unchanged', () => {
    const d = build(ttl);
    const g = build({ ...ttl, bank_into_unit_m: [55, 0] });
    expect(g.warnings).toEqual(d.warnings);
    const [s0, s1] = ext(g.banks[0]);
    expect(s0).toBeCloseTo(ext(d.banks[0])[0], 6);
    expect(s1).toBeCloseTo(55, 6);
    expect(ext(d.banks[0])[1]).toBeCloseTo(0, 6);
    expect(g.banks[1]).toEqual(d.banks[1]);
    expect(g.banks[0].c[1]).toBe(d.banks[0].c[1]);
    expect(g.banks[0].s[1]).toBe(d.banks[0].s[1]);
    expect(g.banks[0].s[2]).toBe(d.banks[0].s[2]);
    expect(g.piers).toEqual(d.piers);
  });

  it('end bank: measured from the unit end', () => {
    const g = build({ ...ttl, bank_into_unit_m: [0, 40] });
    expect(ext(g.banks[1])[0]).toBeCloseTo(430 - 40, 6);
  });

  it('clamped to stop 15 m short of the nearest pylon, with a warning', () => {
    const g = build({ ...ttl, bank_into_unit_m: [195, 300] });
    expect(g.warnings).toContain('bank_into_unit_m clamped');
    expect(ext(g.banks[0])[1]).toBeCloseTo(200 - 15, 6);
    expect(ext(g.banks[1])[0]).toBeCloseTo(200 + 15, 6);
  });

  it('default [0, 0] is identical to omitting it', () => {
    expect(JSON.stringify(build({ ...ttl, bank_into_unit_m: [0, 0] }))).toBe(JSON.stringify(build(ttl)));
  });

  it('validation: two finite numbers >= 0', () => {
    expect(model3dProblems({ ...base, bank_into_unit_m: [-1, 0] })).toContain('bank_into_unit_m');
    expect(model3dProblems({ ...base, bank_into_unit_m: [5] } as unknown as Model3D)).toContain('bank_into_unit_m');
    expect(model3dProblems({ ...base, bank_into_unit_m: [55, Number.NaN] })).toContain('bank_into_unit_m');
    expect(model3dProblems({ ...base, bank_into_unit_m: [55, 0] })).not.toContain('bank_into_unit_m');
  });
});

describe('back stays anchored in the ground (G22)', () => {
  // Trần Thị Lý-like (round 17): 2 × 15 crossed back stays to two diagonal ground rows on the west bank
  const deckTtl: Partial<Model3D> = {
    spans_m: [200, 230], auxiliary_piers_m: [50, 100, 150], pylon_shape: 'single', pylon_heights_m: [145], pylon_height_ref: 'total',
    deck_elevation_m: 11, deck_width_m: 34.5, cable_planes: 1, back_stay_planes: 2, cable_pattern: 'semi_fan', cables_per_side: 33,
    back_stay_count: 15, back_stay_order: 'reversed', bank_into_unit_m: [55, 0],
    pylon_custom: {
      description: 'TTL-like leaning blade',
      legs: [
        { centerline: [[0.4, -2, 0], [-13.8, 65, 0], [-28.5, 134, 0]], width_base_m: 6, width_top_m: 4, depth_base_m: 11, depth_top_m: 4.5 },
        { centerline: [[0, -10.5, 0], [0, -6, 0], [0, -2, 0]], width_base_m: 12, width_top_m: 12, depth_base_m: 15, depth_top_m: 15 },
      ],
      anchor_zone: [{ y_from_m: 48, y_to_m: 126, leg: 0, side: 'main' }, { y_from_m: 68, y_to_m: 126, leg: 0, side: 'back' }],
    },
  };
  const ground: NonNullable<Model3D['back_stay_ground']> = { from: [250, 18.5, 4], to: [270, 35, 4] };
  const ttl: Partial<Model3D> = { ...deckTtl, back_stay_ground: ground };

  it('TTL: 30 ground-anchored back stays at y 4, mirrored rows −50…−70, crossed pairing, main stays unchanged', () => {
    const g = build(ttl);
    expect(g.warnings).toEqual([]);
    const E = g.deckY(g.pylons[0].x);
    const back = g.cables.filter((c) => c.back);
    expect(back).toHaveLength(30);
    expect(back.every((c) => c.ground === true && c.deck[1] === 4)).toBe(true);
    for (const [plane, sg] of [[0, -1], [1, 1]] as const) {
      const row = back.filter((c) => c.plane === plane).sort((a, b) => a.j - b.j);
      expect(row).toHaveLength(15);
      expect(row.every((c) => sg * c.deck[2] >= 18.5 - 1e-9 && sg * c.deck[2] <= 35 + 1e-9)).toBe(true);
      row.forEach((c, j) => {
        expect(c.deck[0]).toBeCloseTo(-50 - (20 * j) / 14, 9);
        expect(sg * c.deck[2]).toBeCloseTo(18.5 + (16.5 * j) / 14, 9);
      });
      expect(row[0].top[1] - E).toBeCloseTo(126, 6);
      expect(row[14].top[1] - E).toBeCloseTo(68, 6);
    }
    const main = g.cables.filter((c) => !c.back);
    expect(main).toHaveLength(33);
    expect(JSON.stringify(main)).toBe(JSON.stringify(build(deckTtl).cables.filter((c) => !c.back)));
    // the unit bounds reach the farthest anchors
    expect(g.bounds.min[0]).toBeLessThanOrEqual(-70 + 1e-9);
    expect(g.bounds.max[2]).toBeGreaterThanOrEqual(35 - 1e-9);
  });

  it('normal order: the stay nearest the pylon gets the lowest mast anchor', () => {
    const g = build({ ...ttl, back_stay_order: 'normal' });
    const E = g.deckY(g.pylons[0].x);
    for (const plane of [0, 1]) {
      const row = g.cables.filter((c) => c.back && c.plane === plane).sort((a, b) => a.j - b.j);
      expect(row[0].top[1] - E).toBeCloseTo(68, 6);
      expect(row[14].top[1] - E).toBeCloseTo(126, 6);
    }
  });

  it('wins over back_stay_deck_m with a warning', () => {
    const g = build({ ...ttl, back_stay_deck_m: [181, 195] });
    expect(g.warnings).toContain('back_stay_deck_m ignored (back_stay_ground)');
    expect(g.cables).toEqual(build(ttl).cables);
  });

  it('harp ignores it with a warning and keeps the deck anchors', () => {
    const harp = build({ cable_pattern: 'harp', back_stay_ground: ground });
    const plain = build({ cable_pattern: 'harp' });
    expect(harp.warnings).toContain('back_stay_ground ignored for harp stays');
    expect(harp.cables).toEqual(plain.cables);
    expect(harp.cables.some((c) => c.ground)).toBe(false);
    expect(harp.anchorBlocks).toBeUndefined();
  });

  it('plinth: one 3 × 1.5 m box per back plane, long axis from "from" to "to", top at the anchor y', () => {
    const g = build({ ...ttl, back_stay_ground: { ...ground, plinth: { width_m: 3, height_m: 1.5 } } });
    const blocks = g.anchorBlocks!;
    expect(blocks).toHaveLength(2);
    for (const [k, sg] of [[0, -1], [1, 1]] as const) {
      const bl = blocks[k];
      const a = [-50, 4, sg * 18.5];
      const b = [-70, 4, sg * 35];
      expect(bl.s[0]).toBeCloseTo(Math.hypot(20, 16.5), 9);
      expect(bl.s[1]).toBe(1.5);
      expect(bl.s[2]).toBe(3);
      expect(bl.c[0]).toBeCloseTo((a[0] + b[0]) / 2, 9);
      expect(bl.c[1] + bl.s[1] / 2).toBeCloseTo(4, 9);
      expect(bl.c[2]).toBeCloseTo((a[2] + b[2]) / 2, 9);
      // local +x (rotation about y by yaw) points from "from" to "to"
      const yaw = bl.yaw ?? 0;
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      expect(Math.cos(yaw)).toBeCloseTo((b[0] - a[0]) / len, 9);
      expect(-Math.sin(yaw)).toBeCloseTo((b[2] - a[2]) / len, 9);
    }
    // without a plinth there is no anchorBlocks field
    expect('anchorBlocks' in build(ttl)).toBe(false);
  });

  it('warns when an anchor beyond the unit end is below the bank top', () => {
    const g = build({ ...ttl, back_stay_ground: { from: [250, 18.5, 2], to: [270, 35, 2] } });
    expect(g.warnings).toContain('back_stay_ground below bank top');
    expect(build(ttl).warnings).not.toContain('back_stay_ground below bank top');
    expect(g.warnings).not.toContain('back_stay_ground plinth below bank top'); // no plinth
  });

  it('warns when a plinth beyond the unit end reaches below the bank top (anchor = plinth top)', () => {
    const plinth = { width_m: 3, height_m: 1.5 };
    const proud = build({ ...ttl, back_stay_ground: { from: [250, 18.5, 5.5], to: [270, 35, 5.5], plinth } });
    expect(proud.warnings).toEqual([]);
    const buried = build({ ...ttl, back_stay_ground: { ...ground, plinth } });
    expect(buried.warnings).toEqual(['back_stay_ground plinth below bank top']);
    const low = build({ ...ttl, back_stay_ground: { from: [250, 18.5, 2], to: [270, 35, 2], plinth } });
    expect(low.warnings).toContain('back_stay_ground below bank top');
    expect(low.warnings).toContain('back_stay_ground plinth below bank top');
  });

  it('unset is identical to before', () => {
    expect(JSON.stringify(build({ ...deckTtl, back_stay_ground: undefined }))).toBe(JSON.stringify(build(deckTtl)));
    expect(JSON.stringify(build({ cable_pattern: 'semi_fan', back_stay_ground: undefined }))).toBe(JSON.stringify(build({ cable_pattern: 'semi_fan' })));
  });

  it('validation: 3-tuples of finite numbers, d > 0, z >= 0, y >= 0; plinth sizes > 0', () => {
    const ok = (gr: unknown) => !model3dProblems({ ...base, back_stay_ground: gr } as unknown as Model3D).includes('back_stay_ground');
    expect(ok(ground)).toBe(true);
    expect(ok({ ...ground, plinth: { width_m: 3, height_m: 1.5 } })).toBe(true);
    expect(ok({ from: [250, -18.5, 4], to: [270, 35, 4] })).toBe(false);
    expect(ok({ from: [250, 18.5, Number.NaN], to: [270, 35, 4] })).toBe(false);
    expect(ok({ from: [250, 18.5, 4] })).toBe(false);
    expect(ok({ from: [250, 18.5], to: [270, 35, 4] })).toBe(false);
    expect(ok({ from: [0, 18.5, 4], to: [270, 35, 4] })).toBe(false);
    expect(ok({ from: [250, 18.5, -1], to: [270, 35, 4] })).toBe(false);
    expect(ok({ ...ground, plinth: { width_m: 0, height_m: 1.5 } })).toBe(false);
    expect(ok({ ...ground, plinth: { width_m: 3 } })).toBe(false);
    expect(ok(null)).toBe(false);
  });
});
