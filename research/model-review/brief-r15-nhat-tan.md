# 3D model review: round 15, Cầu Nhật Tân (`cau-nhat-tan`), 2026-11-29

The user says Nhật Tân needs revision. Everything was re-verified from scratch. The key source is the **designer/contractor paper in JSCE Concrete Committee Newsletter 43** (Chodai, Nippon Engineering Consultants, IHI Infrastructure Systems, Sumitomo Mitsui Construction). It contains the general profile, the deck section, and a **dimensioned general drawing of the pylon**: front elevation, side elevation, leg sections, foundation, and water levels. Commons photos confirm the form and the colours.

**The current model gets the pylon wrong in three ways:**

- **Below the deck.** It pinches the two legs to a single point about 25 m under the deck. The real lower legs are two separate, massive legs: they rise from the river ≈23 m apart and **splay outward** (≈20°) to a knee just under the deck at ≈±22 m. A cross-beam with an arched soffit spans the knees and carries the girder.
- **Above the deck.** The real upper legs are straight (14° lean) and meet in a **rounded gothic arch** ≈64 m above the deck, under a short head with a small V-notch. The tip is **74.8 m above the deck**, not 80 m.
- **Stays.** The stays anchor over 49–69 m (11 steel anchor boxes per leg face, shown as **red panels**), not over 45–78 m.

The stays also meet at mid-span, where the drawing shows a ≈22 m gap. The deck has no crest, but the profile has 0.5 % grades falling both ways from P14. Colours are generic grey.

**Flag: no client-confirmed value is contradicted.** `gen_bridges.py` has no client-confirmed value for Nhật Tân. Round-1 values re-checked:

- **11 stays per side per plane: confirmed.** 220 = 5 × 44; press: "mỗi trụ tháp có 44 dây văng"; the JSCE profile shows 11 per fan.
- **`pylon_heights_m [111]×5`: correct number, wrong datum.** 111.257 m is measured from the **top of the foundation at −3.00 m** to the tip, for the tallest pylon (P14). The tip is at **+108.26 m**, which matches the press "≈108 m so với mực nước biển". The tips follow the deck crest: P12/P16 are ≈2 m lower. In the target the labels are drawn water-to-tip with the water at datum 0: 106.1 / 107.7 / 108.3 m.
- **`pylon_colour "grey"`: partly right.** The concrete is light grey, but the red anchor-box panels are the signature.

Confidence tags: **[C]** confirmed by a source · **[D]** measured on a dimensioned drawing · **[P]** measured on photos · **[E]** estimated · **[I]** inferred.

## 0. References

All files are in `scratchpad/ref/nt2/`. The scratchpad is `/private/tmp/claude-501/-Users-tqmthong-Desktop-Documents-Personal-vn-cable-stayed-bridges/44ae99ff-6f43-452b-beeb-ca5856464d86/scratchpad/`. The images are comparison material; Commons licences are given in §5.

| File | What it is | Used for |
|---|---|---|
| `jsce.pdf`, pages rendered to `jsce_p1/p2/p3.png` | JSCE Newsletter 43, "Construction of the Nhat Tan Bridge" (Chodai / NEC / IHI / SMCC) | All primary dimensions |
| `fig3_pylon.png` | **Figure 3, pylon front elevation (dimensioned)**: 111,257 = 32,410 (lifts 1–9, base to knee) + 78,847 (lifts 13–34, knee to tip); foundation top −3.00; deck 33,200; 14° upper-leg face; well 48,743 × 16,891; water levels | Pylon geometry, measured at 10.24 px/m (both the 111.257 m and 48.743 m dimensions check out). **Camera: preset `front`** |
| `fig3_side.png` | Figure 3, side elevation and leg sections: base 11.38 × 8.2 → knee 6.52 × 8.2 → upper 5.21 × 6.61 → top 4.27 × 5.70 m; 11 anchor points | Leg widths and depths; anchor heights |
| `fig1_profile.png`, zooms `prof_p12.png` and `prof_p13.png` | Figure 1, general profile: 150 + 4 × 300 + 150 = 1,500 m, P11–P17, 0.5 % grades | Deck anchors (1.474 px/m), crest. **Camera: `side`** |
| `fig2_section.png` | Figure 2: deck section, 33,200 between the stay planes, 35,600 over the fairings, 3,000 edge girders, 2 % crossfall | Deck |
| `hi14.jpg` | Commons "Cau Nhat Tan, Ha Noi, VN 14" (Ltn12345, CC BY-SA 4.0), on the deck looking along the axis | Gothic arch, notch, red anchor panels, blue-grey stays. **Camera: `front`** |
| `hi10.jpg` | Commons "Nhat Tan Bridge, Hanoi, Vietnam (27100945420)" (cloud.shepherd, CC BY 2.0), elevated oblique from the Tây Hồ end | Splayed lower legs from the water, red girder fairing. **Camera: `--az 68 --el 9 --target unit`** |
| `jsce_p7_img0.jpeg` | JSCE photo 7, balanced cantilever erection | Lower legs and knee. **Camera: `foot`** |
| `sheet.png` (thumbnails `th/01–28.jpg`, `th/index.txt`) | 28 Commons photos | Colours, night lighting |

- Renders of the current model: `views-nt2/` (`sheet_current.png`).
- The prototype is in `nt2work/`:
  - **Scratch repo:** `nt2work/repo` (the project is untouched).
  - **Exact JSON:** `nt2work/target_model3d.json`.
  - **Renders:** `nt2work/r1/` (first pass) and `nt2work/r2/` (final).
  - **Comparison sheet:** `nt2work/cmp.png`, references on the left and the prototype on the right. Rows: fig3 vs front; hi14 vs front; hi10 vs az68/el9; fig1 vs side; JSCE photo 7 vs foot.

## 1. Facts

| Item | Value | Conf | Source |
|---|---|---|---|
| Main bridge | **Six-span continuous composite cable-stayed bridge, 150 + 300 + 300 + 300 + 300 + 150 = 1,500 m**, five pylons P12–P16, end piers P11/P17, **no auxiliary piers**. The "6 × 300 m" wording in the brief request is loose; the end spans are 150 m. Wikipedia "five spans" counts only the river spans | [C]/[D] | JSCE Fig. 1 and text |
| Girder | **Two steel I edge girders, 3.0 m deep, plus a precast (partly PC) RC deck slab**; fairings for wind. Not a steel box. 14,500 t steel. vi.wikipedia's "bê tông cốt thép dự ứng lực… đúc hẫng" is the 2009 concept and is wrong for the built bridge | [C] | JSCE §1–2, Fig. 2 |
| Deck width | **33.2 m between the stay planes, 35.6 m over the fairings** (Fig. 2). vi.wikipedia gives 33.8 m. 2 % crossfall | [D] | JSCE Fig. 2 |
| Lanes | 8 lanes: 6 motor lanes + 2 motorbike/mixed lanes (vi.wiki: "8 làn xe… gồm 6 làn xe cơ giới và 2 làn xe máy"); en.wiki / VietNamNet: 4 car + 2 bus + 2 mixed. Data has `lanes=6` | [C] | vi.wiki, en.wiki |
| Profile | **0.5 % grades falling both ways from P14** (Fig. 1 arrows). Rise from the ends to P14 ≈5 px ≈**3.4 m** measured | [D] | Fig. 1 |
| Pylons | "**A-shaped reinforced concrete**, maximum height **111 m**"; "tilts 22° at the lower leg and **14° at the upper leg**"; 34 lifts (1–9 lower legs 32.41 m, 10–12 cross-beam, 13–34 upper legs 78.85 m); steel anchor boxes embedded near the top. vi.wiki: "trụ tháp hình thoi" (diamond) | [C]/[D] | JSCE §2, §5, Fig. 3 |
| Levels (P14) | Foundation top **−3.00**; knee/cross-beam top ≈**+29.4**; deck top ≈**+33.5** (±0.5, measured); tip **+108.26**. Low water **+2.33**; high water **+13.67**; scour −18.0; foundation bottom −36.0 | [D] | Fig. 3 |
| Foundations | **Steel-pipe sheet-pile well**, oval (stadium) **48.7 × 16.9 m**, 33 m deep, top at −3.00 (below low water, so not visible); 632 piles of Ø1.2 m in total | [C] | JSCE §4 |
| Stays | **New-PWS**, 1,770 MPa; **220 = 11 per side per plane**, two vertical planes at the girder edges; deck spacing ≈12 m | [C] | JSCE; press "44 dây văng mỗi trụ"; Academia summary |
| Navigation | Two channels, **80 m wide × 10 m high above MNTT +13.41 m**, in P12–P13 and P15–P16 | [C] secondary | Detailed design report (Scribd copy, via search) |
| Colours | Light-grey concrete; **red steel anchor-box panels on the upper legs** ("màu đỏ… gợi nhớ làng đào Nhật Tân"); light **blue-grey** stays; **red girder fairings** (`hi10`); colour-changing LED lighting (Philips/Signify, 2017, 16.7 M colours) | [C]/[P] | press, Commons |
| People | Owner **MoT PMU 85**; basic and detailed design and supervision **Chodai + Nippon Engineering Consultants + TEDI**; contractor **IHI Infrastructure Systems – Sumitomo Mitsui Construction JV** (package 1); JICA ODA (STEP) | [C] | JSCE Table 1 |
| Dates | Work 10/2009–12/2014 (ground-breaking 7/3/2009); **opened 4/1/2015** | [C] | JSCE, vi.wiki |

## 2. Measurements (Figure 3, P14)

**Scale.** 10.235 px/m vertically (111.257 m = 1138 px) and 10.26 px/m horizontally (48.743 m = 500 px). The drawing centreline is at x = 582.5. "h" below is the height above the foundation top (−3.00). The values are the horizontal extent |z| of each leg (from the inner face to the outer face).

| h (m) | Leg extent |z| | Centre | Horizontal width |
|---|---|---|---|
| 1.5 | 4.7 – 17.8 | 11.25 | 13.1 |
| 16.1 | 12.2 – 21.1 | 16.65 | 8.9 |
| 23.9 | 15.5 – 22.8 | 19.15 | 7.3 |
| knee ≈32.4 | outer face 23.2–23.6 | ≈21.9 (both legs extrapolated) | — |
| 39.6 | 17.4 – 22.8 | 20.1 | 5.4 |
| 51.3 | 14.8 – 19.9 | 17.35 | 5.1 |
| 63.0 | 12.2 – 16.9 | 14.55 | 4.7 |
| 74.7 | 9.5 – 13.9 | 11.7 | 4.4 |
| 86.5 | 6.9 – 10.9 | 8.9 | 4.0 |
| 98.2 | 3.0 – 8.0 | 5.5 | (inner arch) |
| 102.1 / 106.0 | solid 0 – 7.2 / 0 – 5.9 | head | |
| 109.9 | 1.3 – 4.9 | horns ±3.1 (notch ±1.3) | 3.6 |

**Leg geometry.**

- Upper-leg centreline: z = 21.9 − 0.239 (h − 32.4), which is 13.4° (the face is 14°). It fits from the knee to the tip at ±3.05 within 0.4 m.
- Lower-leg centreline: ≈0.35 m/m (≈19.5°; the paper's 22° is a face angle).
- Inner arch apex ≈ h 100.5 m.
- Anchor boxes (red) run from h 78.2 to 108.0 m. Anchor points (side elevation): **h 85.3 → 105.9 m**, 11 points ≈2.06 m apart.

**Deck at P14.** Deck top at h ≈36.3–36.7 → **+33.5**. Red girder band 2.2–3 m deep. Cross-beam top h ≈31.8 (+28.8), with an arched soffit ≈4.3 m below that at the centre and deeper at the ends.

So **74.76 m of pylon above the deck** (cross-check: Fig. 1 gives 440 px / 5.9 = 74.6 m), the arch apex ≈64 m above the deck, and anchors **48.8 → 69.4 m** above the deck (Fig. 1: 49.7 → 70).

**Deck anchors** (Fig. 1 zooms, 1.474 px/m):

- Main side: 11 anchors, the innermost **22.9 m** and the outermost **139.2 m** from the pylon (spacing 11.6). The fans leave a **≈22 m gap** at mid-span; the next fan starts 139.4 m from P14.
- End span (P12 → P11): **23.1 → 143 m** (spacing 12.0). The last stay is ≈7 m from P11.

**Levels adopted (model water = datum 0).**

| Item | Value |
|---|---|
| E (deck at the unit ends) | 30.1 |
| Crest | 3.4 → deck 31.32 at P12/P16, 32.96 at P13/P15, 33.50 at P14 |
| Tips | 106.08 / 107.72 / 108.26 |

The low water (+2.33) is 2.3 m above the drawn water: negligible at card scale. The real lower legs stand on foundations at −3.00, below the water. In the model they start 0.9 m below datum water, and **no pile cap is drawn** (it is never visible).

**Fold below the deck** (see brief-r10-thuan-an §4). The plan mapping lifts raw y in (0, E) by crest × y/E, so at P14 a real elevation e maps to local y = e / 1.1130 − 30.1:

- knee e 29.4 → **−3.68**;
- cross-beam top e 28.8 → **−4.2**;
- leg base raw −1.5 (below the water, not lifted) → **−31.6**.

P12–P16 use the same local geometry; there the fold puts the knee 3.8 m under the deck instead of 4.1 m.

## 3. Current model vs reality (prioritised)

| P | Field | Current | Target | Conf |
|---|---|---|---|---|
| P0 | `pylon_custom.legs` | 2 legs pinched to ±3 m at −25 local, apex 80, widths 4 → 2.5 | **4 legs:** lower legs (−31.6, ±11.25) → knee (−3.68, ±21.9), 11.4 → 6.5 wide, 8.2 deep. Straight upper legs knee → tip (74.76, ±3.15), 6.2 → 4.0 wide, 8.2 → 5.7 deep. JSON in §4 | [D] |
| P0 | head / crown | sharp point | **Panel** filling the head: gothic arch intrados with its apex at 64.2, V-notch top 73.0 between horns at 74.76 | [D]/[P] |
| P0 | `anchor_zone` | legs 0/1, 45–78 | **legs 2/3, 48.8–69.4** | [D] |
| P0 | `REVIEW_R1["cau-nhat-tan"]` | sets 11 per side, [111]×5, "grey" | **Delete.** The shape file carries everything. With per-pylon heights left at [111]×5 the labels stay right (equal heights mean scale 1), but the colour would override the target | [C] |
| P0 | stays | default reach (fans touch at mid-span), `fan` | **`semi_fan`, `main_stay_deck_m [23, 139]`, `back_stay_deck_m [23, 143]`** (G15 allow-list) | [D] |
| P1 | deck | heuristic E 30, flat, default depth 2.5 | **`deck_elevation_m 30.1`, `deck_crest_m 3.4`, `deck_depth_m 3.0`** | [D] |
| P1 | under-deck cross-beam | `crossbeams_y_m [-2]` | **Panel** −4.2 → arched soffit −7.9 (centre) / −9.8 (ends), z ±19.5, depth 7. Not `crossbeams_y_m`: with 4 legs it would join lower → upper legs diagonally | [D] |
| P1 | colours | `"grey"` | `pylon_colour "#d9d6cf"`, **4 red struts `#b3262d`** as the anchor-box panels on the ±x faces of the upper legs (local 41.7 → 71.5), `stay_colour "#7f93a8"`, **`colour_mode "vivid"`** (VIVID_OK). `#9fb0c0` was tried and the stays nearly vanished against the sky (`r1/`) | [C]/[P] |
| P1 | `pylon_heights_m` | [111]×5 (from the foundation) | **[108.3]×5**, `total`: the P14 tip above datum. Keep all five equal: with `pylon_custom`, unequal values would rescale the above-deck geometry, but the real pylons are identical above the deck and only the crest lifts the tips. Labels 106.1 / 107.7 / 108.3 | [C]/[D] |
| P1 | `pylon_shape` | `"A"` | `"diamond"` (fallback only; matches vi.wiki "hình thoi" and the built-in description) | [C] |
| P2 | NAV | none | `nav(10, 80, …)`; see §5 item 4 | [C] secondary |
| P2 | seed text | "5 A-shaped pylons, ≈110 m"; no investor; lanes 6; sources Wikipedia only | §5–6 | [C] |
| P2 | images | `VN 02` shows only the roadway (round-1 flag) | Replace with `…(27100945420).jpg` and `VN 14` (§5 item 7) | |
| P2 | not modelled | — | red girder fairings (engine gap G20, §7); I-girder section (drawn as a box); stadium well foundations (under water); night lighting | |

## 4. Target `model3d` (complete; replaces `model3d` in `research/shapes/cau-nhat-tan.json`)

This is exactly what was prototyped (`nt2work/target_model3d.json`). Results:

- Generator: OK, no output besides the summary line.
- Engine `warnings: []`; derived only "approach length".
- E = 30.1, not raised.
- 220 stay lines.
- Deck at P12…P16: 31.32 / 32.96 / 33.50 / 32.96 / 31.32.
- `heightAboveDeck` 74.76 for all five pylons.
- Labels 106.08 / 107.72 / 108.26 / 107.72 / 106.08.
- `colours.vivid` true.
- Vitest: **151/151** after the two list edits in §5 item 8. Typecheck clean.

```json
{
  "spans_m": [150, 300, 300, 300, 300, 150],
  "pylon_shape": "diamond",
  "pylon_heights_m": [108.3, 108.3, 108.3, 108.3, 108.3],
  "pylon_height_ref": "total",
  "deck_elevation_m": 30.1,
  "deck_crest_m": 3.4,
  "deck_depth_m": 3.0,
  "cable_planes": 2,
  "cable_pattern": "semi_fan",
  "cables_per_side": 11,
  "main_stay_deck_m": [23, 139],
  "back_stay_deck_m": [23, 143],
  "deck_width_m": 33.2,
  "deck_type": "composite",
  "pylon_colour": "#d9d6cf",
  "stay_colour": "#7f93a8",
  "colour_mode": "vivid",
  "confidence": "estimated",
  "notes": "r15: Six-span continuous composite cable-stayed bridge, 150 + 4 × 300 + 150 = 1,500 m, five pylons P12–P16, no auxiliary piers (JSCE / Chodai–NEC–IHI–SMCC general drawing). Girder: two steel I edge girders 3 m deep + precast RC deck slab, 33.2 m between the stay planes, 35.6 m over the fairings. Profile: 0.5 % grades falling both ways from P14 (drawing), drawn as a 3.4 m crest over the unit (measured on the drawing). Pylons: reinforced-concrete A / diamond pylons, 111.26 m from the foundation top (−3.00) to the tip (+108.26 for P14, 'maximum pylon height 111 m'); the lower legs splay out at ≈20° to a knee ≈4 m under the deck (+29.4), the upper legs lean in at 14° and join in a gothic arch at ≈+97 (≈64 m above the deck) under a notched head; the deck crosses inside the knees on a cross-beam with an arched soffit. Drawn with the water at datum 0 (low water +2.33, design high water +13.67): deck 30.1 m at the unit ends, 33.5 m at P14; tips 106.1 (P12/P16), 107.7 (P13/P15), 108.3 m (P14); 74.8 m of pylon above the deck. Steel-pipe sheet-pile well foundations 48.7 × 16.9 m with their top at −3.00, below low water (not drawn). Stays: new-PWS, 220 = 11 per side per plane, two planes, steel anchor boxes in the upper legs ≈49–69 m above the deck (red panels on the leg faces), deck anchors ≈23–139 m (main) and 23–143 m (end spans) from the pylon at ≈12 m spacing. Colours: light-grey concrete, red anchor-box panels, light blue-grey stays, red girder fairings (not drawn); colour-changing night lighting (Philips/Signify LED, 2017) not modelled. Geometry measured on the JSCE pylon drawing and Commons photos (brief-r15-nhat-tan.md).",
  "pylon_custom": {
    "description": "A / diamond pylon (Nhật Tân): two lower legs rise from the river at ≈±11 m and splay out (≈20°) to a knee just under the deck at ≈±22 m, where a cross-beam with an arched soffit carries the girder; the upper legs lean in at 14° outside the deck edges and join in a gothic arch ≈64 m above the deck, under a short notched head. Steel anchor boxes in the top ≈30 m of each upper leg show as red panels on the leg faces; stays in two vertical planes at the deck edges.",
    "legs": [
      {"centerline": [[0, -31.6, -11.25], [0, -18.3, -16.4], [0, -3.68, -21.9]], "width_base_m": 11.4, "width_top_m": 6.5, "depth_base_m": 8.2, "depth_top_m": 8.2},
      {"centerline": [[0, -31.6, 11.25], [0, -18.3, 16.4], [0, -3.68, 21.9]], "width_base_m": 11.4, "width_top_m": 6.5, "depth_base_m": 8.2, "depth_top_m": 8.2},
      {"centerline": [[0, -3.68, -21.9], [0, 0, -21.02], [0, 35, -12.66], [0, 74.76, -3.15]], "width_base_m": 6.2, "width_top_m": 4.0, "depth_base_m": 8.2, "depth_top_m": 5.7},
      {"centerline": [[0, -3.68, 21.9], [0, 0, 21.02], [0, 35, 12.66], [0, 74.76, 3.15]], "width_base_m": 6.2, "width_top_m": 4.0, "depth_base_m": 8.2, "depth_top_m": 5.7}
    ],
    "panels": [
      {"top": [[-19.5, -4.2], [19.5, -4.2]], "bottom": [[-19.5, -9.8], [-13, -8.4], [0, -7.9], [13, -8.4], [19.5, -9.8]], "depth_m": 7.0},
      {"top": [[-5.2, 58.5], [-4.0, 65.5], [-2.6, 71.0], [-1.2, 73.6], [0, 73.0], [1.2, 73.6], [2.6, 71.0], [4.0, 65.5], [5.2, 58.5]],
       "bottom": [[-5.2, 58.5], [-3.6, 61.8], [-1.9, 63.6], [0, 64.2], [1.9, 63.6], [3.6, 61.8], [5.2, 58.5]], "depth_m": 5.6}
    ],
    "struts": [
      {"a": [3.0, 41.7, -11.05], "b": [2.6, 71.5, -3.93], "width": 1.8, "colour": "#b3262d"},
      {"a": [-3.0, 41.7, -11.05], "b": [-2.6, 71.5, -3.93], "width": 1.8, "colour": "#b3262d"},
      {"a": [3.0, 41.7, 11.05], "b": [2.6, 71.5, 3.93], "width": 1.8, "colour": "#b3262d"},
      {"a": [-3.0, 41.7, 11.05], "b": [-2.6, 71.5, 3.93], "width": 1.8, "colour": "#b3262d"}
    ],
    "anchor_zone": [
      {"y_from_m": 48.8, "y_to_m": 69.4, "leg": 2},
      {"y_from_m": 48.8, "y_to_m": 69.4, "leg": 3}
    ],
    "mirror_for_other_pylons": true,
    "reference_images": [
      "https://www.jsce.or.jp/committee/concrete/e/newsletter/newsletter43/Newsletter43_files/Tanaka%20award/1.pdf",
      "https://commons.wikimedia.org/wiki/File:Nhat_Tan_Bridge,_Hanoi,_Vietnam_(27100945420).jpg",
      "https://commons.wikimedia.org/wiki/File:Cau_Nhat_Tan,_Ha_Noi,_VN_14.jpg",
      "https://commons.wikimedia.org/wiki/File:4am_view_of_Nhat_Tan_Bridge_in_Hanoi.jpg"
    ]
  }
}
```

**Members.** Width is across the bridge (z); depth is along it (x).

| Member | Geometry |
|---|---|
| Legs 0/1 (lower) | Straight from below the water (raw −1.5) to the knee. Width 11.4 → 6.5 (sections 11.38 → 6.52), depth 8.2 |
| Legs 2/3 (upper) | Straight, 13.4°, from the knee to the horns. Width 6.2 → 4.0, depth 8.2 → 5.7 (sections 6.52 / 5.21 / 4.27 and 8.2 / 6.61 / 5.70). At the deck the inner face is at ±17.95, outside the ±16.6 stay planes and the ±17.8 fairings. The tips are 6.3 m apart, so no crown merge is triggered. They must not be joined into one 2-leg polyline: the widths differ too much between the lower and upper parts (a single linear taper makes the leg ≈9 m wide at the deck) |
| Panel 0 | Under-deck cross-beam. Its ends run into the knees. Girder soffit −3.0, bearing gap 1.2 m |
| Panel 1 | Head. Gothic intrados with its apex at 64.2 (drawing: h 100.5 − 36.5 = 64.0); the top forms a ≈1.7 m V-notch between the horns. Depth 5.6 sits inside the 5.7 leg tops |
| Struts 0–3 | Red anchor-box panels on the ±x faces of each upper leg, 41.7 → 71.5 (drawing: red boxes from h 78.2 to 108.0), proud of the leg face by ≈0.5 m. `width` 1.8 |
| Pile cap | None (the foundation top is at −3.00, under water). Do not add `crossbeams_y_m` |

### Shape-file top-level fields

- `pylons_vi` / `pylons_en`: see §6.
- `notes`: "A / diamond pylons (lower legs splayed out from the river to a knee under the deck, upper legs to a gothic arch with a notched head) with red anchor-box panels; 220 blue-grey stays (11 per side per plane); 0.5 % grades both ways from P14."
- `review`: add "Round 15 (JSCE pylon drawing): 4-leg diamond, splayed lower legs, knee cross-beam panel, straight 14° upper legs to a gothic-arch head panel, 74.8 m above the deck, tips 106.1–108.3 m; red anchor-box struts; deck 30.1 + crest 3.4, depth 3; 11 semi-fan stays per side per plane at 23–139 / 23–143 m; vivid".
- `checklist`:
  - foot below deck: "pass (two separate legs splayed out from the river, ±11 → ±22 m)";
  - legs at deck: "pass (knee ≈4 m under the deck, inner face just outside the deck)";
  - merge height: "pass (gothic arch apex ≈64 m above the deck)";
  - crossbeams: "pass (one under the deck at the knee, arched soffit)";
  - head: "pass (≈10 m solid head with a V-notch)";
  - proportions: "pass (111.26 m from the foundation, 74.8 m above the deck)";
  - stays: "pass (11 per side per plane, semi-fan 49–69 m, ≈22 m gap at mid-span)";
  - deck / aux piers: "pass (none; crest)";
  - colour: "pass (light concrete, red anchor panels, blue-grey stays; fairing red not drawn)".
- `compare`: "JSCE Fig. 1/3 + Commons hi10/hi14; renders brief-r15".
- Keep `pass2: true` and `id`.

## 5. Generator edits (`scripts/gen_bridges.py`) and tests

1. **Shape file.** Replace `model3d` as in §4 and update the top-level fields as listed there.
2. **REVIEW_R1 (line ≈989).** Delete the whole `"cau-nhat-tan"` entry. Leave the comment `# round 15 (brief-r15-nhat-tan.md): the shape file holds heights, stays and colours`. This is the change that was prototyped.
3. **M3D fallback (line ≈456).** Keep it in step:

   ```python
   m3d([150, 300, 300, 300, 300, 150], "diamond", [108.3] * 5, "total", 2, "semi_fan", 33.2, "composite", cps=11,
       notes="Fallback; see research/shapes/cau-nhat-tan.json (round 15: A / diamond pylons 111.26 m from the foundation top at −3.00, tip +108.26; 220 stays).")
   ```

   Also update the PHASE6 `pylon_custom` entry at line ≈748 to the §4 `pylon_custom`, or delete it. The shape file wins, but the stale geometry there is misleading.
4. **NAV.**

   ```python
   NAV["cau-nhat-tan"] = nav(10, 80, "two navigation channels 80 m × 10 m above the design navigation water MNTT +13.41 m (P12–P13 and P15–P16)", "https://www.scribd.com/document/507459212/Final-Report-Nhat-Tan-Bridge-Construction-Project")
   ```

   The engine checks the first widest main span, which is P12–P13, a real channel. The drawn envelope starts on the datum water, so it understates the real level by 13.4 m (engine gap, §7). E 30.1 is well clear: 10 + 3 + 1 = 14, so no warning. If the engineer would rather not cite a Scribd copy, leave NAV out; it is P2.
5. **Allow-lists:**
   - `VIVID_OK` gets `"cau-nhat-tan"` (G14).
   - `G15_OK` gets `"cau-nhat-tan"` (`main_stay_deck_m`).
   - No G17 change (no haunch).
   - No G18 change (no cap).
   - No G19 change (`stay_order` stays normal).
6. **Seed `add()` (line ≈110):**
   - `pylons` / `pylons_en`: §6.
   - `span_arrangement="150 + 4 × 300 + 150 m"` (keep).
   - `cable_stayed_spans=4` (keep).
   - `lanes=8` (vi.wiki: 6 motor + 2 motorbike lanes). Or keep 6 and say so in the notes; the engineer's call, [C] either way per source.
   - `width_m=33.2` (keep; 35.6 over the fairings in the notes).
   - `investor="PMU 85 (Bộ GTVT); design Chodai – Nippon Engineering Consultants – TEDI; main bridge IHI Infrastructure Systems – Sumitomo Mitsui Construction JV (JICA ODA)"`.
   - Sources: add `https://www.jsce.or.jp/committee/concrete/e/newsletter/newsletter43/Newsletter43_files/Tanaka%20award/1.pdf` and `https://vi.wikipedia.org/wiki/Cầu_Nhật_Tân`.
   - `notes`: "Six-span continuous composite cable-stayed bridge (two steel I-girders + precast RC slab), 150 + 4 × 300 + 150 = 1,500 m, five A / diamond RC pylons, max 111 m from the foundation top (tip +108.3 m), 220 new-PWS stays, steel-pipe sheet-pile well foundations (first in Viet Nam). Owner PMU 85; design Chodai / NEC / TEDI; built by IHI–SMCC JV, 10/2009–12/2014; opened 4/1/2015. vi.wikipedia's 'prestressed-concrete balanced-cantilever' is the 2009 concept, not the built girder."
7. **Images (COMMONS, line ≈619; flag at line ≈855).** Drop `Cau_Nhat_Tan,_Ha_Noi,_VN_02.jpg` (roadway only) and add:
   - `img("https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Nhat_Tan_Bridge%2C_Hanoi%2C_Vietnam_%2827100945420%29.jpg/1280px-Nhat_Tan_Bridge%2C_Hanoi%2C_Vietnam_%2827100945420%29.jpg", "cloud.shepherd", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Nhat_Tan_Bridge,_Hanoi,_Vietnam_(27100945420).jpg")`, which should be the first image (the best elevation);
   - `img("https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Cau_Nhat_Tan%2C_Ha_Noi%2C_VN_14.jpg/1280px-Cau_Nhat_Tan%2C_Ha_Noi%2C_VN_14.jpg", "Ltn12345", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Cau_Nhat_Tan,_Ha_Noi,_VN_14.jpg")`.

   Remove the line-855 replacement flag.
8. **`src/lib/data.test.ts`.** Both lists fail until updated (verified):
   - Line ≈530 (vivid) becomes `['cau-cua-hoi', 'cau-dai-ngai-1', 'cau-my-thuan-2', 'cau-ngoc-hoi', 'cau-nhat-tan', 'cau-vam-cong']`.
   - Line ≈810 (`main_stay_deck_m`) becomes `['cau-cat-lai', 'cau-cua-hoi', 'cau-my-thuan-2', 'cau-nhat-tan', 'cau-phuoc-an', 'cau-thuan-an', 'cau-tu-lien']`.
   - Add an `it('Nhật Tân (round 15) …')` block mirroring item 9, plus engine checks:
     - `g.warnings` is `[]`;
     - `g.deckElevation` is 30.1;
     - `g.auxiliaryPiers` is `[]`;
     - pylon x `[150, 450, 750, 1050, 1350]`;
     - `g.deckY(750)` ≈ 33.5 and `g.deckY(150)` ≈ 31.32 (2 d.p.);
     - every `heightAboveDeck` ≈ 74.76;
     - labels ≈ [106.08, 107.72, 108.26, 107.72, 106.08] (±0.05);
     - 220 cables;
     - `g.colours.vivid` is true and `g.colours.stay` is `'#7f93a8'`.
9. **Round-15 assert block in the generator:**
   - `spans_m == [150, 300, 300, 300, 300, 150]`, no `auxiliary_piers_m`;
   - `pylon_heights_m == [108.3] * 5`, `total`;
   - `deck_elevation_m == 30.1`, `deck_crest_m == 3.4`, `deck_depth_m == 3.0`;
   - `cables_per_side == 11`, `semi_fan`, `main_stay_deck_m == [23, 139]`, `back_stay_deck_m == [23, 143]`;
   - `colour_mode == "vivid"`;
   - `len(pc["legs"]) == 4`;
   - `[l["centerline"][-1] for l in pc["legs"]] == [[0, -3.68, -21.9], [0, -3.68, 21.9], [0, 74.76, -3.15], [0, 74.76, 3.15]]`;
   - `"crossbeams_y_m" not in pc and "pile_cap" not in pc`;
   - `len(pc["panels"]) == 2`;
   - `len(pc["struts"]) == 4 and all(s["colour"] == "#b3262d" for s in pc["struts"])`;
   - `[(z["leg"], z["y_from_m"], z["y_to_m"]) for z in pc["anchor_zone"]] == [(2, 48.8, 69.4), (3, 48.8, 69.4)]`;
   - `"cau-nhat-tan" not in REVIEW_R1`;
   - `"r15:" in m["notes"]`.

   Optionally add EXPECT_R1 `"cau-nhat-tan": {"cables_per_side": 11, "colour_mode": "vivid", "deck_elevation_m": 30.1, "deck_crest_m": 3.4, "main_stay_deck_m": [23, 139]}`.
10. Run `python3 scripts/gen_bridges.py data/bridges.json`, `npx vitest run --testTimeout 200000` and `npm run typecheck`.

## 6. Text

- `pylons_vi`: "5 tháp bê tông chữ A (hình thoi): chân dưới tách đôi, choãi ra từ mặt sông tới gối ngay dưới dầm (dầm ngang đỡ dầm chủ), chân trên nghiêng 14° vào trong, gặp nhau thành vòm nhọn ở ≈64 m trên mặt cầu, đỉnh có khấc chữ V; hộp neo thép sơn đỏ ở đầu tháp; cao 111,26 m từ đỉnh móng (đỉnh tháp +108,3 m), ≈75 m trên mặt cầu; 220 dây văng, 11 dây mỗi bên mỗi mặt phẳng"
- `pylons_en`: "5 reinforced-concrete A / diamond pylons: separate lower legs splay out from the river to a knee just under the deck (a cross-beam carries the girder), upper legs lean in at 14° to a gothic arch ≈64 m above the deck under a notched head; red steel anchor boxes in the top; 111.26 m from the foundation top (tip +108.3 m), ≈75 m above the deck; 220 stays, 11 per side per plane"

## 7. Engine gaps

None is needed for acceptance. Nice-to-haves (P2):

- **G20 `deck_edge_colour` (girder fascia / fairing colour).**
  - Spec: optional colour (same values as `deck_colour`). When set, the deck box's two side faces (±z), plus the bottom 30 % of the top face's outer 1 m strips if trivial, use this colour, muted unless `colour_mode` is `"vivid"`. The top and the soffit keep the deck material.
  - Absent: byte-identical renders.
  - Nhật Tân: `"#c0392b"`. The red fascia is a signature in every daytime elevation (`hi10`), and `deck_colour` cannot do it without painting the roadway red. It would also suit Máy Chai.
- **Navigation water level.** `nav_clearance.water_m` (the level of the reference water above the model datum) would let the clearance envelope start at +13.41 instead of on the drawn water. Spec: envelope bottom = `water_m`; the nav check becomes `water_m + height_m + deck depth + 1`. Absent: unchanged.
- **I-girder (Π) section.** Same as the Mỹ Thuận 2 note (`deck_section: "pi"`).

## 8. Acceptance criteria

Render with your own server (`npx vite --host 127.0.0.1 --port <p> --strictPort`, then `--url`). There must be **no warnings** for this bridge: no navigation raise, no clamps, no skipped panels.

1. **`front`** (matches `fig3_pylon.png` and `hi14.jpg`). Check:
   - lower legs separate down to the water, splaying outward from about ±11 m to a knee at the deck edges, with a cross-beam under the girder whose soffit is arched;
   - upper legs straight, meeting in a **rounded gothic arch**, apex at 0.84–0.88 of the deck-to-tip height;
   - a small V-notch between two horns at the top;
   - red strips on the upper legs over roughly the top 40 % of the above-deck height;
   - the leg outer spread at the knee ÷ the deck width ≈ 1.3–1.45;
   - stays in two vertical planes at the deck edges.
2. **`side` / `--az 0 --el 0 --target unit`** (matches `fig1_profile.png`). Check:
   - five equal pylons with tips rising slightly toward P14;
   - pylon above the deck : 300 m span ≈ 0.25 (0.23–0.27);
   - 11 stays per side per plane;
   - a visible **gap between neighbouring fans at mid-span** (≈22 m, not touching);
   - end-span stays ending ≈7 m short of the abutment;
   - no auxiliary piers.
3. **`--az 68 --el 9 --target unit`** (matches `hi10.jpg`). Check:
   - the row of five diamond pylons;
   - lower legs visibly separate and splayed (no pinched single foot);
   - legs straddling the deck.
4. **`foot`** (matches JSCE photo 7): massive tapered lower legs and the knee; the deck on the cross-beam, inside the upper legs; no pile cap above the water.
5. **`top`**: notched head; red panels proud of the leg faces; anchors spread over 49–69 m (not converging on a single point).
6. **Data checks** (`data/bridges.json`):
   - `pylon_heights_m` [108.3]×5 total;
   - `deck_elevation_m` 30.1, `deck_crest_m` 3.4, `deck_depth_m` 3;
   - `cables_per_side` 11, `main_stay_deck_m` [23, 139], `back_stay_deck_m` [23, 143];
   - `colour_mode` "vivid", `pylon_colour` "#d9d6cf";
   - labels 106.1 / 107.7 / 108.3 (±0.1);
   - REVIEW_R1 has no Nhật Tân entry;
   - the `VN 02` image is gone.
7. `npx vitest run` and `npm run typecheck` pass.

## 9. Sources

- JSCE Concrete Committee Newsletter 43, "Construction of the Nhat Tan Bridge (Vietnam-Japan Friendship Bridge)", Chodai / Nippon Engineering Consultants / IHI Infrastructure Systems / Sumitomo Mitsui Construction (Tanaka Award): https://www.jsce.or.jp/committee/concrete/e/newsletter/newsletter43/Newsletter43_files/Tanaka%20award/1.pdf. Six-span continuous composite cable-stayed bridge, 1,500 m; two steel I-girders 3 m + precast RC slab; A-shaped RC pylons, maximum 111 m, 22° / 14° legs, steel anchor boxes; well foundations 48.7 × 16.9 m; Figures 1–3 (dimensioned). **High confidence.**
- Wikipedia (en) "Nhật Tân Bridge": 150 + 4 × 300 + 150, 33.2 m, 11 pairs per span, ~110 m, Philips LED 2017, opened 4/1/2015, ≈VND 13.6 trillion.
- Wikipedia (vi) "Cầu Nhật Tân": "5 trụ tháp hình thoi và 6 nhịp dây văng", 33.8 m, 8 lanes, ground-breaking 7/3/2009.
- Press via search: 44 stays per pylon, red anchor boxes for the peach-village colour (baoxaydung.vn 2/2024 "Hậu trường làm cầu dây văng…", dantri.com.vn "Cầu Nhật Tân sẵn sàng trước ngày thông xe"); "108 m so với mực nước biển" (reviewbatdongsan.com.vn / baolamdong.vn 2025–26).
- Detailed design report (Scribd copy): https://www.scribd.com/document/507459212/Final-Report-Nhat-Tan-Bridge-Construction-Project. Two channels 80 × 10 m above MNTT +13.41 (secondary; not opened directly).
- Commons: "Nhat Tan Bridge, Hanoi, Vietnam (27100945420)" (cloud.shepherd, CC BY 2.0); "Cau Nhat Tan, Ha Noi, VN 14" (Ltn12345, CC BY-SA 4.0); "4am view…", "…at night 2016" (cloud.shepherd, CC BY 2.0).
- **Not found:**
  - the deck levels per pier (the +33.5 at P14 is measured, ±0.5 m);
  - the exact vertical-curve length (3.4 m rise is measured, ±0.7 m);
  - the individual foundation-top levels of P12/P13/P15/P16 (drawn identical);
  - the stay sheath colour code (blue-grey from photos).
