# 3D model review: round 17, Cầu Trần Thị Lý (`cau-tran-thi-ly`): back stays anchored in the ground on the west bank, 2026-11-29

The user sent a new photo, which overrides earlier sources: `scratchpad/ref/ttl/user-aerial-back-anchorage.png`. It is a drone view from above the west approach, looking east along the deck toward the mast.

**Verdict: the user is right, and my round-7 and round-16 anchorage was wrong.**

The 2 × 15 back stays do **not** anchor on the deck edges 181–195 m behind the pylon. From the mast they splay outward past the deck edges and run down to **anchor rows on the ground of the west bank**:
- **Along the bridge:** about **50–70 m west of abutment S1** (250–270 m behind the pylon), beside the approach road.
- **Across:** each row runs diagonally outward, from about **±18.5 m** (just outside the road edge) at its pylon-side end to about **±35 m** at its far end.
- **Height:** at ground level, about **3–4 m above water**.

Two things from round 16 still hold:
- **Crossed pairing.** The highest mast anchor pairs with the inner, nearer ground anchor, and the lowest with the outer, farther one. This is round 16's "reversed" order, and it still gives the string-art waist in the deck-level photo.
- **Main span.** The 33 main-span stays stay white and nested, in one central plane.

The **stay colour is orange** in the aerial and in other recent photos; it was red in the 2013–14 photos.

The engine cannot anchor stays off the deck, so this needs a new feature: **G22 `back_stay_ground`**. No client-confirmed value is involved.

## 1. Evidence and how the anchorage was derived

### Images

These are in scratchpad `ref/ttl/`, re-downloaded where needed:
- `user-aerial-back-anchorage.png` (crops `a_bottom.png`, `a_mid.png`, `a_mast.png`)
- `user-twisted-back-stays.png`
- `c1/c3/c6/c7.jpg` and their crops `c6_end.jpg`, `c7_right.jpg`, `c7_left.jpg`
- `s1.png` (night aerial from the SW, crop `s1_end.png`) and `s4_drone.jpg`
- `vecc_elevation.jpg`

### What each image shows

| Source | What it shows |
|---|---|
| **User aerial** (wins) | Left (north) and right (south) bundles of 15 orange stays each splay outward from the mast. In the bottom third of the frame they are **entirely outside the deck edges**: at the bottom row the left bundle is at x 602–752 px and the right at 1050–1224 px, against a deck at 768–1050 px. They pass over the landscaped plazas on both sides of the road and are still above ground at the bottom edge of the frame, so the anchors lie **west of the frame**. The stays are evenly spaced and diverge downward. They do not converge onto the deck. |
| `c7_right` / `c7_left` (deck level on the west approach, 2018) | The stays pass **outside and below** the sidewalk railings and continue down to ground level beside the road. They do not end at the deck edge. |
| `c6_end` (ground level, SW) | The near plane ends at a **white concrete structure at ground level beside the bridge end**, next to the pedestrian stairs. This is likely the anchor plinth, well below the deck. |
| `s1_end` (night aerial, SW) | The far plane converges to a tip just **outside the far deck edge** near the west end. The near plane runs down **past the near railing** toward the ground. |
| User deck-level photo (round 16) | String-art envelope with a crossing waist. The prototype reproduces it with the new anchorage **when the eye stands west of the anchors**: `r17/cau-tran-thi-ly-eye--90_7_0.png`. The photographer stands at the foot of the median stairs on the approach. |
| VECC elevation (640 px) | Draws the back bundle converging near S1 at deck level. **It contradicts the photos**, and is probably schematic: at ≈1 px/m, a ground anchor 50–70 m beyond S1 and 18–35 m off-axis would fall off the left edge of the drawing. Superseded. |
| ITST: "30 dây nhịp dẫn neo từ trụ tháp xuống dầm chính và mố" ("30 back stays anchored from the pylon down to the main girder and the abutment") | It mentions anchoring to the "mố" (abutment or anchor block), which matches ground anchor blocks at the west end. "Dầm chính" (main girder) is not borne out by the photos. Superseded. |

### Quantitative fit

Scripts are in `scratchpad/tools/`: `cam.py`, `cam2.py`, `fit*.py`.

**Camera.** I solved the aerial camera from:
- the mast tip (171.5, 145, 0) at pixel (828, 105);
- the deck centre and edges at the mast base (row 690: x 745 / 825 / 905);
- the deck centre and edges at the bottom row (row 1120: x 768 / 909 / 1050);
- the sea horizon (y 385) and the axis vanishing point (x ≈ 795).

Result: eye at station (−225, 85.6, −13), yaw 7.2°, pitch 5.9° down, f ≈ 1754 px (vertical FOV 35.6°). The bottom of the frame is at station ≈ −38.

**Stays.** I then traced the orange stays at rows 800, 900, 1000 and 1120 (pixel colour mask, 12–15 lines per side per row). For each candidate anchor line I fitted the outer, inner and median stay positions per row, with 15 stays per plane and mast anchors 68–126 m.

| Candidate | Cost (Σ px²) |
|---|---|
| Round-16 data (deck edges, stations 5–19, z ±17.25, y 11) | **441,460** (rejected) |
| Ground row (−20…−40, z 18→32) | 115,562 |
| Ground row (−30…−50, z 18→30) | 16,638 |
| **Ground row from (−50, ±17.5) to (−70, ±36), y 3, crossed pairing** | **1,389** (RMS ≈ 7.6 px, best) |
| Same row, normal pairing | 6,207 |
| Outer z 40 / 44 / 50 | 14,101 / 42,753 / 115,619 |
| Inner z 15 | 8,376 |

**How well each value is determined:**

| Value | Result | Confidence |
|---|---|---|
| Lateral offsets | Inner ≈ 17.5–19 m, outer ≈ 35 ± 2 m | Good |
| Inner end along the bridge | ≈ 50 m west of S1 | ±10–15 m |
| Outer end along the bridge | −58 to −82 m all fit | Weakly determined; 20 m is a choice |
| Height | 3 m fits better than 6 m (ground / plaza) | Fair |
| Pairing | Crossed beats normal | Medium |

**Shore and mast position.** In the aerial, the plaza (west bank) borders the deck to about station 30 (south) and 55 (north). The pylon footing stands in the river close to the west shore. This is consistent with `bank_into_unit_m` [55, 0] from round 16, which stays.

**Main-span stays.** White, in one central plane on the mast centreline (`a_mast.png`), nested as before. Unchanged.

## 2. Engine gap: G22 `back_stay_ground` (P0)

Rename it if G22 is taken by the time you merge.

### Schema (`Model3D`)

```ts
back_stay_ground?: {
  from: [number, number, number]; // [d, z, y] ground anchor of the stay with t = 0 (the one nearest the pylon)
  to:   [number, number, number]; // [d, z, y] ground anchor of the stay with t = 1
  //   d: metres from the pylon station toward the unit end (may exceed the distance to the end: anchors beyond the
  //      abutment, on the bank); z: lateral offset from the centreline, ≥ 0, mirrored per plane (plane 0 → −z,
  //      plane 1 → +z; with a single back plane z is used as given, sign included); y: anchor height above WATER
  //      (same frame as deck_elevation_m), ≥ 0.
  plinth?: { width_m: number; height_m: number }; // optional anchor plinth drawn along each anchor row (concrete)
};
```

### Semantics (cable loop, back sides only)

- **Where each anchor lands.** For back stay j with deck parameter t = j / (n − 1), the far end is the linear interpolation `from + (to − from)·t`, placed at `[p.x + side·d, y, sign·z]` instead of `[x, E, deckZ]`.
- **Pairing.** The pylon anchor is chosen exactly as today, through `tp` (G19/G20). With `back_stay_order: "reversed"`, t = 0 (`from`) gets the **highest** mast anchor.
- **Built-deck check.** Skip `onBuiltDeck` for ground anchors.
- **Counts and planes.** `back_stay_count` (G11) and `back_stay_planes` (G3) apply unchanged.
- **Mast-face offsets.** Pylon-side z offsets (G8 zones or split faces) are unchanged.
- **Conflict with `back_stay_deck_m`.** When both are set, `back_stay_ground` wins and the engine pushes the warning `back_stay_deck_m ignored (back_stay_ground)`. Data should not set both.
- **Harp.** Ignored, with the warning `back_stay_ground ignored for harp stays`.
- **Main sides.** Unaffected.
- **Colours.** Ground-anchored stays keep `back = true`, so `back_stay_colour` applies.
- **Plinth.** When `plinth` is set, draw per plane one box (concrete, like the pile caps):
  - from the `from` anchor to the `to` anchor in plan;
  - width `width_m`, top at the anchor y, bottom at y − `height_m`;
  - yawed to the row direction;
  - mapped through the plan/curve transform like the banks.
- **Framing.** Include the ground anchors (and plinths) in the bounds used for the home / `unit` camera fit and the pan box, so `--target unit` shows the anchors.
- **Banks.** Anchors beyond the unit end sit on the start or end bank box. If an anchor has `y < bankH` while its d is beyond the unit end, push a warning `back_stay_ground below bank top`. No auto-fix. `bank_into_unit_m` (G21) is unchanged.

### Validation (`validate.ts`)

- `from` and `to` are 3-tuples of finite numbers, with d > 0, z ≥ 0 and y ≥ 0.
- `plinth`, if present, has `width_m` > 0 and `height_m` > 0.
- Add the key to the `data.test.ts` allowed-key list and to `docs/data-schema.md`.
- Add one line in `docs/design-3d.md` (stays section).
- Generator opt-in: `assert b["id"] == "cau-tran-thi-ly" or "back_stay_ground" not in m`.

### Tests (`bridge3d.test.ts`)

1. **TTL-like model.** Spans [200, 230], custom mast, `back_stay_planes` 2, `back_stay_count` 15, `back_stay_order` "reversed", `back_stay_ground` {from [250, 18.5, 4], to [270, 35, 4]}. Expect:
   - 30 back cables, all with far ends at y = 4.
   - Plane 0 at z ∈ [−35, −18.5] and plane 1 at z ∈ [18.5, 35].
   - Stations from −50 (j = 0) to −70 (j = 14), linear.
   - The j = 0 cable's top at E + 126 (highest), and j = 14 at E + 68.
   - The 33 main cables unchanged, byte-equal to the model without the key.
2. **Normal order.** j = 0 has the lowest top.
3. **Both ranges set.** With `back_stay_deck_m` also set, the ground anchors are used and the warning is pushed.
4. **Harp.** Warning, and deck anchors as before.
5. **Plinth.** Two boxes, 3 × 1.5 m cross-section, their long axis from `from` to `to`.
6. **Unset.** Output JSON-identical to before.
7. **Validation.** Negative z, NaN or a missing tuple each fail.

### Dev tooling

No change; use the round-16 `--eye/--look/--fov/--size`.

SwiftShader drops any line with a vertex behind the eye (round 16 P2). Acceptance cameras must therefore keep the anchors in front of the eye, or behind it only for the frame-exit check. The deck-level camera below stands west of the anchors for this reason.

## 3. Target data

Change both `research/shapes/cau-tran-thi-ly.json` → `model3d` and the `REVIEW_R1` / `TTL_PYLON` copy, kept in sync.

```json
"back_stay_ground": {"from": [250, 18.5, 4], "to": [270, 35, 4], "plinth": {"width_m": 3, "height_m": 1.5}},
"back_stay_colour": "orange",
"back_stay_order": "reversed",
"back_stay_count": 15,
"bank_into_unit_m": [55, 0]
```

- **Remove** `back_stay_deck_m` [181, 195], which is superseded.
- **Keep everything else:** the anchor zones (back 68–126, main 48–126), `cables_per_side` 33, `back_stay_planes` 2, the mast, pier, cap and deck, and white main stays.
- **Why these values.**
  - Inner z is 18.5, not the fitted 17.5, so the stays clear the approach road edge (±17.25).
  - y = 4 is the engine bank top. The photos suggest a plinth top about 3–4 m above water.
- **`pylon_custom.description`.** Replace the round-16 sentence with: "Back stays: two planes of 15 orange stays leave the mast faces (68–126 m), splay outward past the deck edges and anchor in the ground of the west bank beside the approach road, in two diagonal rows from ≈18.5 m off the centreline ≈50 m west of abutment S1 to ≈35 m off ≈70 m west of S1 (250–270 m behind the pylon); crossed pairing (highest mast anchor ↔ inner, nearer ground anchor) gives each warped plane a waist."
- **`pylons` / `pylons_en`.**
  - VI: "…30 dây neo sau màu cam (2 mặt phẳng xoắn, dây đan chéo) choãi ra ngoài mép cầu, neo xuống đất ở bờ Tây hai bên đường dẫn, cách mố S1 ≈50–70 m"
  - EN: "…30 orange back stays in two twisted planes of crossed stays, splaying past the deck edges to ground anchors on the west bank on both sides of the approach road, ≈50–70 m beyond abutment S1"
- **`notes`.** Add: "round 17: back stays anchor in the ground on the west bank (G22 back_stay_ground), fitted to the user's aerial photo (RMS ≈8 px; inner row end ±10–15 m along the bridge, lateral ±2 m); supersedes the round-7 deck anchorage 181–195 m read off the 640-px VECC elevation; stays orange (recent photos; red in 2013–14 photos)."
- **`reference_images`.** Note the user-supplied aerial.

## 4. Acceptance criteria (I will re-render in your worktree)

Prototype frames are in `scratchpad/r17/`, from a scratch copy of the repo patched with G22 (`scratchpad/proto17`, served on :5903, now stopped).

| Camera | Command | Compare with | Prototype frame |
|---|---|---|---|
| **A. Aerial** | `--eye -225,85.6,-13 --look 71,54.6,24 --fov 35.6 --size 1600x900` | `user-aerial-back-anchorage.png` | `r17/cau-tran-thi-ly-eye--225_85.6_-13.png` |
| **B. Deck-level, west of the anchors** | `--eye -90,7,0 --look 200,77.7,0 --fov 45.6 --size 1200x600` | `user-twisted-back-stays.png` | `r17/cau-tran-thi-ly-eye--90_7_0.png` |
| **C.** | `--az 0 --el 0 --target unit` | VECC | — |
| **D.** | `--az 210 --el 14 --target unit` | c1 | — |
| **E.** | `--views side,three_quarter,foot` | — | — |

1. **A: aerial.**
   - Two orange bundles of 15 splay outward from the mast.
   - In the lower third of the frame both bundles lie **outside the deck edges**.
   - They leave the bottom edge at ≈ 0.29–0.38 (left) and ≈ 0.53–0.63 (right) of the frame width, with the deck at ≈ 0.38–0.53.
   - No stay lands on the deck.
   - The stays are evenly spaced and diverge toward the bottom.
   - Mast top at ≈ 10 % of the height, mast base at ≈ 61 %.
2. **B: deck-level.** Both planes show the concave string-art envelope with a crossing waist. The stays come down to ground anchors left and right of the road, ahead of the eye.
3. **C and D: elevation and north oblique.**
   - The orange stays run past S1 and land on the bank 50–70 m west of S1, at ground level, on visible plinths.
   - The `unit` framing includes them.
   - The main fan is unchanged.
   - The bank extends 55 m into the unit.
4. **Counts and colours.**
   - 33 white main stays in one central plane.
   - 2 × 15 orange back stays with crossed pairing.
   - No back stay touches the deck.
5. **Code.**
   - G22 is in the types, the engine, `validate.ts`, the docs, the key list and the generator opt-in.
   - The tests in §2 are present.
   - Every other bridge's output is unchanged.
   - `npm test`, typecheck, lint and build pass, and the generator runs clean.
