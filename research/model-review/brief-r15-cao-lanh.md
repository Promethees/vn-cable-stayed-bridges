# 3D model review: round 15, Cầu Cao Lãnh (`cau-cao-lanh`), 2026-11-29

The user says Cao Lãnh needs revision. Everything was re-verified from scratch. The key new source is a 2023 conference paper on the bridge's construction control: **Lei Cheng, "Structural Analysis and Alignment Control for symmetrical Double-Cantilever Casting Concrete Cable-Stayed Bridge"**, ICSSCER 2023, Atlantis Press. It has a dimensioned **general layout** and the **typical girder cross-section**. Photos come from Commons (Bùi Thụy Đào Nguyên, CC BY-SA 4.0), NLĐ/Tuổi Trẻ (13 photos from 2/2018, including a view straight along the deck axis) and VnExpress (5/2018).

**Flag: no client-confirmed value is contradicted.** No Cao Lãnh value in `gen_bridges.py` uses `CC` / "client-confirmed". Cao Lãnh has no `REVIEW_R1`, `EXPECT_R1` or `PHASE6` entry. The values from earlier rounds hold up as follows:

- 150 + 350 + 150 m: confirmed.
- 123.4 m: confirmed. It is measured from the pile-cap top; the press figure of 120 m is rounded.
- Two planes and semi-fan: confirmed.

**What is wrong in the current model:**

- **Legs.** They run straight from the water. The real legs **splay outward below the deck** to the cap.
- **Upper cross-beam.** It is drawn at 38 m. The real beam sits at **≈50–55 m above the deck, with haunched (filleted) soffit corners**.
- **Anchor zone.** The stays anchor over 45–82 m. They really anchor **above the upper beam, ≈57–86 m**.
- **Girder width.** The deck is drawn 24.5 m wide. The girder is **27.5 m** overall; 24.5 m is the width between the outer barriers.
- **Deck profile.** The deck is flat at the heuristic level. The real deck has a **≈9–10 m crest**.
- **Stays.** No count is set, so the engine derives one; the real count is **16 per side per plane**. The main stays meet at mid-span; the real deck anchors run 14–169 m.
- **Missing parts.** There is **no pile cap** and **no lower beam under the girder**.
- **Colour.** The stays use the default teal. The real sheaths are **white**.

Confidence tags: **[C]** confirmed by a source · **[D]** measured on a dimensioned drawing · **[P]** measured on photos · **[E]** estimated.

## 0. References

The scratchpad is `/private/tmp/claude-501/-Users-tqmthong-Desktop-Documents-Personal-vn-cable-stayed-bridges/44ae99ff-6f43-452b-beeb-ca5856464d86/scratchpad/`. The reference files are in `ref/clh/` under it. They are comparison material only; their licences are unknown except Commons.

| File | What it is | Used for |
|---|---|---|
| `atl/a.pdf`; `atlimg/p1Im1.png` (Fig. 1) | Cheng 2023: **general layout of the main bridge**, dimensioned. It shows the P17 anchor pier, P18 and P19 pylons and the P20 anchor pier, segment lengths 5.4 / 9.2 / 12×10.4 / 16 / 16 / 15×10.4 / 6 / …, and all stays | Spans; no auxiliary piers; elevation geometry measured at 1.197 px/m (§2); deck anchors; pylon anchor zone; cap; deck profile. **Camera: `--az 0 --el 0 --target unit`** |
| `atlimg/p2Im2.png` (Fig. 2) | Cheng 2023: **typical cross-section** (cm) | Pi girder (two edge ribs), 27.5 m top width, 2.2 m deep at the centre, 1.925 m at the ribs, 2 % crossfall; lanes 2 × 3.5 + 3.0 per direction |
| `atlimg/p5Im3.png`, `p9Im8.png` | Cheng 2023: MIDAS model and a half-bridge figure | Pile groups; stays bunched over the anchor pier |
| `commons.jpg` (3543 px); crops `c_near.jpg`, `c_far.jpg`, `c_cap.png` | Commons "Cầu Cao Lãnh.jpg", a low oblique from the water at dusk | Legs vertical above the deck and splaying below it; upper beam ≈0.57–0.6 of the above-deck height; deep lower beam under the girder; rectangular cap ≈3 m above the water; magenta lighting. **Camera: `--az 35 --el -3 --target pylon0`** |
| `nld/20180228113224-….jpg`, crop `front_zoom.png` | NLĐ (Tuổi Trẻ), 2/2018: on the deck axis, looking at both pylons | Legs vertical above the deck (inner gap at the deck equals the gap at the tip within 1 %); upper beam top at 0.63 H and soffit 0.57 H, with **curved haunches** into the legs; stay sheets reach the legs only above the beam. **Camera: preset `front`** |
| `nld/*.jpg` (10 photos), `tt/*.jpg` (12 photos), `thk.jpg` (VnExpress drone, 680 px) | Press photo sets | Colours (light-grey concrete, **white stays**); plaque: "Bridge length 2027.7 m, start 2014, completion 2017"; overall form |
| `sheet.jpg` | Contact sheet of the press photos | |

- Current-model renders: `views-clh/`.
- Prototype: `clhwork/`.
  - `clhwork/repo` is a scratch copy of the repo; the project itself is untouched.
  - `clhwork/target_model3d.json` is the exact JSON.
  - Renders are in `clhwork/r2/`.
- Comparison sheet: **`clhwork/cmp.png`**. Its rows are:
  1. Commons vs az35/el−3/pylon0
  2. deck-axis photo vs `front`
  3. Cheng Fig. 1 vs az0/el0/unit
  4. VnExpress drone vs az12/el8/unit

## 1. Facts

| Item | Value | Conf | Source |
|---|---|---|---|
| Main bridge | **150 + 350 + 150 m**, a semi-floating PC cable-stayed bridge with two pylons and two cable planes. **No auxiliary piers**: the anchor piers P17 and P20 are solid shafts tied to the girder by U-shaped PT tendons. The girder overhangs 5.4 m beyond each anchor pier | [C] | Cheng 2023 §2 and Fig. 1; Vinaconex E&C ("trụ neo dạng trụ thân đặc được tăng cường bằng cáp dự ứng lực") |
| Bridge length | **2,015.7 m** (Cheng, VECC); 2,015 m (vi-wiki); 2,010 m (en-wiki); plaque 2,027.7 m (likely including the abutments); route 7.8 km | [C] | as listed |
| Girder | Double-ribbed **Π section**, **27.5 m** top width, 2.2 m deep at the centre (1.925 m at the ribs), 0.25 m slab, cross-beams every 5.2 m. Asymmetric double-cantilever casting in **10.4 m** segments: 0#–1# block 32 m, 12 side and 15 main standard segments, 13.1 m cast on falsework at the side-span ends, closures 1.5 m (side) and 6 m (mid-span) | [C] | Cheng 2023 §2, Fig. 2 |
| Width / lanes | **24.5 m** in the press is the width between the outer barriers (27.5 − 2 × 0.95 − 2 × 0.55 = 24.5). **4 motor lanes + 2 non-motorised lanes**, 80 km/h | [C] | Tuổi Trẻ 2017, VietNamNet, vi-wiki; section arithmetic |
| Navigation clearance | **37.5 m** above high water | [C] | Vinaconex E&C, Tuổi Trẻ, en-wiki |
| Deck profile | "bidirectional longitudinal slope of 4 %" with the grade change at mid-span (Cheng). On Fig. 1 the deck rises ≈5.0 m from an anchor pier to the pylon and ≈4.2 m more to mid-span, ≈9.2 m in total (±1.5 m at the drawing's resolution) | [C] text / [D] | Cheng 2023 |
| Pylons | **H**, "has two beams", **123.4 m**, 33 climbing-form lifts. Press: "trụ tháp hình chữ H cao 123,4m" (Vinaconex E&C, VietNamNet, Tuổi Trẻ); "120 m" (VnExpress, en-wiki, VECC, mageba); "123 m" (vi-wiki). Fig. 1: tip to cap top 123.6 m (148 px) | [C] | as listed |
| Pylon geometry | Tip **≈89 m above the deck** at the pylon; deck to cap top **≈34–35 m**. Upper beam at ≈0.57–0.63 of the above-deck height (≈50–55 m), with curved haunches. Legs vertical above the deck and splaying slightly outward below it. Lower beam under the girder carries 2 longitudinal bearings, 1 vertical bearing and 1 wind bearing (Cheng) | [D]/[P] | Fig. 1; `front_zoom`; Commons |
| Foundations | **24 bored piles Φ2.5 m** per pylon (Cheng), 85–120 m long (Vinaconex E&C). Rectangular cap, square-ended, ≈18.5 m along the bridge (Fig. 1: 22 px) × ≈49 m across (3 × 8 piles at 2.5 D), top ≈3 m above the water in the Commons photo | [C] piles / [D]/[P]/[E] cap |
| Stays | **128 = 16 per side per plane**, two planes, semi-fan; anchored one strand at a time; 20 temporary cross-cables during construction | [C] | Cheng 2023 |
| Deck anchors (Fig. 1) | Main side: 13.4, 24.2, 33.4 … 152.5, 163.7 m from P18 (to 172.5 at P19); ≈10.4 m spacing from ≈14 m to ≈169 m. Back side: ≈14 → 133 m at 10.4 m spacing, then **three bunched at ≈138, 141 and 146 m** over the anchor pier | [D] |
| Pylon anchors (Fig. 1) | Stay crossings next to the pylon face run from 86 m down to ≈57 m above the deck, so all stays anchor **above the upper beam**. The photos agree: the stay sheets meet the legs only above the beam | [D]/[P] |
| Colours | Light-grey concrete, **white** stay sheaths (daylight photos); pylons floodlit **magenta** at night, with decorative lighting on the stays | [P] | Commons, VnExpress, NLĐ |
| People | Owner **Cửu Long CIPM** (Bộ GTVT). Design JV **Wilbur Smith Associates – WSP Finland – Yooshin** (en-wiki, Structurae; mageba names WSA). Contractor for package CW1B (bridge + 200 m of road, 3,037 tỷ): **CRBC – Vinaconex E&C**. Funding: Australian grant, ADB loan and Vietnamese funds (CMDCP) | [C] | as listed |
| Dates / cost | Started 19/10/2013 (plaque: 2014); closure 1/9/2017; **opened 27/5/2018**. Package USD 145 M (≈3,037–3,038 tỷ VND) | [C] | vi-wiki, Tuổi Trẻ, Vinaconex E&C |

## 2. Measurements and levels

**Scale.** On Fig. 1 the dimension ticks fall at x = 31 / 210 / 629 / 808 px, so 150 m = 179 px and 350 m = 419 px, giving **1.197 px/m**. Using the same scale vertically gives 123.6 m from the tip to the cap top, against the published 123.4 m, so the drawing is true to scale.

| Item | px | m |
|---|---|---|
| Tip (y 81) → deck top at the pylon (y 188) | 107 | **89.4** |
| Deck top → cap top (y 229) | 41 | **34.2** |
| Cap thickness | ≈8 | ≈6.7 |
| Cap length along the bridge | 22 | ≈18.4 |
| Pylon depth along the bridge, tip / deck / base | 5 / 7 / 8 | ≈4.2 / 5.9 / 6.7 |
| Deck soffit: anchor pier → pylon → mid-span | 197 → 191 → 186 | rises 5.0 + 4.2 m |

**Levels adopted** (water = 0):

| Item | Value |
|---|---|
| Cap top | **+3.0** [P] |
| Deck at the pylons | **38.05** (cap + ≈35) |
| Tip | 126.45 above the water; 88.4 above the deck; **123.45 above the cap** ✓ |
| Deck at the unit ends | **31.3** |
| Deck at mid-span | **40.8** |
| Crest | **9.5 m** |

Why these deck values:

- The engine's navigation minimum is 37.5 + 2.2 + 1 = 40.7. A mid-span deck of 40.8 therefore causes **no raise and no warning**.
- The engine draws a parabola, which puts the pylon-to-mid-span rise at 2.8 m. The drawing shows ≈4 m (a 4 % grade into a short crest curve). The difference is ≤1.5 m and invisible at card scale; see the optional engine gap in §7.

**Below-deck fold** (as in brief-r10-thuan-an §4). The crest at the pylons is 6.746, so the factor is 1 + 6.746 / 31.3 = **1.2155**:

| Item | Real | Local |
|---|---|---|
| Cap top | 3.0 m above the water | 3.0 / 1.2155 − 31.3 = **−28.83** |
| Lower beam | 2.6–8.2 m below the deck | **−2.15 … −6.75** |
| Cap thickness | 6.5 m | **5.35** |
| Leg splay knee | — | −14.0 |

Do not "correct" these local values to the real ones.

**Transverse geometry** (`front_zoom`, which is on the axis, and Commons):

- **Legs above the deck.** Vertical: the inner gap at the deck is 235 px and at the tip 238 px. Leg ≈ 0.13 × gap. With the inner faces just outside the 27.5 m girder, the centres are at **±16.5**, the inner face at the deck is ±14.25 (deck ±13.75), and the leg is ≈4.5 m wide across at the deck and 3.6 m at the top.
- **Legs below the deck.** They splay out to **±19** at the cap. The Commons near pylon shows the below-deck lean is ≈4× the perspective convergence above the deck, so the splay is real. Width across is 5.0 at the base.
- **Upper beam.** Top at 55.0 m (0.63 × 88), soffit 50.4 m at the centre, dropping to 47.8 m at the legs in a curved haunch ≈5 m long (`front_zoom`).
- **Lower beam.** Directly under the girder, ≈5–6 m deep (Commons near view: lit underside).

## 3. Current model vs reality (prioritised)

| P | Field | Current | Target | Conf |
|---|---|---|---|---|
| P0 | `pylon_custom` legs | Straight at ±13.8 → ±13.2 from local −38 to 84; **inner faces inside the deck edge** once the deck is 27.5 m | Vertical above the deck at **±16.5** to 88.4; below the deck a knee at (−14, ±17.75) to **±19 at −28.83**; width 5.0 → 3.6, depth 7.0 → 4.4. JSON in §4 | [D]/[P] |
| P0 | upper cross-beam | `crossbeams_y_m: [-3, 38]`, a square bar at 38 m | **Panel 47.8/50.4 → 55.0 with curved haunches**, depth 3.6; remove `crossbeams_y_m` | [P] |
| P0 | anchor zone | 45–82 on both legs (spanning the beam) | **57–86** on legs 0 and 1 (above the beam) | [D] |
| P0 | `deck_width_m` | 24.5 | **27.5** (girder top width; 24.5 is between the barriers) | [C] |
| P0 | deck levels | none (heuristic, nav-raised, flat) | **`deck_elevation_m 31.3`, `deck_crest_m 9.5`, `deck_depth_m 2.2`** | [C]/[D] |
| P1 | stays | `cables_per_side` derived; main fans meet at mid-span | **`cables_per_side 16`**, **`main_stay_deck_m [14, 169]`** (G15 allow-list), **`back_stay_deck_m [14, 146]`** | [C]/[D] |
| P1 | lower beam | `crossbeams_y_m -3` (thin bar) | **Panel −2.15 … −6.75, z ±17, depth 6** | [P] |
| P1 | pile cap | none | **`{"length_x_m": 18.5, "width_z_m": 49, "top_y_m": -28.83, "thickness_m": 5.35, "rounded_ends": false}`** | [D]/[E] |
| P1 | colours | default grey / default teal stays | `pylon_colour "#d9d8d2"`, **`stay_colour "white"`** (muted is fine; no vivid) | [P] |
| P1 | text | "2 tháp chữ H, 1 dầm ngang giữa, cao 123,4 m"; notes "One Commons photo…" | §6 | |
| P2 | M3D fallback | `[120, 120]`, 24.5, `conf="verified"` | keep it in step (§5.3) | |
| P2 | seed | `total_length_m 2010`; sources only wiki / list / OSM; no investor | §5.5 | [C] |
| P2 | NAV source | vtcnews | Vinaconex E&C opening page (the vtcnews URL is kept as a second source in the seed) | [C] |
| P2 | not modelled | — | Π section (engine box); back stays bunched over the anchor pier (engine spreads linearly, §7); 4 % grades plus a crest curve (engine parabola, §7); magenta night lighting | |

## 4. Target `model3d` (complete; replaces `model3d` in `research/shapes/cau-cao-lanh.json`)

This is exactly what was prototyped (`clhwork/target_model3d.json`). Results:

- Generator: OK.
- Engine: `warnings: []`. E = 31.3, not raised; no auxiliary piers.
- `deckY(150)` = 38.046; `deckY(325)` = 40.8.
- Both pylons: `heightAboveDeck` 88.4, `labelHeight` 126.45 (water to tip; 123.45 above the cap), one cap each.
- **128 cables.**
- Vitest **151/151** (after the one list edit in §5.6); typecheck clean.

```json
{
  "spans_m": [150, 350, 150],
  "pylon_shape": "H",
  "pylon_heights_m": [123.4, 123.4],
  "pylon_height_ref": "total",
  "deck_elevation_m": 31.3,
  "deck_crest_m": 9.5,
  "deck_depth_m": 2.2,
  "cable_planes": 2,
  "cable_pattern": "semi_fan",
  "cables_per_side": 16,
  "main_stay_deck_m": [14, 169],
  "back_stay_deck_m": [14, 146],
  "deck_width_m": 27.5,
  "deck_type": "concrete",
  "pylon_colour": "#d9d8d2",
  "stay_colour": "white",
  "confidence": "estimated",
  "notes": "r15: Main bridge 150 + 350 + 150 m, semi-floating PC cable-stayed bridge, no auxiliary piers (anchor piers P17/P20 only; Cheng 2023, general layout). Double-ribbed Pi girder 27.5 m wide overall (24.5 m between the outer barriers, the press figure), 2.2 m deep, cast by asymmetric double cantilever in 10.4 m segments (0#-1# block 32 m, 15 main + 12 side segments, 6 m mid-span closure). H pylons 123.4 m from the pile-cap top (Cheng; Vinaconex E&C, Tuổi Trẻ, VietNamNet; press 120 m and vi-wiki 123 m are rounded), 33 lifts; on the layout drawing ≈88-89 m above the deck at the pylon and ≈35 m from the deck down to the cap. Drawn with the cap top ≈3 m above the water: deck 31.3 m at the unit ends, ≈38.0 m at the pylons, 40.8 m at mid-span (crest 9.5 m; the drawing shows ≈5 m end-to-pylon and ≈4 m pylon-to-mid-span rise), tip ≈126.4 m above the water. Legs vertical above the deck (centres ±16.5 m, just outside the deck), splaying slightly to ±19 m at the cap; one upper cross-beam ≈50-55 m above the deck with haunched soffit corners, a deep lower beam under the girder carrying the bearings. Rectangular pile cap ≈18.5 × 49 m on 24 bored piles D2.5 m (85-120 m long). 128 stays = 16 per side per plane (two planes, semi-fan), anchored on the legs above the upper beam (≈57-86 m above the deck); deck anchors ≈14-169 m (main, 10.4 m spacing) and ≈14-146 m (side; real layout is 10.4 m spacing to ≈133 m plus three stays bunched at ≈138-146 m over the anchor pier). Light-grey concrete, white stay sheaths; pylons lit magenta at night (not modelled). Clearance 37.5 m above high water (Vinaconex E&C, en-wiki). Geometry from the Cheng 2023 general layout and cross-section and from Commons / Tuổi Trẻ-NLĐ photos (brief-r15-cao-lanh.md).",
  "pylon_custom": {
    "description": "H pylon (Cao Lãnh): two legs, vertical above the deck just outside its edges and splaying slightly outward below it to a rectangular pile cap; a deep lower cross-beam under the girder (bearings) and one upper cross-beam at ≈0.6 of the above-deck height with haunched (filleted) soffit corners. Stays in two vertical planes anchored on the legs above the upper beam.",
    "legs": [
      {"centerline": [[0, -28.83, -19.0], [0, -14.0, -17.75], [0, 0, -16.5], [0, 44.0, -16.5], [0, 88.4, -16.5]],
       "width_base_m": 5.0, "width_top_m": 3.6, "depth_base_m": 7.0, "depth_top_m": 4.4},
      {"centerline": [[0, -28.83, 19.0], [0, -14.0, 17.75], [0, 0, 16.5], [0, 44.0, 16.5], [0, 88.4, 16.5]],
       "width_base_m": 5.0, "width_top_m": 3.6, "depth_base_m": 7.0, "depth_top_m": 4.4}
    ],
    "panels": [
      {"top": [[-15.5, 55.0], [15.5, 55.0]],
       "bottom": [[-15.5, 47.8], [-14.0, 48.6], [-10.5, 50.4], [10.5, 50.4], [14.0, 48.6], [15.5, 47.8]],
       "depth_m": 3.6},
      {"top": [[-17.0, -2.15], [17.0, -2.15]], "bottom": [[-17.0, -6.75], [17.0, -6.75]], "depth_m": 6.0}
    ],
    "pile_cap": {"length_x_m": 18.5, "width_z_m": 49, "top_y_m": -28.83, "thickness_m": 5.35, "rounded_ends": false},
    "anchor_zone": [
      {"y_from_m": 57, "y_to_m": 86, "leg": 0},
      {"y_from_m": 57, "y_to_m": 86, "leg": 1}
    ],
    "mirror_for_other_pylons": true,
    "reference_images": [
      "https://commons.wikimedia.org/wiki/File:C%E1%BA%A7u_Cao_L%C3%A3nh.jpg",
      "https://www.atlantis-press.com/article/125995104.pdf",
      "https://cdn2.tuoitre.vn/nld/2018/3/2/20180228113224-15199666084682048706659.jpg",
      "https://cdn2.tuoitre.vn/nld/2018/3/2/20180131121043-1519966185489131638329.jpg"
    ]
  }
}
```

### Notes on the JSON

**Legs.** Width is across the bridge (z); depth is along it (x).

- The width is interpolated by arc length (≈117 m): ≈4.6 at the deck, so the inner face is ±14.2, clear of the ±13.75 deck edge.
- The point at y 44 only keeps the vertical part straight.
- No crown: the tips are 33 m apart.

**Panels.**

- **Upper beam.** Ends at ±15.5, inside the legs (inner faces ≈±14.5 at y 50). It must be a panel, not `crossbeams_y_m`, to draw the haunches. The cubic edge through the six bottom points gives a flat soffit with curved fillets.
- **Lower beam.** A panel rather than `crossbeams_y_m`, so that it is 6 m deep along the bridge. The generator's crossbeam would be only 2.9 m along the bridge (0.8 × the 3.6 m top width).
- There is **no `crossbeams_y_m`**.

**Cap.** A plain box: the photos show vertical sides and square ends.

### Shape-file top-level fields

These were prototyped exactly as below.

- `pylons_vi`: "2 tháp chữ H bê tông cao 123,4 m (từ đỉnh bệ): hai chân thẳng đứng ôm ngoài mặt cầu, choãi nhẹ ra dưới mặt cầu; 1 dầm ngang trên ở ≈0,6 chiều cao trên mặt cầu (đáy vát góc) và dầm ngang dưới đỡ dầm chủ; 128 dây văng trắng, 2 mặt phẳng, 16 dây mỗi bên"
- `pylons_en`: "2 concrete H pylons, 123.4 m above the pile cap: vertical legs just outside the deck, splaying slightly below it; one upper cross-beam at ≈0.6 of the above-deck height (haunched soffit) and a lower beam under the girder; 128 white stays in two planes, 16 per side"
- **Delete `colour`.** Otherwise the generator appends "Colour: concrete; magenta night lighting." The magenta lighting is already in the notes.
- `notes`: "H pylons (vertical legs, haunched upper beam ≈0.6 up, lower beam under the girder) on rectangular caps; 128 white stays in two planes anchored above the upper beam; Pi girder 27.5 m with a ≈9.5 m crest."
- `review`: append "Round 15: Cheng 2023 general layout + section: legs vertical above the deck at ±16.5 and splayed below to a rectangular cap (≈18.5 × 49 m); haunched upper beam 47.8/50.4–55 m (panel) and a lower beam panel; anchors 57–86 m; deck 27.5 m, 31.3 + crest 9.5 (38.0 at the pylons, 40.8 mid-span); 16 stays per side at 14–169 / 14–146 m; white stays".
- `checklist`:
  - foot below deck: "pass (splayed to ±19 on a rectangular cap)";
  - legs at deck: "pass (inner faces just outside the 27.5 m deck; lower beam under the girder)";
  - merge height: "n/a (H)";
  - crossbeams: "pass (haunched upper beam ≈0.6 H; lower beam)";
  - head: "pass (two free flat tips, 88.4 m above the deck)";
  - proportions: "pass (123.4 m from the cap; ≈89 m above the deck)";
  - stays: "pass (2 planes, 16 per side, anchors above the upper beam)";
  - deck / aux piers: "pass (none; crest)";
  - colour: "pass (light grey, white stays; magenta night lighting not modelled)".
- `compare`: "Cheng 2023 general layout + Commons low oblique + NLĐ deck-axis photo; renders brief-r15".
- Keep `pass2: true`.

## 5. Generator edits (`scripts/gen_bridges.py`) and tests

1. **Shape file.** Replace `model3d` as in §4 and update the top-level fields.
2. **Allow-lists.**
   - **G15:** `G15_OK` (l. ≈1314) gets `"cau-cao-lanh"`. This is the only allow-list edit the prototype needed.
   - Not needed: G14 (not vivid), G17 (no haunch), G18 (no chamfer), G19 (normal stay order), G16 (no `deck_closed`).
   - There is no `REVIEW_R1` / `EXPECT_R1` / `PHASE6` entry for Cao Lãnh; do not add one.
3. **M3D fallback (l. ≈450).** Keep it in step:

   ```python
   # fallback only: research/shapes/cau-cao-lanh.json (pass 2) wins; kept in step with it (round 15)
   "cau-cao-lanh": m3d([150, 350, 150], "H", [123.4, 123.4], "total", 2, "semi_fan", 27.5, "concrete", cps=16,
      notes="Fallback; see research/shapes/cau-cao-lanh.json (round 15: H pylons 123.4 m above the cap, Pi girder 27.5 m, deck 31.3 + crest 9.5, 128 stays)."),
   ```

   This drops `conf="verified"`; the geometry is `estimated`.
4. **NAV (l. ≈692):**

   ```python
   nav(37.5, None, "37.5 m above high water (channel width not published)", "https://vncnec.com.vn/vi/khanh-thanh-cau-cao-lanh-dong-thap/")
   ```

5. **Seed `add()` (l. ≈101):**
   - `total_length_m=2016`. The source value is 2,015.7 m (Cheng, VECC). Keep `width_m=24.5` and `lanes=4`: they are the card values, between the barriers.
   - `pylons=`: the same text as `pylons_vi`. The shape file wins anyway, but the seed currently says "120 m".
   - `cost="≈3,037 tỷ VND (package CW1B; USD 145 M)"`.
   - `investor="Cửu Long CIPM (Bộ GTVT); design JV Wilbur Smith Associates – WSP Finland – Yooshin; contractor CRBC – Vinaconex E&C"`.
   - Sources: add
     - `https://www.atlantis-press.com/article/125995104.pdf`
     - `https://vncnec.com.vn/vi/khanh-thanh-cau-cao-lanh-dong-thap/`
     - `https://tuoitre.vn/plo/hop-long-cau-cao-lanh-va-cau-vam-cong-post451582.html`
     - `https://vietnamnet.vn/khanh-thanh-cau-cao-lanh-cau-lon-thu-3-vuot-song-tien-453382.html`
     - `https://vecc.com.vn/project/cau-cao-lanh-qua-song-tien/?lang=en`
     - `https://vi.wikipedia.org/wiki/C%E1%BA%A7u_Cao_L%C3%A3nh`
     - `https://vtcnews.vn/thong-xe-cay-cau-lon-thu-2-o-mien-tay-d401815.html`
   - `notes`: "Main span 350 m in a 150 + 350 + 150 m stayed unit (semi-floating, no auxiliary piers). Bridge 2,015.7 m (Cheng 2023, VECC; plaque 2,027.7 m), route 7.8 km (CMDCP, Australian grant + ADB loan). Owner Cửu Long CIPM; design JV WSA – WSP Finland – Yooshin; built by CRBC – Vinaconex E&C. H pylons 123.4 m above the pile cap (press often 120 m), 128 white stays in two planes, Pi-section concrete girder 27.5 m (24.5 m between barriers, 4 + 2 lanes), clearance 37.5 m; 24 bored piles D2.5 m (85–120 m) per pylon. Road code from OpenStreetMap (CT.02 / Đường Hồ Chí Minh). Started 19/10/2013, closure 1/9/2017, opened 27/5/2018."
   - Images: optionally add `press("https://cdn2.tuoitre.vn/nld/2018/3/2/20180228113224-15199666084682048706659.jpg", "Người Lao Động", "https://tuoitre.vn/nld/thoi-su/ngam-cau-cao-lanh-bac-qua-song-tien-truoc-ngay-thong-xe-20180302121407657.htm", "on the deck axis")`. Check the `press()` helper's signature; licence unknown. Keep the Commons photo first.
6. **Round-15 assert block**, modelled on Mỹ Thuận 2:
   - Spans and piers:
     - `spans_m == [150, 350, 150]`;
     - `"auxiliary_piers_m" not in m`;
     - `b["span_arrangement"] == "150 + 350 + 150 m"`.
   - Heights:
     - `pylon_heights_m == [123.4, 123.4]` and `pylon_height_ref == "total"`;
     - `M3D["cau-cao-lanh"]["pylon_heights_m"] == [123.4, 123.4]`.
   - Deck:
     - `deck_elevation_m == 31.3`, `deck_crest_m == 9.5`, `deck_depth_m == 2.2`;
     - `deck_width_m == 27.5` and `b["width_m"] == 24.5`.
   - Stays:
     - `cables_per_side == 16`, `cable_planes == 2`, `cable_pattern == "semi_fan"`;
     - `main_stay_deck_m == [14, 169]` and `back_stay_deck_m == [14, 146]`;
     - `"stay_order" not in m` and `"colour_mode" not in m`;
     - `stay_colour == "white"`.
   - Legs:
     - `len(pc["legs"]) == 2`;
     - `[l["centerline"][-1] for l in pc["legs"]] == [[0, 88.4, -16.5], [0, 88.4, 16.5]]`;
     - `[l["centerline"][0] for l in pc["legs"]] == [[0, -28.83, -19.0], [0, -28.83, 19.0]]`;
     - every leg has a point `[0, 0, ±16.5]`.
   - Beams, cap and anchors:
     - `"crossbeams_y_m" not in pc`;
     - `len(pc["panels"]) == 2` and `pc["panels"][0]["top"][0][1] == 55.0`;
     - `pc["pile_cap"] == {"length_x_m": 18.5, "width_z_m": 49, "top_y_m": -28.83, "thickness_m": 5.35, "rounded_ends": False}`;
     - `[(z["leg"], z["y_from_m"], z["y_to_m"]) for z in pc["anchor_zone"]] == [(0, 57, 86), (1, 57, 86)]`.
   - Navigation: `b["nav_clearance"]["height_m"] == 37.5` and `"vncnec" in source`.
   - Text and notes:
     - `"123,4" in b["pylons"]` and `"123.4" in b["pylons_en"]`;
     - `"r15:" in m["notes"]`;
     - `"One Commons photo" not in m["notes"]`;
     - `"Colour: concrete" not in m["notes"]`;
     - `any("atlantis-press" in u for u in b["sources"])`.
7. **`src/lib/data.test.ts`:**
   - Line ≈810: the main_stay_deck_m opt-in list becomes `['cau-cao-lanh', 'cau-cat-lai', 'cau-cua-hoi', 'cau-my-thuan-2', 'cau-phuoc-an', 'cau-thuan-an', 'cau-tu-lien']`. It fails until updated (verified).
   - Add an `it('Cao Lãnh (round 15) …')` block mirroring item 6, plus engine checks:
     - `g.warnings` is `[]`;
     - `g.deckElevation` is 31.3;
     - `g.auxiliaryPiers` is `[]`;
     - `g.pylons.map(p => p.x)` is `[150, 500]`;
     - `g.deckY(150) ≈ 38.05` (±0.01);
     - `g.deckY(325) == 40.8`;
     - every `heightAboveDeck` is 88.4;
     - `Math.round(labelHeight)` is 126 (water to tip = 123.4 above the cap + cap 3 m);
     - every pylon has one cap;
     - 128 cables;
     - every main cable's `|deck x − pylon x|` is in [14, 169], every back cable's in [14, 146];
     - every cable `top` y − deckY(pylon) is in [57, 86].
8. Run:
   - `python3 scripts/gen_bridges.py data/bridges.json`
   - `npx vitest run --testTimeout 200000`
   - `npm run typecheck`
   - `npm run lint`

## 6. Text

See §4 (`pylons_vi`, `pylons_en`). The structure-type tag is unchanged (cable_stayed).

## 7. Engine gaps

None is needed for acceptance; the target uses only existing features. Two optional P2 nice-to-haves:

- **G20 (optional): explicit deck-anchor stations**, `back_stay_deck_list_m?: number[]` / `main_stay_deck_list_m?: number[]`.
  - Length equals the stay count on that side. Values are increasing metres from the pylon station, clamped like G11/G15.
  - When present it overrides the linear `*_stay_deck_m` spread. The pylon anchors still spread linearly by index j.
  - Cao Lãnh back side: `[14, 24.4, 34.8, 45.2, 55.6, 66, 76.4, 86.8, 97.2, 107.6, 118, 128.4, 133.5, 138, 141.5, 146]` (the 10.4 m segments plus three bunched over the anchor pier).
  - Validation: numbers, strictly increasing, correct length, otherwise a warning and fallback to linear.
  - Default absent, so nothing else changes.
- **Deck profile with straight grades** (`deck_grade_pct` + `deck_crest_curve_m`): constant grades from the unit ends meeting in a parabolic curve of the given length at mid-unit, instead of the full-length parabola. Cao Lãnh: ≈2.9–4 % and ≈120 m. This would move ≈1.4 m of rise from the side spans into the main span. It is invisible at card scale, so it is low priority.

## 8. Acceptance criteria

Render on your own server (`npx vite --host 127.0.0.1 --port <p> --strictPort`, then `--url`). There must be **no warnings** for this bridge: no navigation raise, no clamps.

1. **`--az 35 --el -3 --target pylon0`** (matches `commons.jpg`, `clhwork/cmp.png` row 1). Check:
   - two separate vertical legs, with free flat tips well above a single upper beam at ≈0.6 of the above-deck height;
   - the legs visibly splay outward below the deck down to a long, low rectangular cap just above the water;
   - a deep lower beam directly under the girder;
   - white stays meeting the legs only above the upper beam.
2. **`front`** (matches `front_zoom.png`, row 2). Check:
   - legs vertical above the deck, with inner faces just outside the deck edges and not overlapping them;
   - the upper beam top at 0.60–0.66 of the deck-to-tip height, with a **curved haunch** at both ends of its soffit (not a square bar);
   - two vertical stay planes.
3. **`--az 0 --el 0 --target unit`** (matches Cheng Fig. 1, row 3). Check:
   - pylon above the deck : main span = 0.25 (0.23–0.27);
   - deck to cap at the pylon : pylon above the deck = 0.39 (0.35–0.43);
   - deck visibly rising ≈9–10 m from the ends to mid-span;
   - no auxiliary piers;
   - a ≈10 m gap between the main fans at mid-span;
   - back fans reaching to within ≈4 m of the anchor piers;
   - 16 stays per side per plane.
4. **`side`, `three_quarter`, `top`, `foot`.** No geometry poking through the deck, the legs or the cap. In `foot`: rectangular caps ≈18.5 × 49 m with both legs inside them.
5. **Data checks** (`data/bridges.json`):
   - `pylon_heights_m` [123.4, 123.4] total;
   - `deck_width_m` 27.5; `width_m` 24.5;
   - `deck_elevation_m` 31.3, `deck_crest_m` 9.5, `deck_depth_m` 2.2;
   - `cables_per_side` 16, `main_stay_deck_m` [14, 169], `back_stay_deck_m` [14, 146];
   - `stay_colour` "white";
   - no `crossbeams_y_m`, 2 panels;
   - the label rounds to 126;
   - `nav_clearance.height_m` 37.5;
   - the notes start with "r15:" and contain no "Colour: concrete";
   - `total_length_m` 2016.
6. `npx vitest run`, `npm run typecheck` and `npm run lint` pass. Every other bridge is unchanged: only `G15_OK` and its test list changed.

## 9. Sources

- **Lei Cheng (2023)**, "Structural Analysis and Alignment Control for symmetrical Double-Cantilever Casting Concrete Cable-Stayed Bridge", ICSSCER 2023, Atlantis Highlights in Engineering 24, doi:10.2991/978-94-6463-312-2_20: https://www.atlantis-press.com/article/125995104.pdf. It gives:
  - 150 + 350 + 150 m, semi-floating, double pylon and double plane;
  - Π section 27.5 m × 2.2 m;
  - H pylon 123.4 m "with two beams", 33 lifts;
  - 16 pairs of cables per side, 128 in total;
  - 24 × Φ2.5 m piles;
  - 10.4 m segments; 6 m mid-span closure;
  - 4 % bidirectional grade;
  - Fig. 1 general layout and Fig. 2 section.
- Vinaconex E&C, opening (27/5/2018): https://vncnec.com.vn/vi/khanh-thanh-cau-cao-lanh-dong-thap/. "cầu dây văng hai mặt phẳng dây, nhịp chính dài 350m, chiều cao thông thuyền 37,5m, trụ tháp chính hình chữ H cao 123,4m"; solid anchor piers with PT; piles D2.5 m, 85–120 m; balanced-cantilever girder; CW1B by CRBC – Vinaconex E&C, 3,037 tỷ.
- Tuổi Trẻ / PLO, closure 9/2017: https://tuoitre.vn/plo/hop-long-cau-cao-lanh-va-cau-vam-cong-post451582.html. 2 × 150 m side spans, 350 m, 123.4 m, 37.5 m, 24.5 m, 4 + 2 lanes, USD 145 M.
- VietNamNet, opening: https://vietnamnet.vn/khanh-thanh-cau-cao-lanh-cau-lon-thu-3-vuot-song-tien-453382.html (H 123.4 m, two planes, 37.5 m).
- vi-wiki: https://vi.wikipedia.org/wiki/C%E1%BA%A7u_Cao_L%C3%A3nh (2,015 m, 24.5 m, 123 m, dates). en-wiki: https://en.wikipedia.org/wiki/Cao_L%C3%A3nh_Bridge (design JV WSA – WSP Finland – Yooshin; CRBC + Vinaconex E&C; 37.5 m; semi-fan; 120 m).
- VECC: https://vecc.com.vn/project/cau-cao-lanh-qua-song-tien/?lang=en (2,015.7 m, 120 m, 24.5 m; VECC designed the approaches).
- Photos:
  - Commons "Cầu Cao Lãnh.jpg" (Bùi Thụy Đào Nguyên, CC BY-SA 4.0);
  - NLĐ via Tuổi Trẻ 2/3/2018: https://tuoitre.vn/nld/thoi-su/ngam-cau-cao-lanh-bac-qua-song-tien-truoc-ngay-thong-xe-20180302121407657.htm (13 photos, incl. the deck-axis view and the plaque);
  - Tuổi Trẻ 25/5/2018: https://tuoitre.vn/tu-27-5-xe-bon-bon-qua-cau-cao-lanh-20180525094216867.htm;
  - VnExpress 26/5/2018: https://vnexpress.net/cau-cao-lanh-bac-qua-song-tien-truoc-ngay-thong-xe-3754864.html (drone elevation; full-size images refused automated download).
- **Not found:**
  - DFAT inception report details (not fetched);
  - Structurae and mageba (HTTP 403);
  - absolute levels (cap top, deck, high water);
  - pylon section dimensions (all [P] ±15 %);
  - cap plan dimensions across the river (49 m is [E] from 24 piles in 3 × 8; Commons is consistent);
  - the design high-water level (the cap top at +3 m is [P] at photo time).
