# 3D model review: round 16, Cầu Trần Thị Lý (`cau-tran-thi-ly`): twisted back stays anchored on the bank, 2026-11-29

User: *"Tran Thi Ly bridge cables are also twisted and connected to anchor on the banks."* Reference: `scratchpad/ref/ttl/user-twisted-back-stays.png`, a deck-level photo looking along the axis from the west end (median stairs in the foreground) toward the mast.

**Verdict: the user is right.**

- **What is wrong.** The 2 × 15 red back stays are paired in the wrong order.
  - On each back plane, the stay anchored **highest on the mast lands nearest the pylon** on the deck. The stay anchored **lowest on the mast lands farthest away, at abutment S1**.
  - So every back stay crosses the others. This gives the "string-art" curved envelope with a waist in the user photo, and the bow-tie neck just above the deck in the north-side photos.
- **Main span unchanged.** The 33 white main-span stays are normal, nested and not crossed.
- **Anchorage positions unchanged.** These stay as in round 7: the two deck edges (±17.25 m), 181–195 m behind the pylon (5–19 m from S1), with mast anchors 68–126 m. That deck end lies **on the west bank**: the river shoreline is ≈ 55 m east of S1 (OSM).
- **What the model draws wrong.**
  - The stays are nested, not crossed. This is the default order, and G19 `stay_order` cannot be used because it would also cross the main stays.
  - The whole back side, including the anchorage, stands over water.

No client-confirmed value is involved.

## 1. Evidence

Images are in scratchpad `ref/ttl/` (re-downloaded):
- `c1.jpg`, `c3.jpg`, `c6.jpg`, `c7.jpg`: Commons
- `vecc_elevation.jpg`: the VECC general elevation
- `user-twisted-back-stays.png` (crops `u_left.png`, `u_mast.png`)

The prototype renders are in scratchpad `r16/`:
- `A-*`: current data, normal pairing
- `B-*`: back pairing reversed
- `C-*` / `D-*`: reversed, with a wider deck range
- `E-*`: reversed plus the bank inside the unit

The prototype is a scratch copy of the repo (`scratchpad/proto`, engine patched, served on :5901). The project was not edited.

| Question | Finding | Conf | Basis |
|---|---|---|---|
| (1) Pairing on the back side | **Reversed (crossed).** Within each back plane, the lowest pylon anchor (68 m) goes to the deck anchor **farthest** from the pylon (195 m, 5 m from S1). The highest (126 m) goes to the **nearest** (181 m, 19 m from S1). | **High** | **User photo.** Both back planes show a concave string-art envelope with a crossing waist part-way down (left waist at ≈ 29 % across, 56 % down the frame). Only the reversed prototype (`B-u8`) reproduces it; the normal one (`A-user`) draws two nested straight fans with no crossing. **c1 / c3 (north side).** The red bundle narrows into a neck a little above the deck, then flares into a short triangle ("fin") at the deck end. `B-c1` / `B-c3` reproduce the neck and fin; `A-c1` / `A-c3` show a plain wedge. **c6 (south-west).** The two planes read as twisted ribbons crossing each other. |
| Twist | Each back plane runs from the mast face (z ≈ ±2 m, spread vertically over 58 m) to a deck edge (z = ±17.25 m, spread along the bridge). These two anchor lines are skew, so each plane is a **warped ruled surface** (hyperbolic paraboloid). This is the "xoắn" (twist) the press describes: "mặt phẳng dây phía Tây được bố trí xoắn và rẽ ra hai nhánh" (the west stay plane is twisted and splits into two branches). The engine already draws the twist; only the pairing was wrong, and the reversed pairing makes the twist read strongly. | High | danang.gov.vn, Soha, ITST; renders |
| (2) Where they anchor | **On the deck edges at the west end** of the girder, over abutment S1 on the west bank. Deck anchors span **5–19 m from S1** (181–195 m behind the pylon) at z = ±17.25 m, outside the sidewalk railings (user photo, c7). No separate anchor block or ground anchors were found. ITST: "30 dây nhịp dẫn neo từ trụ tháp xuống dầm chính và mố" (anchored down to the main girder and the abutment). The VECC elevation shows the bundle reaching the deck just east of S1. **A wider deck range does not fit:** `C` (165–195) and `D` (150–195) give a long flare that the photos do not show. **Keep `back_stay_deck_m: [181, 195]`.** | High (position) / Medium (exact range ±5 m) | VECC drawing (7.5 px/m crop), ITST, c1 / c3 / c6, renders B vs C/D |
| "On the banks" | The west shoreline is ≈ **55 m from S1** (OSM river polygon: 58 m from the west end of the OSM bridge way). S1, S2 and the whole anchorage are **on land**; S3–S5 stand in the river (S5's footing is in water in c3). The model starts the water at S1, so the anchorage appears to stand over the river. | Medium (±15 m) | OSM relation 1891359 vs way 160628034/295390015; c6 (west end on land beside a canal); c3 |
| (3) Main-span stays | **Normal, not crossed.** The lowest main stays (≈ 48–55 m up the mast) land nearest the pylon (≈ 20 m); the top ones land near S6. | High | c3_mast, VECC drawing |
| Mast anchor range | Unchanged: back 68–126 m, main 48–126 m. In the user photo the lowest back anchor *appears* lower (≈ 40 m), but the photographer stands below deck level at the foot of the median stairs, so this is not a measurement. c3 and VECC both give ≈ 67–70 m. | Medium | c3, VECC |

## 2. Engine gaps

These names follow the last number used in the repo (G20). Renumber them if they are taken by the time you merge.

### G21 `back_stay_order?: "normal" | "reversed"`: per-side stay order (P0)

G19 `stay_order` applies to every side. Trần Thị Lý needs crossed back stays with normal main stays.

- **Schema (`Model3D`).** Add `back_stay_order?: "normal" | "reversed"`. On back sides (`isBackSide`), it overrides `stay_order`; main sides keep `stay_order` (default `"normal"`). Unset means back sides follow `stay_order`, so behaviour is unchanged for every existing bridge, including Tứ Liên.
- **Engine.** In the cable loop, replace the single `reversed` with a per-side value:

  ```ts
  const rev = back && m.back_stay_order ? m.back_stay_order === 'reversed' : reversed;
  const tp = rev ? 1 - t : t;
  ```

  Keep `j` and `t` as the deck index for staging and thinning.
  - Harp sides ignore it and push a warning (`back_stay_order ignored for harp stays`), as G19 does.
  - Deck and pylon anchor positions are unchanged; only the pairing flips.
  - It works with `back_stay_deck_m` (G11), with `back_stay_planes` 2 (G3), with per-side zones (G8), and with built-in and custom pylons.
- **Validation.** In `validate.ts`, `back_stay_order` must be undefined, `"normal"` or `"reversed"`. Add it to the `data.test.ts` allowed-key list and to `docs/data-schema.md`.
- **Generator.** Make it opt-in like G19: `assert b["id"] == "cau-tran-thi-ly" or "back_stay_order" not in m`.
- **Tests (`bridge3d.test.ts`).**
  - The TTL-like model (spans [200, 230], custom mast, `back_stay_planes` 2, `back_stay_count` 15, `back_stay_deck_m` [181, 195], `back_stay_order` "reversed") gives:
    - On each back plane, the cable with the smallest |deck x − pylon x| has the **highest** top y (≈ E + 126) and the farthest the lowest (≈ E + 68).
    - Every pair of back stays in a plane crosses when projected on the elevation (x–y). Equivalently, the top-y order is the reverse of the distance order.
    - Main-side cables stay normal: the nearest deck anchor has the lowest top.
  - With `stay_order: "reversed"` and `back_stay_order: "normal"`, the main side is crossed and the back side nested.
  - Unset gives output identical to before. Snapshot the Tứ Liên cables: unchanged.
  - Harp gives a warning and the normal pairing.
- **Docs.** In `docs/design-3d.md` / the stays section, add one line: "back_stay_order overrides stay_order on back sides (Trần Thị Lý: crossed red back stays, nested main stays)".

### G22 `bank_into_unit_m?: [number, number]`: land inside the stayed unit (P1)

Today the two bank slabs always start at the unit ends (station 0 and `totalLength`). Trần Thị Lý's back spans S1–S2 and the stay anchorage are on the west bank.

- **Schema.** `bank_into_unit_m?: [number, number]`: how far the start bank and the end bank extend **into** the unit, in metres from station 0 and from `totalLength` respectively. Both are ≥ 0; the default is [0, 0].
- **Engine (`banks` in `buildBridgeGeometry`).**
  - Start bank box: x from `−bankL` to `+b0`.
  - End bank box: from `totalLength − b1` to `totalLength + bankL`.
  - Same height (`bankH`), width (3W) and plan/curve mapping as today. Prototype:

    ```ts
    mapBox({ c: [(-bankL + b0) / 2, bankH / 2, 0], s: [bankL + b0, bankH, 3 * W] })
    ```

    and the mirror of it for the end bank.
  - Clamp each value so the bank stops ≥ 15 m short of the nearest pylon station; warn `bank_into_unit_m clamped` if it was clamped.
  - Piers and aux piers that stand on the bank keep their current geometry (they simply start below the bank top).
  - Pile caps are unaffected.
- **Validation.** Two finite numbers ≥ 0. Add the key to the allowed-key list and the docs. Generator opt-in for `cau-tran-thi-ly`.
- **Tests.**
  - TTL with [55, 0]: the start bank's x-extent is [−bankL, 55] and the end bank is unchanged.
  - A value that would reach the pylon (e.g. [195, 0]) is clamped to `pylon x − 15` and gives a warning.
  - Default output is identical.

### Dev tooling (P1, needed for acceptance): eye / look camera in `render_views.mjs`

The user photo is taken from **on the deck**, which `--az/--el/--target` cannot place.

- **Arguments.** Add `--eye x,y,z --look x,y,z [--fov deg]` in station coordinates: x along the unit from its start, y above water, z across. `devViews.setView` accepts `{ eye, look, fov }` and calls `place(W(g, ...eye), W(g, ...look), fov ?? 60)`. The prototype is in `scratchpad/proto/src/three/devViews.ts`.
- **Output name.** `<id>-eye-<x>_<y>_<z>.png`.
- **Viewport.** Add `--size WxH` (default 1200x800), because the user photo is 2:1.

### Observed while prototyping (P2, investigate only)

With the eye/look camera at eye x = 20 or 30 (west of **all** back-stay deck anchors, so every back stay crosses the camera plane), the stay lines vanished completely in headless SwiftShader. At eye x = 8 they draw fine (`B-u20.png`, `B-u30.png` vs `B-u8.png`). This may be SwiftShader line clipping, or a culling issue with `LineSegments`.
- Check it in a real browser by orbiting close to the west end.
- If it reproduces there, set `frustumCulled = false` on the cable `LineSegments`, or split stays at the near plane.
- It does not block this round.

## 3. Target data

Add the following to `REVIEW_R1["cau-tran-thi-ly"]["set"]` and to `research/shapes/cau-tran-thi-ly.json` → `model3d`. Keep them in sync, as in round 7.

```json
"back_stay_order": "reversed",
"bank_into_unit_m": [55, 0]
```

Leave unchanged:
- `back_stay_deck_m` [181, 195], `back_stay_count` 15, `cables_per_side` 33
- the anchor zones (main 48–126, back 68–126)
- `back_stay_planes` 2
- `stay_order`: unset. The main stays stay normal.

Text updates:
- **`pylon_custom.description`.** Append: "Back stays are crossed: in each back plane the highest mast anchor goes to the deck anchor nearest the pylon and the lowest to the one at S1, so each warped plane shows a waist (string-art envelope) and a short flared fin at the deck end; the anchorage (5–19 m from S1) is on the west bank."
- **`notes`.** Add "round 16: back stays crossed (G21 back_stay_order), anchorage on the west bank (G22 bank_into_unit_m 55, shoreline ≈55 m from S1 per OSM); evidence: user deck-level photo, Commons c1/c3/c6."
- **`pylons` / `pylons_en`.**
  - VI: "…30 dây neo sau màu đỏ (2 mặt phẳng xoắn, dây đan chéo) neo vào đầu dầm trên bờ Tây (mố S1)"
  - EN: "…30 red back stays in two twisted planes of crossed stays, anchored at the girder end on the west bank (abutment S1)"
- **`reference_images`.** Add the Commons file "Cầu Trần Thị Lý.jpeg" (deck-level view) and note the user-supplied photo.

## 4. Acceptance criteria (I will re-render in your worktree)

Cameras:
- `--views side,three_quarter,front,foot`
- **User photo:** `--eye 8,12.7,0 --look 200,80.7,0 --fov 61 --size 1200x600`, compared with `user-twisted-back-stays.png`
- `--az 200 --el 3 --target unit`: compare c3
- `--az 210 --el 14 --target unit`: compare c1
- `--az 0 --el 0 --target unit`: compare the VECC elevation

Expected prototype frames: `scratchpad/r16/E-u8.png` (≡ B-u8), `E-c3.png`, `E-c1.png`, `E-elev.png`.

1. **User-photo camera.**
   - Both red back planes show a **concave string-art envelope with a crossing waist**: the left waist sits at ≈ 25–30 % of the frame width and ≈ 45–55 % of the height. The stays leave the mast spread over its upper half and leave the frame at the sides.
   - The mast top is at ≈ 19 % of the height; the horizon at ≈ 80 %.
   - With `back_stay_order` removed, the same camera must show the old nested fans. This is the regression check.
2. **North views (az 200 / 210).**
   - The red bundle narrows into a **neck a few metres above the deck** and then flares into a **short fin** over the last ≈ 15 m at S1.
   - No long flare.
   - The white main fan is unchanged, nested and not crossed.
3. **Elevation (az 0 el 0).**
   - The red stays cross near the S1 end.
   - The main stays are identical to before.
   - **Land (bank slab) runs under the deck from S1 to ≈ 55 m**, past S2 (50 m), so the anchorage stands on the bank. S3, S4 and the pylon footing stand in water.
4. **Counts and geometry unchanged.**
   - 33 white main stays and 2 × 15 red back stays.
   - Deck anchors at ±17.25 m between stations 5 and 19.
   - Mast anchors 68–126 m (back) and 48–126 m (main).
   - The mast, pier, cap, deck and colours are as in round 7.
5. **Code and data.**
   - G21 and G22 are in the types, the engine, `validate.ts`, docs, the `data.test.ts` key list and the generator opt-in asserts.
   - The unit tests in §2 are present.
   - The eye/look/size options are in `render_views.mjs` and documented in `scripts/README.md`.
   - Tứ Liên's output is unchanged.
   - `npm test`, typecheck, lint and build pass, and the generator runs clean.
