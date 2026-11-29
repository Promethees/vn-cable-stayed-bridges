# Implementation: round 15, Cầu Nhật Tân (`cau-nhat-tan`), 2026-11-29

Implements `brief-r15-nhat-tan.md`. No engine change. Only Nhật Tân changes in `data/bridges.json` (checked by diffing every bridge record against `HEAD`).

## Changes

### `research/shapes/cau-nhat-tan.json`

- `model3d` is replaced by the brief's §4 target, byte-for-byte the same as the prototype's `target_model3d.json`. In short:
  - 150 + 4 × 300 + 150 m, no auxiliary piers;
  - `diamond` fallback, `[108.3]×5` `total`;
  - deck 30.1 + crest 3.4, depth 3.0;
  - 11 `semi_fan` stays per side per plane at 23–139 m (main) and 23–143 m (end spans);
  - colours `#d9d6cf` / `#7f93a8`, `vivid`;
  - four legs (splayed lower legs, straight 14° upper legs), two panels (an arched under-deck cross-beam and a gothic-arch head with a V-notch), four red `#b3262d` anchor-box struts, anchor zone on legs 2/3 at 48.8–69.4 m;
  - no pile cap and no `crossbeams_y_m`.
- The top-level fields follow §4 and §6:
  - `pylons_vi` / `pylons_en`;
  - round-15 `review` line;
  - all nine `checklist` items;
  - `compare`;
  - new top-level `notes`.
  - `pass2` and `id` are kept.

### `scripts/gen_bridges.py`

- **Seed `add()`:**
  - `lanes` is now 8 (vi.wikipedia: 6 motor + 2 motorbike lanes).
  - `pylons` / `pylons_en` are rewritten.
  - `investor`: PMU 85; design Chodai – NEC – TEDI; contractor IHI – SMCC JV (JICA ODA).
  - Sources gain the JSCE Newsletter 43 paper and vi.wikipedia.
  - New `notes`, which include the navigation remark (see Deviations).
- **`M3D` fallback** is kept in step with the shape file: `diamond`, `[108.3]*5`, `semi_fan`, `cps=11`, plus the fallback note.
- **The old `PYLON["cau-nhat-tan"]` entry** is replaced with the shape file's §4 `pylon_custom`: legs, panels, struts, anchor zone and references. An assert checks that its legs and panels equal the shape file's.
- **Images (`COMMONS`):**
  - `VN 02` (roadway only) is dropped.
  - `Nhat_Tan_Bridge,_Hanoi,_Vietnam_(27100945420).jpg` (cloud.shepherd, CC BY 2.0) is added as the first image.
  - `Cau_Nhat_Tan,_Ha_Noi,_VN_14.jpg` (Ltn12345, CC BY-SA 4.0) is added.
  - Both thumbnail URLs returned HTTP 200 `image/jpeg`.
  - The `DROP_IMAGES` flag for VN 02 is removed.
- **`REVIEW_R1["cau-nhat-tan"]`** is deleted and replaced by the round-15 comment.
- **Allow-lists:** `cau-nhat-tan` is added to `VIVID_OK` (G14) and `G15_OK` (`main_stay_deck_m`). G17, G18 and G19 are unchanged.
- **`EXPECT_R1`** gains `cau-nhat-tan`: `cables_per_side` 11, `vivid`, 30.1, 3.4, `[23, 139]`.
- **Round-15 assert block:**
  - every item in §5 point 9;
  - fallback and `PYLON` entries in step;
  - no `DROP_IMAGES` entry and no VN 02 image;
  - first image is 27100945420, and VN 14 is present;
  - lanes 8, investor, sources;
  - no `nav_clearance`;
  - pylon text.

### `src/lib/data.test.ts`

- The vivid list and the `main_stay_deck_m` list each gain `cau-nhat-tan`.
- **New test** `Nhật Tân (round 15) …`. It checks the data fields and the pylon_custom structure, then the engine:
  - `warnings` is `[]`;
  - `deckElevation` is 30.1 and there are no auxiliary piers;
  - pylon x is `[150, 450, 750, 1050, 1350]`;
  - `deckY(750)` ≈ 33.50 and `deckY(150)` ≈ 31.32;
  - 220 cables;
  - stay colour `#7f93a8`, `vivid`.
  - **Per pylon:**
    - `heightAboveDeck` ≈ 74.76;
    - labels are 106.08 / 107.72 / 108.26 / 107.72 / 106.08 (±0.05);
    - 44 stays;
    - deck anchors at 23–143 m, outside |z| 15;
    - pylon anchors at 48.8–69.4 m (±0.5) above the deck.

## Deviations from the brief

- **NAV left out.** The task said to leave it out: the only source is a Scribd copy of the detailed-design report, which could not be verified. The seed `notes` say so: two ≈80 × 10 m channels above MNTT +13.41 m are reported, but no clearance is drawn. An assert and a test check that `nav_clearance` is absent.
- **The 4am image is kept in second place.** The 27100945420 photo comes first, then 4am, then VN 14, then the existing night and under-construction images.
- **The shape file's top-level `notes` field is new.** Mỹ Thuận 2 uses the same field. The generator appends it to `model3d.notes` after the brief's `r15:` text.

## Verification

- `python3 scripts/gen_bridges.py data/bridges.json`: all asserts pass.
- **npm checks:**
  - `npm run typecheck`: clean;
  - `npm run lint`: clean;
  - `npx vitest run`: 153/153;
  - `npm run build`: OK.
- **Renders** (own server on 127.0.0.1:5883, since stopped) are in `scratchpad/views-nt2-impl/`: front, side, foot, top, three_quarter, and `--az 68 --el 9 --target unit`.
  - Front, side, foot, three_quarter and az68/el9 are **byte-identical** to the prototype's `nt2work/r2/`. The prototype had no `top` render.
  - **Front vs `fig3_pylon.png`:**
    - separate lower legs splay from the water to knees at the deck edges;
    - the arched-soffit cross-beam sits under the girder;
    - straight upper legs meet in a rounded gothic arch;
    - a V-notch sits between the horns;
    - red anchor strips run over the upper ≈40 %;
    - the stays hang in two vertical planes at the deck edges.
  - **Side:** five pylons, 11 stays per side per plane, a visible gap between the fans at mid-span, and no auxiliary piers.
  - **Az 68 / el 9:** a row of five diamond pylons with visibly separate, splayed lower legs.
  - **Top:** a notched head, red panels proud of the leg faces, and the anchors spread over the panel length.
