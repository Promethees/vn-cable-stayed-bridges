# Feedback: round 17, Cầu Trần Thị Lý anchorage, 1 (commit d67ba74)

I re-rendered from the worktree (my own server on :5904, now stopped) into `scratchpad/views-ttl17-r1/` and compared the frames with the user's aerial photo, the user's deck-level photo, the VECC elevation and photo c1.

Everything except the plinths passes. One small data fix remains.

## Passes

- **A. Aerial** (`--eye -225,85.6,-13 --look 71,54.6,24 --fov 35.6 --size 1600x900`) matches the user's aerial:
  - Two orange bundles of 15 splay outward from the mast.
  - In the lower third both bundles lie outside the deck edges.
  - They leave the bottom edge at ≈0.30–0.37 (left) and ≈0.54–0.61 (right) of the frame width.
  - No stay lands on the deck.
- **B. Deck-level** (`--eye -90,7,0 …`): both planes show the concave string-art envelope with a crossing waist, as in the user's deck-level photo.
- **C. Elevation (az 0 el 0) and D. north oblique (az 210 el 14):**
  - The orange stays run past S1 to the bank 50–70 m west of it, and the crossing neck is visible.
  - The `unit` framing now includes the anchors.
  - The white main fan is unchanged.
  - The bank runs 55 m into the unit.
- **Counts and colours:** 33 white main stays and 2 × 15 orange back stays, crossed.
- **The other two deviations are accepted:**
  - the round-7 back-side description sentence was replaced;
  - the data test for cables inside the deck now skips ground cables.

## Fix required: the plinths are buried (criterion C, "visible plinths")

The anchor y is 4, which equals the bank top (`bankH` 4). The plinth hangs 1.5 m **below** the anchor, so it sits entirely inside the bank box. A close-up shows only its outline flush with the bank top (`scratchpad/views-ttl17-r1/cau-tran-thi-ly-eye--40_25_-60.png`).

**Decision: fix it in the data and keep the engine semantics.** The anchor stays the top of the plinth; do not add a "stand on the bank" mode.

1. **Data.** Set the anchor height to **5.5** at both ends, in all synced copies:
   - `research/shapes/cau-tran-thi-ly.json`
   - `REVIEW_R1` / `TTL_PYLON` / `EXPECT_R1` in `scripts/gen_bridges.py` (lines ≈1050 and ≈1114)
   - the round-17 generator assert

   ```json
   "back_stay_ground": {"from": [250, 18.5, 5.5], "to": [270, 35, 5.5], "plinth": {"width_m": 3, "height_m": 1.5}}
   ```

   The plinth then occupies y 4.0–5.5 and stands 1.5 m proud of the bank top. The stay geometry changes by 1.5 m at the far ends, which is negligible next to the fit tolerance.
2. **Engine guard.** Extend the existing bank-top check in `bridge3d.ts` (≈ line 814). For anchors beyond the unit end that have a plinth, also warn `back_stay_ground plinth below bank top` when `y − plinth.height_m < bankH − 0.01`.
   - Keep the existing `back_stay_ground below bank top` warning (y < bankH) as it is.
   - Tests:
     - y 5.5 with a 1.5 m plinth gives no warning;
     - y 4 with a 1.5 m plinth gives the new warning;
     - the existing y 2 case still gives the old warning.
3. **Text and tests.** Update the numbers in:
   - the round-17 note and the shape-file `notes` ("from [250, 18.5, 5.5] to [270, 35, 5.5]");
   - `data.test.ts` ≈ line 322.

   Leave the `bridge3d.test.ts` fixtures as they are (they test semantics), apart from adding the cases above.

**Acceptance after the fix.** At camera `--eye -40,25,-60 --look -60,4,-25 --fov 50`, both plinths read as raised concrete strips about 1.5 m above the bank. Aerial and deck-level frames A and B stay as now. `npm test` passes, and only `cau-tran-thi-ly` changes in `data/bridges.json`.
