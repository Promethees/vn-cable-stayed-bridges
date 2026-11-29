# 3D model review: round 14, Cầu Tứ Liên stays (`cau-tu-lien`), 2026-11-29

The user reported that Tứ Liên has an unusual "twisted" stay arrangement: **the lowest cable anchor on the pylon is linked to the deck anchor farthest from the pylon, and vice versa.** This brief confirms that from three independent sources and specifies an engine option (G19, `stay_order: "reversed"`) to draw it. It also corrects the main-side deck range.

**No client-confirmed conflict.** The record has no client-confirmed values. The round-8 pylon, spans, stay count and colours are unchanged.

References are in scratchpad `ref/tl/` (`/private/tmp/claude-501/-Users-tqmthong-Desktop-Documents-Personal-vn-cable-stayed-bridges/44ae99ff-6f43-452b-beeb-ca5856464d86/scratchpad/ref/tl/`), re-downloaded after the scratchpad cleanup:

| File | What it is |
|---|---|
| `user-twisted-stays.png` | The user's reference: the same official render as round 8. Crops: `t_leftfan.png` (back fan, near pylon), `t_rightfan.png` (main fan seen near-axially), `t_upper.png` |
| `vov_section.jpg`, crop `s_fan.png` | VOV general elevation drawing (P37 fan) |
| `vov_render.jpg`, crops `v_right.png` and `v_left.png` | VOV sunset render. `v_right.png` is the near-axial view of the right pylon; `v_left.png` is the left pylon seen across the river |
| `bld_render.jpg`, crop `b_pylons.png` | Báo Lâm Đồng aerial render |

The prototype was built in a scratch copy of the repo (the project is untouched): scratchpad `proto14/`. Its renders are in `views14/`. `views14/cmp.png` has four panels: user render, prototype at `az -68 el -3 pylon0`, drawing, and prototype side elevation.

## 1. Findings

| # | Finding | Evidence | Conf |
|---|---|---|---|
| 1 | **Order is reversed.** On each side of each pylon, the stay anchored on the deck **nearest** the pylon leaves the pylon **highest**, and the stay anchored **farthest** away leaves **lowest**. Every stay on a side therefore crosses every other stay on that side ("dây đan chéo"). | **Press:** "Dây văng của đốt dầm đầu tiên K0 được neo tại vị trí cao nhất của trụ tháp" (the stay of the first girder segment, K0, is anchored at the highest point of the pylon), [Soha 4/11/2026](https://soha.vn/ty-phu-pham-nhat-vuong-bat-tay-tap-doan-xay-dung-hang-dau-trung-quoc-xay-sieu-cong-trinh-gan-20000-ty-dong-so-huu-thiet-ke-van-xoan-doc-dao-se-dua-vao-khai-thac-ngay-nam-sau-198261104143631302.htm) and [Soha 12/11/2026](https://soha.vn/sieu-cong-trinh-gan-20000-ty-dong-so-huu-thiet-ke-van-xoan-doc-dao-do-lien-danh-vingroup-cua-ty-phu-pham-nhat-vuong-xay-dat-tien-do-ra-sao-sau-hon-mot-nam-khoi-cong-198261112162043713.htm). Also "hệ dây văng hai mặt phẳng, bố trí dạng dây đan chéo một bên" (two stay planes, the stays arranged to cross on each side) and "hệ dây văng bố trí theo cấu trúc xoắn" (stays arranged in a twisted structure), [Hà Nội Online 19/5/2025](https://hanoionline.vn/tu-lien-cay-cau-day-vang-quy-mo-lon-nhat-ha-noi-331834.htm). **Drawing:** the fan has a concave, cusp-like **envelope** running from the top of the anchor zone down to the outer deck anchors (`s_fan.png`). An ordinary semi-fan has a straight outer silhouette; only crossing stays produce an envelope. **Renders:** `v_right.png` shows the flattest, farthest stays leaving the pylon lowest and the steep, near stays leaving highest, with the same envelope; the user render shows it on both fans of both pylons. | [C] |
| 2 | **Both sides, both pylons.** The main and back fans are both reversed, so the pattern is symmetric about each pylon. | Drawing (both fans of P37 and P38), `v_right.png`, user render | [C] |
| 3 | **No crossing between planes.** Each post carries only its own plane: the −z post feeds the −z deck edge and the +z post the +z edge. No stay crosses the centreline. The "twisted" look is the warped surface each plane already forms: the pylon anchors lie on a vertical line at z = ±4.25, the deck anchors on the deck edge at z = ±21.5, and these two lines are skew. Joining them in reversed order makes a hyperbolic-paraboloid-like ruled surface, which the engine already draws once the order is reversed. | `v_left.png` (transverse view: each post's stays fan to its own side), `b_pylons.png`, user render | [R], high |
| 4 | **Anchor ranges.** Deck: **28 → 244 m** from the pylon on **both** sides, 12 m spacing, 19 stays (drawing: "28 + 18×12 = 216 … 12 m closure" on the main side; "6 + 216 + 28" on the back side). The main side currently uses the default spread of 20 → 250 m. Pylon: the drawing's envelope meets the pylon between about **86 and 135 m** above the deck, against 92–141 m from the round-8 render. The 5 m difference is invisible at card scale, so **keep 92–141**. | `vov_section.jpg`, pixel profile at P37 | [D] |

Resulting pairing per side and plane, with j = 0 … 18 counted from the pylon and t = j/18:

- deck anchor = pylon x ± (28 + 216 t) m
- pylon anchor = arc-length point at t' = 1 − t in the zone 92 → 141 m (j = 0 → 141 m, j = 18 → 92 m)

## 2. Current vs reality

| P | Problem | Current (main, round 8) | Expected |
|---|---|---|---|
| **P0** | Stays nest (highest pylon anchor → farthest deck anchor), with no crossing and no envelope | engine pairs t ↔ t | **reversed pairing** (G19) on all four fans |
| P1 | Main-side deck anchors 20 → 250 m (the last pair meets at mid-span) | default spread | `main_stay_deck_m: [28, 244]` (12 m closure gap, per the drawing) |
| P2 | Text does not mention the crossed stays | | notes and `pylons` text (§4.3) |

## 3. Engine feature G19: `stay_order`

### 3.1 Schema (`docs/data-schema.md`, `src/types.ts` `Model3D`)

```ts
stay_order?: "normal" | "reversed"; // G19, default "normal": on each side and plane the stay nearest the pylon on the deck
                                    //   anchors lowest on the pylon (nested, no crossing). "reversed" (Tứ Liên, "dây đan chéo"):
                                    //   the nearest deck anchor goes to the highest pylon anchor and the farthest to the lowest,
                                    //   so all stays on a side cross (concave envelope). Applies to main and back sides, built-in
                                    //   and custom pylons, with or without main/back_stay_deck_m. Deck and pylon anchor
                                    //   positions are unchanged; only the pairing flips. Harp: ignored (warning). Fan: no visible
                                    //   effect (one anchor point).
```

### 3.2 `src/lib/bridge3d.ts`

These are exact semantics. I prototyped this as a 10-line change.

1. After the `main_stay_deck_m` handling:
   ```ts
   let reversed = m.stay_order === 'reversed';
   if (reversed && pattern === 'harp') { warnings.push('stay_order ignored for harp stays'); reversed = false; }
   ```
2. In the stay loop, keep `t = n === 1 ? 1 : j / (n - 1)` as the **deck** parameter (0 = nearest the pylon). It continues to drive `x` in all three non-harp branches (back range, main range, reach spread with aux-pier snapping).
3. Add `const tp = reversed ? 1 - t : t;` and use **`tp`** for the pylon anchor in those three branches only: `customAnchor(pi, anchorPlane, tp, back, zN)` and `atY(H * (lo + (hi - lo) * tp))`. The harp branch is untouched.
4. `j`, `side`, `plane`, `back` and `deck` are unchanged. `j` stays the deck index, so construction staging (`onBuiltDeck`) and the dense-stay thinning in `engine.ts` (`c.j % step`) behave as before. While the deck is under construction, the stays nearest the pylons are the highest ones, which matches the press ("K0 stays at the top").
5. Update the comment "outer stays anchor highest (no crossing)" so it says this is the normal order.

### 3.3 `src/lib/validate.ts`

Report `stay_order` as a problem unless it is `undefined`, `'normal'` or `'reversed'`.

### 3.4 Unit tests (`src/lib/bridge3d.test.ts`)

These are the tests I ran in the prototype, and they pass. Use base `H`, 2 planes, `semi_fan`, `cables_per_side: 8`, `back_stay_deck_m: [20, 140]`, `main_stay_deck_m: [20, 260]`.

1. **Reversed ordering.**
   - Same cable count as normal, and no `stay_order` warning.
   - Exactly 8 groups (pylon × side × plane).
   - Within each group, sorted by deck distance from the pylon, the anchor height **strictly decreases**.
2. **Re-pairing only.**
   - For every cable, `deck` and `back` equal the normal build's cable with the same (pylon, side, plane, j).
   - `top` y and z equal the normal build's cable with j' = n − 1 − j, so the anchor sets are identical and only the pairing differs.
3. **Defaults and harp.**
   - `stay_order: 'normal'` deep-equals omitting the field.
   - Harp plus `reversed` warns `'stay_order ignored for harp stays'` and deep-equals harp without it.
4. **Fan.** The `fan` pattern with `reversed` gives the same anchor heights as without it.
5. **Validation.** `model3dProblems` flags `'twisted'` and accepts `'reversed'`.
6. Add a **custom-pylon case**: the Tứ Liên-like `pylon_custom` from §4, with anchor zones on the posts. Plane 0 stays must keep top z < 0 and deck z < 0 (no plane crossing). The j = 0 stay must have top y ≈ E + 141, and j = 18 must have top y ≈ E + 92.

Data tests (`src/lib/data.test.ts`):

- Add `'stay_order'` to the schema `KEYS` list.
- Make it opt-in: only `cau-tu-lien` has `stay_order` set.
- Add `cau-tu-lien` to the `main_stay_deck_m` opt-in list in the test (l.~787) and to `G15_OK` in `gen_bridges.py` (l.~1309).

In the round-8 Tứ Liên test, assert:

- every main and back fan is reversed (the j = 0 top is the highest; tops decrease with j);
- main-side deck anchors lie in 28–244 m from the pylon;
- plane separation is intact (`sign(top z) === sign(deck z)`).

## 4. Data changes (`cau-tu-lien`)

### 4.1 `REVIEW_R1["cau-tu-lien"]["set"]` in `scripts/gen_bridges.py` (l.~1021)

Add:

```json
"stay_order": "reversed",
"main_stay_deck_m": [28, 244]
```

Keep `back_stay_deck_m: [28, 244]`, `cables_per_side: 19` and the anchor zones (legs 2 and 3, y 92–141) as they are.

### 4.2 Generator asserts

In the Tứ Liên regression block (l.~1249), assert `stay_order == "reversed"` and `main_stay_deck_m == [28, 244]`. Add an opt-in assert that only `cau-tu-lien` sets `stay_order`.

### 4.3 Texts

- `pylons`: append ", dây văng hai mặt phẳng đan chéo (neo thấp nhất trên tháp nối với điểm neo xa nhất trên dầm)".
- `pylons_en`: append "; two crossed stay planes (the lowest pylon anchor goes to the farthest deck anchor)".
- M3D `notes`: add "Round 14: crossed ('twisted', đan chéo) stays: in each plane the stay nearest the pylon on the deck anchors highest on the pylon (K0 at the top, Soha 11/2026) and the farthest anchors lowest, so the fans show a concave envelope as in the VOV elevation drawing; main deck anchors 28–244 m (12 m closure)."
- Add the Hà Nội Online source (two planes, đan chéo).

## 5. Acceptance criteria (I will re-render)

Cameras (`--url` on your own dev server):

- **`--az -68 --el -3 --target pylon0`**: the user's render.
- **`--az 0 --el 0 --target pylon0`**: side elevation, to compare with `s_fan.png`.
- `--az -72 --el -3 --target pylon0` and `--az -55 --el 6 --target unit`.
- `--views side,front,three_quarter,top`.

Criteria:

1. **Envelope (P0).** In the side elevation, both fans of each pylon show the **concave envelope** of the drawing: stays visibly cross; the steepest stay leaves from the top of the anchor zone (≈ 141 m above deck); the flattest outer stay leaves from its bottom (≈ 92 m). Nothing looks like the nested straight-edged semi-fan of round 8.
2. **User-render camera.** Both pylons' fans flare in the "trumpet" form of the render. The two planes stay on their own sides of the bridge, and no stay crosses between the posts.
3. **Pairing (data and geometry).** On every side, plane and pylon: deck anchors run 28–244 m from the pylon in 12 m steps (19 stays); the j = 0 stay is anchored highest and the j = 18 stay lowest. 152 stays in total when complete.
4. **No regressions.**
   - No new warnings for Tứ Liên.
   - Every other bridge renders identically: `stay_order` is absent everywhere else, and the test deep-equals normal versus omitted.
   - `npm test`, `typecheck`, `lint` and `build` pass.
   - The docs (schema line) are updated.

## 6. Open points

- The anchor zone could be tightened to 88–137 m to match the drawing exactly. That is optional and invisible at card scale.
- If a future bridge needs the reversal on one side only, extend the type to `"reversed_main" | "reversed_back"`. Not needed now.
