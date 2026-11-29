# Implementation: round 15, Cầu Cao Lãnh (`cau-cao-lanh`), 2026-11-29

Implements `brief-r15-cao-lanh.md`. No engine change. The only shared allow-list edit is `G15_OK` and its test list.

## Changes

- `research/shapes/cau-cao-lanh.json`
  - `model3d` is replaced by the brief's §4 target JSON, copied verbatim from `clhwork/target_model3d.json`. It has:
    - H legs vertical above the deck at ±16.5 (tips at 88.4), with a knee at (−14, ±17.75) and splaying out to ±19 at the cap (local −28.83);
    - a haunched upper beam panel (47.8 / 50.4 → 55.0) and a lower beam panel under the girder (−2.15 … −6.75, 6 m deep); no `crossbeams_y_m`;
    - a rectangular cap 18.5 × 49 × 5.35 m with square ends;
    - anchor zones at 57–86 m on legs 0 and 1;
    - deck 31.3 + crest 9.5, 2.2 m deep, 27.5 m wide;
    - 16 stays per side per plane, deck anchors 14–169 (main, G15) and 14–146 (back);
    - `#d9d8d2` pylons and white stays (not vivid).
  - The `model3d.colour` field is deleted, so the "Colour: concrete…" suffix no longer appears in the notes.
  - The top-level fields `pylons_vi`, `pylons_en`, `notes`, `checklist` and `compare` are from §4. A round-15 `review` line is added and `pass2` is kept.
- `scripts/gen_bridges.py`
  - Seed `add()`:
    - `total_length_m` 2016;
    - the `pylons` text is the same as `pylons_vi`;
    - `cost` "≈3,037 tỷ VND (package CW1B; USD 145 M)";
    - `investor` lists the owner, the design JV and the CRBC – Vinaconex E&C contractor;
    - 7 new sources (Cheng 2023 / Atlantis, Vinaconex E&C, Tuổi Trẻ PLO, VietNamNet, VECC, vi-wiki, vtcnews);
    - new notes (people, length, piles, dates).
    - `width_m` 24.5 and `lanes` 4 are unchanged.
  - The M3D fallback is in step: 123.4 m, 27.5 m, `cps=16`, `conf` estimated, with the round-15 comment.
  - NAV: 37.5 m, width `None`, reference text, source the Vinaconex E&C opening page.
  - PRESS: the optional NLĐ deck-axis photo is added as a link-only image. The Commons photo stays first.
  - `G15_OK` now includes `cau-cao-lanh`.
  - The round-15 assert block follows brief §5 item 6 and sits before the Mỹ Thuận 2 block. It also asserts `total_length_m == 2016`.
- `src/lib/data.test.ts`
  - The main_stay_deck_m opt-in list now includes `cau-cao-lanh`.
  - New `it('Cao Lãnh (round 15) …')` checks:
    - the data fields;
    - engine warnings `[]`, E 31.3, no auxiliary piers, pylons at x 150 / 500;
    - deckY(150) = 38.05 ± 0.01 and deckY(325) = 40.8;
    - 88.4 m above the deck, a label that rounds to 126, and one cap per pylon;
    - 128 cables, 32 + 32 per pylon, deck anchors inside 14–169 / 14–146 and pylon anchors inside 57–86 m above the deck.
- `data/bridges.json` was regenerated with `python3 scripts/gen_bridges.py data/bridges.json`. Only the `cau-cao-lanh` record changed.

## Checks

- `npm run typecheck`, `npm run lint`, `npm test` (153/153) and `npm run build` all pass.
- The renders are in `scratchpad/views-clh-impl/`: front, side, three_quarter, top, foot, az35/el−3/pylon0 and az0/el0/unit. They were made on a dev server started from the worktree (port 5893). All seven are **byte-identical** to the prototype renders in `clhwork/r2/` (same MD5).
- Against the references (`clhwork/cmp.png`):
  - the legs are vertical above the deck and splay below it onto a low rectangular cap;
  - the upper beam is haunched at ≈0.6 H;
  - the deep lower beam sits under the girder;
  - the white stays anchor only above the beam;
  - the crest is visible;
  - there are no auxiliary piers;
  - there is a gap between the main fans at mid-span.
- The engine reports no warnings for this bridge.

## Deviations

- None in geometry.
- Small additions beyond the brief's list:
  - a `reference` text on the NAV entry;
  - the optional PRESS image;
  - `total_length_m` and `investor` checks in the asserts and the test.
- The optional engine gaps in brief §7 were not implemented: explicit deck-anchor lists, and straight grades with a crest curve.
