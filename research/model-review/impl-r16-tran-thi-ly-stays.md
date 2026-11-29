# Implementation: round 16, Cầu Trần Thị Lý (`cau-tran-thi-ly`): crossed back stays, anchorage on the west bank, 2026-11-29

This implements the brief `brief-r16-tran-thi-ly-stays.md`.

**Numbering.** The brief calls the new features G21 and G22, but the last number used is G19 (`stay_order`). They are numbered **G20** (`back_stay_order`) and **G21** (`bank_into_unit_m`) here, in the code, docs, data notes and generator asserts.

## Engine

### G20 `model3d.back_stay_order?: "normal" | "reversed"` (P0)

- **What it does.** On back sides it overrides `stay_order`; main sides keep `stay_order`.
- **Code (`bridge3d.ts`).** A per-run `backReversed` is computed next to G19's `reversed`, and the cable loop uses `(back ? backReversed : reversed) ? 1 − t : t`.
  - `backReversed` is `m.back_stay_order === 'reversed'` if the field is set, otherwise it equals `reversed`.
  - `j` and `t` remain the deck index, so staging and thinning are unchanged.
  - Deck and pylon anchor positions are unchanged; only the pairing flips.
- **Harp.** When the field is set, harp sides ignore it and push the warning `back_stay_order ignored for harp stays`.
- **Unset.** The output is byte-identical to before.
- **Also updated.** Types (`src/types.ts`), validation (`validate.ts`), `docs/data-schema.md`, `docs/design-3d.md` (stays section) and the `data.test.ts` allowed-key list.

### G21 `model3d.bank_into_unit_m?: [start, end]` (P1)

- **What it does.** The start bank box runs from x = `−bankL` to `+b0`, and the end bank box from `totalLength − b1` to `totalLength + bankL`. Height, width (3W) and the plan/curve mapping are as before.
- **Clamping.** Each value is clamped to stop at least 15 m short of the nearest pylon station, with the warning `bank_into_unit_m clamped`.
- **Default.** `[0, 0]` (or unset) gives arithmetic identical to the old boxes.
- **Unchanged.** Piers and pile caps are untouched.
- **Also updated.** Validation (two finite numbers ≥ 0), types, both docs (the design-3d banks row) and the key list.

### Generator

- **Opt-in asserts.** `back_stay_order` and `bank_into_unit_m` are allowed only on `cau-tran-thi-ly`.
- **Trần Thị Lý block.** It asserts `back_stay_order == "reversed"`, `stay_order` absent, `bank_into_unit_m == [55, 0]`, and the new VI/EN/description/notes text.
- **EXPECT_R1.** Now includes both new keys.

## Data (`research/shapes/cau-tran-thi-ly.json` and `REVIEW_R1` / `TTL_PYLON`, kept in sync)

- **Added.** `"back_stay_order": "reversed"` and `"bank_into_unit_m": [55, 0]`.
- **Unchanged.** `back_stay_deck_m` [181, 195], `back_stay_count` 15, `cables_per_side` 33, `back_stay_planes` 2, the anchor zones, and `stay_order` (still unset).
- **`pylon_custom.description`.** The brief's sentence on crossed back stays (waist and fin) and the west-bank anchorage is appended.
- **`notes`.**
  - A round-16 entry is added.
  - It names G20/G21, the shoreline ≈55 m from S1 (OSM), and S1, S2 and the anchorage on land.
  - It cites the evidence: the user photo, Commons c1/c3/c6, and the ITST quote ("30 dây nhịp dẫn neo từ trụ tháp xuống dầm chính và mố").
- **`pylons` / `pylons_en`.** The brief's VI and EN wording is used ("2 mặt phẳng xoắn, dây đan chéo … bờ Tây (mố S1)" / "two twisted planes of crossed stays … west bank (abutment S1)").
- **`reference_images`.**
  - The Commons file "Cầu Trần Thị Lý.jpeg" was already listed, so it is now tagged "(deck-level view)" rather than added twice.
  - The user-supplied photo is noted as a text entry: not redistributable, no URL.
- **Shape file only.** A `review` line is added and the `stays` checklist item is updated.
- **ITST source.** `https://itst.gov.vn/...doc-dao-cau-day-vang-ba-mat-phang/` was already in `sources`, so it is cited in the notes rather than added again.

## Tests

### `bridge3d.test.ts` › "back stay order (G20)"

- **TTL-like model.** In each back plane, the nearest deck anchor goes to the mast at E + 126 and the farthest to E + 68. Top-y strictly decreases with distance. **Every pair** of back stays in a plane properly intersects in the x–y elevation (105 pairs × 2 planes). The main stays are nested: the nearest is at E + 48 and top-y increases.
- **Reversed vs normal.** Deck anchors and main cables are identical; only the back tops change. Normal back stays are nested.
- **Mixed orders.** `stay_order` "reversed" with `back_stay_order` "normal" gives main cables equal to all-reversed and back cables equal to the default.
- **Unset.** The output is JSON-identical, and on a Tứ Liên-like model `back_stay_order` = "reversed" changes nothing.
- **Harp.** It gives the warning and cables unchanged.
- **Validation.** Covered.

### `bridge3d.test.ts` › "bank into the unit (G21)"

- `[55, 0]`: the start bank runs from −bankL to 55 and the end bank is unchanged (same height, width and piers).
- `[0, 40]`: the end bank starts at 390.
- `[195, 300]`: both values are clamped to pylon ± 15 m, with the warning.
- `[0, 0]`: JSON-identical to omitting the field.
- Validation is covered.

### `data.test.ts`

- **Trần Thị Lý.**
  - `back_stay_order` is "reversed" and `stay_order` is undefined.
  - Per plane, 15 back stays, nearest at E + 126 and the one at S1 at E + 68, strictly decreasing.
  - The main stays are nested.
  - The west bank ends at 55.
- **Opt-in lists.** `back_stay_order` and `bank_into_unit_m` appear only on `cau-tran-thi-ly`.
- **Allowed-key list.** Extended.

### Checks

typecheck, lint, test (166 passed) and build pass. The generator runs clean, and regenerating gives a byte-identical `data/bridges.json`.

## Dev tooling (P1)

- **`devViews.setView`.** Accepts `{ eye, look, fov }` in station coordinates and calls `place(W(g, ...eye), W(g, ...look), fov ?? 60)`. It is dev-only: the build contains none of the dev-view code.
- **`scripts/render_views.mjs`.**
  - New options `--eye x,y,z --look x,y,z [--fov deg]`. They cannot be combined with `--az/--el/--target`.
  - Output name `<id>-eye-<x>_<y>_<z>.png`.
  - New option `--size WxH` (default 1200x800).
- **`scripts/README.md`.** Documents the new options and the SwiftShader note below.

## P2: stays vanishing with the eye west of every back-stay deck anchor

**Finding: this is a SwiftShader quirk, not frustum culling.**

How it was checked: with the photo camera moved to eye x = 20, `p2probe.mjs` (scratchpad) gave these results.

| Setup | Result |
|---|---|
| Headless SwiftShader | No stays at all. The main stays are in the centre plane behind the mast, so only back stays could show. |
| Bounding spheres | Correct for both stay `LineSegments`: back (95.3, 74, 0) r 111.4, main (295.9, 74, 0) r 137.9. |
| `frustumCulled = false` | No change. |
| Each segment clipped in JS at 1 m in front of the camera | Every stay appears. |
| Same page on the real GPU (Chromium `--use-angle=metal`, Intel Iris), unmodified | Draws every stay correctly. |

**Cause.** SwiftShader drops a line primitive that has a vertex behind the eye, instead of clipping it.

**Consequence for the acceptance frame.** At eye x = 8, the headless render lacks the 4 back stays per plane whose deck anchor is at stations 5–8 (behind the eye). These are the lowest mast anchors. The GPU frame (`cau-tran-thi-ly-eye-8_12.7_0-gpu-metal.png`) shows all 15 per plane, with the lowest ones leaving the mast well below the rest. This matches the user photo better, and it probably explains the brief's remark that "the lowest back anchor *appears* lower (≈40 m)".

**No engine change.** The app on a GPU is correct, and the docs record the caveat.

## Renders

All renders are in `scratchpad/views-ttl16-impl/`. They were made from a dev server in this worktree (:5911), which has since been stopped.

| Camera | File | Comparison |
|---|---|---|
| User photo `--eye 8,12.7,0 --look 200,80.7,0 --fov 61 --size 1200x600` | `cau-tran-thi-ly-eye-8_12.7_0.png` (headless), `…-gpu-metal.png` (GPU) | Both back planes show a concave string-art envelope with a crossing waist (left waist ≈ 25 % across, ≈ 47 % down). Mast top ≈ 19 % of the height, horizon ≈ 81 %. Matches the user photo. At 1200x800 the frame (`p2/cau-tran-thi-ly-eye-8_12.7_0.png`) is **pixel-identical** to the prototype `r16/E-u8.png`. |
| Regression: `back_stay_order` removed (temporary data edit, reverted) | `regress-no-back-order/…eye-8_12.7_0.png` | The old nested fans, no crossing. |
| az 200 el 3 | `cau-tran-thi-ly-custom-az200-el3-unit.png` | Pixel-identical to `r16/E-c3.png`. |
| az 210 el 14 | `cau-tran-thi-ly-custom-az210-el14-unit.png` | Pixel-identical to `r16/E-c1.png`: a neck just above the deck and a short fin at S1; white main fan nested. |
| az 0 el 0 | `cau-tran-thi-ly-custom-az0-el0-unit.png` | Pixel-identical to `r16/E-elev.png`: red stays cross near S1; the bank runs under the deck from S1 to 55 m, past S2; S3, S4 and the pylon are in water. |
| side, three_quarter, front, foot | `cau-tran-thi-ly-{side,three_quarter,front,foot}.png` | `three_quarter` is pixel-identical to `r16/E-tq.png`. |

### Unchanged bridges

`cau-tu-lien`, `cau-vam-cong` and `cau-nguyen-trai` were rendered with side, three_quarter, front and foot views. One set used the HEAD `bridge3d.ts` and the other the branch. All 12 PNGs are **byte-identical** (`regress/head` vs `regress/branch`).

## Deviations from the brief

1. **Numbering.** G21/G22 became G20/G21, as explained above.
2. **Reference image.** The Commons "Cầu Trần Thị Lý.jpeg" was already listed, so it is annotated rather than duplicated. The ITST URL was already in `sources`.
3. **P2.** No engine fix was made. The cause is SwiftShader line clipping, and real-GPU rendering is correct. It is documented in `scripts/README.md`.
