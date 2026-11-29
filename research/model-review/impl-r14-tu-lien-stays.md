# Implementation: round 14, Cầu Tứ Liên crossed stays (`cau-tu-lien`), 2026-11-29

Implements `brief-r14-tu-lien-stays.md`. The user reported that the lowest cable hole on the pylon links to the farthest deck anchor and the highest hole to the nearest deck anchor. This round implements that pairing.

## Engine: G19 `stay_order`

- **`src/types.ts`**: added `Model3D.stay_order?: 'normal' | 'reversed'`, with a doc comment.
- **`src/lib/bridge3d.ts`**:
  - **Setup.** After the G15 setup, `reversed = m.stay_order === 'reversed'`. With harp stays it warns `stay_order ignored for harp stays` and resets to normal.
  - **Stay loop.** `t` is still the deck parameter (0 = nearest the pylon). A new `tp = reversed ? 1 − t : t` is now the pylon-anchor parameter in the three non-harp branches: the G11 back range, the G15 main range, and the default reach spread with aux-pier snapping. Built-in pylons use `atY(H·(lo + (hi − lo)·tp))` and custom pylons use `customAnchor(…, tp, …)`. The harp branch is untouched.
  - **Unchanged.** `j`, `side`, `plane`, `back` and the deck x are unchanged, so construction staging and dense-stay thinning (`c.j % step`) behave as before. The comment on the default branch now says which order it describes.
  - **Difference from the prototype.** This is the same change as the prototype, with fuller comments.
- **`src/lib/validate.ts`**: `stay_order` is reported as a problem unless it is undefined, `'normal'` or `'reversed'`.
- **Docs**:
  - `docs/data-schema.md`: new schema line.
  - `docs/design-3d.md`: new "Stay order (G19)" bullet after G15.
- **Tests (`src/lib/bridge3d.test.ts`, `describe('stay order (G19)')`)**:
  1. **Reversed ordering.** Same cable count, no warning, 8 groups, and within each group the height strictly decreases with deck distance.
  2. **Re-pairing only.** The deck anchors and `back` are identical, and each top equals the normal build's top at j′ = n − 1 − j.
  3. **Default and harp.** `normal` equals omitting the field (compared on cables, warnings and pylons; a whole-object `toEqual` fails only on the geometry's closures). Harp plus `reversed` warns and has the same cables as plain harp.
  4. **Fan.** Anchor heights are unchanged.
  5. **Validation.** `'twisted'` is flagged; `'reversed'` and `'normal'` are accepted.
  6. **Custom pylon (Tứ Liên-like).** Diamond-X legs plus two posts with zones of 92–141 m on each post.
     - 152 cables and no warnings.
     - Plane 0 has top z < 0 and the same sign as deck z.
     - j = 0 is at E + 141 and j = 18 at E + 92, with heights strictly decreasing.
     - Deck distance runs 28 → 244 m and increases with j.

## Data (`cau-tu-lien`)

- **`scripts/gen_bridges.py`**:
  - **Model.** `REVIEW_R1` adds `stay_order: "reversed"` and `main_stay_deck_m: [28, 244]`. `back_stay_deck_m`, `cables_per_side: 19` and the 92–141 m zones are unchanged.
  - **Text.** Added the `pylons` / `pylons_en` text from §4.3, the "Round 14: …" M3D note, and the Hà Nội Online source. The pylon_custom description now reads "Crossed semi-fan stays (reversed order, đan chéo) …".
  - **Asserts.**
    - The Tứ Liên regression block checks `stay_order`, `main_stay_deck_m`, the texts and the source.
    - `cau-tu-lien` is added to `G15_OK`.
    - New G19 opt-in assert: only `cau-tu-lien` may set `stay_order`.
- **`research/shapes/cau-tu-lien.json`** (review-only): updated the stays checklist line and added a round-14 review entry.
- **`data/bridges.json`**: regenerated with `python3 scripts/gen_bridges.py data/bridges.json`. Only Tứ Liên changed.
- **`src/lib/data.test.ts`**:
  - `'stay_order'` is added to `KEYS`.
  - `cau-tu-lien` is added to the G15 opt-in list.
  - New G19 opt-in check: only `cau-tu-lien` sets `stay_order`.
  - The round-8 Tứ Liên test now also checks, on each of the 4 fans of both pylons:
    - j = 0 is at ≈141 m and j = 18 at ≈92 m above the deck;
    - heights strictly decrease with j;
    - deck anchors run 28 → 244 m in 12 m steps;
    - 152 cables in total;
    - `stay_order` and `main_stay_deck_m` are set;
    - the `đan chéo` text and the Hà Nội Online source are present.

  The test's existing `sign(top z) === sign(deck z)` check still passes.

## Verification

- `npm run typecheck`, `npm run lint`, `npm test` (151 tests) and `npm run build` all pass.
- **No regressions.** I rendered `cau-vam-cong`, `cau-nguyen-trai` and `cau-ngoc-hoi` (side, front, three_quarter, top) from HEAD (ecf7d77, `git archive` copy) and from this branch. All 12 PNGs are **byte-identical**.
- **Renders** are in scratchpad `views-tl14-impl/` (the brief's four custom cameras plus side, front, three_quarter and top).
  - **User-render camera** (`az -68 el -3 pylon0`): both pylons show the flared "trumpet" fans of the user's render. Each plane stays on its own post and deck edge, and no stay crosses between the posts.
  - **Side elevation** (`az 0 el 0 pylon0`): both fans show the concave, cusp-like envelope of the VOV drawing. The steep near stays leave the top of the zone and the flat outer stays leave the bottom. This matches the prototype's `views14/cmp.png`.

## Deviations and open points

- **None functional.** The only difference from the brief's test text is that the "normal = omitted" comparison is done on cables, warnings and pylons instead of on the whole geometry object.
- The record is still `under_construction`, so the renders show the partial deck with form travellers. The stays shown are those over built deck, as before.
- The anchor zone stays at 92–141 m. The brief's optional 88–137 m was not applied.
