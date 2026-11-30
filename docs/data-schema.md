# Bridge data schema (shared contract: researcher / designer / engineer)

File: `data/bridges.json` — array of Bridge objects.

```ts
type Status = "completed" | "under_construction" | "planned";

interface BridgeImage {
  url: string;          // direct image URL (prefer Wikimedia Commons)
  credit: string;       // author / owner
  license: string;      // e.g. "CC BY-SA 4.0"; "unknown" if not free
  source: string;       // page where image was found
}

interface Bridge {
  id: string;                    // kebab-case slug, e.g. "cau-my-thuan-2"
  name_vi: string;               // "Cầu Mỹ Thuận 2"
  name_en?: string;
  status: Status;
  structure_type: "cable_stayed" | "extradosed";
  usage: ("road" | "rail" | "metro" | "pedestrian")[];  // e.g. ["road","rail"] for combined bridges
  province: string;              // current province (post-July-2025 34-unit structure)
  province_former?: string[];    // pre-2025 province(s) on each bank
  crosses?: string;              // river / channel / sea strait
  roads: string[];               // e.g. ["CT.01"], ["QL1A"], ["ĐT.830"]; [] for rail-only
  railways?: string[];           // e.g. ["Đường sắt tốc độ cao Bắc–Nam"], ["Đường sắt Lào Cai–Hà Nội–Hải Phòng"], ["Metro số 2 TP.HCM"]
  construction_start?: number;   // year construction began
  opened?: number;               // year opened to traffic (or planned)
  main_span_m: number;           // must be > 150
  total_length_m?: number;
  width_m?: number;
  lanes?: number;
  cable_stayed_spans?: number;   // number of cable-stayed main spans (1 = classic)
  span_arrangement?: string;     // e.g. "150 + 350 + 150 m"
  pylons?: string;               // count / shape / height (Vietnamese; shown in VI mode)
  pylons_en?: string;            // English version (EN mode; each falls back to the other)
  investor?: string;
  cost?: string;
  nav_clearance?: {              // tĩnh không thông thuyền
    height_m?: number;           // vertical clearance (H) above design high water
    width_m?: number;            // channel width (B)
    reference?: string;          // e.g. "above H5%" / "mực nước cao thiết kế"
    source?: string;
  };
  model3d?: Model3D;             // parameters for the schematic 3D model (see below)
  lat: number;
  lng: number;
  images: BridgeImage[];
  sources: string[];             // URLs backing the facts
  confidence: "verified" | "needs_check";
  notes?: string;                // conflicts between sources, caveats
}
```

```ts
// Schematic 3D model parameters (approximate; drawn procedurally, not a survey model)
interface Model3D {
  spans_m: number[];             // full span list of the stay-cabled unit, e.g. [150, 350, 150]
  pylon_shape: "H" | "A" | "inverted_Y" | "diamond" | "single" | "inverted_V" | "other";
  pylon_heights_m: number[];     // one per pylon, height above deck or total (say which in notes).
                                 //   With pylon_custom, unequal values scale each pylon's above-deck geometry by h_i / max(h).
  pylon_height_ref: "above_deck" | "total";
  cable_planes: 1 | 2;
  cable_pattern: "fan" | "semi_fan" | "harp";   // harp stays are drawn parallel on each side of a pylon
  cables_per_side?: number;      // stays per pylon per side per plane, if known
  deck_width_m: number;
  deck_type?: "concrete" | "steel" | "composite";
  approach_length_m?: number;    // approaches each side, for context
  extradosed?: boolean;          // low pylons, short stays
  deck_plan_radius_m?: number;   // horizontal curve radius of the deck (omit if straight)
  deck_crest_m?: number;         // vertical curve: deck rise at mid-unit (parabola, 0 at the unit ends)
  deck_elevation_m?: number;     // deck height above water at the unit ends; replaces the clamp(0.1 × main span, 12, 45) heuristic.
                                 //   Still raised if the deck at the centre of the widest main span (this + the crest there)
                                 //   is below nav_clearance.height_m + deck depth + 1 (with a warning).
                                 //   Custom pylon tips are local y above this, so it sets their total height too.
  deck_section?: "box" | "truss";// girder: box (default) or a truss / double-deck girder (two chord slabs + Warren web)
  deck_depth_m?: number;         // girder depth; truss: distance between the chords (default 12 m)
  deck_haunch?: { depth_at_pylon_m: number; length_m: number }; // G17: haunched box girder. The deck top is unchanged; at
                                 //   distance s < length_m from a pylon the girder depth is deck_depth + (depth_at_pylon_m − deck_depth)
                                 //   · (1 − s/length_m)², with length_m clamped per side to half-way to the next pylon or to the unit
                                 //   end (warning). Box section only (truss: ignored, warning); ignored (warning) if not deeper than
                                 //   the deck; approaches are not haunched; the nav check uses the plain depth. Thuận An: {9.5, 85}
  back_stay_planes?: 1 | 2;      // with cable_planes = 1: 2 splits the back-span stays to both deck edges (Trần Thị Lý);
                                 //   main-span stays stay in the central plane
  back_stay_count?: number;      // G11: stays per plane on each back side (toward a unit end), integer 1–60; default cables_per_side
  back_stay_deck_m?: [number, number]; // G11: back-side deck anchors spread linearly from..to metres from the pylon station
                                 //   toward the unit end (lowest pylon anchor ↔ from), clamped to [1, distance to end − 1],
                                 //   no snapping to auxiliary piers; ignored for harp (warning). Trần Thị Lý: [181, 195]
  main_stay_deck_m?: [number, number]; // G15: the same for the main sides (main span, or toward the next pylon): deck anchors
                                 //   from..to metres from the pylon station, clamped to [1, stay reach − 1] (half-way to the
                                 //   next pylon; warning); swapped if from > to; ignored for harp (warning). Phước An: [24, 105]
  stay_order?: "normal" | "reversed"; // G19, default "normal": on each side and plane the stay nearest the pylon on the
                                 //   deck anchors lowest on the pylon (nested, no crossing). "reversed" (Tứ Liên, "dây đan
                                 //   chéo"): the nearest deck anchor goes to the highest pylon anchor and the farthest to the
                                 //   lowest, so all stays on a side cross (concave envelope). Main and back sides, built-in and
                                 //   custom pylons, with or without main/back_stay_deck_m. Deck and pylon anchor positions are
                                 //   unchanged; only the pairing flips. Harp: ignored (warning). Fan: no visible effect
  back_stay_order?: "normal" | "reversed"; // G20: overrides stay_order on back sides only (main sides keep stay_order).
                                 //   Unset: back sides follow stay_order. Trần Thị Lý: "reversed" (crossed red back stays,
                                 //   nested main stays). Harp: ignored (warning "back_stay_order ignored for harp stays")
  bank_into_unit_m?: [number, number]; // G21, default [0, 0]: the start / end bank slab extends this far into the stayed
                                 //   unit (metres from station 0 / from the unit end), both >= 0; each is clamped so the
                                 //   bank stops >= 15 m short of the nearest pylon (warning "bank_into_unit_m clamped").
                                 //   Piers on the bank keep their geometry. Trần Thị Lý: [55, 0] (west back spans on land)
  back_stay_ground?: {           // G22: back stays anchored in the ground instead of on the deck (back sides only)
    from: [number, number, number]; // [d, z, y] anchor of the stay with t = 0 (nearest the pylon)
    to: [number, number, number];   // [d, z, y] anchor of the stay with t = 1; stay t lands at from + (to − from)·t
                                 //   d > 0: metres from the pylon station toward the unit end (may exceed the unit end:
                                 //   anchors on the bank); z >= 0: lateral offset, mirrored per back plane (plane 0 → −z,
                                 //   plane 1 → +z; one back plane: z as given); y >= 0: height above water
    plinth?: { width_m: number; height_m: number }; // optional concrete plinth per plane along the anchor row, top at y
                                 //   (the anchor is the plinth top; warning "back_stay_ground plinth below bank top" when
                                 //   y − height_m is below the 4 m bank top for anchors beyond the unit end)
  };                             //   back_stay_count / back_stay_planes / back_stay_order apply unchanged. Wins over
                                 //   back_stay_deck_m (warning "back_stay_deck_m ignored (back_stay_ground)"); harp:
                                 //   ignored (warning). Anchors beyond the unit end below the 4 m bank top: warning
                                 //   "back_stay_ground below bank top". Trần Thị Lý: from [260, 18.5, 5.5] to [260, 35, 5.5],
                                 //   plinth 3 × 1.5 m (two rows perpendicular to the axis on the west bank beside the approach road)
  deck_closed?: boolean;         // G16: deck is continuous (all closures done) although the bridge is not open. With status
                                 //   under_construction the full deck is drawn with no form travellers; the status is unchanged
  auxiliary_piers_m?: number[];  // auxiliary piers, distances from the unit start (back-stays may anchor over them)
  pylon_colour?: string;         // "#rrggbb" or a named colour: white grey red orange yellow green blue purple brown black
  stay_colour?: string;          //   (all colours are rendered muted, study-model style)
  back_stay_colour?: string;     // back-span stays; defaults to stay_colour
  deck_colour?: string;
  colour_mode?: "muted" | "vivid"; // G14, default "muted" (saturation ≤ 0.45, study-model tint). "vivid": hex colours on this
                                 //   bridge (pylon/leg/strut/panel/stay/deck) keep their sRGB saturation; only the sRGB lightness
                                 //   is clamped to 0.30–0.80 (stays then get the usual theme lightness). Named colours unchanged.
                                 //   For signature colours that must read as themselves (Ngọc Hồi copper + golden stays)
  pylon_custom?: PylonCustom;    // for curved / leaning / sculptural pylons (Ba Son, Tứ Liên, Cần Giờ...)
  confidence: "verified" | "estimated";
  notes?: string;
}
```

```ts
// Custom pylon geometry, in metres, in the pylon's local frame:
// x = along bridge axis (+ toward main span), y = up from deck, z = across bridge.
interface PylonCustom {
  description: string;                     // plain words, e.g. "single curved leg leaning back 10°, top bends toward main span"
  legs: {                                  // one entry per leg (1 for single, 2 for H/A/...)
    centerline: [number, number, number][];// polyline from start to tip; >= 3 points, smooth curve drawn through them.
                                           // Usually starts at the footing (below deck); a leg may also start at a given
                                           // point above the deck, e.g. twin blades rising from a merge point (Tứ Liên).
    width_base_m: number; width_top_m: number; depth_base_m?: number; depth_top_m?: number;
    twist_deg?: number;                    // rotate the section about the centreline, 0 at the start → twist_deg at the tip
    colour?: string;                       // G12: this leg's colour (same values as pylon_colour); default pylon_colour
  }[];
  crossbeams_y_m?: number[];               // heights of cross-beams between legs
  crossbeam_depth_m?: number;              // vertical depth of those cross-beams (default square, max(1.5, 0.8 × leg top width))
  crown?: "pointed" | "rounded" | "flat";  // legs whose tips meet: sharp apex (default), smooth arch, or a flat head beam
  struts?: { a: [number, number, number]; b: [number, number, number]; width: number;   // extra straight members
             colour?: string }[];          //   G12: per-strut colour; default pylon_colour
  panels?: {                               // G13: flat infill between legs (a gate, a wall), in the cross-bridge plane:
    top: [number, number][];               //   (z, y) polylines, >= 2 points each, z non-decreasing (equal z = vertical step),
    bottom: [number, number][];            //   both starting and ending at the same z; top >= bottom everywhere.
    depth_m: number;                       //   The region between them is extruded along x over x_m ± depth_m / 2.
    x_m?: number;                          //   default 0. Edges are drawn smooth (shape-preserving cubic) through the points.
    colour?: string;                       //   G12: default pylon_colour. Panels do not set the tip, anchors or crossbeams.
  }[];                                     //   Ngọc Hồi: the red "Sun Gate" (U upper edge, round-headed arch below)
  pile_cap?: {                             // foundation block at the foot of every pylon (same local frame), drawn in plain
    length_x_m: number; width_z_m: number; //   concrete whatever pylon_colour is. x ∈ ±length/2, z ∈ ±width/2,
    top_y_m: number; thickness_m: number;  //   y ∈ [top − thickness, top] (top ≤ 0; the waterline is y = −deck elevation)
    rounded_ends?: boolean;                //   stadium plan: semicircular ends (diameter = length_x_m) on the ±z ends
    chamfer_m?: number;                    //   G18: box cap only (not with rounded_ends). Cuts the four vertical corners at
                                           //   45° by chamfer_m along each axis, 0 < chamfer_m ≤ min(length, width) / 2:
                                           //   an octagon, or with length_x_m / 2 an elongated hexagon pointed at ±z.
                                           //   Absent = plain box (unchanged). Đại Ngãi 1 (round 11)
  };
  anchor_zone: { y_from_m: number; y_to_m: number; leg: number;    // where stays attach on each leg
                 side?: "main" | "back" }[];                      //   side: zone only for main-span or back-span stays
                                                                   //   (zones without it serve both). Per-side zones anchor
                                                                   //   on the leg's real z, even with one cable plane, so a
                                                                   //   mast can carry the main plane and two rear legs the
                                                                   //   split back planes (Nguyễn Trãi).
  mirror_for_other_pylons?: boolean;       // multi-pylon bridges: reuse mirrored
  reference_images?: string[];             // URLs used to derive the shape
}
```

Status colors: completed = green border, under_construction = yellow, planned = red.

Client decisions (2026-11-25): include extradosed bridges (tag on card); include railway / metro bridges (main span > 150 m); Cần Giờ stays "planned"; `opened` = year opened to traffic; province = 34-unit scheme.

Generation: `data/bridges.json` is generated by `scripts/gen_bridges.py` from the seed tables, `research/shapes/<id>.json` (pass-2 shapes, authoritative), `PHASE6` (applied to every bridge for keys the shape file does not set) and `REVIEW_R1` (model review round 1, applied last). The generator rejects non-schema `model3d` keys (`colour`, `image_issue`, `auxiliary_piers_m_from_end` are folded into notes / `auxiliary_piers_m`).

