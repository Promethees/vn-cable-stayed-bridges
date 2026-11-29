# Implementation: round 17, Cầu Trần Thị Lý (`cau-tran-thi-ly`): back stays anchored in the ground, 2026-11-29

Implements `brief-r17-tran-thi-ly-anchorage.md`. The 2 × 15 back stays no longer land on the deck edges 181–195 m behind the pylon. They now run to two diagonal ground-anchor rows on the west bank, outside the deck edges, as in the user's aerial photo.

## Engine: G22 `model3d.back_stay_ground` (P0)

**Schema (`src/types.ts`)**

```ts
back_stay_ground?: {
  from: [d, z, y];
  to: [d, z, y];
  plinth?: { width_m; height_m };
}
```

**Engine (`src/lib/bridge3d.ts`)**

*Anchor placement*
- Back stay j has t = j / (n − 1) and lands at `[pylon x + side·d, y, sign·z]`, where `[d, z, y] = from + (to − from)·t`.
- Sign: plane 0 is −z and plane 1 is +z. With a single back plane, z is used as given.
- The pylon anchor follows `tp` unchanged, so G19/G20 pairing still works. Split-face mast offsets are unchanged.
- There is no `onBuiltDeck` check.
- The cable keeps `back: true`, so `back_stay_colour` applies. It also gets a new optional `ground: true` flag.

*Warnings*
- When both keys are set, `back_stay_ground` wins and pushes `back_stay_deck_m ignored (back_stay_ground)`.
- Harp ignores the key and pushes `back_stay_ground ignored for harp stays`.
- An anchor beyond the unit end with y below the 4 m bank top pushes `back_stay_ground below bank top`.

*Plinth*
- One `Box` per back plane, running from the `from` anchor to the `to` anchor.
- Cross-section is `width_m` × `height_m`, with the top at the anchor y. It is yawed to the row, pitched if the two y values differ, and mapped through `mapBox`.
- Exposed as the new optional `BridgeGeometry.anchorBlocks`. The field is only present when non-empty, so bridges without the key produce byte-identical JSON.

*Bounds*: ground anchors and plinth plan corners are included in `bounds`.

**Renderer (`src/three/engine.ts`)**
- Draws `anchorBlocks` in plain concrete.
- `fit()` adds ground anchors to the corner set used for the home and `--target unit` camera.
- The pan box is widened to cover the ground anchors.
- Without ground cables, none of this code runs.

**Other files**
- `src/lib/validate.ts`: `from` and `to` must be 3-tuples of finite numbers with d > 0, z ≥ 0 and y ≥ 0. `plinth`, if present, needs `width_m` > 0 and `height_m` > 0.
- Docs: `docs/data-schema.md` has the key; `docs/design-3d.md` has a G22 bullet in the stays section, and the G11 and G20 Trần Thị Lý sentences are updated.
- Generator: G22 opt-in assert (`cau-tran-thi-ly` only).
- `data.test.ts`: key added to the allowed-key list, plus an opt-in check.
- The test "every model3d … cables inside the deck" now skips `ground` cables, which may lie beyond station 0 by design.

## Data (`research/shapes/cau-tran-thi-ly.json` and the `REVIEW_R1` / `TTL_PYLON` / `EXPECT_R1` entries, in sync)

**Model changes**
- Set `back_stay_ground` to `{from [250, 18.5, 4], to [270, 35, 4], plinth {width_m 3, height_m 1.5}}`.
- Set `back_stay_colour` to `"orange"`.
- Removed `back_stay_deck_m` [181, 195].
- Kept `back_stay_order` "reversed", `bank_into_unit_m` [55, 0], `back_stay_count` 15, the zones, and the white, nested, single-plane main stays.

**Text changes**
- `pylon_custom.description`: the round-7 "Back side: … converging on … S1 … 'sail'" sentence and the round-16 crossed or anchorage sentence are replaced by the brief's single sentence. Both described the deck anchorage.
- `pylons` (vi) and `pylons_en`: the brief's text, which says orange stays splaying past the deck edges to ground anchors ≈50–70 m beyond S1.
- `notes`:
  - The round-7 sentence on the deck anchorage now reads "to ground anchors on the west bank 250–270 m behind the pylon (…superseded)".
  - "Back stays use G11 (… back_stay_deck_m 181–195)" is now "Back stays use G11 back_stay_count 15".
  - Added a round-17 note. It covers the G22 values; the fit to the user aerial (RMS ≈8 px); that the VECC 640-px elevation is schematic and superseded; that ITST's "mố" is read as the ground anchor block and "dầm chính" is not borne out; and that the stays are orange (red in 2013–14 photos).
- `reference_images`: added the user-supplied drone aerial (round 17, not redistributable).
- Shape file only: `colour`, the `review` entry for round 17, and the `checklist.stays` text.

**Generator asserts**
- Round-7 assert: the `back_stay_deck_m` check is removed.
- New round-17 asserts:
  - no `back_stay_deck_m`, and the colour is orange;
  - the exact `back_stay_ground` value;
  - the vi and en text (and no "màu đỏ" or "girder end");
  - the description says "anchor in the ground", not "converging on the last";
  - the notes say "Round 17" and mention the aerial.

**`data/bridges.json`**: regenerated. Only the `cau-tran-thi-ly` record changed.

## Tests

`src/lib/bridge3d.test.ts`, `describe('back stays anchored in the ground (G22)')`, eight tests. These are the brief's seven, plus a bank-top warning test.

1. **TTL-like model**: 30 back cables at y 4, all `ground`.
   - Plane 0 has z ∈ [−35, −18.5] and plane 1 has z ∈ [18.5, 35].
   - Stations run linearly from −50 to −70.
   - Under reversed pairing, j = 0 has its top at E + 126 and j = 14 at E + 68.
   - The 33 main cables are JSON-equal to the model without the key.
   - Bounds reach −70 and +35.
2. **Normal order**: j = 0 is the lowest.
3. **Both keys set**: warning, and the cables are identical to the ground-only model.
4. **Harp**: warning, same cables as plain harp, no `ground`, no `anchorBlocks`.
5. **Plinth**: two boxes of 3 × 1.5 m, length equal to the from–to distance, top at y 4, and the local +x after yaw pointing from `from` to `to`.
6. **Bank-top warning**: y 2 beyond the unit end warns; y 4 does not.
7. **Unset**: JSON-identical, for both a TTL-like model and a plain semi-fan.
8. **Validation**: negative z, NaN, missing `to`, a 2-tuple, d = 0, negative y, a bad plinth or `null` each fail.

`data.test.ts`, Trần Thị Lý test:
- Every back stay is `ground` at y 4, stations −50 to −70, |z| 18.5–35. There are 2 `anchorBlocks`, the colour is orange, and bounds.min x ≤ −70.
- Crossed pairing is checked per side: the inner end (|z| 18.5) is highest at E + 126 and the outer end (|z| 35) lowest at E + 68.
- The main stays are nested, and the G21 bank still reaches 55.

**Results**: `npm run typecheck`, `lint`, `test` (174 passed) and `build` all pass. `python3 scripts/gen_bridges.py data/bridges.json` runs clean.

## Renders

All renders came from the worktree's own dev server on :5921, which has been stopped.

### Byte-identity

I rendered `cau-tu-lien`, `cau-vam-cong` and `cau-nguyen-trai` with `--views side,three_quarter` twice: once from HEAD (a `git archive` copy served on :5922) and once from this branch. **All 6 PNGs are byte-identical** (`cmp`). They are in `scratchpad/ident17/{head,branch}`.

### Trần Thị Lý

Frames are in `scratchpad/views-ttl17-impl/`.

| Camera | Frame | Result |
|---|---|---|
| A. Aerial (`--eye -225,85.6,-13 --look 71,54.6,24 --fov 35.6 --size 1600x900`) | `cau-tran-thi-ly-eye--225_85.6_-13.png` | Two orange bundles of 15 splay out from the mast. In the lower third both lie outside the deck edges and pass over the bank plazas. No stay lands on the deck. They are evenly spaced and diverge downward. Matches the user aerial and the prototype `r17/` frame. |
| B. Deck-level (`--eye -90,7,0 --look 200,77.7,0 --fov 45.6 --size 1200x600`) | `cau-tran-thi-ly-eye--90_7_0.png` | Concave string-art envelopes with crossing waists on both sides, with stays coming down to ground left and right of the road. Matches `user-twisted-back-stays.png` and the prototype. |
| C. `--az 0 --el 0 --target unit` | `cau-tran-thi-ly-custom-az0-el0-unit.png` | The orange stays run past S1 to the bank. The `unit` framing includes them. The main fan is unchanged. The bank reaches 55 m into the unit. |
| D. `--az 210 --el 14 --target unit` | `cau-tran-thi-ly-custom-az210-el14-unit.png` | Both anchor rows are visible on the west bank. The crossed waist is visible. |
| Also | `custom-az200-el3-unit`, `side`, `three_quarter`, `foot`, close-up `eye--110_30_60` | No regressions. The foot view is unchanged. |

**Against the prototype frames**: the A and B frames look the same. The small pixel differences come from the fog distance, which follows the new fit distance now that the bounds include the anchors, and from plinth edge lines.

## Deviations and open points

1. **The plinths are flush with the bank and barely visible (P2).**
   - **Cause.** The brief sets the plinth top at the anchor y (4) and puts its bottom at y − 1.5. The engine bank top is also 4 m, so each plinth sits inside the bank. Its top face is coplanar with the bank, and only its outline shows (close-up `eye--110_30_60`).
   - **What I did.** I implemented the brief's semantics and data exactly.
   - **Possible fixes.** For visible plinths, set y to 5.5 in the data (top 1.5 m proud of the bank; the stay geometry moves by 1.5 m at the far end, which is negligible against the fit). Or change the semantics so the plinth stands on the bank. This is the researcher's call.
2. **Description.** The brief said to replace "the round-16 sentence". I also replaced the round-7 "Back side: … converging on S1 … 'sail'" sentence, because it described the superseded deck anchorage. The round-7 sentence in `notes` is rewritten to point to the ground anchorage, not deleted.
3. **New geometry fields.** `Cable.ground?: true` and `BridgeGeometry.anchorBlocks?: Box[]` are both optional and present only when used, so the output of every other bridge is unchanged. The data test's "cables inside the deck" loop skips `ground` cables.
4. **Plinth length.** The plinth runs exactly from anchor to anchor, so the end anchors sit on its end faces. It has no overhang.

## Round 17b: raised plinths (feedback-r17-tran-thi-ly-anchorage-1.md)

The engine meaning is unchanged: the anchor is the top of the plinth.

**Data.** `back_stay_ground` is now `{from [250, 18.5, 5.5], to [270, 35, 5.5], plinth 3 × 1.5}`. This is set in every synced copy:
- the shape file and its round-17 note;
- the REVIEW_R1 and EXPECT_R1 entries;
- the round-17 generator assert;
- the `data.test.ts` Trần Thị Lý test (anchors at y 5.5);
- the examples in `types.ts` and `data-schema.md`.

The plinths now occupy y 4.0–5.5 and stand 1.5 m proud of the 4 m bank. After regenerating, only `cau-tran-thi-ly` changes in `data/bridges.json`: the two y values and the notes.

**Engine guard.** For anchors beyond the unit end on a row with a plinth, the engine now also warns `back_stay_ground plinth below bank top` when `y − plinth.height_m < bankH − 0.01`. The old `back_stay_ground below bank top` warning (y < bankH) is kept. Both warnings are documented in `design-3d.md` and `data-schema.md`.

**New test.** All three expected cases pass:
- y 5.5 with a plinth: no warnings.
- y 4 with a plinth: only the new warning.
- y 2 with a plinth: both warnings.

The existing y 2 test without a plinth still gives only the old warning.

**Checks.** typecheck, lint, test (175) and build pass, and the generator runs clean.

**Renders.** From my own server on :5921, now stopped, into `scratchpad/views-ttl17-impl2/`:
- **Close-up** (`--eye -40,25,-60 --look -60,4,-25 --fov 50`): both plinths read as raised concrete strips, ≈1.5 m above the bank, with lit tops and shaded sides.
- **A, aerial:** unchanged.
- **B, deck-level:** unchanged, except that the near plinth faces now show as dark strips at the bottom left and right of the frame.
