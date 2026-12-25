// Mini RTS
// You (blue) vs the computer (red) with fog of war. Pick the Classic or Large map on the start screen.
// Settler -> deploys into a Headquarters.
// HQ builds Barracks (trains Soldiers) and Refinery (builds Extractors).
// Extractors collect Ore and bring it back to a Refinery for credits.
// Destroy everything the enemy owns to win.

'use strict';

// ---------- Maps ----------
// Each layout describes YOUR side (bottom-left). The enemy's side is the same, mirrored, so both are fair.
const MAPS = {
  // Legion 1 "Beachhead" (v5.76, from your drawing): ONE-SIDED (solo: nothing mirrored, no river, no island). You land
  // bottom right; a ridge above the beach leaves the way out on the left; a long ridge from the left edge, a ridge up the
  // right and one across the top make a cup round the Ashen base, open to the west, so you wind round to reach it.
  legion1: {
    label: 'Legion 1', W: 1800, H: 2300, start: { x: 1560, y: 2150 }, solo: true,
    fields: [{ x: 800, y: 1010, nodes: 8, amount: 500, spread: 85 }],
    island: { r: 0, nodes: 0, amount: 0, spread: 0 },
    ridges: [
      [[[585, 1930], [1092, 1820], [1880, 1800]], 60],                                          // above the beach (the way out is on the left)
      [[[-40, 1131], [585, 1199], [858, 1267], [1131, 1384], [1365, 1306], [1531, 1092]], 55],   // across the middle, from the left edge
      [[[1531, 1092], [1482, 799], [1482, 487], [1521, 429]], 55],                               // up the right
      [[[1521, 429], [1170, 390], [517, 419]], 55],                                               // across the top
    ],
    forests: [], plateaus: [], river: { amp: 0, period: 1, half: 0 }, bridges: [], ruins: [], villages: [],
  },
  // Legion 3 (v5.87, from your drawing, turned on its side): ONE-SIDED. You drive in at the bottom right; a dirt road winds
  // left along the bottom, up and round the forests on the left, and back across the top to the Ashen base in the top
  // right, which is walled off (a gap where the road goes in) with the mountain closing it off below.
  legion4: {   // (v6.08, your drawing: a river across the middle, the low ground; the north and south high; you top left, the Ashen bottom right behind a wall)
    label: 'Legion 4', W: 2100, H: 2980, start: { x: 400, y: 270 }, solo: true, noSea: true,
    fields: [   // your yellow dots
      { x: 1106, y: 110, nodes: 7, amount: 500, spread: 80 }, { x: 1470, y: 190, nodes: 7, amount: 500, spread: 80 },
      { x: 1288, y: 1235, nodes: 8, amount: 500, spread: 85 }, { x: 640, y: 1770, nodes: 8, amount: 500, spread: 85 },
      { x: 1094, y: 2800, nodes: 8, amount: 500, spread: 85 },
    ],
    island: { r: 0, nodes: 0, amount: 0, spread: 0 },
    ridges: [   // your grey and white lines (all rock)
      [[[1277, -20], [1288, 217], [1231, 399], [1186, 490], [1167, 575]], 34],                         // down from the top, between the two top ore fields
      [[[838, 1530], [846, 1760], [855, 2018]], 30], [[[560, 1985], [855, 2018], [912, 1950]], 28],     // the spike below the river, by the left ore
      [[[319, 2098], [376, 2223], [456, 2303], [798, 2337], [958, 2269], [1231, 2063], [1345, 2006], [1415, 1975]], 34],   // (its east end runs into the Ashen plateau's cliff, so there's no way round between them: 7 Dec, your call)   // the long line across the south: the high ground's edge
    ],
    forests: [[433, 1060, 400, 300, 0], [262, 1725, 270, 230, 0], [296, 2730, 260, 290, 0]],   // your green
    streams: [[[[-40, 1440], [500, 1445], [1000, 1452], [1500, 1458], [2140, 1462]], 70]],      // your blue river ([points], half its width)
    bridgesXY: [{ x: 1664, y: 1456, hw: 46, hh: 104, vertical: true }],                          // your brown bridge (runs north to south)
    plateaus: [{ x: 1222, y: 890, rx: 235, ry: 165, tilt: 0, ramps: [-Math.PI / 2], rim: 34 },  // your half circle: high ground over the river ore, climbed from the north
      { x: 150, y: 70, rx: 700, ry: 470, tilt: 0, ramps: [-0.06, 0.68], rampW: 0.1, rim: 46 },
      { x: 2093, y: 2325, rx: 780, ry: 815, tilt: 0, ramps: [Math.PI], rampW: 0.2, rim: 46 }],          // the Ashen base's corner, high ground (7 Dec, your call; its cliff takes the place of the long ridge's east end): one ramp, facing west, closed by their Gate                // your base's corner, high ground too (7 Dec, your call; its cliff takes the place of the ridge that ran above the big wood): ramps east (towards the ore) and south-east (towards the river)
    river: { amp: 0, period: 1, half: 0 }, bridges: [], ruins: [], villages: [],
  },
  legion3: {
    label: 'Legion 3', W: 3000, H: 2120, start: { x: 2721, y: 1833 }, solo: true, noSea: true,   // (no sea on this one: your call)
    fields: [   // your pink specks
      { x: 238, y: 194, nodes: 8, amount: 500, spread: 90 }, { x: 1339, y: 384, nodes: 7, amount: 500, spread: 80 },
      { x: 1879, y: 151, nodes: 7, amount: 500, spread: 80 }, { x: 1836, y: 1111, nodes: 9, amount: 500, spread: 90 },
      { x: 2786, y: 1402, nodes: 8, amount: 500, spread: 90 }, { x: 1728, y: 1833, nodes: 8, amount: 500, spread: 90 },   // (v5.92: 2 more crystals a field and a little more spread, your call; were 6/5/5/7/6/6)
    ],
    island: { r: 0, nodes: 0, amount: 0, spread: 0 },
    ridges: [   // the mountain: narrow in the middle, broad where it meets the right edge
      [[[1274, 518], [1512, 593], [1728, 712], [1944, 841]], 50],
      [[[1944, 841], [2268, 938], [2592, 1024], [3040, 1078]], 95],
    ],
    forests: [[950, 496, 302, 173, 0], [475, 970, 194, 345, 0], [1242, 1467, 259, 539, 0], [1040, 1833, 300, 194, 0]],   // (v5.91: the long south wood's west end cleared for an Ashen Oil Derrick, your circle; it was [691, 1833, 648, 194])
    roads: [[[3000, 2016], [2786, 1833], [2484, 1488], [2289, 1413], [1814, 1398], [1685, 1337], [1624, 1208], [1609, 927], [1490, 798], [1296, 755], [1015, 798], [886, 906], [832, 1078], [821, 1402], [713, 1520], [518, 1570], [346, 1520], [248, 1380], [222, 1078], [238, 733], [389, 388], [562, 280], [929, 226], [1296, 259], [1836, 291], [2073, 399], [2246, 550], [2376, 593], [2657, 625]]],
    plateaus: [], river: { amp: 0, period: 1, half: 0 }, bridges: [], ruins: [], villages: [],
  },
  classic: {
    label: 'Classic', W: 2400, H: 1500, start: { x: 230, y: 1270 },
    fields: [   // your home field, then your flank field
      { x: 470, y: 1215, nodes: 7, amount: 500, spread: 85 },
      { x: 640, y: 380, nodes: 8, amount: 400, spread: 110 },
    ],
    island: { r: 280, nodes: 14, amount: 500, spread: 160 },
    ridges: [
      [[[-30, 1100], [135, 1092], [300, 1060], [480, 1087]], 28],   // wall north of your base, right to the map edge (as on Large, scaled down)
      [[[655, 1053], [700, 1200], [673, 1347]], 28],   // wall east of your base (gap at the bottom): two ways in, like the bigger maps
    ],
    forests: [[380, 625, 180, 140, -0.15], [385, 455, 195, 180, 0], [535, 525, 85, 70, 0], [560, 575, 130, 65, 0.05], [800, 230, 90]],   // [x, y, r] or a jungle [x, y, rx, ry, tilt]; the jungle hides a small ruined base
    plateaus: [
      { x: 930, y: 470, rx: 175, ry: 130, tilt: 0.2, ramps: [3.0, 1.5] },   // high ground: cliff all round except the ramps
      { x: 985, y: 935, rx: 168, ry: 118, tilt: 0.94, ramps: [2.51], overhang: true, rim: 27 },
      { x: 658, y: 822, rx: 108, ry: 74, tilt: -0.6, ramps: [2.3], rim: 32 },   // beside the road to the island's west bridge: with the lookout it pinches the road   // a small river lookout by the island's west bridge (as on Large, scaled down)
      { x: 1110, y: 1405, rx: 90, ry: 62, tilt: -0.1, ramps: [2.88], rim: 32 },   // a small plateau watching your river bridge and the village beside it
    ],
    river: { amp: 70, period: 230, half: 36 },
    bridges: [{ y: 230, hw: 62 }],                     // river bridges on your half (mirrored for theirs)
    ruins: [{ x: 410, y: 475, clearing: [110, 78], buildings: [['barracks', -48, -6], ['radar', 50, 6]] }],   // the small map's ruined base: a Barracks and a Radar
    villages: [{ x: 1060, y: 1175, derrick: [0, 0], houses: [[-72, 44], [68, 40]], out: [-240, -60] }],   // a small village by your river bridge: an Oil Derrick and two houses
  },
  large: {   // laid out like the Huge map, scaled down: base cliff to the map edge, one bridge per river arm, three plateaus a side
    label: 'Large', W: 3600, H: 2250, start: { x: 300, y: 1950 },
    fields: [
      { x: 720, y: 1800, nodes: 8, amount: 500, spread: 100 },    // home field
      { x: 330, y: 1150, nodes: 8, amount: 500, spread: 105 },    // expansion: north of your base
      { x: 1290, y: 2080, nodes: 8, amount: 500, spread: 100 },   // expansion: along the south edge
      { x: 950, y: 480, nodes: 10, amount: 600, spread: 130 },    // contested flank field
    ],
    island: { r: 380, nodes: 18, amount: 600, spread: 230 },
    ridges: [
      [[[-40, 1650], [200, 1640], [450, 1590], [720, 1630]], 32],   // wall north of your base, right to the map edge (gap only at the east end)
      [[[980, 1580], [1050, 1800], [1010, 2020]], 32],   // wall east of your base (gap at the bottom)
      [[[1350, 600], [1420, 900]], 30],                  // ridge near the river
      [[[1650, 1722], [1798, 1700]], 30],                // ridge across the road from the bridge plateau (the pinch onto your bridge)
      [[[1339, 385], [1504, 235]], 28],                  // rocks by the top bridge
    ],
    forests: [[930, 875, 330, 270, 0.25], [600, 820, 390, 175, -0.08], [490, 560, 290, 230, 0], [400, 720, 170, 130, 0], [700, 1110, 190, 150, 0.3], [1150, 330, 120]],   // the big jungle sits on the routes between the bases, an old ruined base in its middle
    plateaus: [
      { x: 1480, y: 1357, rx: 200, ry: 135, tilt: 0.94, ramps: [2.51], overhang: true },   // lookout over the island, by its west bridge: juts out over the river
      { x: 1082, y: 1268, rx: 160, ry: 110, tilt: -0.6, ramps: [2.3] },   // beside the road to the island's west bridge: with the lookout it pinches the road
      { x: 1597, y: 2022, rx: 140, ry: 95, tilt: -0.1, ramps: [2.88] },   // overlooks your river bridge; with the ridge above it, pinches the road onto the bridge
    ],
    river: { amp: 90, period: 320, half: 40 },
    bridges: [{ y: 370, hw: 70 }],   // one crossing above the island (and its mirror below), plus the two island bridges
    // a neutral village by your river bridge (its mirror sits by the computer's), guarded by the bridge plateau
    villages: [{ x: 1480, y: 1795, derrick: [0, 0], houses: [[-100, 62], [96, 58], [-84, -82]], out: [40, -230] }],
    // an old ruined base in a clearing in the middle of the big jungle on your side (its mirror is on the computer's)
    ruins: [{ x: 520, y: 650, clearing: [140, 115], buildings: [['barracks', -64, -30], ['power', 66, -34], ['radar', 0, 56]] }],
  },
  huge: {   // the base corner is laid out like Large's; the extra room is all in the ground between the bases
    label: 'Huge', W: 4800, H: 3000, start: { x: 400, y: 2600 },
    fields: [
      { x: 820, y: 2450, nodes: 8, amount: 500, spread: 100 },    // home field
      { x: 430, y: 1560, nodes: 8, amount: 500, spread: 105 },    // expansion: north of your base
      { x: 1700, y: 2780, nodes: 8, amount: 500, spread: 100 },   // expansion: along the south edge
      { x: 1560, y: 1930, nodes: 8, amount: 500, spread: 100 },   // forward field, out in front of your base
      { x: 1250, y: 640, nodes: 10, amount: 600, spread: 130 },   // contested flank field
      { x: 330, y: 330, nodes: 7, amount: 600, spread: 95 },      // far corner field
    ],
    island: { r: 500, nodes: 22, amount: 600, spread: 300, ring: [290, 440], inner: 18 },   // gold round the island's edge (near the river and the lookouts) plus plenty across the middle   // gold scattered round the island's edge, near the river (and the lookouts)
    ridges: [
      [[[-40, 2300], [300, 2290], [550, 2240], [820, 2280]], 32],   // wall north of your base, right to the map edge (gap only at the east end)
      [[[1080, 2230], [1150, 2450], [1110, 2720]], 32],   // wall east of your base (gap at the bottom)
      [[[2612, 610], [2415, 640]], 30],                   // ridge across the road from the bridge plateau (the pinch onto the bridge), across the river from your side
      [[[3002, 2500], [2782, 2700]], 30],                 // rocks by the south bridge, on the far side of the river (mirrored: by the north bridge on your side)
    ],
    forests: [[1220, 1180, 500, 345, 0.25], [700, 1160, 490, 210, -0.08], [650, 860, 390, 270, 0], [840, 1460, 240, 180, 0.3], [1530, 420, 160], [980, 1950, 130]],   // the big jungle sits on the routes between the bases, an old ruined base in its middle
    plateaus: [
      { x: 1979, y: 1806, rx: 250, ry: 165, tilt: 0.94, ramps: [2.51], overhang: true },   // lookout over the island, close to its west bridge: juts out over the river   // lookout over the island: juts out over the river
      { x: 1450, y: 1690, rx: 190, ry: 130, tilt: -0.6, ramps: [2.3] },   // beside the main road to the island's west bridge: with the river lookout it squeezes the road into a pinch about 150 wide
      { x: 2683, y: 290, rx: 160, ry: 110, tilt: -0.1, ramps: [-0.26] },  // overlooks the river bridge above the island, on the far bank; with the ridge below it, pinches the road onto the bridge
    ],
    river: { amp: 110, period: 420, half: 44 },
    bridges: [{ y: 480, hw: 74 }],   // one crossing above the island (and its mirror below), plus the two island bridges
    // neutral villages: an Oil Derrick and a few houses, each on the far side of a river bridge from one base.
    villages: [{ x: 2747, y: 560, derrick: [0, 0], houses: [[100, -62], [-96, -58], [84, 82]], out: [-40, 230] }],   // on the far side of the top bridge (its mirror is on your side of the bottom bridge)
    ruins: [{ x: 580, y: 920, clearing: [140, 115], buildings: [['barracks', -64, -30], ['power', 66, -34], ['radar', 0, 56]] }],   // old ruined base in the middle of the big jungle
  },
};
// ---------- Random maps (v5.60) ----------
// A Random map has the size of Classic, Large or Huge and keeps their shape: your base corner (with its walls and home ore field),
// a river down the middle with the gold island, and the mirror-image enemy half. Everything else is rolled from the map number:
// the river's bends, the island's size, where the bridge crosses, ore fields, forests, the jungle with its ruined base, ridges,
// plateaus and the village. Each one is checked before you play it (below, after the terrain is built) and rolled again if it fails.
const newMapNumber = () => 1 + Math.floor(Math.random() * 999999);
function generateMap(size, seed, attempt = 0) {
  const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  const base = MAPS[size], k = base.W / 3600, W0 = base.W, H0 = base.H;
  let st = (seed * 2654435761 + attempt * 40503 + 12345) >>> 0;
  const rnd = () => { st = (st + 0x6D2B79F5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // (the same number always rolls the same map)
  const R = (a, b) => a + rnd() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1));
  // the river (v5.60: a style is rolled): a narrow stream, the usual river, a wide river, or a lake round the gold island
  const style = ['stream', 'river', 'river', 'wide', 'lake'][RI(0, 4)];
  const river = { amp: Math.round(base.river.amp * R(0.6, 1.4)), period: Math.round(base.river.period * R(0.8, 1.3)),
    half: Math.round(base.river.half * (style === 'stream' ? R(0.65, 0.8) : style === 'wide' ? R(1.3, 1.55) : R(0.9, 1.1))) };
  const rx = y => W0 / 2 + river.amp * Math.sin((y - H0 / 2) / river.period);
  const island = { ...base.island, r: Math.round(base.island.r * R(0.88, 1.12) * (style === 'lake' ? 1.15 : 1)), nodes: Math.max(10, Math.round(base.island.nodes * R(0.75, 1.25))), amount: Math.round(base.island.amount * R(0.85, 1.2) / 50) * 50 };
  const ringW = Math.round(style === 'lake' ? R(90, 130) * k + 30 : style === 'stream' ? 28 : style === 'wide' ? 44 : 34);   // half the width of the water round the island
  { const land = island.r - ringW;   // keep the island's ore on its dry middle
    island.spread = Math.min(island.spread, Math.round(land * 0.72));
    if (island.ring) island.ring = [Math.round(land * 0.5), Math.round(land * 0.88)];
    if (island.inner) island.inner = Math.max(8, Math.round(island.inner * R(0.75, 1.25))); }
  // your start (v5.60: random): somewhere along the south of your half, near enough the sea for the boat to land you
  const S = { x: Math.round(W0 * R(0.07, 0.27)), y: Math.round(H0 - H0 * R(0.12, 0.19)) };
  // your base's wall (v5.60): rock round your base down to the sea - an L from the west edge if the base is in the corner,
  // otherwise a U with a west side too - with 2 or 3 entrances cut in random places
  const seaD = Math.round(H0 / 15 / 50) * 50;
  const bs = R(0.75, 1.4);   // the base's size (v5.60): from cramped to roomy
  const yN = Math.round(S.y - R(290, 360) * k * Math.max(0.9, bs)), xC = Math.round(S.x + R(480, 640) * k * bs), xW = Math.round(S.x - R(420, 560) * k * bs);
  const jit = v => Math.round(v * k * R(-1, 1));
  const top = [[Math.round((Math.max(xW, -40) + xC) / 2), yN + jit(40)], [xC, yN + jit(30)], [xC + jit(40), Math.round(yN + (H0 - yN) * R(0.35, 0.65))], [xC + jit(30), H0 + seaD + 30]];
  const wall = xW < 140 * k ? [[-40, yN], ...top]
    : [[xW + jit(30), H0 + seaD + 30], [xW + jit(40), Math.round(yN + (H0 - yN) * R(0.35, 0.65))], [xW, yN + jit(30)], ...top];
  const seg = wall.slice(1).map((q, i) => Math.hypot(q[0] - wall[i][0], q[1] - wall[i][1])), total = seg.reduce((a, b) => a + b, 0);
  const at = d => { for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const t = Math.min(1, d / seg[i]); return [wall[i][0] + (wall[i + 1][0] - wall[i][0]) * t, wall[i][1] + (wall[i + 1][1] - wall[i][1]) * t]; } d -= seg[i]; } };
  const gapW = R(190, 260) * k, gaps = [];
  const nGaps = RI(2, 3);
  for (let t = 0; gaps.length < nGaps && t < 300; t++) {   // the entrances, apart from each other, clear of the far ends and above the beach
    const d = R(gapW, total - gapW), [, y] = at(d);
    if (y > H0 - 120 * k || gaps.some(g => Math.abs(g - d) < gapW * 2.2)) continue;
    gaps.push(d);
  }
  const baseRidges = [];
  { let piece = [], cuts = gaps.flatMap(g => [g - gapW / 2, g + gapW / 2]).sort((a, b) => a - b);
    const stops = [...new Set([...seg.reduce((acc, l) => (acc.push(acc[acc.length - 1] + l), acc), [0]), ...cuts])].sort((a, b) => a - b);
    const inGap = d => gaps.some(g => Math.abs(g - d) < gapW / 2 - 0.5);
    for (let i = 0; i < stops.length - 1; i++) {
      const mid = (stops[i] + stops[i + 1]) / 2;
      if (inGap(mid)) { if (piece.length > 1) baseRidges.push([piece, 32]); piece = []; continue; }
      if (!piece.length) piece.push(at(stops[i]).map(Math.round));
      piece.push(at(stops[i + 1]).map(Math.round));
    }
    if (piece.length > 1) baseRidges.push([piece, 32]);
  }
  const bx0 = xW < 140 * k ? -9999 : xW - 120 * k, bx1 = xC + 120 * k, by0 = yN - 120 * k;
  const inBase = (x, y, r) => x + r > bx0 && x - r < bx1 && y + r > by0;
  const nearWall = (x, y, r) => baseRidges.some(([pts]) => pts.some((q, i) => i && segDist(x, y, pts[i - 1][0], pts[i - 1][1], q[0], q[1]) < r));
  const placed = [], free = (x, y, r) => placed.every(q => Math.hypot(x - q.x, y - q.y) > r + q.r);
  const onSide = (x, y, r) => x > r + 40 && y > r + 40 && y < H0 - r - 40 && x < rx(y) - river.half - r - 50 && Math.hypot(x - W0 / 2, y - H0 / 2) > island.r + ringW + r + 40;
  let loose = 1;   // when the ground is crowded, pick() relaxes its spacing a little at a time
  const pick = (r, ok) => { for (loose = 1; loose > 0.55; loose -= 0.15) for (let i = 0; i < 250; i++) { const y = R(r + 40, H0 - r - 40), x = R(r + 40, W0 / 2); if (onSide(x, y, r * loose) && !inBase(x, y, r * loose) && free(x, y, r * loose) && (!ok || ok(x, y))) return { x, y }; } return null; };
  const farFromStart = d => (x, y) => Math.hypot(x - S.x, y - S.y) > d * loose;
  // the bridge above the island (its mirror crosses below it)
  const bhw = Math.max(base.bridges[0].hw, river.half + 30), topY = H0 / 2 - island.r - ringW - 230 * k;
  const by = Math.round(R(0.07 * H0, topY));
  const bridges = [{ y: by, hw: bhw }];
  if (rnd() < 0.4) for (let t = 0; t < 20 && bridges.length < 2; t++) { const y2 = Math.round(R(0.05 * H0, topY)); if (Math.abs(y2 - by) > 230 * k) bridges.push({ y: y2, hw: bhw }); }   // sometimes a second crossing
  for (const b of bridges) placed.push({ x: rx(b.y), y: b.y, r: 140 * k }, { x: rx(H0 - b.y), y: H0 - b.y, r: 140 * k });
  // villages with an Oil Derrick (v5.60: random): one or two anywhere on your half, each with 2 to 4 houses round the Derrick
  const villages = [];
  for (let i = RI(1, 2), t = 0; villages.length < i && t < 6; t++) {
    const vr = 190 * k, at = pick(vr, farFromStart(600 * k)); if (!at) continue;
    const houses = [], hn = RI(2, 4), a0 = R(0, Math.PI * 2);
    for (let h = 0; h < hn; h++) { const a = a0 + h * Math.PI * 2 / hn + R(-0.35, 0.35), d = R(95, 120); houses.push([Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d)]); }
    const oa = Math.atan2(S.y - at.y, S.x - at.x) + R(-0.8, 0.8);   // its track heads out roughly toward your side
    villages.push({ x: Math.round(at.x), y: Math.round(at.y), derrick: [0, 0], houses, out: [Math.round(Math.cos(oa) * 230), Math.round(Math.sin(oa) * 230)] });
    placed.push({ x: at.x, y: at.y, r: vr + 20 * k });
  }
  // the jungle with an old ruined base in its clearing, well away from your base
  const forests = [], ruins = [];
  const J = pick(330 * k, farFromStart(900 * k));
  if (J) {
    const jr = R(300, 400) * k;
    forests.push([Math.round(J.x), Math.round(J.y), Math.round(jr), Math.round(jr * R(0.7, 0.85)), R(-0.4, 0.4)]);
    for (let i = RI(1, 2); i > 0; i--) { const a = R(0, Math.PI * 2), d = jr * R(0.6, 0.9); forests.push([Math.round(J.x + Math.cos(a) * d), Math.round(J.y + Math.sin(a) * d), Math.round(jr * R(0.45, 0.65)), Math.round(jr * R(0.35, 0.5)), R(-0.6, 0.6)]); }
    ruins.push({ ...base.ruins[0], x: Math.round(J.x), y: Math.round(J.y) });
    placed.push({ x: J.x, y: J.y, r: jr * 1.35 });
  }
  // plateaus (high ground with cliffs and one or two ramps)
  const plateaus = [];
  for (let i = 0; i < Math.max(2, base.plateaus.length); i++) {
    const pr = R(130, 200) * k, at = pick(pr + 40 * k, farFromStart(500 * k)); if (!at) continue;
    const ramps = [R(0, Math.PI * 2)]; if (rnd() < 0.5) ramps.push(ramps[0] + Math.PI + R(-0.6, 0.6));
    const pl = { x: Math.round(at.x), y: Math.round(at.y), rx: Math.round(pr), ry: Math.round(pr * R(0.62, 0.75)), tilt: R(-1, 1), ramps };
    if (pr < 110) pl.rim = 30;
    plateaus.push(pl); placed.push({ x: at.x, y: at.y, r: pr + 50 * k });
  }
  // ore fields (v5.60: more random): a home field somewhere inside your base, then a random number of fields over your half,
  // each with its own number of crystals, richness and spread, and now and then a small extra patch
  const fieldOf = (big) => ({ nodes: big ? RI(6, 10) : RI(3, 5), amount: Math.round(R(big ? 400 : 350, big ? 700 : 550) / 50) * 50, spread: Math.round(R(big ? 80 : 50, big ? 130 : 75) * k) });
  const home = fieldOf(true); home.nodes = Math.max(home.nodes, 7);
  let hx = null;
  for (let t = 0; t < 200 && !hx; t++) {
    const x = R(Math.max(xW, 0) + home.spread + 90 * k, xC - home.spread - 110 * k), y = R(yN + home.spread + 110 * k, H0 - home.spread - 50 * k);
    if (Math.hypot(x - S.x, y - S.y) > 210 * k + home.spread && !nearWall(x, y, home.spread + 90 * k)) hx = { x, y };
  }
  const fields = [hx ? { ...home, x: Math.round(hx.x), y: Math.round(hx.y) } : base.fields[0]];   // (no room for it: the map is rolled again, below)
  const want = base.fields.length - 1 + RI(-1, 1), wantMin = Math.max(1, base.fields.length - 3);
  for (let i = 0; i < want + RI(0, 2); i++) {
    const big = i < want, f = fieldOf(big), at = pick(f.spread + 90 * k, farFromStart((big ? 520 : 420) * k)); if (!at) continue;
    fields.push({ ...f, x: Math.round(at.x), y: Math.round(at.y) }); placed.push({ x: at.x, y: at.y, r: f.spread + 90 * k });
  }
  // rock ridges: short bent lines of two or three pieces
  const ridges = [...baseRidges];
  for (let i = RI(3, 5), tries = 0; i > 0 && tries < 20; tries++) {
    const a0 = pick(50 * k, farFromStart(450 * k)); if (!a0) continue;
    const pts = [[Math.round(a0.x), Math.round(a0.y)]]; let a = R(0, Math.PI * 2);
    for (let j = RI(2, 3); j > 0; j--) {   // each piece tries a few directions before the ridge stops growing
      let next = null;
      for (let t = 0; t < 8 && !next; t++) {
        const b = a + R(-0.7, 0.7) + (t > 3 ? Math.PI : 0), L = R(140, 250) * k, [px, py] = pts[pts.length - 1], nx = px + Math.cos(b) * L, ny = py + Math.sin(b) * L;
        if (onSide(nx, ny, 40) && !inBase(nx, ny, 40) && free(nx, ny, 15) && Math.hypot(nx - S.x, ny - S.y) > 400 * k) { next = [Math.round(nx), Math.round(ny)]; a = b; }
      }
      if (!next) break;
      pts.push(next);
    }
    if (pts.length < 2) continue;
    i--;
    ridges.push([pts, RI(28, 32)]); for (const [x, y] of pts) placed.push({ x, y, r: 60 * k });
  }
  // a few small woods
  for (let i = RI(2, 4); i > 0; i--) { const r = R(90, 200) * k, at = pick(r + 30 * k, farFromStart(420 * k)); if (!at) continue; forests.push([Math.round(at.x), Math.round(at.y), Math.round(r)]); placed.push({ x: at.x, y: at.y, r: r + 30 * k }); }
  // ponds: a few small bodies of water
  const ponds = [];
  for (let i = RI(1, 4); i > 0; i--) { const pr = R(55, 130) * k, at = pick(pr + 40 * k, farFromStart(420 * k)); if (!at) continue; ponds.push([Math.round(at.x), Math.round(at.y), Math.round(pr), Math.round(pr * R(0.55, 0.9)), R(0, Math.PI)]); placed.push({ x: at.x, y: at.y, r: pr + 40 * k }); }
  const short = !hx || gaps.length < 2 || fields.length < wantMin + 1 || plateaus.length < 2 || ridges.length < baseRidges.length + 2 || !ruins.length || !villages.length;   // too sparse: roll again
  return { label: 'Random', random: true, short, size, seed, attempt, style, baseSize: Math.round(bs * 100) / 100, walls: baseRidges.length, entrances: gaps.length, wantFields: wantMin + 1, W: W0, H: H0, start: S, fields, island, ringW, ridges, forests, plateaus, ponds, river, bridges, ruins, villages };
}
let mapChoice = 'large', randomSize = 'large', mapNumber = 0;
try {
  const m = localStorage.getItem('mini-rts-map'); if (MAPS[m] || m === 'random') mapChoice = m;
  if (MAPS[localStorage.getItem('mini-rts-rsize')]) randomSize = localStorage.getItem('mini-rts-rsize');
  mapNumber = parseInt(localStorage.getItem('mini-rts-seed'), 10) || 0;
} catch (err) {}
if (!mapNumber) { mapNumber = newMapNumber(); try { localStorage.setItem('mini-rts-seed', mapNumber); } catch (err) {} }
// Campaign (v5.76): a mission is picked on the start screen and kept here; it brings its own map (the page reloads)
const MISSION_MAPS = { legion1: 'legion1', legion2: 'legion1', legion3: 'legion3', legion4: 'legion4' };   // (Legion 3 has its own map, v5.87)   // (Legion 2 is fought on Legion 1's map, v5.79)
let campaignId = null;
try { const c = localStorage.getItem('mini-rts-campaign'); if (MISSION_MAPS[c]) campaignId = c; } catch (err) {}
if (campaignId) mapChoice = MISSION_MAPS[campaignId];
let MAP = mapChoice === 'random' ? generateMap(randomSize, mapNumber) : MAPS[mapChoice];

// ---------- Settings (tweak these to balance the game) ----------
const W = MAP.W, H = MAP.H;           // map size in world units (the land, where the game is played: both halves mirror each other in it)
// v5.57: a sea along the south edge, added below the land (nothing on the land moved): HT is the whole picture, land plus sea
const SEA = MAP.noSea ? 0 : Math.round(H / 15 / 50) * 50, HT = H + SEA;   // (noSea: a map with no sea, Legion 3, v5.87: your call)   // Classic 100, Large 150, Huge 200
const coastY = x => H + SEA * 0.3 + SEA * 0.08 * Math.sin(x / 260) + SEA * 0.05 * Math.sin(x / 97 + 1.3) + SEA * 0.025 * Math.sin(x / 41);   // where the beach meets the water
const CELL = 50;                      // fog-of-war grid size
const COLS = W / CELL, ROWS = HT / CELL;
const START_CREDITS = 1500;
const SANDBOX_MONEY = 1e6;           // Sandbox: your money is kept topped up to this
const INCOME = 1;                     // small trickle per second so nobody gets stuck at $0
const BUILD_RADIUS = 300;             // how far from your HQ you can place buildings
const BUILD_RADIUS_OTHER = 200;       // every other finished building (not walls) extends your build area this far

// v5.74: Light Tank 850 (was 700), Bulwark 700, Heavy Tank 1100 (was 1000): your calls. v5.52 prices (your picks, with the $500 loads): Sniper 250 (was 200), Buggy 400 (250), Light Tank 700 (400), Heavy Tank 1000 (700), Extractor 300 (150); v5.56: Artillery 500 (450)
const COST = { barracks: 300, refinery: 500, factory: 500, power: 200, mg: 300, cannon: 500, missile: 750, laser: 1000, wall: 20, gate: 150, soldier: 100, extractor: 350, buggy: 400, grenadier: 160, engineer: 200, rocket: 200, sniper: 250, light: 850, heavy: 1100, artillery: 500, tech: 600, radar: 300, medbay: 400, helipad: 500, heli: 800, sam: 600, settler: 3000, reactor: 1000, satellite: 1500, flamer: 200, flametank: 800, mrl: 900, bike: 400, bulwark: 700, stalker: 300, veil: 750 };   // (a new Settler is bought at the War Factory: the dearest thing in the game; $2,000 until v5.67)
const REFINERY_DOCK_CLEAR = 50;   // (v6.10, your call: was 14, and a building just below a Refinery could trap its Extractors for good)
const WALL_REACH = 150;              // walls, gates and SAM Sites can go this much further out than other buildings
// Turrets (v5.64): an Engineer builds them anywhere you can see, but never this close to an enemy building
const TURRET_TYPES = ['mg', 'cannon', 'missile', 'laser'], TURRET_KEEP_OUT = 300;
const isTurretType = t => t === 'mg' || t === 'cannon' || t === 'missile' || t === 'laser';
const isDefenceType = t => isTurretType(t) || t === 'sam';

const STATS = {
  settler:   { hp: 200, speed: 48, r: 22, sight: 180 },   // (speed 38 until v5.62, +25%) // (r 16 until v5.59: it's a bigger truck now, with the folded HQ on its back)
  soldier:   { hp: 60,  speed: 65, r: 9,  sight: 170, range: 85, dmg: 7, cooldown: 0.8 },   // (speed 52 until v5.62: every unit +25%)
  extractor: { hp: 400, speed: 42, r: 15, sight: 150, capacity: 500, rate: 50, unloadTime: 10 },   // (speed 34 until v5.62, +25%) // (v5.52: a $500 load mined at $50/s, paid out bit by bit over 10 s in the Refinery; was 150, 30/s, 1.5 s)   // (v5.93, your call: health 300 -> 400, about +30%: vehicles were the worst value per $1)
  buggy:     { hp: 190, speed: 119, r: 13, sight: 220, range: 110, dmg: 4,  cooldown: 0.25 },   // (v5.93, your call: health 140 -> 190, about +30%: vehicles were the worst value per $1)
  bulwark:   { hp: 520, speed: 85, r: 16, sight: 190, range: 120, dmg: 4, cooldown: 0.25, tank: true, carry: 5 },   // (v5.79, your call: health 500 -> 400, damage 5 -> 4 a shot, the Buggy's) // Bulwark (v5.73, the Legion's, your design; speed 85 and $700 since v5.74, were 62 and $650: faster than a Light Tank, your call): an armoured carrier for 5 infantry, a light machine gun like the Buggy's, crushes infantry (tank armour)   // (v5.93, your call: health 400 -> 520, about +30%: vehicles were the worst value per $1)
  stalker:   { hp: 55,  speed: 60, r: 9,  sight: 180, range: 140, dmg: 22, cooldown: 1.4, vsVehicle: 0.3, vsBuilding: 0.3 },   // Stalker (v5.75, the Ashen's, your pick): a forest hunter with a silenced rifle; in a forest it stays hidden even when firing, moves at full speed, sees normally and does +50% damage
  veil:      { hp: 300, speed: 90, r: 14, sight: 210, range: 170, dmg: 60, cooldown: 4, rocket: true, rockets: 2, reveal: 2, vsVehicle: 1.4, vsHeavy: 1.4, vsBuilding: 1, vsInfantry: 0.3 },   // Veil (v5.75, the Ashen's, your pick): an ambush truck under camouflage netting; hidden once still for 2 s or in a forest; a big pair of anti-tank rockets, then a long reload   // (v5.94, your call: 1.6x -> 1.4x vs vehicles; it was the best Ashen unit, 1.78-1.88 per $1, and killed Extractors fastest)
  bike:      { hp: 120, speed: 132, r: 11, sight: 210, range: 135, dmg: 22, cooldown: 2.4, rocket: true, rockets: 2, vsVehicle: 1, vsHeavy: 1, vsBuilding: 1.5, vsInfantry: 0.35 },   // Rocket Bike (v5.74, the Ashen's, your idea): a fast motorbike with a light rocket pod each side; fires both at once, vehicles first; rides through forests; no anti-air   // (speed 95 until v5.62, +25%) // fast, machine gun (damage 5 until v5.41)   // (v5.93, your call: too strong; 2x vs vehicles and 1.6x vs Heavy Tanks -> plain damage to every vehicle (1.5x / 1.2x for a moment first), and 0.5x vs infantry -> 0.35x (2 bikes beat 5 Soldiers every time; now the Soldiers win, losing 3); health stays 120 (it went to 140 and back the same day))
  light:     { hp: 600, speed: 60, r: 15, sight: 200, range: 130, dmg: 30, cooldown: 1.5, tank: true },   // (speed 60 until v5.62, +25%; 75 -> 60 in v6.09, your call: slower) // light tank: all-rounder   // (v5.93, your call: health 350 -> 450, about +30%: vehicles were the worst value per $1; then 600, your call)
  heavy:     { hp: 1300, speed: 50, r: 19, sight: 210, range: 140, dmg: 60, cooldown: 2.0, tank: true },   // (speed 40 until v5.62, +25%) // heavy tank: slow, very tough   // (v5.93, your call: health 1000 -> 1300, about +30%: vehicles were the worst value per $1)
  // artillery: very slow and fragile, but its shells fly further than a guard tower can shoot and wreck buildings.
  // It can only fire at what your side can see (its own sight is short), can't hit anything too close, and the
  // shells take a while to land, so moving units can dodge them.
  flamer:    { hp: 60,  speed: 58, r: 9,  sight: 160, range: 55, dmg: 6, cooldown: 0.25, flame: true, flameSplash: 30, vsInfantry: 1.5, vsBuilding: 1.5, vsVehicle: 0.4 },   // (v6.05, your calls: $200, was $250; its jet scorches anyone within 30 of the target at half damage, was 18)   // Flamethrower (v5.69): a short jet of fire, deadly to infantry and buildings, sets trees alight
  flametank: { hp: 700, speed: 55, r: 15, sight: 180, range: 70, dmg: 13, cooldown: 0.25, tank: true, flame: true, vsInfantry: 1.5, vsBuilding: 1.5, vsVehicle: 0.3 },   // Flame Tank (v5.69): the same, bigger; weak against other tanks   // (v5.93, your calls: health 450 -> 580 -> 700, damage 10 -> 13 a tick (52/s; it was 0.41 per $1 in the v5.93 Medium test))
  mrl:       { hp: 200, speed: 50, r: 15, sight: 180, range: 200, minRange: 90, dmg: 23, cooldown: 2, siege: true, salvo: 2, salvoGap: 0.12, splash: 35, flight: 0.5, arc: 22, spread: 22, vsBuilding: 1.5, vsVehicle: 0.8 },   // (range 300 until v5.78, your call) // Rocket Launcher (v5.69): fragile, long range. v5.72 (your call): 2 fast missiles every 2 s (was a salvo of 6 slow rockets every 8 s; damage per missile 30 to 23 so its damage per second stays about the same)
  artillery: { hp: 120, speed: 40, r: 13, sight: 150, range: 250, minRange: 80, dmg: 45, cooldown: 3.5, siege: true, splash: 40, flight: 1.3, spread: 14, vsBuilding: 3, vsVehicle: 0.6 },   // (speed 32 until v5.62, +25%; cooldown 4 -> 3.5 in v6.09, your call) // (speed 28 until v5.56)
  sniper:    { hp: 45,  speed: 56, r: 9,  sight: 220, range: 160, dmg: 75, cooldown: 2.7, vsVehicle: 0.15, vsBuilding: 0.1, reveal: 0.5 },   // (speed 46 until v5.62; 56 since, swapped with the Rocket Soldier) // one-shots infantry from far away; useless vs vehicles
  rocket:    { hp: 55,  speed: 58, r: 9,  sight: 170, range: 130, dmg: 40, cooldown: 2.5, rocket: true, vsVehicle: 1.3, vsHeavy: 1.3,   /* (v5.93, your call: 1.5 -> 1.3, slightly less vs vehicles: 52 a rocket) */ /* (vsVehicle and vsHeavy 2 until v5.79, your calls: one $200 Rocket Soldier traded evenly with an $850 Light Tank; Heavy Tanks the same as other vehicles; aircraft and buildings unchanged) */ vsBuilding: 2, vsInfantry: 0.4, vsAir: 1 },   // (vsAir 1.5 until v5.65: 8 rockets bring down a helicopter, was 5)   // (speed 45 until v5.62; 58 since, swapped with the Sniper) // (vsHeavy 1.5 until v5.50: Heavy Tanks were too hard to stop)   // (and the only soldier that can hit aircraft)
  // attack helicopter: flies over everything, fires 8 missiles (6 of 35 until v5.49.2), then goes home to its Helipad to reload (about 10 s) and patch up
  airlift:   { hp: 400, speed: 100, r: 21, sight: 200, air: true, carry: 5 },   // Skylift (v5.76, your design): a twin-rotor transport for 5 infantry, unarmed; nobody's (missions only, not on any build list)
  heli:      { hp: 300, speed: 112, r: 14, sight: 220, range: 140, dmg: 45, cooldown: 1.0, air: true, ammo: 8, reload: 10, repair: 3, vsVehicle: 1.5, vsBuilding: 1, vsInfantry: 0.5 },   // (speed 90 until v5.62, +25%) // anti-vehicle: double vs vehicles & buildings, weak vs infantry
  grenadier: { hp: 55,  speed: 60, r: 9,  sight: 170, range: 95,  dmg: 16, cooldown: 2.0, splash: 38, flight: 0.55, vsVehicle: 0.5 },   // (speed 48 until v5.62, +25%) // lobbed grenades: area damage, half vs vehicles
  engineer:  { hp: 50,  speed: 60, r: 9,  sight: 150, repair: 30 },   // (health 20 until v6.09, your call) (speed 48 until v5.62: every unit +25%)
  civilian:  { hp: 40,  speed: 62, r: 8,  sight: 150, range: 75, dmg: 4, cooldown: 0.9 },   // (speed 50 until v5.62, +25%) // villagers with handguns: weaker than a soldier, can't be bought   // no weapon, very fragile: repairs (hp per second) and captures
  hq:        { hp: 2000, size: 140, sight: 280 },   // the biggest building in the game (2000 since v5.95, your call: 900 before; early Light Tank rushes were ending games at 5-11 minutes)
  barracks:  { hp: 500, size: 74, sight: 200, buildTime: 10, trainTime: 4, maxQueue: 5 },
  refinery:  { hp: 600, size: 84, sight: 200, buildTime: 12, trainTime: 6, maxQueue: 3 },
  factory:   { hp: 800, size: 90, sight: 200, buildTime: 14, trainTime: 7, maxQueue: 3 },
  tech:      { hp: 600, size: 70, sight: 180, buildTime: 16 },
  power:     { hp: 400, size: 60, sight: 160, buildTime: 10 },
  // Turrets (v5.64), built by Engineers: a machine gun for infantry, a cannon for vehicles, a missile tower that hits anything (aircraft best), a laser that hits anything hard but slowly
  mg:        { hp: 400, size: 40, sight: 200, buildTime: 8,  range: 160, dmg: 8,  cooldown: 0.35, vsVehicle: 0.25, vsBuilding: 0.5 },
  cannon:    { hp: 600, size: 44, sight: 210, buildTime: 8, range: 180, dmg: 50, cooldown: 2.0, vsVehicle: 1.3, vsInfantry: 0.25 },   // (v5.93, your call: 1.5 -> 1.3 vs vehicles, slightly less: 65 a shell)
  missile:   { hp: 500, size: 44, sight: 230, buildTime: 12, range: 230, dmg: 35, cooldown: 3.5, salvo: 2, hitsAir: true, vsAir: 1.5, vsVehicle: 1, vsHeavy: 1, vsBuilding: 1, vsInfantry: 1 },   // (v5.76, your calls: $750 (was 600), full damage to infantry (was half), 12 s to build (was 10); the Cannon 8 s like the Machine Gun)
  laser:     { hp: 600, size: 44, sight: 220, buildTime: 14, range: 180, dmg: 150, cooldown: 4.5, hitsAir: true },
  radar:     { hp: 400, size: 64, sight: 750, buildTime: 14, radar: true },
  reactor:   { hp: 900, size: 84, sight: 180, buildTime: 20 },    // Nuclear Reactor (v5.67): power worth 3 Power Plants; unlocks the Heavy Tank and Laser Turret
  satellite: { hp: 600, size: 72, sight: 200, buildTime: 18 },    // Satellite Radar (v5.67): everything in your explored (grey) fog is in view; unlocks the Napalm Strike (and with the Reactor, Settlers)
  helipad:   { hp: 600, size: 70, sight: 180, buildTime: 12, trainTime: 15, maxQueue: 1 },   // home of one helicopter: it lands here to reload
  sam:       { hp: 500, size: 44, sight: 260, buildTime: 12, range: 240, dmg: 100, cooldown: 1.5, antiAir: true },   // SAM site: shoots only at aircraft
  medbay:    { hp: 500, size: 84, sight: 180, buildTime: 10, walkOn: true, heal: 8, healVehicle: 15, slots: 5 },   // round pad units stand on to heal: up to 5 infantry or 1 vehicle at a time   // sweeps a huge circle: sees over rocks and up onto plateaus (not into forests)
  wall:      { hp: 400, size: 25, sight: 50 },
  gate:      { hp: 600, size: 75, sight: 60 },   // 3 tiles long: room for two units side by side
  // neutral buildings: they start out belonging to no one (team 2) and can't be hurt while neutral
  derrick:   { hp: 600, size: 64, sight: 160, pay: 100, payEvery: 15 },   // an Engineer captures it; then it pays its owner every 15s
  house:     { hp: 400, size: 42, sight: 0 },                             // village houses: scenery for now
};
const PRODUCES = { barracks: ['soldier', 'grenadier', 'rocket', 'sniper', 'stalker', 'flamer', 'engineer'], factory: ['buggy', 'bike', 'light', 'bulwark', 'artillery', 'flametank', 'veil', 'mrl', 'heavy', 'extractor', 'settler'], helipad: ['heli'] };   // (Flamethrower, Flame Tank and Rocket Launcher since v5.69)   // (the Settler is a unit: War Factory, v5.65)   // (Extractors were bought at the Refinery until v5.55; each Refinery still comes with one free)
const HAS_DOOR = t => !!PRODUCES[t] || t === 'refinery';   // buildings whose front door must stay clear (the Refinery for its unloading bay)
// Tech tree: what else you need (finished, and still standing) before you can build or train something
const REQUIRES = { factory: ['barracks', 'refinery'], tech: ['factory'], grenadier: ['power'], rocket: ['power'], sniper: ['power'], mg: ['barracks'], cannon: ['factory'], missile: ['radar', 'factory'], laser: ['reactor'], heavy: ['reactor'], reactor: ['tech'], satellite: ['reactor'], settler: ['reactor', 'satellite'],   /* (Settlers need both since v5.67) */ artillery: ['power'], radar: ['power'], medbay: ['barracks', 'power'], helipad: ['factory'], sam: ['radar'], extractor: ['refinery'], light: ['power'], gate: ['power'], flamer: ['power'], flametank: ['tech'], mrl: ['tech'], bulwark: ['power'], stalker: ['power'], veil: ['tech'] };   // (v5.76: the Rocket Bike needs no Power Plant, your call)   // (v5.69: Extractors need a Refinery standing, Light Tanks and Gates a Power Plant)   // (SAM Sites need a Radar since v5.67; a Power Plant before)
const hasBuilt = (team, type) => game.ents.some(b => b.team === team && b.type === type && b.built && ruinWorks(b));   // (a captured ruin counts once it's repaired to half)
// Stalkers train only at an old ruined Barracks in the jungle, captured by an Engineer and repaired to half (v5.84, your call)
const hasRuinBarracks = team => game.ents.some(b => b.team === team && b.type === 'barracks' && b.ruin && b.built && ruinWorks(b));
const makesHere = (b, unit) => unit !== 'stalker' || !!b.ruin;
const missingFor = (team, type) => { const m = (REQUIRES[type] || []).filter(t => !hasBuilt(team, t)); if (type === 'stalker' && !hasRuinBarracks(team)) m.push('ruinBarracks'); return m; };
// ---------- Factions (v5.74, your design) ----------
// Two sides: The Legion (armour and air; blue and white) and The Ashen (guerrillas and fire; red and black). Each has things only
// it can build or train; everything else is shared. You pick yours on the start screen (or Random); the computer is always the other.
// 'napalm' stands for the Napalm Strike (from the Satellite Radar, which both have). Campaign missions can read these lists too.
const FACTIONS = {
  legion: { name: 'The Legion', only: ['heavy', 'heli', 'helipad', 'grenadier', 'mrl', 'missile', 'mg', 'barrage', 'bulwark', 'sniper'],   // (the Sniper since v5.75)   // ('barrage' = the Orbital Barrage)
            colors: { color: '#2f6fe0', dark: '#1b3c80', light: '#f2f6fc' } },
  ashen:  { name: 'The Ashen', only: ['flamer', 'flametank', 'napalm', 'stalker', 'bike', 'veil', 'cannon', 'laser', 'sam'],   // (Stalker and Veil since v5.75; the Sniper moved to the Legion)   // (Rocket Soldiers shared since v5.74's second step; the Rocket Bike is the Ashen's)
            colors: { color: '#d62828', dark: '#141414', light: '#f08080' } },
};
const otherFaction = f => f === 'legion' ? 'ashen' : 'legion';
// Crests (v5.74, your picks): The Legion's Iron Chevrons (a six-sided badge, two chevrons, a laurel) and The Ashen's Broken Ring
// (a red flame on black in a ring left open). Each is a list of shapes in a 120 x 120 box: d = SVG path, fill / stroke.
const leaf = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a), P = (x, y) => `${(cx + x * c - y * s).toFixed(1)} ${(cy + x * s + y * c).toFixed(1)}`;
  return `M${P(-5.5, 0)} Q${P(0, -3.4)} ${P(5.5, 0)} Q${P(0, 3.4)} ${P(-5.5, 0)} Z`; };
const CRESTS = {
  legion: [
    { d: 'M60 10 L104 30 L104 70 L60 110 L16 70 L16 30 Z', fill: '#1b3c80', stroke: '#f2f6fc', w: 4 },
    { d: 'M30 56 L60 40 L90 56', stroke: '#f2f6fc', w: 9 },
    { d: 'M30 76 L60 60 L90 76', stroke: '#2f6fe0', w: 9 },
    { d: 'M38 94 C46 100 54 102 60 102 C66 102 74 100 82 94', stroke: '#f2f6fc', w: 3 },
    { d: leaf(42, 92, 0.61) + leaf(50, 98, 0.35) + leaf(78, 92, -0.61) + leaf(70, 98, -0.35), fill: '#f2f6fc' },
  ],
  ashen: [
    { d: 'M60 8 A52 52 0 1 1 22 24', stroke: '#d62828', w: 8, cap: 'round' },
    { d: 'M16 60 A44 44 0 1 0 104 60 A44 44 0 1 0 16 60 Z', fill: '#141414' },
    { d: 'M60 22 C78 42 84 60 74 80 C70 70 66 66 62 66 C64 74 60 84 52 90 C40 82 36 66 44 52 C46 60 50 62 54 60 C50 48 52 34 60 22 Z', fill: '#d62828' },
    { d: 'M60 58 C66 66 66 76 60 84 C55 78 54 70 60 58 Z', fill: '#f08080' },
  ],
};
const crestPaths = {};
function drawCrest(f, x, y, size) {   // on the game canvas, centred on (x, y)
  const shapes = CRESTS[f]; if (!shapes) return;
  ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 120, size / 120); ctx.lineJoin = 'miter';
  for (const sh of shapes) {
    const p = crestPaths[sh.d] || (crestPaths[sh.d] = new Path2D(sh.d));
    if (sh.fill) { ctx.fillStyle = sh.fill; ctx.fill(p); }
    if (sh.stroke) { ctx.strokeStyle = sh.stroke; ctx.lineWidth = sh.w; ctx.lineCap = sh.cap || 'butt'; ctx.stroke(p); }
  }
  ctx.restore();
}
const crestSVG = (f, px) => !CRESTS[f] ? '' : `<svg class="crest" viewBox="0 0 120 120" width="${px}" height="${px}" aria-hidden="true">` +
  CRESTS[f].map(sh => `<path d="${sh.d}" fill="${sh.fill || 'none'}"${sh.stroke ? ` stroke="${sh.stroke}" stroke-width="${sh.w}" stroke-linecap="${sh.cap || 'butt'}"` : ''}/>`).join('') + '</svg>';
let factionPick = 'legion';   // what the start screen is set to: 'legion', 'ashen' or 'random'
try { const f = localStorage.getItem('mini-rts-faction'); if (f === 'legion' || f === 'ashen' || f === 'random' || f === 'all') factionPick = f; } catch (err) {}   // ('all' = no factions, everything for both: only the test tools set it)
const rollFactions = () => { if (campaignId) return ['legion', 'ashen']; if (factionPick === 'all') return [null, null]; const mine = factionPick === 'random' ? (Math.random() < 0.5 ? 'legion' : 'ashen') : factionPick; return [mine, otherFaction(mine)]; };
const factionOf = team => (game && game.factions && game.factions[team]) || null;
// may this side build or train this at all? (no for the other faction's own things)
const allowed = (team, type) => { if (team === 0 && game && game.mission && game.mission.only) return game.mission.only.includes(type); if (team === 1 && game && game.mission && game.mission.aiNo && game.mission.aiNo.includes(type)) return false; const f = factionOf(team); return !f || !FACTIONS[otherFaction(f)].only.includes(type); };   // (a mission can cut your list down: Legion 2, v5.79)
// each side wears its faction's colours (you and the computer are always different factions)
function applyFactionColours() { for (const t of [0, 1]) { const f = factionOf(t); if (f) Object.assign(TEAMS[t], FACTIONS[f].colors); } }
// Captured buildings (v6.06, your calls): a Barracks, War Factory or Helipad taken from the other faction makes that
// faction's units while you hold it, and only theirs: a captured Ashen Barracks trains Soldiers, Rocket Soldiers, Engineers
// and Flamethrowers, never your Grenadiers or Snipers (those only at a Legion Barracks); a captured Legion Helipad gives the
// Ashen an Attack Helicopter. Tech still comes from your own buildings. What it makes keeps the building's design, in
// your colours. The computer gets the same. (Not in a mission that cuts your list down; Stalkers still only at the ruined
// jungle Barracks, which is nobody's to begin with.)
const capturedStyle = b => b && b.style && factionOf(b.team) && b.style !== factionOf(b.team) && (b.type === 'barracks' || b.type === 'factory' || b.type === 'helipad') ? b.style : null;
const allowedAt = (b, type) => { const st = capturedStyle(b); if (!st || (b.team === 0 && game.mission && game.mission.only)) return allowed(b.team, type); return !FACTIONS[otherFaction(st)].only.includes(type); };   // (a captured one makes ITS faction's list only, not yours: your call)
const unlockedAt = (b, type) => allowedAt(b, type) && missingFor(b.team, type).length === 0;
const capturedMakes = (team, type) => !!game && game.ents.some(b => b.team === team && b.built && PRODUCES[b.type] && PRODUCES[b.type].includes(type) && capturedStyle(b) && allowedAt(b, type));
const unlocked = (team, type) => (allowed(team, type) || capturedMakes(team, type)) && missingFor(team, type).length === 0;
const TRAIN_TIME = { soldier: 4, buggy: 6, extractor: 6, grenadier: 4.5, engineer: 5, rocket: 5, sniper: 6, light: 10, heavy: 16, artillery: 12, heli: 15, settler: 40, flamer: 5, flametank: 12, mrl: 14, bike: 6, bulwark: 10, stalker: 6, veil: 12 };   // seconds to make each unit
const isCombat = e => e.type === 'civilian' || e.type === 'soldier' || e.type === 'buggy' || e.type === 'grenadier' || e.type === 'rocket' || e.type === 'sniper' || e.type === 'light' || e.type === 'heavy' || e.type === 'artillery' || e.type === 'heli' || e.type === 'flamer' || e.type === 'flametank' || e.type === 'mrl' || e.type === 'bike' || e.type === 'bulwark' || e.type === 'stalker' || e.type === 'veil';
const isTank = e => e.type === 'light' || e.type === 'heavy' || e.type === 'flametank' || e.type === 'bulwark';   // (the Bulwark too: armour, and it crushes infantry, v5.74)
const isInfantry = e => e.type === 'civilian' || e.type === 'soldier' || e.type === 'grenadier' || e.type === 'engineer' || e.type === 'rocket' || e.type === 'sniper' || e.type === 'flamer' || e.type === 'stalker';
const SHORT = { buggy: 'Buggy', rocket: 'Rocket', sniper: 'Sniper', light: 'Light Tank', heavy: 'Heavy Tank', artillery: 'Artillery', tech: 'Tech Centre', heli: 'Helicopter', flamer: 'Flamethrower', flametank: 'Flame Tank', mrl: 'Rocket Launcher', bike: 'Rocket Bike', bulwark: 'Bulwark', stalker: 'Stalker', veil: 'Veil' };   // shorter names for buttons

// How the computer plays at each difficulty.
//  think: seconds between decisions   slow: build/train time multiplier   income: share of ore value it earns
//  attackAt: army size before it attacks   attackAfter: earliest attack (seconds)   barracks: max barracks
//  maxArmy: it stops training soldiers at this many   guard: units it keeps at home   maxWave: biggest attack wave
//  extractors / refineries: how big its economy gets   walls: whether it builds a wall line with a gate
const DIFFICULTY = {
  easy:   { label: 'Easy',   think: 2.5, slow: 1.5,  income: 0.7,  attackAt: 5, attackAfter: 300, barracks: 1, maxArmy: 11, towers: 0, buggies: false, plants: 0,
            guard: 1, maxWave: 6, extractors: 2, refineries: 2, walls: false, grenadiers: false, engineers: 0, rockets: false, snipers: 0, factory: false, tanks: 0, heavyTanks: false, artillery: 0, raidEvery: 0, waveEvery: 240, minWave: 3, focus: 'nearest',
            derricks: true, derrickAfter: 480, ruinAfter: 540, ownHalf: true, turrets: 1, turretsTotal: 2, engineerCap: 2, escort: 2, garrison: 1, hill: 0, hillSize: 0, hillAfter: 0 },
  normal: { label: 'Normal', think: 1.5, slow: 1, income: 1, attackAt: 8, attackAfter: 240, barracks: 1, maxArmy: 36, towers: 2, buggies: true, plants: 1,
            guard: 3, maxWave: 16, extractors: 6, refineries: 2, walls: true, grenadiers: true, engineers: 1, rockets: true, snipers: 1, factory: true, tanks: 0.25, heavyTanks: false, artillery: 1, raidEvery: 600, spread: true, hqGuard: 2, helis: 1, sams: 1, heliSpare: 300, factoryAt: 150, reactor: true, reactorAt: 840, satelliteAt: 1020, waveEvery: 180, minWave: 8, waveGrow: 3, waveWait: 60, focus: 'economy',
            derricks: true, derrickAfter: 360, ruinAfter: 420, ownHalf: true, settlers: true, behaviours: true, techUnits: 1, turrets: 1, turretsTotal: 2, engineerCap: 2, escort: 3, garrison: 2, hill: 1, hillSize: 3, hillAfter: 420 },
  hard:   { label: 'Hard',   think: 1,   slow: 0.9,  income: 1.0,     attackAt: 10, attackAfter: 180, barracks: 3, factories: 2, maxArmy: Infinity, towers: 3, buggies: true, plants: 2,
            guard: 4, maxWave: 36, extractors: 7, refineries: 3, walls: true, grenadiers: true, engineers: 1, rockets: true, snipers: 2, factory: true, tanks: 0.35, heavyTanks: true, artillery: 2, raidEvery: 480, spread: true, hqGuard: 3, helis: 2, sams: 2, heliSpare: 0, heliSave: true, earlyRefinery: true, expandAt: 1500, antiArmor: 12, reactor: true, reactorAt: 480, satelliteAt: 660, waveEvery: 120, minWave: 10, waveGrow: 2, waveWait: 60, focus: 'defences',
            derricks: true, derrickAfter: 300, ruinAfter: 360, settlers: true, behaviours: true, techUnits: 2, turrets: 1, turretsTotal: 2, engineerCap: 3, escort: 3, garrison: 3, hill: 2, hillSize: 3, hillAfter: 360 },
};
let difficulty = 'normal';
try { if (DIFFICULTY[localStorage.getItem('mini-rts-difficulty')]) difficulty = localStorage.getItem('mini-rts-difficulty'); } catch (err) {}
// Sandbox (v5.72, your idea): a start-screen switch. You have unlimited money and see the whole map (no fog, minimap from the start);
// the computer plays as usual at the chosen difficulty. Remembered between games.
let sandbox = false;
try { sandbox = localStorage.getItem('mini-rts-sandbox') === 'on'; } catch (err) {}
if (campaignId) sandbox = false;   // (no Sandbox in a mission)
if (campaignId) { DIFFICULTY.mission = { ...(campaignId === 'legion4' ? { ...DIFFICULTY.normal, extractors: 3, firstMax: 8, walls: false } : DIFFICULTY.easy), label: 'Mission' };   /* (Legion 4: Extractors capped at 3, your call) */ difficulty = 'mission'; }   // (Legion 4: a full base fight against the Normal computer, v6.08, your call)   // (missions run on Easy, with their own attack timing)
const diff = () => DIFFICULTY[difficulty];
// Power Plants: each finished one makes building and training 25% faster, up to double speed
// Extra Headquarters (from bought Settlers, v5.65): each one past the first adds another 25% on top, up to triple speed in all
const POWER_BONUS = 0.25, POWER_MAX = 2, HQ_BONUS = 0.25, BOOST_MAX = 3;
const REACTOR_PLANTS = 3;   // a Nuclear Reactor gives as much power as 3 Power Plants (v5.67)
const plantBoost = team => Math.min(POWER_MAX, 1 + POWER_BONUS * game.ents.reduce((n, b) => n + (b.team === team && b.built && ruinWorks(b) ? (b.type === 'power' ? 1 : b.type === 'reactor' ? REACTOR_PLANTS : 0) : 0), 0));
const extraHqs = team => Math.max(0, game.ents.filter(b => b.team === team && b.type === 'hq' && b.hp > 0).length - 1);
const powerBoost = team => Math.min(BOOST_MAX, plantBoost(team) + HQ_BONUS * extraHqs(team));
// how many times longer than normal this side takes to build things (difficulty slow-down ÷ power boost)
const aiSide = t => t === 1 || (t === 0 && !!(game && game.spectate));   // a side the computer plays (both, when you spectate: v5.77)
const slowOf = e => (aiSide(e.team) ? diff().slow : 1) / powerBoost(e.team);
const NAMES = { settler: 'Settler', soldier: 'Soldier', extractor: 'Extractor', hq: 'Headquarters', barracks: 'Barracks', refinery: 'Refinery', factory: 'War Factory', buggy: 'Scout Buggy', grenadier: 'Grenadier', engineer: 'Engineer', rocket: 'Rocket Soldier', sniper: 'Sniper', light: 'Light Tank', heavy: 'Heavy Tank', artillery: 'Artillery', tech: 'Tech Centre', mg: 'Machine Gun Turret', cannon: 'Cannon Turret', missile: 'Missile Turret', laser: 'Laser Turret', power: 'Power Plant', radar: 'Radar', medbay: 'Medbay', wall: 'Wall', gate: 'Gate', derrick: 'Oil Derrick', house: 'House', civilian: 'Civilian', helipad: 'Helipad', heli: 'Attack Helicopter', sam: 'SAM Site', reactor: 'Nuclear Reactor', satellite: 'Satellite Radar', flamer: 'Flamethrower', flametank: 'Flame Tank', mrl: 'Rocket Launcher', bike: 'Rocket Bike', bulwark: 'Bulwark', stalker: 'Stalker', veil: 'Veil', airlift: 'Skylift' };

const TEAMS = [
  { name: 'You',   color: '#3b82f6', dark: '#1d3f8f', light: '#93c5fd' },
  { name: 'Enemy', color: '#ef4444', dark: '#8f1d1d', light: '#fca5a5' },
  { name: 'Neutral', color: '#b8b2a6', dark: '#5f5a52', light: '#e7e5e4' },
];
const NEUTRAL = 2;
// Old ruined bases (Large and Huge maps): neutral, battered buildings an Engineer can capture. They start at RUIN_HP
// of full health and don't work until repaired to RUIN_WORKS of full health.
const RUIN_HP = 0.2, RUIN_WORKS = 0.5, RUIN_SIGHT = 160, RUIN_REPAIR = 1 / 3, RUIN_BUILD = 60;   // RUIN_REPAIR: Engineers fix ruins at a third of the usual speed   // (a broken Radar only sees as far as an ordinary building)
const ruinWorks = e => !e.ruin || (e.team !== NEUTRAL && e.hp >= e.maxHp * RUIN_WORKS);
const animT = e => ruinWorks(e) ? performance.now() / 1000 : 0;   // a ruin that isn't working stands still: no spinning dish, no glow
const isNeutralType = t => t === 'derrick' || t === 'house';
let START = [{ x: MAP.start.x, y: MAP.start.y }, { x: W - MAP.start.x, y: H - MAP.start.y }];   // (a random map's start is rolled; buildWorld sets it again)

// ore fields: a small one by each base, a big rich one in the middle, two on the flanks
let ORE_FIELDS = [];   // (filled in by buildWorld, below)

// ---------- Canvas, camera ----------
const canvas = document.getElementById('c');
let ctx = canvas.getContext('2d');   // (let, v6.17: vehicles are drawn into a side canvas for their finish, see drawFinished)
const scr = { w: 0, h: 0, dpr: 1 };
const cam = { x: START[0].x, y: START[0].y, zoom: 1 };
const MM = { w: 168, h: 105, x: 0, y: 0 };   // minimap rectangle (screen px)
// The minimap needs a Radar (v5.71, your call): no minimap and no Map button until you have a finished Radar
// (a Satellite Radar, or a captured ruined Radar repaired to half, counts too); lose it and the minimap goes again.
const hasMinimap = () => !!game && (game.sandbox || game.spectate || hasBuilt(0, 'radar') || hasBuilt(0, 'satellite'));   // (Sandbox: always, v5.72)
const minimapOn = () => !MM.hidden && hasMinimap();
let mmHad = null;   // did you have the minimap last time the HUD was drawn (for the message when it comes or goes)

function resize() {
  scr.dpr = Math.min(window.devicePixelRatio || 1, 2);
  scr.w = window.innerWidth; scr.h = window.innerHeight;
  const pixelWidth = Math.round(scr.w * scr.dpr);
  const pixelHeight = Math.round(scr.h * scr.dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const small = scr.h < 500;
  MM.w = small ? 150 : 200; MM.h = MM.w * HT / W;
  MM.x = scr.w - MM.w - 10; MM.y = 56;
  clampCam();
}
const scale = () => (scr.h / 640) * cam.zoom;

function clampCam() {
  const s = scale(), hw = scr.w / 2 / s, hh = scr.h / 2 / s;
  const mx = 30 / s, top = 60 / s, bottom = 64 / s;
  cam.x = hw * 2 > W + mx * 2 ? W / 2 : Math.min(W - hw + mx, Math.max(hw - mx, cam.x));
  cam.y = hh * 2 > HT + top + bottom ? HT / 2 : Math.min(HT - hh + bottom, Math.max(hh - top, cam.y));
}
function setZoom(z) { cam.zoom = Math.min(2.2, Math.max(0.45 * 2400 / W, z)); }   // can zoom out further on bigger maps

const toWorld = (sx, sy) => { const s = scale(); return { x: (sx - scr.w / 2) / s + cam.x, y: (sy - scr.h / 2) / s + cam.y }; };

// ---------- Terrain (rocks, river, bridges, forests) ----------
// The map is a grid of 25×25 tiles. Layout is mirrored so both sides are fair.
const TC = 25, TCOLS = W / TC, TROWS = HT / TC;
const T = { GRASS: 0, ROCK: 1, WATER: 2, BRIDGE: 3, FOREST: 4, CLIFF: 5 };
const terrain = new Uint8Array(TCOLS * TROWS);
const elev = new Uint8Array(TCOLS * TROWS);   // 1 = high ground (plateau tops and their ramps)

const mirror = ([x, y]) => MAP.solo ? [-99999, -99999] : [W - x, H - y];   // (a one-sided mission map has no mirrored half: its copy goes far off the map)
// cliff ridges ([points], thickness) and forests ([x, y, radius]) for your side; mirrored below
let RIDGES = MAP.ridges, FORESTS = MAP.forests;
const riverX = y => MAP.solo ? -9999 : W / 2 + MAP.river.amp * Math.sin((y - H / 2) / MAP.river.period);   // (no river on a one-sided map)
// half the width of the river's channel across the beach: it widens as it reaches the sea (the background draws the same shape)
function seaChanW(y) { const cy = coastY(riverX(H)), k = Math.max(0, Math.min(1, (y - (H - 10)) / (cy + 20 - (H - 10)))); return MAP.river.half * 1.1 * (1 + 1.5 * k * k * (3 - 2 * k)); }
const SEA_VIEW_ROW = Math.ceil((H + SEA * 0.47) / 50);   // the first row of fog squares that is all water (the sea is always in view from there down)
let ISLAND = { x: MAP.solo ? -9999 : W / 2, y: H / 2, r: MAP.island.r };   // the middle ore field sits on an island
// bridges: centre x, centre y, half-width, half-height
let BRIDGES = [
  ...MAP.bridges.map(b => ({ x: riverX(b.y), y: b.y, hw: b.hw, hh: 24 })),
  { x: ISLAND.x - ISLAND.r, y: H / 2, hw: 58, hh: 24 },
  ...(MAP.bridgesXY || []),   // (a mission map's bridges, where it says: v6.08)
];
for (const b of [...BRIDGES]) { const [x, y] = mirror([b.x, b.y]); BRIDGES.push({ ...b, x, y }); }

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

function buildTerrain() {
  const ridges = [];
  for (const [pts, th] of RIDGES) { ridges.push([pts, th]); ridges.push([pts.map(mirror), th]); }
  const plateaus = [];
  for (const pl of MAP.plateaus || []) { plateaus.push(pl); const [x, y] = mirror([pl.x, pl.y]); plateaus.push({ ...pl, x, y, ramps: pl.ramps.map(a => a + Math.PI) }); }
  const overhung = (x, y) => plateaus.some(pl => pl.overhang && Math.hypot(x - pl.x, y - pl.y) < Math.max(pl.rx, pl.ry) + 10);
  const ponds = [];
  for (const pd of MAP.ponds || []) { ponds.push(pd); const [x, y] = mirror([pd[0], pd[1]]); ponds.push([x, y, pd[2], pd[3], pd[4]]); }
  const forests = [];
  for (const f of FORESTS) {   // a circle [x, y, r] or an oval jungle [x, y, rx, ry, tilt]
    const g = f.length === 3 ? [f[0], f[1], f[2], f[2], 0] : f;
    forests.push(g); const [x, y] = mirror(g); forests.push([x, y, g[2], g[3], g[4]]);
  }
  const clearings = [];
  for (const ru of MAP.ruins || []) { clearings.push([ru.x, ru.y, ...ru.clearing]); clearings.push([...mirror([ru.x, ru.y]), ...ru.clearing]); }
  for (let r = 0; r < TROWS; r++) {
    for (let c = 0; c < TCOLS; c++) {
      const x = c * TC + TC / 2, y = r * TC + TC / 2;
      const dI = Math.hypot(x - ISLAND.x, y - ISLAND.y);
      let t = T.GRASS;
      for (const [x0, y0, rx, ry, tilt] of forests) {
        const dx = x - x0, dy = y - y0, co = Math.cos(tilt), si = Math.sin(tilt);
        const u = (dx * co + dy * si) / rx, v = (-dx * si + dy * co) / ry, a = Math.atan2(v, u);
        const edge = 0.86 + 0.09 * Math.sin(a * 5 + x0) + 0.05 * Math.sin(a * 11 + y0);   // ragged edge
        if (Math.hypot(u, v) < edge) t = T.FOREST;
      }
      for (const [cx, cy, crx, cry] of clearings) {   // the clearing round an old ruined base, its edge ragged like the jungle's
        const u = (x - cx) / crx, v = (y - cy) / cry, a = Math.atan2(v, u);
        if (Math.hypot(u, v) < 1 + 0.08 * Math.sin(a * 6 + cx) && t === T.FOREST) t = T.GRASS;
      }
      // high ground: inside the oval is raised; its rim is a sheer cliff except where a ramp leads up
      for (const pl of plateaus) {
        const dx = x - pl.x, dy = y - pl.y, co = Math.cos(pl.tilt), si = Math.sin(pl.tilt);
        const u = (dx * co + dy * si) / pl.rx, v = (-dx * si + dy * co) / pl.ry, a = Math.atan2(v, u);
        const edge = 1 + 0.07 * Math.sin(a * 4 + pl.x) + 0.04 * Math.sin(a * 9 + pl.y), d = Math.hypot(u, v) / edge;
        const rimW = (pl.rim || 42) / Math.min(pl.rx, pl.ry);   // thick enough that the cliff never has holes (small plateaus use a thinner rim, or they'd be all cliff)
        if (d < 1 && dI > ISLAND.r + (pl.overhang ? 0 : 34)) {
          const ang = Math.atan2(dy, dx);
          const onRamp = pl.ramps.some(ra => Math.abs(Math.atan2(Math.sin(ang - ra), Math.cos(ang - ra))) < (pl.rampW || 0.3));   // (rampW: a big plateau's ramps narrower, v6.08)
          elev[r * TCOLS + c] = 1;
          if (d > 1 - rimW && !onRamp) t = T.CLIFF;
          else if (t === T.FOREST && d > 1 - rimW) t = T.GRASS;   // keep ramps clear of trees
        }
      }
      for (const [pts, th] of ridges) {
        for (let i = 0; i < pts.length - 1; i++) {
          if (segDist(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) < th) t = T.ROCK;
        }
      }
      if (Math.abs(dI - ISLAND.r) < (MAP.ringW || 34) || (Math.abs(x - riverX(y)) < MAP.river.half && dI > ISLAND.r)) {
        if (!(elev[r * TCOLS + c] && overhung(x, y))) t = T.WATER;   // a lookout plateau's rock juts out over the river here
      }
      for (const [pts, half] of MAP.streams || []) for (let i = 0; i < pts.length - 1; i++)   // a river along a line (Legion 4, v6.08), its banks a little ragged
        if (segDist(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) < half * (1 + 0.08 * Math.sin(x / 61) + 0.05 * Math.sin(x / 23 + 1))) { t = T.WATER; elev[r * TCOLS + c] = 0; }
      for (const [px, py, prx, pry, pt] of ponds) {   // ponds (random maps), with a slightly ragged shore
        const dx = x - px, dy = y - py, co = Math.cos(pt), si = Math.sin(pt), u = (dx * co + dy * si) / prx, v = (-dx * si + dy * co) / pry, a = Math.atan2(v, u);
        if (Math.hypot(u, v) < 0.92 + 0.08 * Math.sin(a * 5 + px)) { t = T.WATER; elev[r * TCOLS + c] = 0; }
      }
      if (y >= H) t = y >= coastY(x) - 4 || Math.abs(x - riverX(y)) < seaChanW(y + TC / 2) + 12 ? T.WATER : t === T.ROCK ? T.ROCK : T.GRASS;   // (a random map's base wall carries on across the sand)   // the beach can be walked on (v5.59), the sea and the river's mouth can't
      if (t === T.WATER) elev[r * TCOLS + c] = 0;   // water is never high ground
      for (const b of BRIDGES) if (Math.abs(x - b.x) < b.hw && Math.abs(y - b.y) < b.hh) t = T.BRIDGE;
      terrain[r * TCOLS + c] = t;
    }
  }
  // high ground that runs up to (or out over) the river ends in a cliff at the water's edge, one tile thick
  const toCliff = [];
  for (let r = 0; r < TROWS; r++) for (let c = 0; c < TCOLS; c++) {
    const i = r * TCOLS + c;
    if (!elev[i] || terrain[i] === T.CLIFF || terrain[i] === T.WATER) continue;
    let wet = false;
    for (let dr = -1; dr <= 1 && !wet; dr++) for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && cc >= 0 && rr < TROWS && cc < TCOLS && terrain[rr * TCOLS + cc] === T.WATER) { wet = true; break; }
    }
    if (wet) toCliff.push(i);
  }
  for (const i of toCliff) terrain[i] = T.CLIFF;
}
// everything worked out from the map, then its terrain (run again for each roll of a random map)
function buildWorld() {
  ORE_FIELDS = [...MAP.fields.flatMap(f => MAP.solo ? [f] : [f, { ...f, x: W - f.x, y: H - f.y }]),
    { x: W / 2, y: H / 2, nodes: MAP.island.nodes, amount: MAP.island.amount, spread: MAP.island.spread, ring: MAP.island.ring, inner: MAP.island.inner }];
  RIDGES = MAP.ridges; FORESTS = MAP.forests;
  START = [{ x: MAP.start.x, y: MAP.start.y }, { x: W - MAP.start.x, y: H - MAP.start.y }];
  ISLAND = { x: MAP.solo ? -9999 : W / 2, y: H / 2, r: MAP.island.r };
  BRIDGES = [...MAP.bridges.map(b => ({ x: riverX(b.y), y: b.y, hw: b.hw, hh: 24 })), { x: ISLAND.x - ISLAND.r, y: H / 2, hw: (MAP.ringW || 34) + 24, hh: 24 }, ...(MAP.bridgesXY || [])];
  for (const b of [...BRIDGES]) { const [x, y] = mirror([b.x, b.y]); BRIDGES.push({ ...b, x, y }); }
  terrain.fill(0); elev.fill(0);
  buildTerrain();
}
// Is this map playable? Your HQ fits where your Settler lands; a vehicle can drive from your start to the enemy's, to the island
// and to every ore field on your side; infantry can reach the village and the ruined base. (Both halves are mirror images.)
function mapPlayable() {
  if (MAP.short) return false;
  const tile = (x, y) => Math.max(0, Math.min(TROWS - 1, Math.floor(y / TC))) * TCOLS + Math.max(0, Math.min(TCOLS - 1, Math.floor(x / TC)));
  for (let dy = -85; dy <= 85; dy += 12) for (let dx = -85; dx <= 85; dx += 12) if (terrain[tile(START[0].x + dx, START[0].y + dy)] !== T.GRASS) return false;
  const reach = foot => {   // flood fill from your start over the ground a vehicle (or a soldier) can cross
    const seen = new Uint8Array(TCOLS * TROWS), q = [tile(START[0].x, START[0].y)]; seen[q[0]] = 1;
    const ok = i => { const t = terrain[i]; return t === T.GRASS || t === T.BRIDGE || (foot && t === T.FOREST); };
    while (q.length) { const i = q.pop(), c = i % TCOLS, r = (i / TCOLS) | 0;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= TCOLS || rr >= TROWS) continue; const j = rr * TCOLS + cc; if (!seen[j] && ok(j)) { seen[j] = 1; q.push(j); } } }
    return seen;
  };
  const near = (seen, x, y, d) => { for (let dy = -d; dy <= d; dy += TC) for (let dx = -d; dx <= d; dx += TC) if (seen[tile(x + dx, y + dy)]) return true; return false; };
  const car = reach(false), man = reach(true);
  if (!near(car, START[1].x, START[1].y, 60) || !near(car, ISLAND.x, ISLAND.y, Math.max(40, (ISLAND.r - (MAP.ringW || 34)) * 0.5))) return false;
  if (!near(car, START[0].x, H - 26, 30)) return false;   // your Settler can drive up from the beach where the boat lands it
  for (const f of MAP.fields) if (!near(car, f.x, f.y, Math.min(60, f.spread))) return false;
  for (const v of MAP.villages || []) { if (!near(man, v.x, v.y, 70)) return false; for (const [dx, dy] of [v.derrick, ...v.houses]) if (terrain[tile(v.x + dx, v.y + dy)] !== T.GRASS) return false; }
  for (const ru of MAP.ruins || []) if (!near(man, ru.x, ru.y, 70)) return false;
  return true;
}
if (MAP.random) {   // roll until the layout has everything (quick), build its terrain, and roll on if it fails the checks
  let tries = 0;
  const roll = () => { while (MAP.short && tries < 300) MAP = generateMap(randomSize, mapNumber, ++tries); };
  roll(); buildWorld();
  while (!mapPlayable() && tries < 300) { MAP = generateMap(randomSize, mapNumber, ++tries); roll(); buildWorld(); }
} else buildWorld();

const elevAt = (x, y) => { const c = Math.floor(x / TC), r = Math.floor(y / TC); return c < 0 || r < 0 || c >= TCOLS || r >= TROWS ? 0 : elev[r * TCOLS + c]; };
const HIGH_SIGHT = 1.25, HIGH_RANGE = 1.2;   // seeing and shooting from high ground
const UPHILL = 0.5;   // shooting up at high ground from below only does half damage (grenades and artillery shells are lobbed, so they don't lose any)
const uphill = (x, y, t) => !t.air && !elevAt(x, y) && elevAt(t.x, t.y) ? UPHILL : 1;   // (aircraft don't care about high ground)
const FOREST_SIGHT = 0.7;   // units standing in a forest can't see as far through the trees
const STALKER_FOREST_SPEED = 1.5;   // a Stalker moves half as fast again in a forest: 90 instead of 60 (v5.84, your call)
const SNIPER_FOREST_RANGE = 0.5;   // a Sniper standing in a forest only has half its range: branches everywhere (v5.76, your call)
const rangeOf = e => STATS[e.type].range * (!e.air && elevAt(e.x, e.y) ? HIGH_RANGE : 1) * (e.type === 'sniper' && terrainAt(e.x, e.y) === T.FOREST ? SNIPER_FOREST_RANGE : 1);
const terrainAt = (x, y) => {
  const c = Math.floor(x / TC), r = Math.floor(y / TC);
  if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) return T.ROCK;
  return terrain[r * TCOLS + c];
};
const isVehicle = e => e.type === 'settler' || e.type === 'extractor' || e.type === 'light' || e.type === 'heavy' || e.type === 'artillery' || e.type === 'flametank' || e.type === 'mrl' || e.type === 'bulwark';   // big vehicles: can't get through forests
// can this kind of unit stand on this terrain? (ignores buildings)
const walkable = (t, vehicle) => t === T.GRASS || t === T.BRIDGE || (t === T.FOREST && !vehicle);

// ---------- Pathfinding (A* on the tile grid) ----------
const bldGrid = new Uint8Array(TCOLS * TROWS);
const bldGridV = new Uint8Array(TCOLS * TROWS);   // the same for vehicles: a wider gap round each building, so tanks don't plan routes through gaps only a soldier fits   // tiles covered by buildings (plus a clearance gap)
const CLEAR = 12, CLEAR_V = 20;                                 // keep routes this far from building walls
let bldDirty = true;
const wallKind = new Uint8Array(TCOLS * TROWS);  // 0 none, 1 wall, 2 gate
const wallTeam = new Int8Array(TCOLS * TROWS);
const wallId = new Int32Array(TCOLS * TROWS);
// tiles a wall/gate covers
function wallTiles(b) {
  const out = [], hx = halfX(b), hy = halfY(b);
  for (let r = Math.round((b.y - hy) / TC); r < Math.round((b.y + hy) / TC); r++)
    for (let c = Math.round((b.x - hx) / TC); c < Math.round((b.x + hx) / TC); c++) out.push([c, r]);
  return out;
}
let bldList = [];   // every building and wall piece, for checking a unit's body clears them (see lineClear)
function rebuildBuildingGrid() {
  bldGrid.fill(0); bldGridV.fill(0); wallKind.fill(0);
  bldList = game.ents.filter(isSolid);
  for (const b of game.ents) {
    if (isWallType(b.type)) {
      for (const [c, r] of wallTiles(b)) {
        if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) continue;
        const i = r * TCOLS + c; wallKind[i] = b.type === 'wall' ? 1 : 2; wallTeam[i] = b.team; wallId[i] = b.id;
      }
      continue;
    }
    if (!isSolid(b)) continue;
    const h = b.size / 2;
    for (let r = Math.floor((b.y - h - CLEAR_V) / TC); r <= Math.floor((b.y + h + CLEAR_V) / TC); r++) {
      for (let c = Math.floor((b.x - h - CLEAR_V) / TC); c <= Math.floor((b.x + h + CLEAR_V) / TC); c++) {
        if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) continue;
        const cx = c * TC + TC / 2, cy = r * TC + TC / 2;
        if (Math.abs(cx - b.x) < h + CLEAR && Math.abs(cy - b.y) < h + CLEAR) bldGrid[r * TCOLS + c] = 1;
        if (Math.abs(cx - b.x) < h + CLEAR_V && Math.abs(cy - b.y) < h + CLEAR_V) bldGridV[r * TCOLS + c] = 1;
      }
    }
  }
  // a gate's end tiles sit right against the wall (or rock) beside them, too tight for a vehicle's body: vehicles plan
  // their route through the middle of the gate, which leaves room for two to pass each other
  for (const b of game.ents) {
    if (b.type !== 'gate') continue;
    const tiles = wallTiles(b);
    for (const [c, r] of [tiles[0], tiles[tiles.length - 1]]) {
      if (!tiles.length || c < 0 || r < 0 || c >= TCOLS || r >= TROWS) continue;
      const [dc, dr] = b.vertical ? [0, r === tiles[0][1] ? -1 : 1] : [c === tiles[0][0] ? -1 : 1, 0];   // the neighbour beyond this end
      const nc = c + dc, nr = r + dr, out = nc < 0 || nr < 0 || nc >= TCOLS || nr >= TROWS;
      if (out || wallKind[nr * TCOLS + nc] === 1 || !walkable(terrain[nr * TCOLS + nc], true)) bldGridV[r * TCOLS + c] = 1;
    }
  }
  bldDirty = false;
  if (!keepRoutes) for (const e of game.ents) e.nav = null;   // routes may have changed (not when Spectate just swapped sides and back: v5.78, that made every unit re-plan its route every tick, the lag)
}

// who is the route for? (set by findPath) — own gates are open, enemy walls can be smashed through if `breakable`
const P = { team: -1, breakable: false, block: null };   // block: extra cells to treat as solid (used when looking for every way into a base)
function passable(c, r, vehicle) {
  if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) return false;
  const i = r * TCOLS + c;
  if (P.block && P.block.has(i)) return false;
  if ((vehicle ? bldGridV[i] : bldGrid[i]) || !walkable(terrain[i], vehicle)) return false;
  const k = wallKind[i];
  if (!k) return true;
  if (wallTeam[i] === P.team) return k === 2;   // own gate: open; own wall: closed
  return P.breakable;                           // enemy wall/gate: only if we're prepared to break it
}
// is this spot blocked to this team by a wall or (enemy) gate?
function wallBlocks(x, y, team) {
  const c = Math.floor(x / TC), r = Math.floor(y / TC);
  if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) return false;
  const i = r * TCOLS + c, k = wallKind[i];
  return k === 1 || (k === 2 && wallTeam[i] !== team);
}

function nearestPassable(c, r, vehicle) {
  if (passable(c, r, vehicle)) return [c, r];
  for (let rad = 1; rad < 14; rad++) {
    let best = null, bestD = Infinity;
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
      if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad || !passable(c + dc, r + dr, vehicle)) continue;
      const d = dc * dc + dr * dr;
      if (d < bestD) { bestD = d; best = [c + dc, r + dr]; }
    }
    if (best) return best;
  }
  return null;
}

// straight line between two points that never touches a blocked tile?
function lineClear(x0, y0, x1, y1, vehicle, rad = 0) {
  if (rad > 0) {
    const pad = rad + 60, lx = Math.min(x0, x1) - pad, hx = Math.max(x0, x1) + pad, ly = Math.min(y0, y1) - pad, hy = Math.max(y0, y1) + pad;
    const near = bldList.filter(b => b.hp > 0 && b.x > lx && b.x < hx && b.y > ly && b.y < hy && !(b.type === 'gate' && b.team === P.team));
    if (near.length) {
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6);
      for (const b of near) {
        if (segDist(b.x, b.y, x0, y0, x1, y1) > Math.hypot(halfX(b), halfY(b)) + rad) continue;   // the line never comes near this one
        const d0 = edgeDist(x0, y0, b);
        for (let i = 1; i <= n; i++) {
          const de = edgeDist(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, b);
          if (de < rad - 0.5 && de < d0 - 0.5) return false;   // the body would push into it
        }
      }
    }
  }
  const brk = P.breakable; P.breakable = false;
  const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.ceil(d / (TC / 3));
  let pc = Math.floor(x0 / TC), pr = Math.floor(y0 / TC), ok = true;
  for (let i = 1; i <= steps && ok; i++) {
    const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
    const c = Math.floor(x / TC), r = Math.floor(y / TC);
    if (!passable(c, r, vehicle)) ok = false;
    else if (c !== pc && r !== pr && (!passable(pc, r, vehicle) || !passable(c, pr, vehicle))) ok = false;
    pc = c; pr = r;
  }
  P.breakable = brk;
  return ok;
}

const N = TCOLS * TROWS;
const gScore = new Float32Array(N), cameFrom = new Int32Array(N), stamp = new Uint32Array(N), closed = new Uint32Array(N);
let searchId = 0;
const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

function findPath(sx, sy, tx, ty, vehicle, team = -1, breakable = false, rad = 0) {
  if (bldDirty) rebuildBuildingGrid();
  P.team = team; P.breakable = breakable;
  let start = nearestPassable(Math.floor(sx / TC), Math.floor(sy / TC), vehicle);
  const goal = nearestPassable(Math.floor(tx / TC), Math.floor(ty / TC), vehicle);
  if (!start || !goal) return null;
  const goalExact = passable(Math.floor(tx / TC), Math.floor(ty / TC), vehicle);
  const end = goalExact ? { x: tx, y: ty } : { x: goal[0] * TC + TC / 2, y: goal[1] * TC + TC / 2 };
  if (lineClear(sx, sy, end.x, end.y, vehicle, rad)) return [end];

  searchId++;
  const s = start[1] * TCOLS + start[0], g = goal[1] * TCOLS + goal[0];
  const heap = [];   // binary heap of [f, index]
  const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const h = i => { const dx = Math.abs(i % TCOLS - goal[0]), dy = Math.abs(((i / TCOLS) | 0) - goal[1]); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  stamp[s] = searchId; gScore[s] = 0; cameFrom[s] = -1;
  push(h(s), s);
  let found = false;
  while (heap.length) {
    const [, cur] = pop();
    if (closed[cur] === searchId) continue;
    closed[cur] = searchId;
    if (cur === g) { found = true; break; }
    const cc = cur % TCOLS, cr = (cur / TCOLS) | 0;
    for (const [dc, dr, cost] of NB) {
      const nc = cc + dc, nr = cr + dr;
      if (!passable(nc, nr, vehicle)) continue;
      if (dc && dr && (!passable(cc + dc, cr, vehicle) || !passable(cc, cr + dr, vehicle))) continue;  // no corner cutting
      const ni = nr * TCOLS + nc;
      if (closed[ni] === searchId) continue;
      const ng = gScore[cur] + cost * (terrain[ni] === T.FOREST ? 1.8 : 1) + (wallKind[ni] && wallTeam[ni] !== team ? 12 : 0);
      if (stamp[ni] !== searchId || ng < gScore[ni]) {
        stamp[ni] = searchId; gScore[ni] = ng; cameFrom[ni] = cur;
        push(ng + h(ni), ni);
      }
    }
  }
  if (!found) return null;
  const cells = [];
  for (let i = g; i !== -1; i = cameFrom[i]) cells.push({ x: (i % TCOLS) * TC + TC / 2, y: ((i / TCOLS) | 0) * TC + TC / 2 });
  cells.reverse(); cells[cells.length - 1] = end;
  // smooth: skip corners we can see past
  const path = [];
  let ax = sx, ay = sy, k = 0;
  while (k < cells.length) {
    let far = k;
    for (let j = cells.length - 1; j > k; j--) if (lineClear(ax, ay, cells[j].x, cells[j].y, vehicle, rad)) { far = j; break; }
    path.push(cells[far]); ax = cells[far].x; ay = cells[far].y; k = far + 1;
  }
  return path;
}

// move a unit toward (tx, ty) along a route. Returns true when it gets there, 'fail' if it can't.
function navigate(e, tx, ty, dt) {
  // a destination inside a building (or too close to it for this body) can never be reached: aim for the open ground
  // just outside it on this side instead, or the unit walks into the wall for ever (v5.78: your report)
  const inB = bldList.find(b => b.hp > 0 && !isWallType(b.type) && edgeDist(tx, ty, b) < e.r + 2 && Math.hypot(b.x - e.x, b.y - e.y) > 0.1);
  if (inB) { const dx = e.x - inB.x, dy = e.y - inB.y, d = Math.hypot(dx, dy) || 1, k = Math.max(Math.abs(dx) / halfX(inB), Math.abs(dy) / halfY(inB)) || 1, ex = inB.x + dx / k, ey = inB.y + dy / k; tx = ex + dx / d * (e.r + 10); ty = ey + dy / d * (e.r + 10); }
  if (e.backoff) {   // backing off out of a jam (above): reverse slowly, then carry on
    if (game.time < e.backoff.until) { const st = STATS[e.type].speed * 0.6 * dt, nx = e.x + e.backoff.ux * st, ny = e.y + e.backoff.uy * st; if (walkable(terrainAt(nx, ny), true) && !wallBlocks(nx, ny, e.team) && !bldList.some(b => b.hp > 0 && edgeDist(nx, ny, b) < e.r)) { e.x = nx; e.y = ny; } e.prog = null; return false; }
    e.backoff = null;
  }
  const n = e.nav;
  if (!n || Math.hypot(n.tx - tx, n.ty - ty) > 30 && game.time - n.t > 0.4 || (n.fail && game.time - n.t > 2)) {
    let path = findPath(e.x, e.y, tx, ty, isVehicle(e), e.team, false, e.r), breaking = false;
    if (!path && isCombat(e)) { path = findPath(e.x, e.y, tx, ty, isVehicle(e), e.team, true, e.r); breaking = !!path; }
    e.nav = { tx, ty, t: game.time, path: path || [], i: 0, fail: !path, breaking };
  }
  const nav = e.nav;
  if (nav.fail) return 'fail';
  if (nav.i >= nav.path.length) return true;
  if (!e.prog || Math.hypot(e.x - e.prog.x, e.y - e.prog.y) > 6) { e.prog = { x: e.x, y: e.y, t: game.time }; e.blockN = 0; }
  else if (game.time - e.prog.t > 1.2) {
    // blocked right next to where it was going (someone parked on the spot): call that arrived
    const slot = e.order && e.order.slot;
    e.blockN = (e.blockN || 0) + 1;
    if (Math.hypot(tx - e.x, ty - e.y) < e.r + 30 && (!slot || e.blockN >= 3)) { e.nav = null; e.prog = null; e.blockN = 0; return true; }
    e.prog = { x: e.x, y: e.y, t: game.time };
    if (isVehicle(e) && e.blockN >= 2) {   // jammed against a friendly vehicle (Extractors at a Refinery, say): the newer one backs off and lets the other through (v5.78)
      const o = game.ents.find(o => o !== e && o.team === e.team && isVehicle(o) && !o.air && o.hp > 0 && !o.docked && Math.hypot(o.x - e.x, o.y - e.y) < e.r + o.r + 14);
      if (o && e.id > o.id) { const d = Math.hypot(e.x - o.x, e.y - o.y) || 1; e.backoff = { until: game.time + 1.3, ux: (e.x - o.x) / d, uy: (e.y - o.y) / d }; e.nav = null; e.blockN = 0; return false; }
    }
    if (isCombat(e) && e.blockN >= 2) {   // stuck against an enemy wall or gate it could simply knock down: knock it down, then carry on (v5.78: your report)
      let w = null, wd = e.r + 45;
      for (const b of game.ents) if (isWallType(b.type) && b.team !== e.team && b.team !== NEUTRAL && b.hp > 0 && canHit(e, b)) { const d = edgeDist(e.x, e.y, b); if (d < wd) { wd = d; w = b; } }
      if (w) { e.order = { type: 'attack', target: w.id, resume: e.order }; e.nav = null; e.prog = null; e.blockN = 0; return false; }
    }
    const a = Math.random() * Math.PI * 2, nx = e.x + Math.cos(a) * 6, ny = e.y + Math.sin(a) * 6;
    if (walkable(terrainAt(nx, ny), isVehicle(e))) { e.x = nx; e.y = ny; }
    e.nav = null;
    return false;
  }
  // a route point only has to be passed, not stood on: big vehicles can't always reach the exact spot (it may sit
  // closer to a building than their body allows), so once it's within the unit's radius, head for the next one
  // (...but only when the straight line on to the next point leaves room for its body, or it would cut a corner)
  while (nav.i < nav.path.length - 1 && Math.hypot(nav.path[nav.i].x - e.x, nav.path[nav.i].y - e.y) < e.r + 4 &&
         lineClear(e.x, e.y, nav.path[nav.i + 1].x, nav.path[nav.i + 1].y, isVehicle(e), e.r)) nav.i++;
  const p = nav.path[nav.i];
  // the destination itself is too close to a building for this unit's body: as close as it can get counts as there
  if (nav.i === nav.path.length - 1 && Math.hypot(p.x - e.x, p.y - e.y) < e.r + 4 && bldList.some(b => b.hp > 0 && edgeDist(p.x, p.y, b) < e.r)) { nav.i++; return true; }
  if (nav.breaking) {   // an enemy wall or gate is in the way: shoot it down, then carry on
    const a = Math.atan2(p.y - e.y, p.x - e.x), ax = e.x + Math.cos(a) * (e.r + 10), ay = e.y + Math.sin(a) * (e.r + 10);
    if (wallBlocks(ax, ay, e.team)) {
      const i = Math.floor(ay / TC) * TCOLS + Math.floor(ax / TC), w = byId(wallId[i]);
      if (w && w.team !== e.team) { e.order = { type: 'attack', target: w.id, resume: e.order }; e.nav = null; return false; }
    }
  }
  if (e.type === 'extractor' && gateYield(e, nav)) { e.yieldT = (e.yieldT || 0) + dt; e.yieldAt = game.time; return false; }   // let one leaving the base come out first
  if (game.time - (e.yieldAt || -9) > 1) e.yieldT = 0;   // (the wait only counts as over once it has moved on for a second)
  if (moveToward(e, p.x, p.y, dt)) { nav.i++; if (nav.i >= nav.path.length) return true; }
  return false;
}

// Right of way at your own gates: an Extractor leaving the base goes first, one coming in waits just outside until
// it's through. (It gives up waiting after 8 seconds, so two can never lock each other out.)
function gateYield(e, nav) {
  if ((e.yieldT || 0) > 8) return false;
  const hq = hqOf(e.team);
  if (!hq) return false;
  // which side of the gate a point is on: + = the side the HQ is on (inside), - = outside; 0 = in the gateway
  const sideOf = (g, x, y) => { const s = g.vertical ? x - g.x : y - g.y, inSign = Math.sign(g.vertical ? hq.x - g.x : hq.y - g.y) || 1; return Math.abs(s) <= TC / 2 ? 0 : Math.sign(s) * inSign; };
  const along = (g, x, y) => Math.abs(g.vertical ? y - g.y : x - g.x);
  const ahead = n => n ? n.path.slice(n.i, n.i + 3) : [];
  for (const g of game.ents) {
    if (g.type !== 'gate' || g.team !== e.team || g.hp <= 0 || Math.abs(g.x - e.x) > 110 || Math.abs(g.y - e.y) > 110) continue;
    const dist = Math.abs(g.vertical ? e.x - g.x : e.y - g.y);
    if (sideOf(g, e.x, e.y) !== -1 || dist < 34 || dist > 100 || along(g, e.x, e.y) > 70) continue;   // only while waiting its turn just outside
    if (!ahead(nav).some(p => sideOf(g, p.x, p.y) >= 0)) continue;                                      // not heading in through this gate
    for (const o of game.ents) {
      if (o === e || o.type !== 'extractor' || o.team !== e.team || o.hp <= 0 || o.docked || !o.nav || o.nav.fail) continue;
      if (Math.abs(o.x - g.x) > 120 || Math.abs(o.y - g.y) > 120 || along(g, o.x, o.y) > 80) continue;
      const os = sideOf(g, o.x, o.y);
      if (os >= 0 && ahead(o.nav).some(p => sideOf(g, p.x, p.y) === -1)) return true;                    // it's on its way out: wait
    }
  }
  return false;
}

// ---------- Background (drawn once) ----------
const bg = document.createElement('canvas');
(function drawBackground() {
  bg.width = W; bg.height = HT;
  const b = bg.getContext('2d');
  try { paintAll(); } catch (err) { console.warn('background art failed, using a plain one', err); }   // the game still runs
  function paintAll() {
  b.fillStyle = '#4a6b35'; b.fillRect(0, 0, W, HT);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let grassFill = null;   // paints the natural grass onto another layer (the plateau tops use it too)
  try { paintGrass(); } catch (err) { console.warn('grass art failed, using the plain one', err); }
  // Natural ground (v6.17, your call: more realistic): broad patches of lush and drier grass blending into each other,
  // worn earth in places, fine grass texture over it all, and a scattering of small stones and wild flowers.
  function paintGrass() {
    const noise = size => {   // smooth random values about size apart, 0 to 1
      const gw = Math.ceil(W / size) + 2, g = new Float32Array(gw * (Math.ceil(HT / size) + 2));
      for (let i = 0; i < g.length; i++) g[i] = rnd();
      return (x, y) => { const gx = x / size, gy = y / size, x0 = Math.floor(gx), y0 = Math.floor(gy);
        let fx = gx - x0, fy = gy - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        const i = y0 * gw + x0; return (g[i] * (1 - fx) + g[i + 1] * fx) * (1 - fy) + (g[i + gw] * (1 - fx) + g[i + gw + 1] * fx) * fy; };
    };
    // colour: worked out every 8 units and smoothly stretched
    const CS = 8, cw = Math.ceil(W / CS), ch = Math.ceil(HT / CS), cc = document.createElement('canvas'); cc.width = cw; cc.height = ch;
    const cx = cc.getContext('2d'), img = cx.createImageData(cw, ch), d = img.data;
    const lush = noise(420), patch = noise(150), fine = noise(45), dry = noise(300), dirt = noise(110);
    const mix = (a, b2, t) => a + (b2 - a) * t;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const wx = x * CS, wy = y * CS, i = (y * cw + x) * 4;
      const l = lush(wx, wy) * 0.6 + patch(wx, wy) * 0.3 + fine(wx, wy) * 0.1;   // 0 dark and lush .. 1 light
      let r = mix(52, 96, l), g = mix(82, 124, l), bl = mix(36, 58, l);
      const dr = Math.max(0, Math.min(1, (dry(wx, wy) - 0.55) / 0.25));          // sun-dried, yellowing grass
      r = mix(r, 128, dr * 0.55); g = mix(g, 128, dr * 0.45); bl = mix(bl, 70, dr * 0.5);
      const de = Math.max(0, Math.min(1, (dirt(wx, wy) * 0.7 + dry(wx, wy) * 0.3 - 0.68) / 0.08));   // bare, worn earth
      r = mix(r, 122, de * 0.8); g = mix(g, 104, de * 0.8); bl = mix(bl, 70, de * 0.8);
      d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    // fine texture: a tile of short grass blades and grit, laid twice at different turns so it doesn't visibly repeat
    const TS = 192, tile = document.createElement('canvas'); tile.width = tile.height = TS;
    const t = tile.getContext('2d'); t.lineCap = 'round';
    const wrap = fn => { for (const ox of [-TS, 0, TS]) for (const oy of [-TS, 0, TS]) fn(ox, oy); };
    for (let k = 0; k < 2600; k++) {
      const x = rnd() * TS, y = rnd() * TS, len = 2 + rnd() * 4, a = -Math.PI / 2 + (rnd() - 0.5) * 1.1, light = rnd() < 0.5;
      t.strokeStyle = light ? `rgba(170,200,110,${0.18 + rnd() * 0.2})` : `rgba(20,40,12,${0.18 + rnd() * 0.22})`; t.lineWidth = 0.7 + rnd() * 0.8;
      wrap((ox, oy) => { t.beginPath(); t.moveTo(x + ox, y + oy); t.lineTo(x + ox + Math.cos(a) * len, y + oy + Math.sin(a) * len); t.stroke(); });
    }
    for (let k = 0; k < 500; k++) { const x = rnd() * TS, y = rnd() * TS, r = 0.4 + rnd() * 0.9; t.fillStyle = rnd() < 0.5 ? 'rgba(60,50,30,0.3)' : 'rgba(200,200,150,0.18)'; wrap((ox, oy) => { t.beginPath(); t.arc(x + ox, y + oy, r, 0, Math.PI * 2); t.fill(); }); }
    grassFill = c => {
      c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cc, 0, 0, W, HT);
      c.fillStyle = c.createPattern(tile, 'repeat'); c.globalAlpha = 0.85; c.fillRect(0, 0, W, HT);
      c.translate(W / 2, HT / 2); c.rotate(1.3); c.scale(1.37, 1.37); c.globalAlpha = 0.45; c.fillRect(-W * 2, -HT * 2, W * 4, HT * 4); c.restore();
    };
    grassFill(b);
    // small stones and wild flowers, here and there
    const area = (W * HT) / (2400 * 1500);
    for (let k = 0; k < 900 * area; k++) {
      const x = rnd() * W, y = rnd() * HT, r = 1.2 + rnd() * 2.2;
      b.fillStyle = 'rgba(0,0,0,0.25)'; b.beginPath(); b.ellipse(x + 0.8, y + 1, r, r * 0.75, 0, 0, Math.PI * 2); b.fill();
      b.fillStyle = ['#8b8578', '#9c968a', '#74705f', '#a89f8c'][Math.floor(rnd() * 4)]; b.beginPath(); b.ellipse(x, y, r, r * 0.75, rnd() * 3, 0, Math.PI * 2); b.fill();
      b.fillStyle = 'rgba(255,255,240,0.25)'; b.beginPath(); b.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, Math.PI * 2); b.fill();
    }
    for (let k = 0; k < 160 * area; k++) {   // flowers grow in little clusters
      const x0 = rnd() * W, y0 = rnd() * HT, col = ['#f2e6a0', '#ffffff', '#e8b4d8', '#c9d4ff', '#ffd27a'][Math.floor(rnd() * 5)];
      for (let j = 0, m = 4 + rnd() * 8; j < m; j++) { const x = x0 + (rnd() - 0.5) * 30, y = y0 + (rnd() - 0.5) * 22; b.fillStyle = col; b.globalAlpha = 0.75; b.beginPath(); b.arc(x, y, 0.9 + rnd() * 0.7, 0, Math.PI * 2); b.fill(); }
      b.globalAlpha = 1;
    }
  }
  const each = (type, fn) => {
    for (let r = 0; r < TROWS; r++) for (let c = 0; c < TCOLS; c++)
      if (terrain[r * TCOLS + c] === type) fn(c * TC + TC / 2, r * TC + TC / 2);
  };
  const dot = (x, y, rad, col) => { b.fillStyle = col; b.beginPath(); b.arc(x, y, rad, 0, Math.PI * 2); b.fill(); };
  // Smooth shapes: the tile grid is blurred and cut at a level, so rocks, water and forest come out as one
  // continuous shape with soft natural edges instead of a pile of circles. Level < 0.5 grows the shape, > 0.5 shrinks it.
  const HS = 2;   // masks are made at half size (edges are smooth anyway)
  const small = document.createElement('canvas'); small.width = TCOLS; small.height = TROWS;
  const allMasks = [], keep = m => { m.keep = true; return m; };
  const free = c => { c.width = c.height = 0; };   // hand the memory back straight away
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = HT;   // one scratch canvas reused for every layer
  function mask(types, blur, level) {
    const sc = small.getContext('2d'), img = sc.createImageData(TCOLS, TROWS);
    const pick = typeof types === 'function' ? types : i => types.includes(terrain[i]);
    for (let i = 0; i < terrain.length; i++) if (pick(i)) { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = img.data[i * 4 + 3] = 255; }
    sc.putImageData(img, 0, 0);
    const m = document.createElement('canvas'); m.width = W / HS; m.height = HT / HS; allMasks.push(m);
    const mc = m.getContext('2d');
    mc.fillStyle = '#000'; mc.fillRect(0, 0, m.width, m.height);
    mc.filter = `blur(${blur / HS}px)`; mc.imageSmoothingEnabled = true;
    mc.drawImage(small, 0, 0, m.width, m.height); mc.filter = 'none';
    const d = mc.getImageData(0, 0, m.width, m.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      const v = px[i] / 255, a = Math.max(0, Math.min(1, (v - level) / 0.08 + 0.5));
      px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = a * 255;
    }
    mc.putImageData(d, 0, 0);
    return m;
  }
  // paint a fill (colour, or a function that draws a texture) through a mask, optionally shifted
  function paint(m, fill, dx = 0, dy = 0) {
    const t = tmp, tc = t.getContext('2d');
    tc.save(); tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, W, HT);
    if (typeof fill === 'string') { tc.fillStyle = fill; tc.fillRect(0, 0, W, HT); } else fill(tc);
    tc.globalCompositeOperation = 'destination-in'; tc.imageSmoothingEnabled = true;
    tc.drawImage(m, 0, 0, W, HT);
    tc.restore();
    b.drawImage(t, dx, dy);
    if (!m.keep) free(m);
  }
  const speckle = (base, cols, n, rMin, rMax) => tc => {
    tc.fillStyle = base; tc.fillRect(0, 0, W, HT);
    for (let i = 0; i < n * (W * HT) / (2400 * 1500); i++) {
      tc.fillStyle = cols[Math.floor(rnd() * cols.length)];
      tc.beginPath(); tc.ellipse(rnd() * W, rnd() * HT, rMin + rnd() * (rMax - rMin), (rMin + rnd() * (rMax - rMin)) * 0.6, rnd() * 3, 0, Math.PI * 2); tc.fill();
    }
  };

  // river: sandy banks, water, deeper channel, ripples
  const wet = [T.WATER, T.BRIDGE];
  paint(mask(wet, 22, 0.28), '#a08c5b');                       // bank
  paint(mask(wet, 22, 0.36), '#7e8a63');                       // damp edge
  paint(mask(wet, 18, 0.465), 'rgba(226,240,244,0.55)');      // (v6.18) a thin line of foam where the water meets the bank
  const water = keep(mask(wet, 18, 0.5));
  paint(water, '#3b7398');                                     // shallows (v6.18)
  paint(mask(wet, 22, 0.6), '#2f6390');
  paint(mask(wet, 30, 0.72), '#24537d');                       // deep middle
  paint(water, tc => {                                         // (v6.18) the sky in it: big soft pale patches, like clouds reflected
    for (let i = 0; i < 160 * (W * HT) / (2400 * 1500); i++) { const x = rnd() * W, y = rnd() * HT, r = 30 + rnd() * 70, gr = tc.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(200,228,245,0.12)'); gr.addColorStop(1, 'rgba(200,228,245,0)'); tc.fillStyle = gr; tc.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
  paint(water, tc => {                                         // ripples
    tc.strokeStyle = 'rgba(170,215,240,0.28)'; tc.lineWidth = 2;
    for (let i = 0; i < 900 * (W * HT) / (2400 * 1500); i++) {
      const x = rnd() * W, y = rnd() * HT, l = 6 + rnd() * 14;
      tc.beginPath(); tc.moveTo(x, y); tc.quadraticCurveTo(x + l / 2, y - 3, x + l, y); tc.stroke();
    }
  });
  // bridges: wooden planks over the water
  for (const br of BRIDGES) {
    b.fillStyle = 'rgba(0,0,0,0.35)'; b.fillRect(br.x - br.hw + 4, br.y - br.hh + 5, br.hw * 2, br.hh * 2);
    b.fillStyle = '#8b6a3e'; b.fillRect(br.x - br.hw, br.y - br.hh, br.hw * 2, br.hh * 2);
    b.strokeStyle = '#5e4526'; b.lineWidth = 2;
    if (br.vertical) {   // (one you cross going north or south, v6.08: planks across, rails down the sides)
      for (let y = br.y - br.hh + 8; y < br.y + br.hh; y += 9) { b.beginPath(); b.moveTo(br.x - br.hw, y); b.lineTo(br.x + br.hw, y); b.stroke(); }
      b.fillStyle = '#4a3720'; b.fillRect(br.x - br.hw, br.y - br.hh, 4, br.hh * 2); b.fillRect(br.x + br.hw - 4, br.y - br.hh, 4, br.hh * 2);
      continue;
    }
    for (let x = br.x - br.hw + 8; x < br.x + br.hw; x += 9) { b.beginPath(); b.moveTo(x, br.y - br.hh); b.lineTo(x, br.y + br.hh); b.stroke(); }
    b.fillStyle = '#4a3720'; b.fillRect(br.x - br.hw, br.y - br.hh, br.hw * 2, 4); b.fillRect(br.x - br.hw, br.y + br.hh - 4, br.hw * 2, 4);
  }

  // high ground: a shadow at its foot, a craggy cliff face below its south edge, the raised top (a little lighter),
  // dirt slopes for the ramps, and jagged rock along the cliff rim
  const isHigh = i => elev[i] === 1;
  // where a plateau slopes down to the ground (no cliff between) there is no drop, so no cliff face or shadow:
  // find those open edge tiles and keep the face and shadow well clear of them
  const open = new Uint8Array(TCOLS * TROWS);
  for (let r = 0; r < TROWS; r++) for (let c = 0; c < TCOLS; c++) {
    const i = r * TCOLS + c; if (elev[i] !== 1 || terrain[i] === T.CLIFF) continue;
    const low = (cc, rr) => cc >= 0 && rr >= 0 && cc < TCOLS && rr < TROWS && !elev[rr * TCOLS + cc] && terrain[rr * TCOLS + cc] !== T.CLIFF;
    if (low(c + 1, r) || low(c - 1, r) || low(c, r + 1) || low(c, r - 1))
      for (let rr = r - 3; rr <= r + 3; rr++) for (let cc = c - 3; cc <= c + 3; cc++)
        if (cc >= 0 && rr >= 0 && cc < TCOLS && rr < TROWS && (cc - c) ** 2 + (rr - r) ** 2 <= 10) open[rr * TCOLS + cc] = 1;
  }
  const hasFace = i => elev[i] === 1 && !open[i];
  const top = keep(mask(isHigh, 14, 0.5)), face = keep(mask(hasFace, 14, 0.5));
  paint(mask(hasFace, 18, 0.42), 'rgba(0,0,0,0.38)', 12, 20);                                  // shadow on the low ground
  const crag = tc => {   // craggy rock: blotches plus short vertical cracks, like a sheer face
    speckle('#5b4d3c', ['#6d5d48', '#4a3e30', '#7a6a53', '#3d332a'], 2200, 3, 9)(tc);
    tc.strokeStyle = 'rgba(30,24,18,0.5)'; tc.lineWidth = 1.5;
    for (let i = 0; i < 4000 * (W * HT) / (2400 * 1500); i++) { const x = rnd() * W, y = rnd() * HT; tc.beginPath(); tc.moveTo(x, y); tc.lineTo(x + (rnd() - .5) * 4, y + 6 + rnd() * 8); tc.stroke(); }
  };
  for (let k = 22; k > 0; k -= 6) paint(face, crag, 0, k);                                       // cliff face, seen from the south (several layers = height)
  paint(face, tc => { tc.fillStyle = 'rgba(0,0,0,0.3)'; tc.fillRect(0, 0, W, HT); }, 0, 22);
  paint(top, grassFill ? c => { grassFill(c); c.fillStyle = 'rgba(255,250,210,0.07)'; c.fillRect(0, 0, W, HT); } : speckle('#577a3c', ['#5f8442', '#4e6f35', '#668a48'], 1500, 6, 26));   // the raised top (the same grass, catching a little more sun, v6.17)
  paint(mask([T.CLIFF], 8, 0.5), crag);                                                        // rough rim
  paint(mask([T.CLIFF], 8, 0.62), tc => { tc.fillStyle = 'rgba(190,175,150,0.35)'; tc.fillRect(0, 0, W, HT); }, -2, -3);   // sunlit lip
  // ramps: a sloping dirt track cut into the cliff, lit at the top and in shade at the bottom, with rocky
  // banks either side, worn wheel ruts, scattered stones and a fan of loose earth where it meets the ground
  const plats = [];
  for (const pl of MAP.plateaus || []) { plats.push(pl); const [x, y] = mirror([pl.x, pl.y]); plats.push({ ...pl, x, y, ramps: pl.ramps.map(a => a + Math.PI) }); }
  for (const pl of plats) for (const ra of pl.ramps) {
    const dx = Math.cos(ra), dy = Math.sin(ra), sx = -dy, sy = dx;
    let d = 0; while (d < 600 && elevAt(pl.x + dx * d, pl.y + dy * d)) d += 4;   // where the plateau ends along the ramp
    const ex = pl.x + dx * d, ey = pl.y + dy * d;
    // A ramp is simply the hilltop sloping down to the ground: the same grass, gently shaded so it reads as a
    // slope (lit at the top, a little darker at the bottom), soft shadows where the cliff ends either side,
    // and no hard edges, so it blends into the plateau above and the field below.
    const tx = ex - dx * 36, ty = ey - dy * 36, bx = ex + dx * 58, by = ey + dy * 58;
    const wt = Math.max(30, d * Math.sin(pl.rampW || 0.3) + 6), mx = (tx + bx) / 2, my = (ty + by) / 2, len = Math.hypot(bx - tx, by - ty);
    const R = Math.ceil(len / 2 + wt + 40), ox = mx - R, oy = my - R;
    const rc = document.createElement('canvas'); rc.width = rc.height = R * 2;
    const c = rc.getContext('2d'); c.translate(-ox, -oy);
    // Everything is built from soft round blobs that fade to nothing at their edges, so no shape has a border
    // and the slope melts into the grass around it.
    const blob = (x, y, r, rgb, a) => {
      const gr = c.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    };
    const at = (f, w) => [tx + (bx - tx) * f + sx * w, ty + (by - ty) * f + sy * w];
    // smooth over the hilltop's edge where it crosses the slope, so there is no step
    const fe = 36 / (36 + 58);
    for (let j = -2; j <= 2; j++) for (const df of [-0.06, 0, 0.06]) {
      const [x, y] = at(fe + df, j * wt * 0.3);
      blob(x, y, wt * 0.42, '84,118,58', 0.32);
    }
    // the ground rising and falling: the top of the slope catches the light, the bottom sits in shade
    for (let k = 0; k < 26; k++) {
      const f = rnd(), w = (rnd() - 0.5) * wt * 1.2, [x, y] = at(f, w), r = wt * (0.45 + rnd() * 0.3);
      if (f < 0.5) blob(x, y, r, '200,215,140', 0.07 + (0.5 - f) * 0.12);
      else blob(x, y, r, '25,35,12', 0.06 + (f - 0.5) * 0.22);
    }
    // a few gentle swells and dips across it
    for (let k = 0; k < 3; k++) {
      const f = 0.3 + k * 0.2 + (rnd() - 0.5) * 0.08;
      for (let j = -1; j <= 1; j++) {
        const w = j * wt * 0.4 + (rnd() - 0.5) * 6;
        const [lx, ly] = at(f - 0.05, w), [dx2, dy2] = at(f + 0.05, w);
        blob(lx, ly, wt * 0.32, '215,225,160', 0.1);
        blob(dx2, dy2, wt * 0.34, '20,28,10', 0.13);
      }
    }
    // patches of bare, worn earth where feet and tracks have rubbed the grass away
    for (let k = 0; k < 14; k++) {
      const f = 0.15 + rnd() * 0.7, w = (rnd() - 0.5) * wt * 0.7, [x, y] = at(f, w);
      blob(x, y, 7 + rnd() * 10, rnd() < 0.5 ? '140,118,80' : '118,98,66', 0.16 + rnd() * 0.12);
    }
    // the slope's sides fall away into shade where the cliff runs out
    for (const side of [1, -1]) for (let k = 0; k < 5; k++) {
      const f = 0.05 + k * 0.12, [x, y] = at(f, side * wt * 0.95);
      blob(x, y + 4, wt * 0.38 * (1 - k * 0.12), '20,18,10', 0.22 - k * 0.03);
    }
    // a few stones where the cliff ends crumble onto the slope
    for (const side of [1, -1]) for (let k = 0; k < 6; k++) {
      const f = 0.1 + rnd() * 0.6, w = side * wt * (0.8 + rnd() * 0.25), x = tx + (bx - tx) * f + sx * w, y = ty + (by - ty) * f + sy * w;
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.arc(x + 1, y + 1.5, 2 + rnd() * 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = rnd() < 0.5 ? '#8d8070' : '#6f6455'; c.beginPath(); c.arc(x, y, 1.6 + rnd() * 2, 0, Math.PI * 2); c.fill();
    }
    b.drawImage(rc, ox, oy);
  }

  const trees = [];   // every tree drawn: x, y, radius (the lighting gives each one a rounded crown, v6.17)
  // forests: one dark mass of ground, then a dense canopy of trees that spills a little over its edge
  const woods = keep(mask([T.FOREST], 20, 0.5));
  paint(mask([T.FOREST], 20, 0.42), 'rgba(0,0,0,0.25)', 6, 8);  // shadow
  paint(woods, '#22401c');
  paint(mask([T.FOREST], 20, 0.35), tc => {
    // (v6.18) a broadleaf tree is a clump of leafy masses, each lit on its sun side and shaded on the other; about one in
    // six is a conifer, a dark star of drooping branches round a pale tip
    const tree = (x, y, rad, col) => {
      trees.push([x, y, rad]);   // (kept for the lighting, v6.17)
      tc.fillStyle = 'rgba(0,0,0,0.3)'; tc.beginPath(); tc.arc(x + 3, y + 4, rad, 0, Math.PI * 2); tc.fill();
      if (rnd() < 0.17) {
        const n = 9 + (rnd() * 4 | 0), R = rad * 1.05, rot = rnd() * 6.28;
        for (const [dx, f, c] of [[0, 1, '#183a22'], [-0.12, 0.72, '#22502c'], [-0.2, 0.42, '#2f6638']]) {
          tc.fillStyle = c; tc.beginPath();
          for (let k = 0; k <= n * 2; k++) { const a = rot + k * Math.PI / n, r = (k % 2 ? 0.55 : 1) * R * f; tc.lineTo(x + dx * R + Math.cos(a) * r, y + dx * R + Math.sin(a) * r); }
          tc.closePath(); tc.fill();
        }
        tc.fillStyle = 'rgba(190,220,140,0.5)'; tc.beginPath(); tc.arc(x - R * 0.12, y - R * 0.12, R * 0.12, 0, Math.PI * 2); tc.fill();
        return;
      }
      tc.fillStyle = col; tc.beginPath(); tc.arc(x, y, rad, 0, Math.PI * 2); tc.fill();
      tc.fillStyle = 'rgba(0,0,0,0.18)'; tc.beginPath(); tc.arc(x + rad * 0.15, y + rad * 0.18, rad * 0.95, 0, Math.PI * 2); tc.fill();
      const m = 6 + (rnd() * 3 | 0), tint = rnd() < 0.06 ? 'rgba(200,190,70,0.22)' : null;
      for (let k = 0; k < m; k++) {
        const a = k / m * 6.28 + rnd() * 0.6, d = rad * (0.35 + rnd() * 0.25), r = rad * (0.42 + rnd() * 0.18), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
        tc.fillStyle = col; tc.beginPath(); tc.arc(cx, cy, r, 0, Math.PI * 2); tc.fill();
        tc.fillStyle = 'rgba(10,25,8,0.28)'; tc.beginPath(); tc.arc(cx + r * 0.22, cy + r * 0.25, r * 0.8, 0, Math.PI * 2); tc.fill();
        tc.fillStyle = col; tc.beginPath(); tc.arc(cx - r * 0.08, cy - r * 0.08, r * 0.78, 0, Math.PI * 2); tc.fill();
        tc.fillStyle = 'rgba(170,215,105,0.3)'; tc.beginPath(); tc.arc(cx - r * 0.3, cy - r * 0.32, r * 0.42, 0, Math.PI * 2); tc.fill();
        if (tint) { tc.fillStyle = tint; tc.beginPath(); tc.arc(cx, cy, r * 0.7, 0, Math.PI * 2); tc.fill(); }
      }
      tc.fillStyle = col; tc.beginPath(); tc.arc(x - rad * 0.08, y - rad * 0.08, rad * 0.4, 0, Math.PI * 2); tc.fill();
      tc.fillStyle = 'rgba(190,230,120,0.32)'; tc.beginPath(); tc.arc(x - rad * 0.2, y - rad * 0.22, rad * 0.2, 0, Math.PI * 2); tc.fill();
    };
    const greens = ['#2a5524', '#2f6229', '#25491f', '#356b2c', '#3c7431'];
    each(T.FOREST, (x, y) => { for (let i = 0; i < 3; i++) tree(x + (rnd() - .5) * TC * 1.3, y + (rnd() - .5) * TC * 1.3, 8 + rnd() * 9, greens[Math.floor(rnd() * greens.length)]); });
  });

  // rocks and cliffs: a drop shadow, a sunlit rim, the rock body and a lighter weathered top with cracks
  const rockTypes = [T.ROCK];
  const paintRocks = () => {
  const body = mask(rockTypes, 16, 0.5); body.keep = true;
  paint(mask(rockTypes, 16, 0.44), 'rgba(0,0,0,0.42)', 8, 11);  // shadow on the ground
  paint(body, '#4c4741', 0, 4);                                // dark lower face
  paint(body, '#a49e91', -2, -3);                              // light upper rim
  paint(body, speckle('#6e685f', ['#77716a', '#625d55', '#7c766c'], 900, 4, 14));
  paint(mask(rockTypes, 24, 0.66), speckle('#878175', ['#918b7f', '#7d776c', '#9a9487'], 700, 3, 10), -2, -3);   // weathered top
  paint(body, tc => {                                          // cracks
    tc.strokeStyle = 'rgba(40,36,32,0.45)'; tc.lineWidth = 1.5;
    for (let i = 0; i < 1600 * (W * HT) / (2400 * 1500); i++) {
      let x = rnd() * W, y = rnd() * HT; tc.beginPath(); tc.moveTo(x, y);
      for (let k = 0; k < 3; k++) { x += (rnd() - .5) * 14; y += 4 + rnd() * 6; tc.lineTo(x, y); }
      tc.stroke();
    }
  });
    // (v6.18) boulders: lumps of rock along the edges and scattered over the top, each with a sunlit face, a shaded face and
    // a shadow, and loose stones at the foot
    paint(body, tc => {
      const boulder = (x, y, r) => {
        const n = 6 + (rnd() * 3 | 0), pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.28 + rnd() * 0.5; pts.push([x + Math.cos(a) * r * (0.75 + rnd() * 0.35), y + Math.sin(a) * r * (0.6 + rnd() * 0.3)]); }
        const path = (dx, dy, f) => { tc.beginPath(); pts.forEach(([px, py], k) => { const X = x + (px - x) * f + dx, Y = y + (py - y) * f + dy; k ? tc.lineTo(X, Y) : tc.moveTo(X, Y); }); tc.closePath(); };
        tc.fillStyle = 'rgba(0,0,0,0.35)'; path(r * 0.35, r * 0.45, 1); tc.fill();
        tc.fillStyle = '#5a554d'; path(0, 0, 1); tc.fill();
        tc.fillStyle = '#7d776c'; path(-r * 0.12, -r * 0.14, 0.78); tc.fill();
        tc.fillStyle = 'rgba(225,218,200,0.4)'; path(-r * 0.28, -r * 0.3, 0.38); tc.fill();
        tc.strokeStyle = 'rgba(35,31,27,0.5)'; tc.lineWidth = 0.8; tc.beginPath(); tc.moveTo(x - r * 0.2, y - r * 0.4); tc.lineTo(x + r * 0.1, y + r * 0.1); tc.lineTo(x + r * 0.05, y + r * 0.45); tc.stroke();
      };
      each(T.ROCK, (x, y) => { if (rnd() < 0.55) boulder(x + (rnd() - .5) * TC, y + (rnd() - .5) * TC, 4 + rnd() * 7); });
    });
    // stones on the ground round the rocks
    paint(mask(rockTypes, 30, 0.2), tc => {
      each(T.ROCK, (x, y) => { for (let k = 0; k < 2; k++) { const px = x + (rnd() - .5) * TC * 2.2, py = y + (rnd() - .5) * TC * 2.2, r = 1.2 + rnd() * 2.4;
        tc.fillStyle = 'rgba(0,0,0,0.3)'; tc.beginPath(); tc.ellipse(px + r * 0.4, py + r * 0.5, r, r * 0.75, 0, 0, 6.3); tc.fill();
        tc.fillStyle = rnd() < 0.5 ? '#8a8378' : '#6d675e'; tc.beginPath(); tc.ellipse(px, py, r, r * 0.75, 0, 0, 6.3); tc.fill();
        tc.fillStyle = 'rgba(235,228,210,0.4)'; tc.beginPath(); tc.ellipse(px - r * 0.3, py - r * 0.3, r * 0.4, r * 0.3, 0, 0, 6.3); tc.fill(); } });
    });
  };
  paintRocks();
  // village paths: worn dirt tracks from each house to the derrick, and one leading out of the village
  for (const v of MAP.villages || []) for (const [vx, vy] of [[v.x, v.y], mirror([v.x, v.y])]) {
    const k = vx === v.x ? 1 : -1, dx0 = vx + v.derrick[0] * k, dy0 = vy + v.derrick[1] * k;
    const track = (x1, y1, x2, y2, w) => {
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12, my = (y1 + y2) / 2 - (x2 - x1) * 0.12;   // a gentle bend
      b.lineCap = 'round';
      b.strokeStyle = 'rgba(105,88,58,0.55)'; b.lineWidth = w + 6; b.beginPath(); b.moveTo(x1, y1); b.quadraticCurveTo(mx, my, x2, y2); b.stroke();
      b.strokeStyle = 'rgba(140,118,80,0.7)'; b.lineWidth = w; b.beginPath(); b.moveTo(x1, y1); b.quadraticCurveTo(mx, my, x2, y2); b.stroke();
    };
    b.fillStyle = 'rgba(120,102,68,0.45)'; b.beginPath(); b.ellipse(dx0, dy0 + 6, 70, 56, 0, 0, Math.PI * 2); b.fill();   // trodden square
    for (const [hx, hy] of v.houses) track(vx + hx * k, vy + hy * k + 18 * k, dx0, dy0, 10);
    const [ox, oy] = v.out || [0, 230];   // the track leading out of the village
    track(dx0, dy0, dx0 + ox * k, dy0 + oy * k, 12);
  }
  // roads (v5.87, Legion 3's track): a worn dirt road along each line, smoothed through the points
  for (const road of MAP.roads || []) {
    const path = () => { b.beginPath(); b.moveTo(road[0][0], road[0][1]); for (let i = 1; i < road.length - 1; i++) { const mx = (road[i][0] + road[i + 1][0]) / 2, my = (road[i][1] + road[i + 1][1]) / 2; b.quadraticCurveTo(road[i][0], road[i][1], mx, my); } const l = road[road.length - 1]; b.lineTo(l[0], l[1]); };
    b.lineCap = 'round'; b.lineJoin = 'round';
    b.strokeStyle = 'rgba(95,80,52,0.55)'; b.lineWidth = 46; path(); b.stroke();
    b.strokeStyle = 'rgba(140,118,80,0.75)'; b.lineWidth = 34; path(); b.stroke();
    b.strokeStyle = 'rgba(110,92,62,0.45)'; b.lineWidth = 4; b.setLineDash([2, 10]);   // wheel ruts
    for (const off of [-8, 8]) { b.save(); b.translate(off * 0.7, off * 0.7); path(); b.stroke(); b.restore(); }
    b.setLineDash([]);
  }
  // Light and shade (v6.17, your call: top-down but 3D): the ground gets heights (rocks and cliffs high, tree crowns
  // rounded, the riverbed low, gentle swells in the grass), lit by a sun in the north-west. Slopes facing it get lighter,
  // slopes facing away darker, and tall things cast shadows. Worked out once at half size, then laid over the ground.
  function relief() {
    const w = W / HS, h = HT / HS, n = w * h;
    const fc = document.createElement('canvas'); fc.width = w; fc.height = h;
    const fx = fc.getContext('2d');
    // soft fields from the tile grid, worked out on a grid 4 cells to a tile, blurred, then stretched to full size
    const FS = 4, CW = TCOLS * FS, CH = TROWS * FS, cell = TC / FS;
    const boxBlur = (a, r) => {   // three box blurs in each direction come out close to a soft gaussian blur
      if (r < 1) return a; const t = new Float32Array(a.length);
      for (let pass = 0; pass < 3; pass++) {
        for (let y = 0; y < CH; y++) { let acc = 0; const o = y * CW;
          for (let x = -r; x <= r; x++) acc += a[o + Math.min(CW - 1, Math.max(0, x))];
          for (let x = 0; x < CW; x++) { t[o + x] = acc / (2 * r + 1); acc += a[o + Math.min(CW - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
        for (let x = 0; x < CW; x++) { let acc = 0;
          for (let y = -r; y <= r; y++) acc += t[Math.min(CH - 1, Math.max(0, y)) * CW + x];
          for (let y = 0; y < CH; y++) { a[y * CW + x] = acc / (2 * r + 1); acc += t[Math.min(CH - 1, y + r + 1) * CW + x] - t[Math.max(0, y - r) * CW + x]; } }
      }
      return a;
    };
    const grid = (pick, blur) => {   // on the small grid: 0 out in the open, 1 deep inside
      const a = new Float32Array(CW * CH);
      for (let i = 0; i < terrain.length; i++) if (pick(i)) { const c0 = (i % TCOLS) * FS, r0 = Math.floor(i / TCOLS) * FS; for (let r = 0; r < FS; r++) a.fill(1, (r0 + r) * CW + c0, (r0 + r) * CW + c0 + FS); }
      return boxBlur(a, Math.round(blur / cell / 1.7));
    };
    const X0 = new Int32Array(w), FX = new Float32Array(w);
    for (let x = 0; x < w; x++) { const gx = Math.min(CW - 1.001, Math.max(0, (x + 0.5) * HS / cell - 0.5)); X0[x] = Math.floor(gx); FX[x] = gx - X0[x]; }
    const up = a => {   // stretch a small grid to full size (smoothly)
      const f = new Float32Array(n);
      for (let y = 0; y < h; y++) { const gy = Math.min(CH - 1.001, Math.max(0, (y + 0.5) * HS / cell - 0.5)), y0 = Math.floor(gy), fy = gy - y0, o = y * w, r0 = y0 * CW;
        for (let x = 0; x < w; x++) { const i = r0 + X0[x], fxx = FX[x], top = a[i] + (a[i + 1] - a[i]) * fxx, bot = a[i + CW] + (a[i + CW + 1] - a[i + CW]) * fxx; f[o + x] = top + (bot - top) * fy; } }
      return f;
    };
    const field = (pick, blur) => up(grid(pick, blur));
    const noise = size => {   // smooth random bumps, about size apart (-0.5 to 0.5), sampled at full-size pixels
      const gw = Math.ceil(W / size) + 2, gh = Math.ceil(HT / size) + 2, g = new Float32Array(gw * gh);
      for (let i = 0; i < g.length; i++) g[i] = rnd() - 0.5;
      return (x, y) => { const gx = x * HS / size, gy = y * HS / size, x0 = Math.floor(gx), y0 = Math.floor(gy);
        let fx2 = gx - x0, fy2 = gy - y0; fx2 = fx2 * fx2 * (3 - 2 * fx2); fy2 = fy2 * fy2 * (3 - 2 * fy2);
        const i = y0 * gw + x0; return (g[i] * (1 - fx2) + g[i + 1] * fx2) * (1 - fy2) + (g[i + gw] * (1 - fx2) + g[i + gw + 1] * fx2) * fy2; };
    };
    const hgt = new Float32Array(n);
    const is = t => i => terrain[i] === t;
    // the gentle ground: swells in the grass, the craggy rim of a cliff, the riverbed, the forest floor raised a little under
    // the trees; all soft, so they're added together on the small grid and stretched once
    { const g = new Float32Array(CW * CH), parts = [[grid(is(T.CLIFF), 6), 12], [grid(i => terrain[i] === T.WATER, 18), -12], [grid(is(T.FOREST), 16), 6]];
      const nz = (size) => { const gw = Math.ceil(CW * cell / size) + 2, gh = Math.ceil(CH * cell / size) + 2, v = new Float32Array(gw * gh); for (let i = 0; i < v.length; i++) v[i] = rnd() - 0.5; return { gw, v, size }; };
      const swells = [[nz(260), 14], [nz(90), 5]];
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const i = y * CW + x; let v = 0;
        for (const [a, k] of parts) v += a[i] * k;
        for (const [{ gw, v: nv, size }, k] of swells) { const gx = x * cell / size, gy = y * cell / size, x0 = Math.floor(gx), y0 = Math.floor(gy); let fx2 = gx - x0, fy2 = gy - y0; fx2 = fx2 * fx2 * (3 - 2 * fx2); fy2 = fy2 * fy2 * (3 - 2 * fy2); const j = y0 * gw + x0; v += ((nv[j] * (1 - fx2) + nv[j + 1] * fx2) * (1 - fy2) + (nv[j + gw] * (1 - fx2) + nv[j + gw + 1] * fx2) * fy2) * k; }
        g[i] = v;
      }
      hgt.set(up(g)); }
    const plat = field(i => elev[i] === 1, 10);                // the plateaus: they cast shadows, but their cliff art already shows the drop
    // rocks: a roof shape, highest along the middle and falling away to the edges, from how far each point is from the edge
    { const f = field(is(T.ROCK), 10), d = new Float32Array(n), BIG = 1e9;
      for (let i = 0; i < n; i++) d[i] = f[i] > 0.5 ? BIG : 0;
      for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.414, d[i - w + 1] + 1.414); }
      for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.414, d[i + w - 1] + 1.414); }
      const crag = noise(14);   // small bumps over the rock
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) hgt[i] += 44 * Math.sqrt(Math.min(1, d[i] * HS / 34)) + crag(x, y) * 6; } }
    // each tree a rounded crown (where crowns overlap, the taller one shows)
    const crown = new Float32Array(n);
    for (const [x, y, rad] of trees) {
      const cx = x / HS, cy = y / HS, r = rad * 1.15 / HS, top = 10 + rad * 0.7;
      for (let py = Math.max(0, Math.floor(cy - r)); py <= Math.min(h - 1, Math.ceil(cy + r)); py++) for (let px = Math.max(0, Math.floor(cx - r)); px <= Math.min(w - 1, Math.ceil(cx + r)); px++) {
        const q = ((px - cx) ** 2 + (py - cy) ** 2) / (r * r); if (q >= 1) continue;
        const v = top * Math.sqrt(1 - q), i = py * w + px; if (v > crown[i]) crown[i] = v;
      }
    }
    for (let i = 0; i < n; i++) hgt[i] += crown[i];
    // light: the sun in the north-west (exactly on the diagonal, so shadows can be swept in one pass), about 45 degrees up
    const lx = -0.5, ly = -0.5, lz = Math.SQRT1_2, tanUp = 1;
    // cast shadows: sweep each diagonal from the sun's side, carrying the height of the shadow line as it falls
    const sh = new Float32Array(n), drop = Math.SQRT2 * HS * tanUp;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, top = x > 0 && y > 0 ? sh[i - w - 1] - drop : -1e9;
      sh[i] = Math.max(top, hgt[i] + plat[i] * 30);
    }
    const out = fx.createImageData(w, h), od = out.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = 128;
      if (x > 0 && y > 0 && x < w - 1 && y < h - 1) {
        const gx = (hgt[i + 1] - hgt[i - 1]) / (2 * HS), gy = (hgt[i + w] - hgt[i - w]) / (2 * HS);
        const lit = (-gx * lx - gy * ly + lz) / Math.hypot(gx, gy, 1) - lz;   // 0 on flat ground
        const shadow = x > 0 && y > 0 ? Math.min(1, Math.max(0, (sh[i - w - 1] - drop - hgt[i] - plat[i] * 30) / 10)) : 0;
        v = 128 + Math.max(-0.3, Math.min(0.45, lit)) * 200 - shadow * 32;
      }
      od[i * 4] = od[i * 4 + 1] = od[i * 4 + 2] = Math.max(0, Math.min(255, v)); od[i * 4 + 3] = 255;
    }
    fx.putImageData(out, 0, 0);
    b.save(); b.globalCompositeOperation = 'overlay'; b.imageSmoothingEnabled = true; b.drawImage(fc, 0, 0, W, HT); b.restore();
    free(fc);
  }
  // the sea along the south edge (v5.57): a sandy beach, surf, shallows going out to deep water, and the river's mouth
  if (SEA > 0) {
    const band = (off, fill) => { b.beginPath(); b.moveTo(0, HT); for (let x = 0; x <= W; x += 8) b.lineTo(x, coastY(x) + off); b.lineTo(W, HT); b.closePath(); b.fillStyle = fill; b.fill(); };
    // the river's channel across the beach: it follows the river and widens smoothly as it reaches the sea (v5.57.1)
    const half = MAP.river.half, y0 = H - 40, cy = coastY(riverX(H));
    const FR = 18, top = H - 12;   // the sand's corners where it meets the river are rounded off (a quarter circle), so nothing sticks out into the water
    const chanW = (y, w, round) => { const k = Math.max(0, Math.min(1, (y - (H - 10)) / (cy + 20 - (H - 10)))), t = y - top;
      const fillet = !round ? 0 : t < 0 ? FR : t < FR ? FR - Math.sqrt(FR * FR - (FR - t) * (FR - t)) : 0;
      return half * w * 1.1 * (1 + 1.5 * k * k * (3 - 2 * k)) + fillet; };   // (round: the sand's edge, with its corners rounded; the water itself isn't widened)
    const chan = (w, round) => { for (let y = y0; y <= HT; y += 1) b.lineTo(riverX(y) - chanW(y, w, round), y); for (let y = HT; y >= y0; y -= 1) b.lineTo(riverX(y) + chanW(y, w, round), y); b.closePath(); };
    b.save(); b.beginPath(); b.rect(0, 0, W, HT); b.moveTo(riverX(y0) - chanW(y0, 1, true), y0); chan(1, true); b.clip('evenodd');   // sand everywhere but the channel
    b.beginPath(); b.moveTo(0, HT); for (let x = 0; x <= W; x += 4) b.lineTo(x, H - 8 + 3 * Math.sin(x / 53) + 2 * Math.sin(x / 23)); b.lineTo(W, HT); b.closePath();
    b.fillStyle = '#c4ad73'; b.fill();                                            // the beach starts right where the grass ends
    band(-26, '#cdb77c'); band(-12, '#b9a36b'); band(-4, '#8f8a62');            // dry sand, wet sand, damp edge
    b.restore();
    const fade = (r, g, bl) => { const gr = b.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, `rgba(${r},${g},${bl},0)`); gr.addColorStop(1, `rgba(${r},${g},${bl},1)`); return gr; };
    b.beginPath(); chan(1); b.fillStyle = fade(47, 99, 144); b.fill();            // water in the channel, blending in from the river above
    b.beginPath(); chan(0.5); b.fillStyle = fade(36, 83, 125); b.fill();          // its deeper middle
    b.save(); b.beginPath(); b.rect(0, H - 9, W, HT - H + 9); b.clip();            // a damp sandy edge down both banks
    b.strokeStyle = '#8f8a62'; b.lineWidth = 5; b.lineJoin = 'round';
    for (const sgn of [-1, 1]) { b.beginPath(); for (let y = top; y <= cy + 20; y += 1) b.lineTo(riverX(y) + sgn * (chanW(y, 1, true) + 2), y); b.stroke(); }
    b.restore();
    const D = HT - H;
    band(0, '#3e8bab'); band(D * 0.2, '#2f6f9c'); band(D * 0.42, '#255d8a'); band(D * 0.6, '#1d4c76');   // shallows to deep water
    b.lineCap = 'round';
    for (let k = 0; k < 2; k++) {                                                // surf: two broken white lines along the shore
      b.strokeStyle = k ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.7)'; b.lineWidth = k ? 2 : 3;
      for (let x = 0; x < W; x += 30 + rnd() * 30) { const l = 25 + rnd() * 50; b.beginPath(); for (let t = 0; t <= l; t += 6) b.lineTo(x + t, coastY(x + t) + 3 + k * 12 + Math.sin((x + t) / 9) * 1.5); b.stroke(); }
    }
    b.strokeStyle = 'rgba(200,230,245,0.3)'; b.lineWidth = 2;                   // swell further out
    for (let i = 0; i < W / 18; i++) { const x = rnd() * W, y = coastY(x) + 20 + rnd() * (HT - coastY(x) - 24), l = 10 + rnd() * 22; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 4, x + l, y); b.stroke(); }
    for (let i = 0; i < W / 300; i++) { const x = rnd() * W, y = coastY(x) - 14 - rnd() * 8; if (Math.abs(x - riverX(y)) < chanW(y, 1) + 14) continue; b.fillStyle = 'rgba(120,100,70,0.6)'; b.beginPath(); b.ellipse(x, y, 4 + rnd() * 5, 2 + rnd() * 2, rnd() * 3, 0, Math.PI * 2); b.fill(); }   // pebbles on the beach
    b.lineCap = 'butt';
  }
  if (terrain.subarray((H / TC) * TCOLS).includes(T.ROCK)) { b.save(); b.beginPath(); b.rect(0, H - 14, W, HT - H + 14); b.clip(); paintRocks(); b.restore(); }   // a random map's base wall, drawn again over the sand
  const t0 = performance.now(); try { relief(); window.__reliefMs = Math.round(performance.now() - t0); } catch (err) { console.warn('lighting failed, the ground stays flat', err); }
  b.strokeStyle = 'rgba(0,0,0,0.5)'; b.lineWidth = 6; b.strokeRect(3, 3, W - 6, HT - 6);
  // (v6.18) where there is water, for the glints drawn each frame: a quarter-size mask, used once to place them
  waterMask = document.createElement('canvas'); waterMask.width = W / 4; waterMask.height = HT / 4;
  { const wm = waterMask.getContext('2d'); wm.drawImage(water, 0, 0, W / 4, HT / 4);
    if (SEA > 0) { wm.fillStyle = '#fff'; wm.beginPath(); wm.moveTo(0, HT / 4); for (let x = 0; x <= W; x += 16) wm.lineTo(x / 4, (coastY(x) - 8) / 4); wm.lineTo(W / 4, HT / 4); wm.closePath(); wm.fill(); }
    glints = makeGlints(wm.getImageData(0, 0, W / 4, HT / 4).data, W / 4, HT / 4); }
  free(waterMask); waterMask = null;
  for (const m of allMasks) free(m);
  free(tmp);
  }
})();

// a small copy of the background for the minimap (much cheaper to draw every frame)
const mmBg = document.createElement('canvas');
mmBg.width = 400; mmBg.height = Math.round(400 * HT / W);
mmBg.getContext('2d').drawImage(bg, 0, 0, mmBg.width, mmBg.height);

// ---------- Game state ----------
let game;

function newGame() {
  mmHad = null;
  setTimeout(applyFactionColours, 0);   // (once the new game object exists)   // (no "Radar lost" message just because the last game had one)
  optsKnown = null; optsCheckAt = 0;
  if (burnt && burnt.length) {   // forests burnt in the last game grow back for the next one (v5.69)
    const b = bg.getContext('2d');
    for (let k = burnt.length - 1; k >= 0; k--) { b.putImageData(burnt[k].img, burnt[k].x, burnt[k].y); terrain[burnt[k].i] = T.FOREST; }
    burnt = []; mmBg.getContext('2d').drawImage(bg, 0, 0, mmBg.width, mmBg.height);
  }   // (no "New construction options" for what a fresh game starts with)
  game = {
    ents: [], ore: [], nextId: 1, time: 0, grenades: [], rockets: [], strikes: [], napalmAt: [null, null], fires: {},
    factions: rollFactions(),   // [yours, the computer's] (v5.74)
    lost: [[], []],          // ids of each side's buildings that enemy engineers have taken (to win back)
    stats: [0, 1].map(() => ({ units: 0, buildings: 0, walls: 0, kills: 0, destroyed: 0, unitsLost: 0, buildingsLost: 0, earned: 0, spent: 0, captured: 0 })),
    credits: [START_CREDITS, START_CREDITS],
    selected: new Set(),
    placing: null,           // { type, ghost:{x,y} } while choosing where to build
    effects: [],
    over: null, paused: false,
    sandbox,   // (v5.72)
    ai: { timer: 0, attacking: false, known: new Map(), scout: null, exploreTarget: null },
    track: { made: [{}, {}], built: [{}, {}], lost: [{}, {}], hits: [{}, {}], whoKilled: [{}, {}], timeline: [], nextSample: 0 },   // for the game report: what each side made and lost, and a snapshot every 30 s
  };
  for (const f of fog) { f.vis.fill(0); f.exp.fill(0); }
  { const box = document.getElementById('results'); if (box) box.style.display = 'none'; }
  bldDirty = true;
  let seed = 99;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const f of ORE_FIELDS) {
    if (f.ring) {   // scattered round a ring near the edge, in mirrored pairs so both sides get the same
      // about half of it hugs the shore opposite the river lookouts (where they can shoot), the rest round the ring
      const look = (MAP.plateaus || []).find(pl => pl.overhang), toLook = look ? Math.atan2(look.y - f.y, look.x - f.x) : 0;
      for (let i = 0; i < f.nodes / 2; i++) {
        let x, y, tries = 0;
        const nearLook = look && i % 2 === 0;
        do {
          const a = nearLook ? toLook + (rnd() - 0.5) * 1.1 : rnd() * Math.PI * 2;
          const d = nearLook ? f.ring[1] - 60 + rnd() * 60 : f.ring[0] + rnd() * (f.ring[1] - f.ring[0]);
          x = f.x + Math.cos(a) * d; y = f.y + Math.sin(a) * d;
        }
        while ((terrainAt(x, y) !== T.GRASS || terrainAt(W - x, H - y) !== T.GRASS || game.ore.some(o => Math.hypot(o.x - x, o.y - y) < 45)) && ++tries < 40);
        const rot = rnd() * 6;
        game.ore.push({ id: game.nextId++, x, y, amount: f.amount * ORE_MULT, max: f.amount * ORE_MULT, rot });
        game.ore.push({ id: game.nextId++, x: W - x, y: H - y, amount: f.amount * ORE_MULT, max: f.amount * ORE_MULT, rot: rot + 3 });
      }
      for (let i = 0; i < (f.inner || 0) / 2; i++) {   // and more scattered across the middle, also in mirrored pairs
        let x, y, tries = 0;
        do { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * (f.ring[0] - 10); x = f.x + Math.cos(a) * d; y = f.y + Math.sin(a) * d; }
        while ((terrainAt(x, y) !== T.GRASS || Math.hypot(x - f.x, y - f.y) < 30 || game.ore.some(o => Math.hypot(o.x - x, o.y - y) < 50)) && ++tries < 40);
        const rot = rnd() * 6;
        game.ore.push({ id: game.nextId++, x, y, amount: f.amount * ORE_MULT, max: f.amount * ORE_MULT, rot });
        game.ore.push({ id: game.nextId++, x: W - x, y: H - y, amount: f.amount * ORE_MULT, max: f.amount * ORE_MULT, rot: rot + 3 });
      }
      continue;
    }
    for (let i = 0; i < f.nodes; i++) {
      let x, y, tries = 0;
      do { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * f.spread; x = f.x + Math.cos(a) * d; y = f.y + Math.sin(a) * d; }
      while (terrainAt(x, y) !== T.GRASS && ++tries < 30);
      game.ore.push({ id: game.nextId++, x, y, amount: f.amount * ORE_MULT, max: f.amount * ORE_MULT, rot: rnd() * 6 });
    }
  }
  for (const v of MAP.villages || []) for (const [vx, vy] of [[v.x, v.y], mirror([v.x, v.y])]) {
    const k = vx === v.x ? 1 : -1;   // the mirrored village is turned round too
    spawn('derrick', NEUTRAL, vx + v.derrick[0] * k, vy + v.derrick[1] * k);
    v.houses.forEach(([dx, dy], i) => { spawn('house', NEUTRAL, vx + dx * k, vy + dy * k).look = i % 3; });
  }
  for (const ru of MAP.ruins || []) for (const [rx, ry] of [[ru.x, ru.y], mirror([ru.x, ru.y])]) {
    const k = rx === ru.x ? 1 : -1;   // the mirrored ruin is turned round too
    for (const [type, dx, dy] of ru.buildings) { const b = spawn(type, NEUTRAL, rx + dx * k, ry + dy * k); b.ruin = true; b.hp = b.maxHp * RUIN_HP; }
  }
  spawn('settler', 0, START[0].x, START[0].y);
  spawn('settler', 1, START[1].x, START[1].y);
  startLanding();
  cam.x = START[0].x; cam.y = (START[0].y + H) / 2; setZoom(1); clampCam();   // (between your start spot and the beach, so you see the boat come in)
  if (campaignId) missionSetup();
  updateFog();
}

const spend = (team, n) => { game.credits[team] -= n; if (game.stats[team]) game.stats[team].spent += n; };
const ORE_MULT = 10 / 3;   // each crystal holds this many times the map's listed amount (v5.52: loads went from $150 to $500, so fields last as many trips as before)
const earn = (team, n) => { game.credits[team] += n; if (game.stats[team]) game.stats[team].earned += n; };
// Pay as it builds (v5.86, your call): buildings, turrets and units cost nothing up front; their price drains from your money
// as the build or training bar fills ($1 at a time on the counter), and the bar waits whenever the money runs out. payStep pays
// for the next bit of progress and says whether it could (all or nothing for that sliver, so nothing is ever taken that isn't used).
// ---------- Sound (v5.99, your picks from the sound test page: Rifle A, Tank cannon B, Select B, Move order B) ----------
// Every sound is made in code with the Web Audio API (no sound files). Battle sounds come from where they happen: loud on
// screen, fading out just past its edges, panned left or right, and only where you can see (spectating: everywhere).
// Sound on/off and volume are in Settings (main menu and pause menu, src/ui/settings.js) and kept on the phone ('mini-rts-sound').
const SND = { on: true, vol: 0.7, count: {} };   // (count: how many of each played, for the tests)
try { const v = JSON.parse(localStorage.getItem('mini-rts-sound') || 'null'); if (v) { SND.on = v.on !== false; if (typeof v.vol === 'number') SND.vol = v.vol; } } catch (err) {}
function saveSound() { try { localStorage.setItem('mini-rts-sound', JSON.stringify({ on: SND.on, vol: SND.vol })); } catch (err) {} }
let actx = null, sMaster = null, sNoise = null, sLive = 0;
const sLast = {};
function soundUnlock() {   // browsers only allow sound after a tap: the first one sets it up
  if (typeof navigator !== 'undefined' && navigator.webdriver && !window.SFX_TEST) return;   // (the test scripts and the simulator play silently)
  try {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = new AC();
      const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
      sMaster = actx.createGain(); sMaster.gain.value = SND.vol; sMaster.connect(comp); comp.connect(actx.destination);
      sNoise = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
      const d = sNoise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (actx.state === 'suspended') actx.resume();
  } catch (err) { actx = null; }
}
if (typeof document !== 'undefined') {
  for (const ev of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(ev, soundUnlock, { passive: true });
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('button')) { soundUnlock(); sfx('tap'); } });   // (a tiny click on every button)
}
function setSoundVol(v) { SND.vol = v; if (sMaster) sMaster.gain.value = v; saveSound(); }
const SFX_GAP = { rifle: 0.045, mg: 0.09, sniper: 0.1, cannon: 0.08, heavy: 0.12, artyFire: 0.12, rocket: 0.07, lob: 0.1, flame: 0.2, zap: 0.2, sam: 0.2,
  hit: 0.06, boomS: 0.07, shellBoom: 0.08, boomL: 0.1, building: 0.3, napalm: 0.5, select: 0.05, order: 0.05, attack: 0.05, place: 0.1, built: 0.3,
  ready: 0.2, readyInf: 0.2, readyVeh: 0.2, heal: 3, crush: 0.1, nomoney: 8, sell: 0.2, tap: 0.04, radio: 0.5, alarm: 30, reinf: 1, win: 1, lose: 1 };
function sOut(g, pan) {   // a gain node into the master, panned
  const n = actx.createGain(); n.gain.value = 0;
  if (pan && actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.value = pan; n.connect(p); p.connect(sMaster); } else n.connect(sMaster);
  return n;
}
function sEnv(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function sDone(n) { sLive++; n.onended = () => { sLive--; }; }
function sNz(P, o) {   // filtered noise burst
  const t = P.t + (o.at || 0), s = actx.createBufferSource(); s.buffer = sNoise; s.loop = true;
  const f = actx.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f, t); f.Q.value = o.q || 1;
  if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
  const g = sOut(P.g, P.pan); sEnv(g, t, o.a || 0.002, (o.gain || 0.5) * P.g, o.dur);
  s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(t + (o.a || 0) + o.dur + 0.05); sDone(s); return g;
}
function sTn(P, o) {   // a tone
  const t = P.t + (o.at || 0), osc = actx.createOscillator(); osc.type = o.wave || 'sine';
  osc.frequency.setValueAtTime(o.f, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
  const g = sOut(P.g, P.pan); sEnv(g, t, o.a || 0.003, (o.gain || 0.3) * P.g, o.dur);
  osc.connect(g); osc.start(t); osc.stop(t + (o.a || 0) + o.dur + 0.05); sDone(osc); return osc;
}
const sR = (a, b) => a + Math.random() * (b - a);
const SOUNDS = {
  rifle: P => {   // (v6.03, your pick D: a sharp click, a full bang and a short echo; it was a thin crack)
    sNz(P, { dur: 0.015, type: 'highpass', f: 3000, gain: 0.8, a: 0.0005 }); sNz(P, { dur: 0.18, type: 'lowpass', f: 4500, f2: 400, gain: 1, a: 0.001 });
    sTn(P, { dur: 0.13, f: 95, f2: 38, gain: 0.75 }); sNz(P, { at: 0.09, dur: 0.28, type: 'lowpass', f: 1200, gain: 0.16, a: 0.02 });
  },
  mg: P => { for (let i = 0; i < 6; i++) { const at = i * 0.075; sNz(P, { at, dur: 0.05, type: 'bandpass', f: sR(1300, 1700), gain: 0.55 }); sTn(P, { at, dur: 0.03, f: 120, f2: 60, gain: 0.25 }); } },
  sniper: P => { sNz(P, { dur: 0.04, type: 'highpass', f: 3000, gain: 0.9 }); sNz(P, { dur: 0.9, type: 'bandpass', f: 700, f2: 250, q: 0.7, gain: 0.25, a: 0.01 }); sTn(P, { dur: 0.12, f: 220, f2: 50, gain: 0.4 }); },
  cannon: P => { sNz(P, { dur: 0.06, type: 'bandpass', f: 2200, gain: 0.7 }); sNz(P, { at: 0.01, dur: 0.9, type: 'lowpass', f: 600, f2: 80, gain: 0.8 }); sTn(P, { dur: 0.5, wave: 'triangle', f: 90, f2: 30, gain: 0.6 }); },
  heavy: P => { for (const at of [0, 0.18]) { sNz(P, { at, dur: 1.3, type: 'lowpass', f: 300, f2: 35, gain: 1.2 }); sTn(P, { at, dur: 0.9, f: 42, f2: 15, gain: 0.9 }); sTn(P, { at, dur: 0.7, wave: 'sawtooth', f: 48, f2: 22, gain: 0.13 }); sTn(P, { at, dur: 0.7, wave: 'triangle', f: 28, f2: 14, gain: 0.5 }); } },   // (v6.00, your calls: lower again, then deeper still; the quiet sawtooth gives phone speakers, which can't play the deepest notes, something to carry the pitch)
  artyFire: P => { sNz(P, { dur: 0.7, type: 'lowpass', f: 900, f2: 90, gain: 0.8 }); sTn(P, { dur: 0.4, f: 80, f2: 30, gain: 0.6 }); sTn(P, { at: 0.1, dur: 1, f: 1500, f2: 700, gain: 0.08, a: 0.2 }); },
  rocket: P => { sNz(P, { dur: 0.7, type: 'bandpass', f: 500, f2: 3000, q: 1.5, gain: 0.5, a: 0.03 }); sTn(P, { dur: 0.5, wave: 'sawtooth', f: 180, f2: 420, gain: 0.08, a: 0.02 }); },
  lob: P => { sTn(P, { dur: 0.08, f: 300, f2: 120, gain: 0.4 }); sNz(P, { dur: 0.06, type: 'bandpass', f: 900, gain: 0.3 }); },
  flame: P => {
    const g = sNz(P, { dur: 1.2, type: 'lowpass', f: 900, q: 0.5, gain: 0.55, a: 0.12 });
    const lfo = actx.createOscillator(), lg = actx.createGain(); lfo.frequency.value = 13; lg.gain.value = 0.18 * P.g; lfo.connect(lg); lg.connect(g.gain); lfo.start(P.t); lfo.stop(P.t + 1.3); sDone(lfo);
    for (let i = 0; i < 6; i++) sNz(P, { at: sR(0.1, 1.1), dur: 0.03, type: 'highpass', f: 3500, gain: 0.15 });
  },
  zap: P => { sTn(P, { dur: 0.3, wave: 'sawtooth', f: 2200, f2: 90, gain: 0.35 }); sNz(P, { dur: 0.2, type: 'highpass', f: 2000, gain: 0.3 }); },
  sam: P => { for (let i = 0; i < 3; i++) sTn(P, { at: i * 0.12, dur: 0.06, wave: 'square', f: 1760, gain: 0.08 }); sNz(P, { at: 0.4, dur: 0.9, type: 'bandpass', f: 800, f2: 4000, q: 2, gain: 0.5, a: 0.02 }); },
  hit: P => { sNz(P, { dur: 0.45, type: 'lowpass', f: 1600, f2: 140, gain: 0.5 }); sTn(P, { dur: 0.25, f: 85, f2: 40, gain: 0.35 }); },
  boomS: P => { sNz(P, { dur: 0.7, type: 'lowpass', f: 1800, f2: 120, gain: 0.9 }); sTn(P, { dur: 0.4, f: 80, f2: 35, gain: 0.6 }); },
  shellBoom: P => { sNz(P, { dur: 0.9, type: 'lowpass', f: 1500, f2: 90, gain: 1 }); sTn(P, { dur: 0.5, f: 70, f2: 30, gain: 0.7 }); },
  boomL: P => {
    sNz(P, { dur: 1.8, type: 'lowpass', f: 1400, f2: 60, gain: 1, a: 0.01 }); sTn(P, { dur: 1, f: 60, f2: 25, gain: 0.8 });
    for (let i = 0; i < 8; i++) sNz(P, { at: sR(0.2, 1.5), dur: sR(0.02, 0.06), type: 'bandpass', f: sR(1500, 4000), q: 3, gain: sR(0.1, 0.3) });
  },
  building: P => {
    SOUNDS.boomL(P); sNz(P, { at: 0.3, dur: 2.2, type: 'lowpass', f: 300, f2: 60, gain: 0.6, a: 0.4 });
    for (let i = 0; i < 6; i++) sNz(P, { at: sR(0.6, 2.2), dur: 0.08, type: 'bandpass', f: sR(300, 900), q: 4, gain: 0.3 });
  },
  napalm: P => {
    const t = P.t, s = actx.createBufferSource(); s.buffer = sNoise; s.loop = true; const f = actx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1200, t + 1.4); f.frequency.linearRampToValueAtTime(250, t + 3);
    const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.8 * P.g, t + 1.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
    let tail = g; if (actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.setValueAtTime(-0.9, t); p.pan.linearRampToValueAtTime(0.9, t + 3); g.connect(p); tail = p; }
    s.connect(f); f.connect(g); tail.connect(sMaster); s.start(t); s.stop(t + 3.1); sDone(s);
    for (let i = 0; i < 4; i++) sNz(P, { at: 1.6 + i * 0.25, dur: 1.4, type: 'lowpass', f: 700, f2: 200, gain: 0.5, a: 0.1 });
  },
  select: P => { sTn(P, { dur: 0.12, f: 740, f2: 990, gain: 0.25 }); },
  order: P => { sNz(P, { dur: 0.05, type: 'bandpass', f: 2500, q: 2, gain: 0.25 }); sTn(P, { dur: 0.1, wave: 'triangle', f: 600, f2: 420, gain: 0.25 }); },
  attack: P => { sTn(P, { dur: 0.07, wave: 'square', f: 520, gain: 0.09 }); sTn(P, { at: 0.08, dur: 0.07, wave: 'square', f: 520, gain: 0.09 }); },
  place: P => { sTn(P, { dur: 0.25, f: 120, f2: 50, gain: 0.6 }); sNz(P, { dur: 0.15, type: 'bandpass', f: 500, q: 2, gain: 0.4 }); sNz(P, { at: 0.09, dur: 0.1, type: 'bandpass', f: 1600, q: 5, gain: 0.25 }); },
  built: P => { [523, 659, 784, 1047].forEach((f, i) => sTn(P, { at: i * 0.09, dur: 0.25, wave: 'triangle', f, gain: 0.2 })); },
  ready: P => { sTn(P, { dur: 0.12, wave: 'triangle', f: 660, gain: 0.22 }); sTn(P, { at: 0.13, dur: 0.2, wave: 'triangle', f: 990, gain: 0.22 }); },   // (not used since v6.03: infantry and vehicles have their own)
  readyInf: P => { for (let i = 0; i < 4; i++) sNz(P, { at: i * 0.11, dur: 0.05, type: 'lowpass', f: 500, gain: 0.45 }); },   // infantry trained: four marching steps (v6.03, your pick C without its note)
  readyVeh: P => { sTn(P, { dur: 0.7, wave: 'sawtooth', f: 55, f2: 110, gain: 0.12, a: 0.05 }); sNz(P, { dur: 0.8, type: 'lowpass', f: 300, f2: 700, gain: 0.35, a: 0.08 }); },   // vehicle or helicopter ready: an engine revs (v6.03, your pick A without its notes)
  heal: P => {   // a unit starts healing on your Medbay: a warm rising shimmer (v6.03, your pick C)
    sNz(P, { dur: 0.9, type: 'bandpass', f: 700, f2: 3200, q: 3, gain: 0.18, a: 0.25 });
    const o = sTn(P, { dur: 0.9, f: 660, f2: 1320, gain: 0.1, a: 0.3 });
    const v = actx.createOscillator(), vg = actx.createGain(); v.frequency.value = 7; vg.gain.value = 18; v.connect(vg); vg.connect(o.frequency); v.start(P.t); v.stop(P.t + 1.1); sDone(v);
  },
  crush: P => { for (let i = 0; i < 7; i++) sNz(P, { at: sR(0, 0.14), dur: sR(0.015, 0.04), type: 'bandpass', f: sR(800, 2600), q: 3, gain: sR(0.3, 0.6) }); sTn(P, { dur: 0.18, f: 95, f2: 40, gain: 0.55 }); },   // infantry run over (v6.03, your pick A)
  nomoney: P => { sTn(P, { dur: 0.18, wave: 'square', f: 140, gain: 0.12 }); sTn(P, { at: 0.24, dur: 0.18, wave: 'square', f: 120, gain: 0.12 }); },
  sell: P => { [1568, 2093].forEach((f, i) => sTn(P, { at: i * 0.07, dur: 0.18, f, gain: 0.15 })); sNz(P, { dur: 0.12, type: 'highpass', f: 5000, gain: 0.08 }); },
  tap: P => { sTn(P, { dur: 0.03, wave: 'triangle', f: 1800, gain: 0.15 }); },
  radio: P => { for (let i = 0; i < 9; i++) sNz(P, { at: i * 0.035 + sR(0, 0.02), dur: 0.025, type: 'bandpass', f: sR(1500, 3000), q: 2, gain: sR(0.15, 0.35) }); sTn(P, { at: 0.36, dur: 0.12, f: 1200, gain: 0.15 }); },
  alarm: P => { for (let i = 0; i < 6; i++) sTn(P, { at: i * 0.22, dur: 0.2, wave: 'square', f: i % 2 ? 660 : 880, gain: 0.09 }); },
  reinf: P => { [392, 523, 659, 784].forEach((f, i) => sTn(P, { at: i * 0.13, dur: 0.3, wave: 'sawtooth', f, gain: 0.07 })); },
  win: P => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => sTn(P, { at: i * 0.16, dur: i > 3 ? 0.5 : 0.18, wave: 'triangle', f, gain: 0.2 })); },
  lose: P => { [392, 349, 311, 262].forEach((f, i) => sTn(P, { at: i * 0.3, dur: 0.4, wave: 'triangle', f, gain: 0.2 })); },
};
// Play a sound. With a map position (x, y) it's a battle sound: heard only near the screen and where you can see.
// Without one it's an interface sound, always at full volume.
function sfx(name, x, y, gain = 1) {
  if (!SND.on || !actx || actx.state !== 'running' || !SOUNDS[name]) return false;
  if (name !== 'tap' && (typeof game === 'undefined' || !game || game.paused || (game.over && name !== 'win' && name !== 'lose'))) return false;
  let g = gain, pan = 0;
  if (x !== undefined) {
    if (!game.spectate && !visibleAt(x, y, 0)) return false;
    const s = scale(), sx = (x - cam.x) * s + scr.w / 2, sy = (y - cam.y) * s + scr.h / 2;
    const off = Math.hypot(Math.max(0, -sx, sx - scr.w), Math.max(0, -sy, sy - scr.h)) / Math.max(scr.w, scr.h, 1);
    if (off > 0.5) return false;
    g *= (1 - off / 0.5) ** 2 * Math.min(1, 0.6 + 0.4 * cam.zoom);
    pan = Math.max(-0.8, Math.min(0.8, (sx / Math.max(1, scr.w) * 2 - 1) * 0.8));
    if (g < 0.03) return false;
  }
  const now = actx.currentTime;
  if (now - (sLast[name] ?? -99) < (SFX_GAP[name] || 0.05)) return false;   // (a big fight doesn't play every shot)
  if (sLive > 160) return false;
  sLast[name] = now;
  try { SOUNDS[name]({ t: now + 0.01, g, pan }); } catch (err) { return false; }
  SND.count[name] = (SND.count[name] || 0) + 1;
  return true;
}
const sfxUI = name => { if (!game || !game.spectate) sfx(name); };   // (your own interface sounds: not while spectating)
function sfxEvery(e, name, gap, x, y) {   // a unit that fires many times a second (machine guns, flamethrowers) plays its burst once per gap
  if ((e.sfxT || 0) > game.time) return;
  if (sfx(name, x, y)) e.sfxT = game.time + gap;
}
function sfxDeath(e) {
  if (e.deployed || e.sold) return;
  if (isBuilding(e)) sfx(isWallType(e.type) ? 'boomS' : isTurretType(e.type) || isDefenceType(e.type) ? 'boomL' : 'building', e.x, e.y, isWallType(e.type) ? 0.6 : 1);
  else if (!isInfantry(e)) sfx(['buggy', 'bike', 'extractor'].includes(e.type) ? 'boomS' : 'boomL', e.x, e.y);
}

function payStep(team, price, fraction) {
  const need = price * fraction;
  if (need <= 0) return true;
  if (game.credits[team] < need) return false;
  spend(team, need);
  return true;
}
// what a side still owes on everything it has started but not finished (the computer plans with its money less this)
function owedBy(team) {
  let n = 0;
  for (const b of game.ents) {
    if (b.team !== team || b.hold) continue;   // (on hold while it restarts its economy: not owed for now, v5.88)
    if (b.payFor && !b.built) n += b.payFor * (1 - (b.progress || 0));
    if (b.qTypes && b.qTypes.length) n += b.qTypes.reduce((t, u) => t + COST[u], 0) - (b.qPaid || 0);
  }
  return n;
}

function spawn(type, team, x, y) {
  const s = STATS[type];
  const e = { id: game.nextId++, type, team, x, y, hp: s.hp, maxHp: s.hp, order: null,
              cooldown: 0, facing: team === 0 ? -0.6 : 2.5 };
  if (isBuildingType(type)) {
    bldDirty = true;
    e.size = s.size;
    if (team !== NEUTRAL && factionOf(team)) e.style = factionOf(team);   // its look follows the side that made it (v5.74: buildings, Light Tanks, Buggies)
    if (type === 'hq' || isWallType(type) || isNeutralType(type) || team === NEUTRAL) { e.built = true; e.progress = 1; }   // walls go up instantly; neutral ruins are already standing
    else { e.built = false; e.progress = 0; e.hp = s.hp * 0.1; }
    e.queue = 0; e.trainT = 0; e.qTypes = [];
  } else {
    e.r = s.r;
    if (type === 'extractor') e.cargo = 0;
    if (s.air) { e.air = true; e.ammo = s.ammo; e.alt = 0; }
  }
  game.ents.push(e);
  return e;
}

function isBuildingType(t) { return t === 'derrick' || t === 'house' || t === 'hq' || t === 'barracks' || t === 'refinery' || t === 'factory' || t === 'tech' || t === 'power' || isTurretType(t) || t === 'radar' || t === 'medbay' || t === 'wall' || t === 'gate' || t === 'helipad' || t === 'sam' || t === 'reactor' || t === 'satellite'; }
const isWallType = t => t === 'wall' || t === 'gate';
const GATE_HALF = TC * 1.5;   // a gate is 3 tiles long
const gateHalf = vertical => vertical ? { hx: TC / 2, hy: GATE_HALF } : { hx: GATE_HALF, hy: TC / 2 };
const halfX = e => e.type === 'gate' ? gateHalf(e.vertical).hx : e.size / 2;
const halfY = e => e.type === 'gate' ? gateHalf(e.vertical).hy : e.size / 2;
const isBuilding = e => isBuildingType(e.type);
const isUnit = e => !isBuilding(e);
// who can shoot at what: only Rocket Soldiers and SAM sites can hit aircraft, and SAM sites shoot at nothing else
const canHit = (e, t) => t.air ? !!(e.type === 'rocket' || STATS[e.type].antiAir || STATS[e.type].hitsAir) : !STATS[e.type].antiAir;   // (Missile and Laser turrets hit aircraft too, v5.64)
// Damage, with a note of who did it (for the game report: which unit types killed what, and how much value they destroyed).
// Value destroyed = the share of the target's health taken off, times its price (things with no price, like Civilians and the HQ, count as $0).
function hurt(t, amount, srcType, srcTeam) {
  if (amount <= 0 || t.hp <= 0) return;
  if (t.type === 'veil') t.revealT = Math.max(t.revealT || 0, 2);   // (taking a hit gives the Veil away for 2 s, v5.76)
  if (t.team === 0 && srcTeam === 1 && isBuilding(t) && !isWallType(t.type)) sfxUI('alarm');   // (your base under attack: at most every 30 s)
  if (game.track && srcType && (srcTeam === 0 || srcTeam === 1) && (t.team === 0 || t.team === 1) && t.team !== srcTeam) {
    const h = game.track.hits[srcTeam], k = h[srcType] || (h[srcType] = { kills: 0, killValue: 0, damageValue: 0 });
    k.damageValue += Math.min(amount, t.hp) / t.maxHp * (COST[t.type] || 0);
    t.lastHit = srcType; t.lastHitTeam = srcTeam;
  }
  t.hp -= amount;
}
function creditKill(e, extra) {   // e has just died: its killer's unit type gets the kill
  if (!game.track || !e.lastHit || e.lastHitTeam === e.team) return;
  const k = game.track.hits[e.lastHitTeam][e.lastHit]; if (!k) return;
  k.kills += 1 + (extra || 0); k.killValue += COST[e.type] || 0;
  // who killed whom: killer type -> what it killed -> how many (a Turret's gunner counts as its own kill)
  const w = game.track.whoKilled[e.lastHitTeam], row = w[e.lastHit] || (w[e.lastHit] = {});
  row[e.type] = (row[e.type] || 0) + 1;
  if (extra && e.crew) row[e.crew.type] = (row[e.crew.type] || 0) + extra;
}
const isSolid = e => isBuilding(e) && !STATS[e.type].walkOn;
const countsAsBase = t => !isWallType(t) && !isTurretType(t) && t !== 'sam';   // what the computer defends as its base (v6.14, your call: SAM Sites and turrets don't count)
const BASE_AREA = 900;   // (v6.14, your call: only its base area counts) its main buildings stand within about 830 of its HQ; out past this: its far Refineries, Oil Derricks, captured ruins, Legion 4's SAM Site
function inBaseArea(b) {   // a building the computer defends as its base: not a wall, turret or SAM Site, and within BASE_AREA of one of its HQs (all of them, if it has none)
  if (!countsAsBase(b.type)) return false;
  const hqs = game.ents.filter(h => h.type === 'hq' && h.team === b.team && h.hp > 0);
  return !hqs.length || hqs.some(h => Math.hypot(h.x - b.x, h.y - b.y) <= BASE_AREA);
}   // the Medbay is a pad units walk onto, so it doesn't block movement
const byId = id => game.ents.find(e => e.id === id);
const oreById = id => game.ore.find(o => o.id === id);
const hqOf = team => game.ents.find(e => e.team === team && e.type === 'hq');

// distance from a point to the edge of an entity
function edgeDist(x, y, t) {
  if (isBuilding(t)) {
    const dx = Math.max(Math.abs(x - t.x) - halfX(t), 0), dy = Math.max(Math.abs(y - t.y) - halfY(t), 0);
    return Math.hypot(dx, dy);
  }
  return Math.max(0, Math.hypot(x - t.x, y - t.y) - t.r);
}

function moveToward(e, tx, ty, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  const step = (terrainAt(e.x, e.y) === T.FOREST && e.type === 'stalker' ? Math.min(STATS[e.type].speed * STALKER_FOREST_SPEED, e.marchSpeed ? e.marchSpeed * STALKER_FOREST_SPEED : Infinity) : Math.min(STATS[e.type].speed, e.marchSpeed || Infinity)) * dt * (terrainAt(e.x, e.y) === T.FOREST && e.type !== 'stalker' ? 0.55 : 1);   // (the Stalker isn't slowed by forests (v5.75), and since v5.84 it's faster in them: STALKER_FOREST_SPEED)
  e.movedAt = game.time;
  if (d <= step || d < 0.5) { e.x = tx; e.y = ty; return true; }
  let ux = dx / d, uy = dy / d;
  // Look a little way ahead for another unit in the way. A friend standing still is asked to step aside;
  // anyone else (a friend on the move, or an enemy) gets steered around instead of bumped into.
  if (!e.docked) {
    const look = e.r * 2 + 14;
    let block = null, bp = Infinity, side = 0;
    const crusher = isTank(e) || e.type === 'extractor';
    for (const o of game.ents) {
      if (o === e || !isUnit(o) || o.docked || o.air || o.hp <= 0) continue;
      if (crusher && o.team !== e.team && crushable(e, o)) continue;   // tanks and extractors drive straight over enemy infantry (Heavy Tanks over Buggies and Rocket Bikes too, v5.74)
      const ox = o.x - e.x, oy = o.y - e.y;
      if (Math.abs(ox) > look + 20 || Math.abs(oy) > look + 20) continue;
      const along = ox * ux + oy * uy;
      if (along <= 0 || along > look || along > d) continue;
      const lat = ox * -uy + oy * ux, room = e.r + o.r + 2;
      if (Math.abs(lat) >= room) continue;
      if (along < bp) { bp = along; block = o; side = lat >= 0 ? -1 : 1; }
    }
    if (block) {
      const parked = block.team === e.team && !block.order && game.time - (block.movedAt || -9) > 0.3 && !(e.rolling && isInfantry(block));
      if (parked && !isBuilding(block) && (d > 70 || !isInfantry(e))) {   // passing through (or a vehicle squeezing by): nudge the parked friend aside
        const px = -uy * -side, py = ux * -side, nx = block.x + px * step * 1.1, ny = block.y + py * step * 1.1;
        if (walkable(terrainAt(nx, ny), isVehicle(block)) && !wallBlocks(nx, ny, block.team)) { block.x = nx; block.y = ny; }
      } else if (block.team === e.team && ((game.time - (block.movedAt || -9) < 0.3 && (block.pace || 0) > 0.6 && Math.cos(block.facing) * ux + Math.sin(block.facing) * uy > 0.5) ||
                 (block.order && block.order.type === 'attack') || (e.nav && e.nav.breaking))) {
        // a friend heading the same way, or busy fighting / smashing a wall: wait behind it instead of everyone swerving about
      } else {   // swerve around it (and keep swerving the same way, so it doesn't dither left-right)
        if (isVehicle(e) && isVehicle(block) && block.team === e.team && game.time - (block.movedAt || -9) < 0.5 && Math.cos(block.facing) * ux + Math.sin(block.facing) * uy < -0.3) side = 1;   // head-on with a friend: both keep right, so they pass (v5.78: Extractors jammed nose to nose)
        else if (e.swerve && e.swerve.id === block.id && e.swerve.until > game.time) side = e.swerve.side;
        e.swerve = { id: block.id, side, until: game.time + 1.5 };
        const k = 1.1 * (1 - bp / (e.r * 2 + 14)) + 0.35;
        // room to swerve? (your own gate is open, so it doesn't count as in the way; if one side is walled off, try the other)
        const roomAt = (x, y) => walkable(terrainAt(x, y), isVehicle(e)) && !wallBlocks(x, y, e.team) && !bldList.some(b => b.hp > 0 && !(b.type === 'gate' && b.team === e.team) && edgeDist(x, y, b) < e.r);
        for (const sd of [side, -side]) {
          const sx = ux + -uy * sd * k, sy = uy + ux * sd * k, sl = Math.hypot(sx, sy);
          if (roomAt(e.x + sx / sl * step * 3, e.y + sy / sl * step * 3)) { ux = sx / sl; uy = sy / sl; e.swerve.side = sd; break; }
        }
      }
    }
  }
  // don't walk into buildings or walls: if this step would push the body into one, slide along its side instead
  // (an extractor docking at its own refinery is meant to drive in)
  if (!e.docked) {
    const nx = e.x + ux * step, ny = e.y + uy * step, dockRef = e.order && ['docking', 'unloading', 'undocking'].includes(e.order.phase) ? e.order.ref : null;   // only while actually using the bay
    for (const b of bldList) {
      if (b.hp <= 0 || b.id === dockRef || (b.type === 'gate' && b.team === e.team)) continue;
      if (Math.abs(b.x - nx) > halfX(b) + e.r + 2 || Math.abs(b.y - ny) > halfY(b) + e.r + 2) continue;
      const before = edgeDist(e.x, e.y, b);
      if (edgeDist(nx, ny, b) >= e.r || edgeDist(nx, ny, b) >= before) continue;
      // outward direction from the nearest point of the building to the unit
      const cx = Math.max(b.x - halfX(b), Math.min(b.x + halfX(b), e.x)), cy = Math.max(b.y - halfY(b), Math.min(b.y + halfY(b), e.y));
      let ox = e.x - cx, oy = e.y - cy, ol = Math.hypot(ox, oy);
      if (ol < 0.01) { ox = e.x - b.x; oy = e.y - b.y; ol = Math.hypot(ox, oy) || 1; }
      ox /= ol; oy /= ol;
      const into = ux * ox + uy * oy;
      if (into >= 0) continue;
      let sx = ux - into * ox, sy = uy - into * oy;
      const sl = Math.hypot(sx, sy);
      if (sl < 0.15) { sx = -oy; sy = ox; if (sx * dx + sy * dy < 0) { sx = -sx; sy = -sy; } }   // dead on: pick the side nearer the goal
      else { sx /= sl; sy /= sl; }
      ux = sx; uy = sy;
      break;
    }
  }
  // how freely it actually moved last time (1 = full speed), so others can tell a moving queue from a jam
  if (e.lastX !== undefined) e.pace = Math.min(1, Math.hypot(e.x - e.lastX, e.y - e.lastY) / (step || 1));
  e.x += ux * step; e.y += uy * step;
  e.lastX = e.x; e.lastY = e.y;
  e.facing = Math.atan2(uy, ux);
  return false;
}

// ---------- Fog of war (each side has its own; only yours is drawn) ----------
const fog = [0, 1].map(() => ({ vis: new Uint8Array(COLS * ROWS), exp: new Uint8Array(COLS * ROWS) }));
const fogCanvas = document.createElement('canvas');
fogCanvas.width = COLS; fogCanvas.height = ROWS;
const fogCtx = fogCanvas.getContext('2d');
const fogImg = fogCtx.createImageData(COLS, ROWS);

function cellIndex(x, y) {
  const c = Math.min(COLS - 1, Math.max(0, Math.floor(x / CELL)));
  const r = Math.min(ROWS - 1, Math.max(0, Math.floor(y / CELL)));
  return r * COLS + c;
}
const visibleAt = (x, y, team = 0) => fog[team].vis[cellIndex(x, y)] === 1;
const exploredAt = (x, y, team = 0) => fog[team].exp[cellIndex(x, y)] === 1;

// Line of sight: rocks block vision. Seeing is worked out from the viewer's tile to the middle of each fog square;
// a rock in between hides the square (the rock face itself can still be seen). Terrain never changes, so each
// tile + sight radius is worked out once and remembered.
const losCache = new Map();
// which fog squares count as high ground: the middle of the square is, or the only ground you can stand on in it is
// (along a cliff edge over the river the middle of a square can be over the cliff or the water)
const cellHigh = new Uint8Array(COLS * ROWS);
for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
  let hi = false, lo = false;
  for (let y = row * CELL + TC / 2; y < (row + 1) * CELL; y += TC) for (let x = col * CELL + TC / 2; x < (col + 1) * CELL; x += TC) {
    const t = terrainAt(x, y); if (t === T.WATER || t === T.CLIFF || t === T.ROCK) continue;
    if (elevAt(x, y)) hi = true; else lo = true;
  }
  cellHigh[row * COLS + col] = elevAt(col * CELL + CELL / 2, row * CELL + CELL / 2) || (hi && !lo) ? 1 : 0;
}
const overWater = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8); for (let k = 1; k < n; k++) if (terrainAt(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) === T.WATER) return true; return false; };
function visibleCells(x, y, r) {
  const tc = Math.floor(x / TC), tr = Math.floor(y / TC), key = (tr * TCOLS + tc) * 512 + Math.round(r);
  let cells = losCache.get(key);
  if (cells) return cells;
  const ox = tc * TC + TC / 2, oy = tr * TC + TC / 2, out = [], high = elev[tr * TCOLS + tc];
  const c0 = Math.max(0, Math.floor((ox - r) / CELL)), c1 = Math.min(COLS - 1, Math.floor((ox + r) / CELL));
  const r0 = Math.max(0, Math.floor((oy - r) / CELL)), r1 = Math.min(ROWS - 1, Math.floor((oy + r) / CELL));
  for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) {
    const cx = col * CELL + CELL / 2, cy = row * CELL + CELL / 2, dist = Math.hypot(cx - ox, cy - oy);
    if (dist > r) continue;
    // from low ground you can't see up onto a plateau (except right at the foot of its ramp)
    if (!high && cellHigh[row * COLS + col] && (dist > 60 || overWater(ox, oy, cx, cy))) continue;   // ...and never from across the river
    let clear = true;
    const steps = Math.ceil(dist / 8);
    for (let k = 1; k < steps; k++) {
      const sx = ox + (cx - ox) * k / steps, sy = oy + (cy - oy) * k / steps;
      if (Math.floor(sx / CELL) === col && Math.floor(sy / CELL) === row) break;   // reached the square itself
      if (Math.hypot(sx - ox, sy - oy) < TC * 0.75) continue;                    // standing right by a rock doesn't blind you
      const tt = terrainAt(sx, sy);
      if (tt === T.ROCK || (tt === T.CLIFF && !high)) { clear = false; break; }
    }
    if (clear) out.push(row * COLS + col);
  }
  cells = Int32Array.from(out);
  losCache.set(key, cells);
  return cells;
}

const radarCache = new Map();
function radarCells(x, y, r) {   // every fog square within r: a radar isn't blocked by rocks or cliffs
  const key = Math.round(x) + ',' + Math.round(y) + ',' + r;
  let cells = radarCache.get(key);
  if (cells) return cells;
  const out = [];
  for (let row = Math.max(0, Math.floor((y - r) / CELL)); row <= Math.min(ROWS - 1, Math.floor((y + r) / CELL)); row++)
    for (let col = Math.max(0, Math.floor((x - r) / CELL)); col <= Math.min(COLS - 1, Math.floor((x + r) / CELL)); col++)
      if (Math.hypot(col * CELL + CELL / 2 - x, row * CELL + CELL / 2 - y) <= r) out.push(row * COLS + col);
  cells = Int32Array.from(out); radarCache.set(key, cells);
  return cells;
}

function updateFog() {
  for (const f of fog) { f.vis.fill(0); f.vis.fill(1, SEA_VIEW_ROW * COLS); f.exp.fill(1, SEA_VIEW_ROW * COLS); }   // the open sea is always in view (only scenery: nobody can be out there), so you see your boat come in (v5.58)
  for (const e of game.ents) {
    if (e.team === NEUTRAL) continue;
    const f = fog[e.team];
    if (STATS[e.type].radar && e.built && ruinWorks(e)) { for (const i of radarCells(e.x, e.y, STATS[e.type].sight)) { f.vis[i] = 1; f.exp[i] = 1; } continue; }
    const r = (STATS[e.type].radar ? RUIN_SIGHT : STATS[e.type].sight) * (isBuilding(e) && !e.built ? 0.6 : 1) * (!e.air && elevAt(e.x, e.y) ? HIGH_SIGHT : 1) * (isUnit(e) && !e.air && e.type !== 'stalker' && terrainAt(e.x, e.y) === T.FOREST ? FOREST_SIGHT : 1);
    for (const i of visibleCells(e.x, e.y, r)) { f.vis[i] = 1; f.exp[i] = 1; }
  }
  // a Satellite Radar (v5.67): all the ground its side has explored is in view; black, unexplored ground stays unknown
  for (const t of [0, 1]) if (game.ents.some(b => b.team === t && b.type === 'satellite' && b.built && b.hp > 0)) { const f = fog[t]; for (let i = 0; i < f.vis.length; i++) if (f.exp[i]) f.vis[i] = 1; }
  if (game.sandbox || (game.mission && game.mission.reveal)) { fog[0].vis.fill(1); fog[0].exp.fill(1); }   // Sandbox: you see the whole map (v5.72); so does a mission on ground you already know (Legion 2, v5.79)
  const d = fogImg.data;
  const mine = fog[0];
  for (let i = 0; i < mine.vis.length; i++) {
    d[i * 4] = 4; d[i * 4 + 1] = 6; d[i * 4 + 2] = 4;
    d[i * 4 + 3] = mine.vis[i] ? 0 : mine.exp[i] ? 130 : 255;
  }
  fogCtx.putImageData(fogImg, 0, 0);
}

// soldiers in a forest can't be seen unless an enemy unit is close, or they've just fired
// Missile Turrets' motion sensors (v5.76, your call): they pick up a Veil anywhere within the turret's range (230), so the
// turret, and every unit of its side, can see and shoot it there
const motionSensed = (v, team) => game.ents.some(t => t.type === 'missile' && t.team === team && t.built && t.hp > 0 && Math.abs(t.x - v.x) < STATS.missile.range && Math.abs(t.y - v.y) < STATS.missile.range && Math.hypot(t.x - v.x, t.y - v.y) < STATS.missile.range);
function hiddenFrom(e, team) {
  if (e.type === 'veil') return !(e.revealT > 0) && !motionSensed(e, team);   // the Veil (v5.76, your call): invisible all the time, moving or not, enemies close or not, except for 2 s after it fires or is hit, or inside a Missile Turret's motion sensors
  if (!isInfantry(e) || e.revealT > 0 || terrainAt(e.x, e.y) !== T.FOREST) return false;
  return !game.ents.some(o => o.team === team && isUnit(o) && Math.abs(o.x - e.x) < 90 && Math.abs(o.y - e.y) < 90 &&
    Math.hypot(o.x - e.x, o.y - e.y) < 90);
}

// can the human player see this thing?
function canSee(e) {
  if (e.team === 0 || (game && game.spectate)) return true;   // (spectating: you see everything)
  return isBuilding(e) ? exploredAt(e.x, e.y) : visibleAt(e.x, e.y) && !hiddenFrom(e, 0);
}

// ---------- Deploying & building ----------
function siteIsFree(x, y, size) {
  const h = size / 2;
  if (x - h < 10 || y - h < 10 || x + h > W - 10 || y + h > H - 10) return false;
  if (game.ore.some(o => Math.abs(o.x - x) < h + 14 && Math.abs(o.y - y) < h + 14)) return false;
  for (let yy = y - h + 6; yy <= y + h - 6; yy += TC / 2)
    for (let xx = x - h + 6; xx <= x + h - 6; xx += TC / 2) if (terrainAt(xx, yy) !== T.GRASS) return false;
  return !game.ents.some(o => isBuilding(o) &&
    Math.abs(o.x - x) < o.size / 2 + h + 12 && Math.abs(o.y - y) < o.size / 2 + h + 12);
}

// the settler packs itself up and becomes a headquarters where it stands
function deploy(settler) {
  if (settler.boarded || settler.landing) {   // deployed before it has landed (the test tools do this): skip the landing, and the computer's wait
    settler.boarded = settler.landing = false; settler.x = START[settler.team].x; settler.y = START[settler.team].y;
    if (game.landing) { game.landing.phase = 'leave'; game.landing.t = 0; }
    game.aiDeployAt = 0;
  }
  if (!siteIsFree(settler.x, settler.y, STATS.hq.size)) return false;
  settler.hp = 0; settler.deployed = true;
  const hq = spawn('hq', settler.team, settler.x, settler.y);
  game.startDeployed = game.startDeployed || [false, false];
  if (!game.startDeployed[settler.team]) { game.startDeployed[settler.team] = true; if (!game.mission) scheduleReinforcements(settler.team); }   // (a mission brings its own)   // first HQ: reinforcements on the way (v5.71)
  if (game.time > 0.1) { hq.unfold = 0; hq.unfoldFrom = settler.facing || 0; }   // the truck turns and the HQ unfolds out of it (v5.59; not when the tools deploy at the very start)
  if (game.selected.delete(settler.id) && settler.team === 0) game.selected.add(hq.id);
  return true;
}

// Your build area: a circle round the HQ plus one round every other finished building (walls and gates don't count),
// so it grows as your base spreads out.
function buildAreaSources(team) {
  return game.ents.filter(b => b.team === team && isBuilding(b) && b.built && !isWallType(b.type) && !isNeutralType(b.type) && !isTurretType(b.type))   // (turrets don't widen your build area)
    .map(b => ({ x: b.x, y: b.y, r: b.size / 2 + (b.type === 'hq' ? BUILD_RADIUS : b.ruin ? RUIN_BUILD : BUILD_RADIUS_OTHER), b }));   // (a captured ruin only reaches across its own clearing)
}
function inBuildArea(team, x, y, extra = 0) {
  if (!hqOf(team)) return false;   // the HQ does the building
  return buildAreaSources(team).some(s => edgeDist(x, y, s.b) <= s.r - s.b.size / 2 + extra);
}

// The computer leaves a lane at least AI_GAP wide between a new building and any other (v5.73, your call), so tanks and
// infantry can get between them (a vehicle's route keeps 20 from a building on each side, on a 25 grid). Walls, gates and
// turrets don't count.
const AI_GAP = 70, AI_GAP_TIGHT = 40;   // (the tighter lane only when nothing else fits, still room for infantry and most vehicles)
let aiGapNow = AI_GAP;
function aiRoomAround(x, y, size) {
  return !game.ents.some(b => b.hp > 0 && isBuilding(b) && !isWallType(b.type) && !isTurretType(b.type) &&
    Math.abs(b.x - x) < b.size / 2 + size / 2 + aiGapNow && Math.abs(b.y - y) < b.size / 2 + size / 2 + aiGapNow);
}
// on the doorstep of a building that makes units, or in a Refinery's unloading bay (which needs room for an Extractor to turn in, v6.10)
function onDoorstep(x, y, size) {
  for (const b of game.ents) {
    if (!isBuilding(b) || !HAS_DOOR(b.type)) continue;
    const od = frontDoor(b), pad = b.type === 'refinery' ? REFINERY_DOCK_CLEAR : 14;
    if (Math.abs(od.x - x) < size / 2 + pad && Math.abs(od.y - y) < size / 2 + pad) return true;
  }
  return false;
}
function canPlace(team, type, x, y) {
  const size = STATS[type].size;
  if (!unlocked(team, type)) return false;
  if (!inBuildArea(team, x, y, type === 'sam' ? WALL_REACH : 0) || !siteIsFree(x, y, size)) return false;
  if (team === 1 && !isWallType(type) && !aiRoomAround(x, y, size)) return false;   // the computer leaves lanes between its buildings (v5.73)
  if (team === 1 && diff().walls && hqOf(1)) {   // the computer keeps its planned wall lines and gates clear
    if (!game.ai.wallPlans) { game.ai.wallPlans = aiWallPlans(hqOf(1)); game.ai.gateTried = []; }
    if (game.ai.wallPlans.some(pl => [...pl.tiles, pl.gate].some(t => Math.abs(t.x - x) < size / 2 + 22 && Math.abs(t.y - y) < size / 2 + 22))) return false;
    if (type === 'refinery') { const dy = y + size / 2 + 30, gh = gateHalf(false).hx; if (game.ai.wallPlans.some(pl => [...pl.tiles, pl.gate].some(t => Math.abs(t.x - x) < size / 2 + REFINERY_DOCK_CLEAR + gh && Math.abs(t.y - dy) < size / 2 + REFINERY_DOCK_CLEAR + gh))) return false; }   // (nor its dock's clear space, v6.10)
  }
  if (team === 1 && !isWallType(type) && inGateLane(1, x, y, size / 2)) return false;   // a clear lane both sides of its gates (v5.78: your reports)
  if (onDoorstep(x, y, size)) return false;   // never sit on the doorstep of a building that makes units
  if (!HAS_DOOR(type)) return true;   // towers etc. don't need a door
  // the new building's front door needs open ground in front of it
  const door = { x, y: y + size / 2 + 30 };
  for (const dx of [-16, 0, 16]) if (!walkable(terrainAt(door.x + dx, door.y), true) || terrainAt(door.x + dx, door.y) === T.BRIDGE) return false;
  if (door.y + 14 > H) return false;
  for (const b of game.ents) {
    if (!isBuilding(b)) continue;
    if (edgeDist(door.x, door.y, b) < (type === 'refinery' ? REFINERY_DOCK_CLEAR : 30)) return false;                 // our door would face a wall
  }
  return true;
}

// walls snap to tiles; gates (3 tiles long) snap to the middle of a tile
const snapWall = (x, y) => ({ x: Math.floor(x / TC) * TC + TC / 2, y: Math.floor(y / TC) * TC + TC / 2 });
// a gate lines up with the tiles; it turns to match the wall it's dropped into unless you've rotated it yourself
function snapGate(x, y, vertical) {
  return { x: Math.floor(x / TC) * TC + TC / 2, y: Math.floor(y / TC) * TC + TC / 2, vertical };
}
function fitGate(x, y, team, forced) {
  if (forced !== undefined) return snapGate(x, y, forced);
  const isWall = (c, r) => c >= 0 && r >= 0 && c < TCOLS && r < TROWS && wallKind[r * TCOLS + c] && wallTeam[r * TCOLS + c] === team;
  const h = snapGate(x, y, false), v = snapGate(x, y, true);
  const c = Math.floor(h.x / TC), r = Math.floor(h.y / TC);
  const hs = isWall(c - 2, r) + isWall(c + 2, r), vs = isWall(c, r - 2) + isWall(c, r + 2);   // walls just past either end
  return vs > hs ? v : h;
}

function canPlaceWallPiece(team, type, x, y, vertical = false) {
  const { hx, hy } = type === 'gate' ? gateHalf(vertical) : { hx: TC / 2, hy: TC / 2 };
  if (type === 'gate' && !unlocked(team, 'gate')) return false;   // (Gates need a Power Plant since v5.69)
  if (team === 0) { if (!visibleAt(x, y, 0) || nearEnemyBuilding(0, x, y)) return false; }   // (v6.09, your call: an Engineer builds yours, anywhere you can see, like a turret)
  else if (!inBuildArea(team, x, y, WALL_REACH)) return false;
  if (x - hx < 0 || y - hy < 0 || x + hx > W || y + hy > H) return false;
  for (let yy = y - hy + TC / 2; yy < y + hy; yy += TC)
    for (let xx = x - hx + TC / 2; xx < x + hx; xx += TC) if (terrainAt(xx, yy) !== T.GRASS) return false;
  if (game.ore.some(o => Math.abs(o.x - x) < hx + 10 && Math.abs(o.y - y) < hy + 10)) return false;
  if (type === 'gate' && team === 1) {   // the computer's gates need open ground two tiles out on both sides, all along them, or vehicles jam against rock at the ends (v5.78: your report)
    const open = (px, py) => { const t = terrainAt(px, py); return t === T.GRASS || t === T.BRIDGE || t === T.FOREST; };
    for (let yy = y - hy + TC / 2; yy < y + hy; yy += TC) for (let xx = x - hx + TC / 2; xx < x + hx; xx += TC)
      for (const k of [1, 2]) for (const sg of [-1, 1]) if (!open(vertical ? xx + sg * k * TC : xx, vertical ? yy : yy + sg * k * TC)) return false;
  }
  for (const b of game.ents) {
    if (!isBuilding(b)) continue;
    const gap = isWallType(b.type) ? 0 : 6;   // walls can touch each other, but not other buildings
    if (Math.abs(b.x - x) < halfX(b) + hx + gap - 0.5 && Math.abs(b.y - y) < halfY(b) + hy + gap - 0.5) return false;
    if (HAS_DOOR(b.type)) {   // keep doorways clear
      const d = frontDoor(b), pad = b.type === 'refinery' ? REFINERY_DOCK_CLEAR : 0;
      if (Math.abs(d.x - x) < hx + 24 + pad && Math.abs(d.y - y) < hy + 22 + pad) return false;
    }
  }
  return true;
}

// tiles from the anchor to the end, as a straight line (across, down, or 45°)
function wallLine(a, b) {
  const c0 = Math.floor(a.x / TC), r0 = Math.floor(a.y / TC);
  let dc = Math.floor(b.x / TC) - c0, dr = Math.floor(b.y / TC) - r0;
  if (Math.abs(dc) > 2 * Math.abs(dr)) dr = 0;
  else if (Math.abs(dr) > 2 * Math.abs(dc)) dc = 0;
  else { const n = Math.max(Math.abs(dc), Math.abs(dr)); dc = Math.sign(dc) * n; dr = Math.sign(dr) * n; }
  const steps = Math.max(Math.abs(dc), Math.abs(dr)), out = [];
  for (let i = 0; i <= Math.min(steps, 30); i++) {
    const c = c0 + Math.round(dc * i / (steps || 1)), r = r0 + Math.round(dr * i / (steps || 1));
    out.push({ x: c * TC + TC / 2, y: r * TC + TC / 2 });
  }
  return out;
}

function buildWallLine(team, tiles) {
  let built = 0;
  for (const t of tiles) {
    if (game.credits[team] < COST.wall) break;
    if (!canPlaceWallPiece(team, 'wall', t.x, t.y)) continue;
    spend(team, COST.wall); spawn('wall', team, t.x, t.y); built++; game.stats[team].walls++;
  }
  return built;
}

// One building goes up at a time (v5.70, your call): you can't start a new base building until the one going up is finished.
// Each HQ (an extra one from a Settler) gives one more slot. Walls, Gates and the turrets an Engineer builds don't count; the same rule holds for the computer.
const countsAsConstruction = t => !!STATS[t] && !isWallType(t) && !isTurretType(t) && t !== 'hq' && !isNeutralType(t);
const buildSlots = team => Math.max(1, game.ents.filter(e => e.team === team && e.type === 'hq' && e.hp > 0).length);
const goingUp = team => game.ents.filter(e => e.team === team && !e.built && e.hp > 0 && isBuilding(e) && countsAsConstruction(e.type));
const canStartBuilding = team => goingUp(team).length < buildSlots(team);

function placeBuilding(team, type, x, y, vertical) {
  if (type === 'gate') {
    const g = snapGate(x, y, !!vertical);
    if (game.credits[team] < COST.gate || !canPlaceWallPiece(team, 'gate', g.x, g.y, g.vertical)) return false;
    spend(team, COST.gate); game.stats[team].walls++;
    const e = spawn('gate', team, g.x, g.y); e.vertical = g.vertical; bldDirty = true;
    if (team === 0) sfxUI('place');
    return true;
  }
  if ((countsAsConstruction(type) && !canStartBuilding(team)) || !canPlace(team, type, x, y)) return false;   // (no money needed to start since v5.86: it's paid as it goes up)
  if (!isWallType(type)) game.stats[team].buildings++;
  if (game.track && game.track.built) { const m = game.track.built[team]; m[type] = (m[type] || 0) + 1; }   // (which buildings, for the game report, v5.83)
  const nb = spawn(type, team, x, y); nb.payFor = COST[type];
  if (team === 0) sfxUI('place');
  aiCommit(team, COST[type]);
  return true;
}

// How many a building can have queued. Yours: no limit since v6.03 (your call), except a Helipad's one helicopter.
// The computer keeps the old limits (STATS maxQueue: Barracks 5, War Factory and Refinery 3), so its play is unchanged.
function maxQueueOf(b) { return b.team === 0 && !game.spectate && b.type !== 'helipad' ? Infinity : STATS[b.type].maxQueue; }
// Take the last queued unit out (v6.03). Only the one in training has been paid for, and all of that comes back.
function unqueue(b) {
  if (!b || !b.queue || !b.qTypes.length) return false;
  b.qTypes.pop(); b.queue--;
  if (!b.qTypes.length) { game.credits[b.team] += b.qPaid || 0; b.qPaid = 0; b.trainT = 0; }
  return true;
}
function produce(b, unit) {
  unit = unit || (PRODUCES[b.type] || [])[0];
  if (!unit || !(PRODUCES[b.type] || []).includes(unit) || !makesHere(b, unit) || !unlockedAt(b, unit) || !b.built || !ruinWorks(b) || b.queue >= maxQueueOf(b)) return false;   // (no money needed to queue since v5.86: paid as it trains)
  if (unit === 'heli' && padHeli(b)) return false;   // a Helipad looks after one helicopter at a time
  aiCommit(b.team, COST[unit]);
  b.queue++; b.qTypes.push(unit);
  return true;
}

// ---------- Ore & extractors ----------
function findOre(x, y, maxDist, team, mustBeExplored) {
  let best = null, bestD = maxDist;
  for (const o of game.ore) {
    if (o.amount <= 0) continue;
    if (mustBeExplored && !exploredAt(o.x, o.y, team)) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// (v6.12, your call) The computer's Extractors skip ore that's only close as the crow flies: on Legion 4 the nearest ore in a
// straight line could be yours, across the river, while its own fields were a short drive away (see oreNoDetour).
// Road distances are measured from an Extractor's own nearest Refinery (measuring from all of them sent every Extractor to one
// field and they queued at one dock): a distance map from its door over ground a vehicle can drive, remade every 20 s.
const oreRoads = {};
function roadFromRefinery(r) {
  const had = oreRoads[r.id];
  if (had && game.time - had.t < 20) return had.dist;
  if (bldDirty) rebuildBuildingGrid();
  const keepP = { team: P.team, breakable: P.breakable }; P.team = r.team; P.breakable = false;
  const dist = new Float64Array(TCOLS * Math.ceil(TROWS)).fill(Infinity), heap = [];   // (full precision: a Float32 copy reads back smaller than the heap key and the square gets skipped)
  const push = (d, i) => { heap.push([d, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, rr = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (rr < heap.length && heap[rr][0] < heap[m][0]) m = rr; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const door = dockOf(r).out, c = nearestPassable(Math.floor(door.x / TC), Math.floor(door.y / TC), true);
  if (c) { const i = c[1] * TCOLS + c[0]; dist[i] = 0; push(0, i); }
  while (heap.length) {
    const [d, cur] = pop();
    if (d > dist[cur]) continue;
    const cc = cur % TCOLS, cr = (cur / TCOLS) | 0;
    for (const [dc, dr, cost] of NB) {
      const nc = cc + dc, nr = cr + dr;
      if (!passable(nc, nr, true)) continue;
      if (dc && dr && (!passable(cc + dc, cr, true) || !passable(cc, cr + dr, true))) continue;
      const ni = nr * TCOLS + nc, nd = d + cost * TC;
      if (nd < dist[ni]) { dist[ni] = nd; push(nd, ni); }
    }
  }
  P.team = keepP.team; P.breakable = keepP.breakable;
  for (const id in oreRoads) if (!byId(+id) && !byId(id)) delete oreRoads[id];   // (forget Refineries that are gone)
  oreRoads[r.id] = { t: game.time, dist };
  return dist;
}
function roadTo(dist, x, y) {   // the shortest road distance to this spot (or the cells round it, as ore can sit by a rock)
  const c0 = Math.floor(x / TC), r0 = Math.floor(y / TC);
  let best = Infinity;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const c = c0 + dc, r = r0 + dr;
    if (c >= 0 && r >= 0 && c < TCOLS && r < TROWS) best = Math.min(best, dist[r * TCOLS + c] + (dc || dr ? TC : 0));
  }
  return best;
}
function findOreByRoad(e) {
  const r = nearestRefinery(e);
  if (!r) return null;
  const dist = roadFromRefinery(r);
  let best = null, bestD = Infinity;
  for (const o of game.ore) {
    if (o.amount <= 0 || !exploredAt(o.x, o.y, e.team)) continue;
    const d = roadTo(dist, o.x, o.y);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// Medbay: your units standing on the pad heal, up to 5 infantry at once, or 1 vehicle on its own. First come, first served.
const MEDBAY_PAD = 40;   // how far from the centre still counts as standing on it (the pad is 42 across from the middle)
function medbayOccupants(b) {
  return game.ents.filter(u => u.team === b.team && isUnit(u) && u.hp > 0 && u.type !== 'settler' && !u.docked && !u.air && Math.hypot(u.x - b.x, u.y - b.y) < MEDBAY_PAD);
}
function updateMedbay(b, dt) {
  const s = STATS.medbay;
  const hurt = medbayOccupants(b).filter(u => u.hp < u.maxHp);
  for (const u of hurt) if (u.medAt === undefined || u.medPad !== b.id) { u.medAt = game.time; u.medPad = b.id; }
  hurt.sort((p, q) => p.medAt - q.medAt);
  let healing = [];
  if (hurt.length) healing = isInfantry(hurt[0]) ? hurt.filter(isInfantry).slice(0, s.slots) : [hurt[0]];
  for (const u of healing) u.hp = Math.min(u.maxHp, u.hp + (isInfantry(u) ? s.heal : s.healVehicle) * dt);
  if (b.team === 0 && healing.some(u => !u.healSfx)) sfx('heal', b.x, b.y);   // a unit starts healing on your Medbay (at most every 3 s, v6.03)
  for (const u of game.ents) if (u.healSfx && !healing.includes(u) && u.medPad === b.id) u.healSfx = false;
  for (const u of healing) u.healSfx = true;
  b.healing = healing.length;
}
// spots on the pad: the middle, then four round it
function medbaySpots(b) { return [[0, 0], [-17, -14], [17, -14], [-17, 14], [17, 14]].map(([dx, dy]) => ({ x: b.x + dx, y: b.y + dy })); }
// send units onto a Medbay: one vehicle in the middle, or up to 5 infantry; anyone else waits beside it
function medbaySend(units, b) {
  const vehicles = units.filter(u => !isInfantry(u)), infantry = units.filter(isInfantry), spots = medbaySpots(b);
  let on = [];
  if (infantry.length) on = infantry.slice(0, STATS.medbay.slots).map((u, k) => [u, spots[k]]);
  else if (vehicles.length) on = [[vehicles[0], spots[0]]];
  for (const [u, p] of on) u.order = { type: 'move', x: p.x, y: p.y };
  const rest = units.filter(u => !on.some(([v]) => v === u));
  if (rest.length) groupMove(rest, b.x, b.y + b.size / 2 + 45);
}

function nearestRefinery(e) {
  let best = null, bestD = Infinity;
  for (const b of game.ents) {
    if (b.team !== e.team || b.type !== 'refinery' || !b.built) continue;
    const d = edgeDist(e.x, e.y, b);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

function startHarvest(e, node) {
  e.outOfOre = false;
  e.order = { type: 'harvest', node: node.id, lastX: node.x, lastY: node.y,
              phase: e.cargo >= STATS.extractor.capacity ? 'toBase' : 'toNode' };
}

// send an idle extractor to the closest ore it knows about
// The usual pick is still the nearest ore as the crow flies (that keeps its Extractors spread over its fields and Refineries).
// Only when the road from its Refinery to that ore is much longer than the straight line (a river or a cliff in the way:
// more than 3x plus 300; Legion 4: 3,979 by road for 608 as the crow flies) does it take the ore nearest that Refinery by road
// instead. (A field round a cliff on a skirmish map, 1,070 for 490, is still worth the drive.)
function oreNoDetour(e) {
  const crow = findOre(e.x, e.y, Infinity, e.team, true), r = nearestRefinery(e);
  if (!crow || !r) return crow;
  const road = roadTo(roadFromRefinery(r), crow.x, crow.y), line = edgeDist(crow.x, crow.y, r);
  return road <= line * 3 + 300 ? crow : (findOreByRoad(e) || crow);
}
function autoHarvest(e) {
  const node = (aiSide(e.team) && oreNoDetour(e)) || findOre(e.x, e.y, Infinity, e.team, true);   // (the computer's: no ore behind a long detour, v6.12)
  if (node) { startHarvest(e, node); return true; }
  e.outOfOre = true;
  return false;
}

// The computer's Extractors fight back, but only against infantry that are trying to kill them: shot by infantry they
// can reach, they drive at the shooter to run it over, and stop as soon as it stops attacking them (switches target, or
// hasn't fired at them for 1.5 s, e.g. it walked off), then go back to work. Also stops if it dies, hides in a forest,
// slips out of sight, or after 8 s / 220 of chasing.
const isAttacking = (t, e) => t.order && t.order.type === 'attack' && t.order.target === e.id;
function runOverShooter(e, dt) {
  const o = e.order;
  if (o && o.type === 'runover') {
    const t = byId(o.target);
    if (t && e.hitBy === t.id && e.hitAt > o.lastHit) o.lastHit = e.hitAt;
    const stillAttacking = t && isAttacking(t, e) && game.time - o.lastHit < 1.5;
    if (!t || t.hp <= 0 || !stillAttacking || game.time > o.until || Math.hypot(e.x - o.fromX, e.y - o.fromY) > 220 || !visibleAt(t.x, t.y, e.team) || !walkable(terrainAt(t.x, t.y), true)) {
      e.order = o.resume || null; e.nav = null; e.hitAt = -9; return false;
    }
    if (navigate(e, t.x, t.y, dt) === 'fail') { e.order = o.resume || null; e.nav = null; e.hitAt = -9; }
    return true;
  }
  if (e.docked || game.time - (e.hitAt || -9) > 1) return false;
  const t = byId(e.hitBy);
  if (!t || t.hp <= 0 || t.team === e.team || t.team === NEUTRAL || !isInfantry(t) || !isAttacking(t, e) || Math.hypot(t.x - e.x, t.y - e.y) > 200 || !walkable(terrainAt(t.x, t.y), true)) return false;
  e.order = { type: 'runover', target: t.id, resume: o && o.type === 'harvest' ? o : null, until: game.time + 8, fromX: e.x, fromY: e.y, lastHit: e.hitAt };
  e.nav = null;
  return true;
}

function updateExtractor(e, dt) {
  crush(e);   // like tanks, a moving extractor runs over enemy infantry in its way
  const s = STATS.extractor, o = e.order;
  e.mining = false;
  if (e.docked && (!o || o.type !== 'harvest' || !['docking', 'unloading', 'undocking'].includes(o.phase))) e.docked = false;
  if (aiSide(e.team) && !(game.mission && game.mission.id === 'legion1') && runOverShooter(e, dt)) return;   // (not on Legion 1, v6.16, your call: a friend's two tries there lost 5 Soldiers to its Extractor; it still crushes infantry in its way)
  if (!e.order) return;
  if (e.order !== o) return updateExtractor(e, dt);   // just went back to its job after a chase
  if (o.type === 'move') { if (navigate(e, o.x, o.y, dt)) e.order = null; return; }

  if (o.phase === 'toNode' || o.phase === 'mining') {
    let node = oreById(o.node);
    if (!node || node.amount <= 0) {
      // this patch is used up: look for more ore in the same field
      node = findOre(o.lastX, o.lastY, 260, e.team, false);
      if (!node) {
        if (e.cargo > 0) { o.phase = 'toBase'; o.finish = true; }
        else {
          e.order = null; e.outOfOre = true;
          const r = nearestRefinery(e);   // don't go idle right on a refinery's doorstep
          if (r && Math.hypot(e.x - frontDoor(r).x, e.y - frontDoor(r).y) < 45) { const w = waitSpot(r, e); e.order = { type: 'move', x: w.x, y: w.y }; }
        }
        return;
      }
      o.node = node.id; o.phase = 'toNode';
    }
    o.lastX = node.x; o.lastY = node.y;
    if (o.phase === 'toNode') {
      const arrived = Math.hypot(node.x - e.x, node.y - e.y) <= e.r + 10 || navigate(e, node.x, node.y, dt);
      if (arrived === 'fail') { e.order = null; return; }
      if (arrived) o.phase = 'mining';
    } else {
      const take = Math.min(s.rate * dt, node.amount, s.capacity - e.cargo);
      node.amount -= take; e.cargo += take; e.mining = true;
      e.facing = Math.atan2(node.y - e.y, node.x - e.x);
      if (e.cargo >= s.capacity - 0.01) o.phase = 'toBase';
    }
    return;
  }

  const ref = o.ref && byId(o.ref);
  if (o.phase !== 'toBase' && !ref) {   // refinery destroyed mid-unload
    e.docked = false; o.phase = 'toBase'; o.ref = null; return;
  }

  if (o.phase === 'toBase') {
    const r = (ref && ref.built) ? ref : nearestRefinery(e);
    if (!r) { o.waiting = false; return; }   // no refinery: wait with the load
    o.ref = r.id;
    const d = dockOf(r), dist = Math.hypot(e.x - d.out.x, e.y - d.out.y);
    if (dist > 140) { navigate(e, d.out.x, d.out.y, dt); o.waiting = false; return; }
    if (dockBusy(r, e)) {                    // bay in use: wait to the side, out of the way
      const w = waitSpot(r, e);
      o.waiting = true;
      if (Math.hypot(e.x - w.x, e.y - w.y) > 10) navigate(e, w.x, w.y, dt);
      return;
    }
    o.waiting = false;
    if (r.dockedBy !== e.id) { r.dockedBy = e.id; o.reservedAt = game.time; }   // reserve the bay
    if (dist > 22) {
      navigate(e, d.out.x, d.out.y, dt);
      if (game.time - o.reservedAt > 12) { r.dockedBy = null; o.reservedAt = null; }   // give someone else a turn
      return;
    }
    e.docked = true; o.phase = 'docking';
    return;
  }

  const d = dockOf(ref);
  if (o.phase === 'docking') {
    if (!o.aligned) { o.aligned = moveToward(e, d.out.x, d.out.y, dt); return; }   // line up with the door first
    if (!o.turned) {   // swing round at the door so its tipper faces the bay (v5.55.1: it backs in, like a dump truck)
      const df = Math.atan2(Math.sin(Math.PI / 2 - e.facing), Math.cos(Math.PI / 2 - e.facing)), step = 3.2 * dt;
      if (Math.abs(df) <= step) { e.facing = Math.PI / 2; o.turned = true; } else e.facing += Math.sign(df) * step;
      return;
    }
    if (moveToward(e, d.pad.x, d.pad.y, dt)) { o.phase = 'unloading'; o.t = 0; o.aligned = false; o.turned = false; o.load = e.cargo; o.paid = 0; }
    e.facing = Math.PI / 2;   // then reverse straight in, tail first
    return;
  }

  if (o.phase === 'unloading') {
    // the money trickles in while it sits in the bay (v5.52), whole dollars at a time; cut short, the rest stays on board
    if (o.load === undefined) { o.load = e.cargo; o.paid = 0; }
    o.t += dt;
    const k = Math.min(1, o.t / s.unloadTime), mult = aiSide(e.team) ? diff().income : 1;
    const due = k >= 1 ? Math.round(o.load * mult) : Math.floor(o.load * k * mult);
    if (due > o.paid) { earn(e.team, due - o.paid); o.paid = due; }
    e.cargo = o.load * (1 - k);
    // (no floating +$ over the Refinery since v5.53.1, your call: the money box and the emptying load bar show it)
    if (k >= 1) { e.cargo = 0; o.load = undefined; o.phase = 'undocking'; }
    return;
  }

  if (o.phase === 'undocking') {
    const done = moveToward(e, d.out.x, d.out.y, dt);
    e.facing = Math.PI / 2;   // drive straight out, nose first
    if (done || edgeDist(e.x, e.y, ref) > e.r) {
      e.docked = false; if (ref.dockedBy === e.id) ref.dockedBy = null;
      if (o.finish) {   // nothing left to collect: park beside the door, not on it
        const w = waitSpot(ref, e);
        e.order = { type: 'move', x: w.x, y: w.y }; e.outOfOre = true;
      } else { o.phase = 'toNode'; o.ref = null; }
    }
  }
}

// ---------- The landing (v5.58) ----------
// The game opens with your Settler arriving on a landing craft: it sails in from the sea, drops its ramp on the beach,
// the Settler drives up onto the land and heads for its start spot, then the boat backs out and leaves.
// The computer starts far from the sea, so its Settler starts in place, but it waits about as long before deploying.
const BOAT_SPEED = 60, BOAT_RAMP = 0.6, BOAT_K = 1.4;
function startLanding() {
  const s0 = game.ents.find(e => e.team === 0 && e.type === 'settler'); if (!s0) return;
  const x = START[0].x, stopY = coastY(x) + 20, y = HT + 90;   // (its bow runs up onto the sand)
  s0.boarded = true; s0.x = x; s0.y = y - 8; s0.facing = -Math.PI / 2;
  game.landing = { x, y, stopY, phase: 'sail', t: 0, ramp: 0, sid: s0.id };
  // the computer deploys once your Settler could have reached its start spot
  game.aiDeployAt = (y - stopY) / BOAT_SPEED + BOAT_RAMP + (stopY - 8 - (H - 26)) / STATS.settler.speed + Math.hypot(START[0].x - x, START[0].y - (H - 26)) / STATS.settler.speed;
}
function updateLanding(dt) {
  const L = game.landing; if (!L) return;
  const s = byId(L.sid);
  if (L.phase === 'sail') {
    L.y = Math.max(L.stopY, L.y - BOAT_SPEED * dt);
    if (s && s.boarded) { s.x = L.x; s.y = L.y - 8; }
    if (L.y <= L.stopY) { L.phase = 'ramp'; L.t = 0; }
  } else if (L.phase === 'ramp') {
    L.t += dt; L.ramp = Math.min(1, L.t / BOAT_RAMP);
    if (L.ramp >= 1) { if (s && s.boarded) { s.boarded = false; s.landing = true; } L.phase = 'unload'; }   // it drives off from where it stands on the deck (v5.61: it used to jump to the end of the ramp)
  } else if (L.phase === 'unload') {
    if (!s || !s.landing) { L.phase = 'leave'; L.t = 0; }
    else if (moveToward(s, L.x, H - 26, dt)) {   // off the ramp and up the beach, then on to its start spot like any order
      s.landing = false; s.facing = -Math.PI / 2;
      if (!s.order) s.order = { type: 'move', x: START[0].x, y: START[0].y };
      L.phase = 'leave'; L.t = 0;
    }
  } else {   // ramp up, back out to sea
    L.t += dt; L.ramp = Math.max(0, 1 - L.t / 0.5);
    if (L.t > 0.6) L.y += BOAT_SPEED * 0.8 * Math.min(1, (L.t - 0.6) / 1.2) * dt;
    if (L.y > HT + 110) game.landing = null;
  }
}

// ---------- Reinforcements (v5.71, your idea) ----------
// Once your first HQ is up, two more landing craft bring help: 5 Soldiers, then a Scout Buggy a couple of seconds later
// (a quick scout to find ore). They sail in, drop their ramps, the troops come up the beach and gather just south of
// your HQ, and the boats leave. The computer gets the same troops at the same moments, at its HQ (it has no landing).
const REINFORCEMENTS = [
  { at: 1.5, units: ['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], dx: -70 },
  { at: 4, units: ['buggy'], dx: 70 },
];
const DECK = { soldier: [[-9, -30], [9, -30], [-9, -12], [9, -12], [0, 6]], buggy: [[0, -14]] };   // where each one rides on the deck
function scheduleReinforcements(team) {
  game.reinf = game.reinf || [];
  for (const r of REINFORCEMENTS) game.reinf.push({ team, at: game.time + r.at, units: r.units, dx: r.dx });
}
// a beach spot near your start where troops can come ashore (not the river's mouth, not rock)
function landingX(dx) {
  for (const d of [dx, dx * 0.5, 0, -dx * 0.5]) {
    const x = Math.max(60, Math.min(W - 60, START[0].x + d));
    let ok = true;
    for (let y = H - 20; y > H - 140 && ok; y -= 12) { const t = terrainAt(x, y); if (t === T.WATER || t === T.ROCK || t === T.CLIFF) ok = false; }
    if (ok) return x;
  }
  return START[0].x;
}
// a landing spot for a new boat that keeps clear of every boat still on the water (v5.79, your call: Legion 2's boats sailed
// over each other): the nearest beach spot to the one it aimed for, at least BOAT_GAP from any other boat, so each sails its own lane
const BOAT_GAP = 90;
function freeLandingX(dx) {
  const busy = (game.boats || []).filter(B => !B.gone).map(B => B.x);
  for (let k = 0; k <= 40; k++) for (const sg of k ? [1, -1] : [1]) {
    const x = START[0].x + dx + sg * k * 30;
    if (x < 60 || x > W - 60 || busy.some(bx => Math.abs(bx - x) < BOAT_GAP)) continue;
    let ok = true;
    for (let y = H - 20; y > H - 140 && ok; y -= 12) { const t = terrainAt(x, y); if (t === T.WATER || t === T.ROCK || t === T.CLIFF) ok = false; }
    if (ok) return x;
  }
  return landingX(dx);
}
function sendReinforcement(r) {
  const hq = hqOf(r.team);
  if (!hq && r.team !== 0 && !r.boat) return;   // (yours can come before you have an HQ: a mission's landing)
  if (r.team !== 0 && !r.boat) {   // the computer: they turn up beside its HQ
    const toward = Math.atan2(H / 2 - hq.y, W / 2 - hq.x);
    r.units.forEach((t, i) => {
      for (let k = 0; k < 40; k++) {
        const a = toward + (i - (r.units.length - 1) / 2) * 0.35 + (k ? (Math.random() - 0.5) * 2 : 0), d = hq.size / 2 + 40 + (k ? Math.random() * 80 : 0);
        const x = hq.x + Math.cos(a) * d, y = hq.y + Math.sin(a) * d;
        if (terrainAt(x, y) === T.GRASS && !game.ents.some(b => isBuilding(b) && Math.abs(b.x - x) < b.size / 2 + 12 && Math.abs(b.y - y) < b.size / 2 + 12)) { spawn(t, r.team, x, y); break; }
      }
    });
    return;
  }
  const x = freeLandingX(r.dx), stopY = coastY(x) + 20, y = HT + 90, cargo = [];
  const slots = {};
  for (const t of r.units) {
    const key = isInfantry({ type: t }) ? 'soldier' : 'buggy', k = slots[key] = (slots[key] || 0), off = DECK[key][k % DECK[key].length]; slots[key]++;   // (all infantry share the soldiers' spots; a vehicle rides where the Buggy does)
    const u = spawn(t, r.team, x + off[0] * BOAT_K, y + off[1] * BOAT_K);   // (r.team: a mission can land the Ashen this way too, v5.79)
    if (r.group !== undefined) u.group = r.group;   // (which mission wave it came with, v5.80)
    u.boarded = true; u.onBoat = true; u.facing = -Math.PI / 2; u.offX = off[0]; u.offY = off[1];
    cargo.push(u.id);
  }
  game.boats = game.boats || [];
  game.boats.push({ x, y, stopY, phase: 'sail', t: 0, ramp: 0, cargo, team: r.team });   // (team: whose colours it flies, v5.79)
}
function updateBoat(B, dt) {
  const cargo = B.cargo.map(byId).filter(u => u && u.hp > 0);
  if (B.phase === 'sail') {
    B.y = Math.max(B.stopY, B.y - BOAT_SPEED * dt);
    for (const u of cargo) if (u.boarded) { u.x = B.x + u.offX * BOAT_K; u.y = B.y + u.offY * BOAT_K; }
    if (B.y <= B.stopY) { B.phase = 'ramp'; B.t = 0; }
  } else if (B.phase === 'ramp') {
    B.t += dt; B.ramp = Math.min(1, B.t / BOAT_RAMP);
    if (B.ramp >= 1) { for (const u of cargo) if (u.boarded) { u.boarded = false; u.onBoat = false; u.landing = true; } B.phase = 'unload'; if (cargo.length && cargo[0].team === 0) reinforcementsArrived(); }
  } else if (B.phase === 'unload') {
    const hq = hqOf(0), base = hq || START[0];
    for (const u of cargo) {
      if (!u.landing) continue;
      if (moveToward(u, B.x + u.offX * 1.6, H - 26 + u.offY * 0.6, dt)) {   // off the ramp and up the beach, then to just south of your HQ
        u.landing = false; u.facing = -Math.PI / 2;
        if (u.team !== 0) continue;   // (an Ashen landing in a mission: the mission gives them their orders, v5.79)
        if (!u.order) u.order = { type: 'move', x: base.x + u.offX * 1.4 + (B.x < base.x ? -30 : 30), y: base.y + (hq ? hq.size / 2 : 0) + 60 + u.offY * 0.8 };
      }
    }
    if (!cargo.some(u => u.landing)) { B.phase = 'leave'; B.t = 0; }
  } else {
    B.t += dt; B.ramp = Math.max(0, 1 - B.t / 0.5);
    if (B.t > 0.6) B.y += BOAT_SPEED * 0.8 * Math.min(1, (B.t - 0.6) / 1.2) * dt;
    if (B.y > HT + 110) B.gone = true;
  }
}
function updateReinforcements(dt) {
  if (game.reinf && game.reinf.length) {
    const due = game.reinf.filter(r => game.time >= r.at);
    if (due.length) { game.reinf = game.reinf.filter(r => game.time < r.at); due.forEach(sendReinforcement); }
  }
  if (game.boats && game.boats.length) { for (const B of game.boats) updateBoat(B, dt); game.boats = game.boats.filter(B => !B.gone); }
}

// ---------- Update ----------
function update(dt) {
  if (game.over || game.paused) return;

  game.time += dt;
  if (game.track && game.time >= game.track.nextSample) { game.track.timeline.push(reportSnapshot()); game.track.nextSample += 30; }
  if (!game.mission) game.credits[0] += INCOME * dt;   // (no trickle in a mission, v5.76: your call)
  if (game.sandbox) game.credits[0] = Math.max(game.credits[0], SANDBOX_MONEY);   // Sandbox: money never runs out (v5.72)
  if (!game.mission) game.credits[1] += INCOME * dt;
  updateLanding(dt);
  updateReinforcements(dt);
  for (const e of game.ents) if (e.unfold !== undefined && e.unfold < 1) e.unfold = Math.min(1, e.unfold + dt / HQ_UNFOLD);
  if (bldDirty) rebuildBuildingGrid();

  for (const e of game.ents) {
    if (e.boarded || e.landing) continue;   // your Settler on its boat, or driving off the ramp (the landing moves it)
    if (e.type === 'settler') { if (e.order && navigate(e, e.order.x, e.order.y, dt)) e.order = null; }
    else if (e.type === 'airlift') updateAirlift(e, dt);
    else if (e.air) updateHeli(e, dt);
    else if (isCombat(e)) updateSoldier(e, dt);
    else if (e.type === 'engineer') updateEngineer(e, dt);
    else if (e.type === 'extractor') updateExtractor(e, dt);
    else if (isDefenceType(e.type)) updateTower(e, dt);
    else if (e.type === 'derrick') updateDerrick(e, dt);
    else if (isBuilding(e)) updateBuilding(e, dt);
  }

  separate();
  updateNapalm(dt);
  updateFires(dt);

  const blasts = [];   // fire units whose fuel goes up this tick (v5.75)
  for (const e of game.ents) {
    if (e.team === NEUTRAL) { e.hp = e.maxHp * (e.ruin ? RUIN_HP : 1); continue; }   // neutral buildings can't be hurt (ruins stay as battered as they are)
    if (e.type === 'derrick' && e.hp <= 0) {
      game.effects.push({ kind: 'boom', x: e.x, y: e.y, t: 0, big: true }); sfx('boomL', e.x, e.y);
      game.effects.push({ kind: 'text', x: e.x, y: e.y - 34, text: 'Derrick knocked out', t: 0, color: '#e7e5e4' });
      e.team = NEUTRAL; e.hp = e.maxHp; e.payT = 0; e.takenAt = undefined; e.target = null;
      game.ai.known.delete(e.id); bldDirty = true;
      continue;
    }
    if (e.ruin && e.hp <= 0 && !e.sold) {   // a ruined base's building isn't destroyed: it falls back into a neutral ruin, ready to be taken again
      const was = e.team;
      game.effects.push({ kind: 'boom', x: e.x, y: e.y, t: 0, big: true }); sfx('building', e.x, e.y);
      if (was === 0 || visibleAt(e.x, e.y)) game.effects.push({ kind: 'text', x: e.x, y: e.y - 34, text: was === 0 ? 'Ruin lost' : 'Ruin knocked out', t: 0, color: '#e7e5e4' });
      if (was === 0 || was === 1) { game.stats[was].buildingsLost++; game.stats[1 - was].destroyed++; }
      creditKill(e);
      e.team = NEUTRAL; e.hp = e.maxHp * RUIN_HP; e.queue = 0; e.qTypes = []; e.trainT = 0; e.target = null; e.takenAt = undefined;
      game.selected.delete(e.id); game.ai.known.delete(e.id); bldDirty = true;
      continue;
    }
    if (e.hp <= 0) {
      if (FUEL_BLAST[e.type] && !e.deployed && !e.gone && Math.random() < FUEL_BLAST[e.type].chance) blasts.push(e);   // (a fire unit's fuel may go up, v5.75)
      if (!e.deployed && !e.sold && (e.team === 0 || e.team === 1) && !isWallType(e.type)) {
        const mine = game.stats[e.team], theirs = game.stats[1 - e.team];
        if (isBuilding(e)) { mine.buildingsLost++; theirs.destroyed++; } else { mine.unitsLost++; theirs.kills++; }
        if (game.track) game.track.lost[e.team][e.type] = (game.track.lost[e.team][e.type] || 0) + 1;
        creditKill(e);
        if (isTurretType(e.type) && aiSide(e.team)) (e.team === 1 ? game.ai : game.ai0).turretLostAt = game.time;
      }
      game.selected.delete(e.id);
      if (isBuilding(e)) bldDirty = true;
      if (!e.deployed) game.effects.push({ kind: 'boom', x: e.x, y: e.y, t: 0, big: e.type !== 'soldier' && e.type !== 'buggy' && e.type !== 'bike' });
      sfxDeath(e);
    }
  }
  for (const e of blasts) fuelBlast(e);
  for (const e of game.ents) if (e.hp <= 0 && e.type === 'airlift') airliftDown(e);   // (a Skylift shot down: everyone aboard dies, v5.76)
  const bailOut = game.ents.filter(e => e.hp <= 0 && e.cargo && e.cargo.length);   // (a destroyed Bulwark: its passengers jump out, v5.74)
  game.ents = game.ents.filter(e => e.hp > 0);
  for (const c of bailOut) unloadCarrier(c, true);
  boardPass();
  game.ore = game.ore.filter(o => o.amount > 0);

  // grenades in flight: when one lands it hurts every enemy close by (most in the middle, half at the edge)
  for (const g of game.grenades) {
    g.t += dt;
    if (g.t < g.dur) continue;
    g.done = true;
    for (const o of game.ents) {
      const own = o.team === g.team;   // (v5.75, your call: your own units in the blast take a quarter; your buildings nothing)
      if ((own && !isUnit(o)) || o.hp <= 0 || o.air || o.boarded) continue;   // (they burst on the ground: aircraft are out of reach)
      const d = edgeDist(g.x, g.y, o);
      const vehicle = isUnit(o) && !isInfantry(o);
      const mult = isBuilding(o) ? (g.vsBuilding || 1) : vehicle ? (g.vsVehicle || STATS.grenadier.vsVehicle) : (g.vsInfantry || 1);
      if (d <= g.r) { hurt(o, g.dmg * (1 - 0.5 * d / g.r) * mult * (own ? FRIENDLY_SPLASH : 1), g.srcType, g.team); if (g.src && isUnit(o) && !own) { o.hitBy = g.src; o.hitAt = game.time; } }
    }
    game.effects.push({ kind: 'blast', x: g.x, y: g.y, r: g.r, t: 0, big: !!g.shell });
    sfx(g.shell ? 'shellBoom' : 'boomS', g.x, g.y);
  }
  game.grenades = game.grenades.filter(g => !g.done);
  // rockets in flight: home in on the target and hit hard (double vs vehicles & buildings, weak vs infantry)
  for (const r of game.rockets) {
    const t = byId(r.target);
    if (t && t.hp > 0) { r.tx = t.x; r.ty = t.y - (t.air ? (t.alt || 0) * HELI_LIFT : 0); }   // (at an aircraft: up at its body, not its shadow)
    const dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy), step = 480 * dt;
    r.ang = Math.atan2(dy, dx); r.life -= dt;
    if (Math.random() < 0.6) game.effects.push({ kind: 'dust', x: r.x, y: r.y, t: 0.2 });
    if (d <= step + (t ? t.r || 0 : 0) * 0.5 || r.life <= 0) {
      r.done = true;
      if (t && t.hp > 0 && d <= step + 30) {
        const S = STATS[r.srcType] || STATS.rocket;
        if (r.src && isUnit(t)) { t.hitBy = r.src; t.hitAt = game.time; }
        hurt(t, r.dmg * rocketMult(r.srcType, t) * (r.srcType === 'rocket' ? uphill(r.fromX, r.fromY, t) : 1), r.srcType, r.team);
      }
      if (r.srcType !== 'sam' && !(t && t.air)) {   // the blast (v5.75, your call): anyone else close to where it hits, enemies in full, your own a quarter
        for (const o of game.ents) {
          if (o === t || !isUnit(o) || o.air || o.boarded || o.hp <= 0 || o.team === NEUTRAL && o.type !== 'civilian') continue;
          const dd = Math.max(0, Math.hypot(o.x - r.tx, o.y - r.ty) - (o.r || 0) * 0.5 - (t && isUnit(t) ? t.r || 0 : 0));   // (from the edge of what it hit, so units right beside a vehicle are caught)
          if (dd > ROCKET_BLAST) continue;
          hurt(o, r.dmg * rocketMult(r.srcType, o) * (1 - 0.5 * dd / ROCKET_BLAST) * (o.team === r.team ? FRIENDLY_SPLASH : 1), r.srcType, r.team);
        }
      }
      game.effects.push({ kind: 'blast', x: r.tx, y: r.ty, r: 16, t: 0 });
      sfx('hit', r.tx, r.ty);
    } else { r.x += dx / d * step; r.y += dy / d * step; }
  }
  game.rockets = game.rockets.filter(r => !r.done);
  for (const fx of game.effects) fx.t += dt;
  game.effects = game.effects.filter(fx => fx.t < (fx.kind === 'shot' ? 0.08 : fx.kind === 'text' ? 1.2 : fx.kind === 'spark' ? 0.3 : fx.kind === 'blast' ? 0.9 : fx.kind === 'boom' ? 1.6 : fx.kind === 'dust' ? 0.9 : fx.kind === 'beam' ? 0.35 : fx.kind === 'flame' ? 0.3 : fx.kind === 'lock' ? BARRAGE_DELAY + BARRAGE_SHELLS * BARRAGE_GAP + 0.4 : 0.6));

  defendBuildings();
  if (!game.mission || game.mission.aiOn) runAI(dt);   // (a mission wakes the computer up when it's time)
  if (game.spectate) spectatorAI(dt);   // (spectating: a second computer plays your side, v5.77)
  updateFog();

  // a side is beaten once its HQ is gone (before it has deployed, its Settler)
  for (const id of game.selected) { const e = byId(id); if (e && e.auto) game.selected.delete(id); }   // (a mission's Skylift can't be selected, v5.80)
  if (game.mission) { missionUpdate(dt); return; }   // (a mission has its own objectives, and its own way to win or lose)
  const alive = [0, 1].map(t => game.ents.some(e => e.team === t && (e.type === 'hq' || e.type === 'settler')));
  if (!alive[1]) endGame(true);
  else if (!alive[0]) endGame(false);
}

// a building one of your engineers is on its way to take back: don't shoot it
// (for the first minute after it's taken, everyone holds fire while an engineer gets there)
const beingRetaken = (o, team) => isBuilding(o) && ((o.takenAt !== undefined && o.team !== team && game.time - o.takenAt < 60 && game.lost[team].includes(o.id)) || game.ents.some(en => en.team === team && en.type === 'engineer' && en.order && en.order.type === 'capture' && en.order.target === o.id));
const lobs = e => !!(STATS[e.type].splash || STATS[e.type].siege);
const holdsGround = e => e.type === 'sniper' || !!elevAt(e.x, e.y) || (e.type === 'stalker' && e.role === 'forest' && terrainAt(e.x, e.y) === T.FOREST);   // snipers and units up on high ground don't leave their spot to chase   // grenadiers and artillery arc their shots
function clearShot(x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 8);
  for (let k = 1; k < n; k++) {
    const t = k / n, along = t * d;
    if (along < 14 || d - along < 14) continue;
    if (terrainAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t) === T.ROCK) return false;
  }
  return true;
}
const canShoot = (e, t) => lobs(e) || e.air || t.air || clearShot(e.x, e.y, t.x, t.y);   // (shots up at aircraft, or down from them, clear the rocks)

function findEnemyNear(e, radius) {
  let best = null, bestD = radius;
  for (const o of game.ents) {
    if (o.team === e.team || o.team === NEUTRAL || isWallType(o.type)) continue;
    const d = edgeDist(e.x, e.y, o);
    if (d >= bestD) continue;   // (distance first, the cheap test: the rest only for something closer than the best so far, v5.78 speed-up)
    if (hiddenFrom(o, e.team) || beingRetaken(o, e.team) || !canHit(e, o)) continue;
    if (!visibleAt(o.x, o.y, e.team)) continue;   // can't pick a target it can't see (behind rocks or in the fog)
    if (!canShoot(e, o)) continue;   // no clear line of fire (rock in the way)
    bestD = d; best = o;
  }
  return best;
}

// Armour: rifles (soldiers, buggy machine gun, handguns) only do half damage to tanks (turrets have their own multipliers);
// tank shells do a quarter damage to infantry (v5.63, was half; but splash a little onto anyone standing next to the target). Rockets, grenades and snipers have their own rules.
const RIFLES = { soldier: 1, buggy: 1, civilian: 1 };   // (handguns count as rifles: half damage to tanks)
const armour = (attacker, t) => (isTank(t) && RIFLES[attacker] ? 0.5 : 1) * ((attacker === 'light' || attacker === 'heavy') && isInfantry(t) ? 0.35 : 1);   // (tank shells vs infantry: 0.35 since v5.81, your call, slightly up; a quarter from v5.63, half before)
// tanks run over enemy infantry they drive into
// what a vehicle can run over: infantry, and for the Heavy Tank Buggies and Rocket Bikes too (v5.74, your call)
const crushable = (e, o) => isInfantry(o) || (e.type === 'heavy' && (o.type === 'buggy' || o.type === 'bike'));
function crush(e) {
  e.rolling = e.cx !== undefined && Math.hypot(e.x - e.cx, e.y - e.cy) > 0.2;
  if (e.rolling) {
    for (const o of game.ents) {
      if (o.team === e.team || !crushable(e, o) || o.hp <= 0 || o.air) continue;
      if (Math.hypot(o.x - e.x, o.y - e.y) < e.r * 0.75 + o.r * 0.5) {
        hurt(o, o.hp, e.type, e.team); sfx('crush', o.x, o.y);   // (heard where you can see it, v6.03)
        game.effects.push({ kind: 'text', x: o.x, y: o.y - 10, text: 'Crushed!', t: 0, color: '#ffb0a0' });
      }
    }
  }
  e.cx = e.x; e.cy = e.y;
}

// The computer's tanks (Normal and Hard, v5.66): enemy infantry that come too close (within 60 of its hull) get run over:
// it drives straight at them for up to 3 s, then goes back to what it was doing, and waits 2 s before trying again.
const RUNOVER_RANGE = 60;
function aiRunOver(e, dt) {
  const o = e.order;
  const end = () => { e.order = o.resume || null; e.nav = null; e.crushCd = game.time + 2; };
  if (o && o.type === 'crush') {
    const t = byId(o.target);
    if (!t || t.hp <= 0 || game.time > o.until || Math.hypot(t.x - e.x, t.y - e.y) > 160 || !visibleAt(t.x, t.y, e.team) || !walkable(terrainAt(t.x, t.y), true)) { end(); return false; }
    if (navigate(e, t.x, t.y, dt) === 'fail') end();
    return true;
  }
  if (e.passive || game.time < (e.crushCd || 0)) return false;
  let t = null, td = RUNOVER_RANGE;
  for (const v of game.ents) {
    if (v.team === e.team || v.team === NEUTRAL || !isInfantry(v) || v.hp <= 0 || hiddenFrom(v, e.team)) continue;
    const d = Math.hypot(v.x - e.x, v.y - e.y) - e.r - v.r;
    if (d < td && walkable(terrainAt(v.x, v.y), true) && visibleAt(v.x, v.y, e.team)) { td = d; t = v; }
  }
  if (!t) return false;
  e.order = { type: 'crush', target: t.id, resume: o || null, until: game.time + 3 }; e.nav = null;
  return true;
}
// The computer's infantry (Normal and Hard, v5.66) step out of the way of an enemy tank or Extractor that is driving at them
// (close in front of it and moving): a quick sidestep to whichever side they're already on.
function aiDodge(e, dt) {
  for (const v of game.ents) {
    if (v.team === e.team || v.team === NEUTRAL || !(isTank(v) || v.type === 'extractor') || !v.rolling || v.hp <= 0) continue;
    const dx = e.x - v.x, dy = e.y - v.y, d = Math.hypot(dx, dy);
    if (d > v.r + e.r + 45 || d < 0.01) continue;
    const fx = Math.cos(v.facing || 0), fy = Math.sin(v.facing || 0);
    if ((dx * fx + dy * fy) / d < 0.55) continue;   // not in front of it
    let side = dx * -fy + dy * fx >= 0 ? 1 : -1;
    for (let k = 0; k < 2; k++, side = -side) {
      const tx = e.x - fy * side * 30, ty = e.y + fx * side * 30;
      if (walkable(terrainAt(tx, ty), false) && !game.ents.some(b => isSolid(b) && Math.abs(b.x - tx) < halfX(b) + e.r && Math.abs(b.y - ty) < halfY(b) + e.r)) { moveToward(e, tx, ty, dt); e.dodgedAt = game.time; return true; }
    }
  }
  return false;
}

// artillery picks its own targets by what it's for: turrets and SAM Sites first, then other buildings, then units
// a spot within this unit's range of a building that it can actually get to (nearest first), for when the building itself is boxed in
function approachSpot(e, b) {
  const d = Math.max(halfX(b), halfY(b)) + rangeOf(e) * 0.8, spots = [];
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d; if (walkable(terrainAt(x, y), isVehicle(e))) spots.push({ x, y, dd: Math.hypot(x - e.x, y - e.y) }); }
  spots.sort((p, q) => p.dd - q.dd);
  for (const s of spots) if (findPath(e.x, e.y, s.x, s.y, isVehicle(e), e.team, isCombat(e), e.r)) return s;
  return null;
}

function findSiegeTarget(e, radius) {
  let best = null, bestScore = Infinity;
  const min = STATS[e.type].minRange || 0;
  for (const o of game.ents) {
    if (o.team === e.team || o.team === NEUTRAL || o.air || hiddenFrom(o, e.team) || (isWallType(o.type) && o.type !== 'gate') || beingRetaken(o, e.team)) continue;
    if (!visibleAt(o.x, o.y, e.team)) continue;
    const d = edgeDist(e.x, e.y, o);
    if (d > radius || (isUnit(o) && d < min)) continue;
    const score = d + (isDefenceType(o.type) ? 0 : isBuilding(o) ? 300 : 600);
    if (score < bestScore) { bestScore = score; best = o; }
  }
  return best;
}

function findInfantryNear(e, radius) {   // nearest enemy infantry in view (not hidden in a forest)
  let best = null, bestD = radius;
  for (const o of game.ents) {
    if (o.team === e.team || o.team === NEUTRAL || !isInfantry(o) || hiddenFrom(o, e.team) || !visibleAt(o.x, o.y, e.team) || !canShoot(e, o)) continue;
    const d = edgeDist(e.x, e.y, o);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

function findVehicleNear(e, radius) {   // nearest enemy vehicle (buggy, extractor, settler) in view
  let best = null, bestD = radius;
  for (const o of game.ents) {
    if (o.team === e.team || o.team === NEUTRAL || !isUnit(o) || isInfantry(o) || !canHit(e, o) || !visibleAt(o.x, o.y, e.team) || !canShoot(e, o)) continue;
    const d = edgeDist(e.x, e.y, o);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// The Bulwark (v5.74): infantry told to board walk to it and climb in (up to 5). While inside they're off the map: nothing can
// see or shoot them. Unload lets them all out around it; if it's destroyed they jump out, hurt (half their health).
const BULWARK_CAP = 5;
function boardStep(e) {
  const o = e.order; if (!o || !o.board) return false;
  const c = byId(o.board);
  if (!c || c.hp <= 0 || c.team !== e.team || (c.cargo || []).length >= BULWARK_CAP) { e.order = null; return true; }
  o.x = c.x; o.y = c.y;   // (follow it if it moves)
  if (c.type === 'airlift' && (!c.landed || c.alt > 0.2)) return false;   // (a Skylift only takes them on once it's down)
  if (Math.hypot(c.x - e.x, c.y - e.y) < c.r + e.r + 12) { e.aboard = c.id; e.order = null; return true; }
  return false;
}
function boardPass() {   // after everyone has moved: the ones at the door get in
  for (const e of game.ents) {
    if (!e.aboard || e.hp <= 0) continue;
    const c = byId(e.aboard); e.aboard = null;
    if (!c || c.hp <= 0 || (c.cargo = c.cargo || []).length >= BULWARK_CAP) continue;
    c.cargo.push(e); e.gone = true; game.selected.delete(e.id);
  }
  if (game.ents.some(e => e.gone)) game.ents = game.ents.filter(e => !e.gone);
}
function unloadCarrier(c, hurtBy) {
  const out = c.cargo || []; c.cargo = [];
  out.forEach((p, i) => {
    let ok = false;
    for (let k = 0; k < 12 && !ok; k++) {
      const a = (i / Math.max(1, out.length)) * Math.PI * 2 + k * 0.5 + Math.PI / 2, d = c.r + 12 + (k > 5 ? 14 : 0);
      const x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
      if (walkable(terrainAt(x, y), false) && !game.ents.some(b => isBuilding(b) && b.hp > 0 && edgeDist(x, y, b) < 8)) { p.x = x; p.y = y; ok = true; }
    }
    if (!ok) { p.x = c.x; p.y = c.y; }
    p.gone = false; p.order = null; p.nav = null; if (hurtBy) p.hp = Math.max(1, Math.min(p.hp, p.maxHp * 0.5));
    game.ents.push(p);
  });
  return out.length;
}
// The Stalker's knife (v5.76, your call): an enemy foot soldier within arm's reach gets stabbed instead of shot, for more
// than a rifle round (45, against 22 from the rifle; 1.5x in a forest like its rifle): a Soldier goes down in two
const KNIFE = { dmg: 45, cooldown: 0.9, reach: 12 };
function stalkerKnife(e, dt) {
  e.knifeCd = Math.max(0, (e.knifeCd || 0) - dt); e.stabT = Math.max(0, (e.stabT || 0) - dt);
  let foe = null, best = Infinity;
  for (const o of game.ents) {
    if (o.team === e.team || o.team === NEUTRAL && o.type !== 'civilian' || !isInfantry(o) || o.hp <= 0 || o.boarded) continue;
    const d = Math.hypot(o.x - e.x, o.y - e.y) - e.r - o.r;
    if (d < KNIFE.reach && d < best) { best = d; foe = o; }
  }
  if (!foe) return false;
  e.facing = Math.atan2(foe.y - e.y, foe.x - e.x);
  if (e.knifeCd <= 0) {
    e.knifeCd = KNIFE.cooldown; e.stabT = 0.25;
    hurt(foe, KNIFE.dmg * (terrainAt(e.x, e.y) === T.FOREST ? 1.5 : 1), 'stalker', e.team);
    foe.hitBy = e.id; foe.hitAt = game.time;
    if (e.team === 0 || visibleAt(e.x, e.y)) game.effects.push({ kind: 'spark', x: (e.x + foe.x) / 2, y: (e.y + foe.y) / 2, t: 0 });
  }
  return true;
}
function updateSoldier(e, dt) {   // soldiers and buggies
  if (e.type === 'veil') { const mv = e.sx !== undefined && Math.hypot(e.x - e.sx, e.y - e.sy) > 0.3; e.stillT = mv ? 0 : (e.stillT || 0) + dt; e.sx = e.x; e.sy = e.y; }   // (how long it has stood still, for its camouflage)
  if (boardStep(e)) return;
  const s = STATS[e.type];
  if (s.tank) crush(e);
  e.cooldown -= dt;
  e.revealT = (e.revealT || 0) - dt;
  if (aiSide(e.team) && (diff().behaviours || e.mission)) {   // (a mission's attackers too, v5.80: missions run on Easy, and your report's Light Tank drove past a bunch of infantry)   // the computer's tanks go out of their way to run over infantry; its infantry jump out of the way of tanks (v5.66)
    if (s.tank && aiRunOver(e, dt)) return;
    if (isInfantry(e) && aiDodge(e, dt)) return;
  }
  if (e.type === 'stalker' && stalkerKnife(e, dt)) return;   // an enemy foot soldier right beside it: the knife (v5.76)
  let o = e.order;

  // snipers would rather shoot infantry: swap to some in range if they're plinking at a vehicle or building
  if (e.type === 'sniper' && o && o.type === 'attack') {
    const cur = byId(o.target);
    if (cur && !isInfantry(cur)) { const v = findInfantryNear(e, s.range); if (v) { o.target = v.id; } }
  }
  // rocket soldiers would rather shoot a vehicle: swap to one in range if they're busy with infantry
  if (s.rocket && o && o.type === 'attack') {
    const cur = byId(o.target);
    if (cur && isInfantry(cur)) { const v = findVehicleNear(e, s.range); if (v) { o.target = v.id; } }
  }
  // idle or attack-moving soldiers look for nearby enemies on their own. Snipers, and anyone standing on high ground,
  // hold their ground when idle: they only take on what's already in range and never chase it off
  if ((!o && !e.passive) || (o && o.type === 'attackmove')) {
    const hold = !o && holdsGround(e), look = hold ? rangeOf(e) : s.sight;
    const foe = s.siege ? findSiegeTarget(e, Math.max(look, hold ? 0 : rangeOf(e)))
      : (s.rocket && findVehicleNear(e, look)) || (e.type === 'sniper' && findInfantryNear(e, look)) || findEnemyNear(e, look);
    if (foe) { e.order = { type: 'attack', target: foe.id, resume: o, hold }; o = e.order; }
  }
  if (!o) {
    // holding a place in a formation: drift back to it if something nudged it out of line
    if (e.home && !e.passive) {
      const hd = Math.hypot(e.home.x - e.x, e.home.y - e.y);
      const busy = game.ents.some(m => m !== e && m.team === e.team && isUnit(m) && m.order && game.time - (m.movedAt || -9) < 0.2 && Math.abs(m.x - e.x) < 50 && Math.abs(m.y - e.y) < 50);
      if (hd > 2.5 && hd < 45 && !busy) { moveToward(e, e.home.x, e.home.y, dt * 0.5); e.facing = e.home.face; }   // (wait while someone squeezes past)
      else if (hd >= 45) e.home = null;
    }
    return;
  }
  if (!o.slot) e.home = null;

  if (o.type === 'burn') {   // set trees alight (v5.69): walk until the spot is in reach of the flames, then light it
    const d = Math.hypot(o.x - e.x, o.y - e.y);
    if (d <= s.range + 8) {
      if (s.tank) e.turret = Math.atan2(o.y - e.y, o.x - e.x); else e.facing = Math.atan2(o.y - e.y, o.x - e.x);
      if (e.cooldown <= 0) {
        e.cooldown = s.cooldown;
        const aim = s.tank ? e.turret : e.facing;
        game.effects.push({ kind: 'flame', x: e.x + Math.cos(aim) * (e.r + 4), y: e.y + Math.sin(aim) * (e.r + 4), x2: o.x, y2: o.y, t: 0, big: !!s.tank });
        if (igniteAt(o.x, o.y, e.team) || terrainAt(o.x, o.y) !== T.FOREST || game.fires[Math.floor(o.y / TC) * TCOLS + Math.floor(o.x / TC)]) e.order = null;
      }
      return;
    }
    const k = Math.max(0, (d - s.range * 0.8) / d), tx = e.x + (o.x - e.x) * k, ty = e.y + (o.y - e.y) * k;   // (vehicles can't drive into the trees: stop at the edge of reach)
    if (navigate(e, tx, ty, dt) === 'fail') e.order = null;
    return;
  }
  if (o.type === 'attackmove' && e.holdUntil > game.time) return;   // waiting for the rest of its wave
  if (o.type === 'move' || o.type === 'attackmove') {
    const close = Math.hypot(o.x - e.x, o.y - e.y);
    if (o.slot ? close < 5 : close < e.r + 6) {   // formation moves go (almost) to the exact spot; others just near it
      e.order = null;
      if (o.slot) { e.facing = o.face; e.home = { x: o.x, y: o.y, face: o.face }; }
      return;
    }
    const r = navigate(e, o.x, o.y, dt);
    if (r) { e.order = null; if (o.slot && r === true) { e.home = { x: o.x, y: o.y, face: o.face }; e.facing = o.face; } }   // arrived (true) or can't get there ('fail')
    if (o.type === 'move' && e.order) runningShot(e, s);   // (firing on the run, v5.83)
  } else if (o.type === 'attack') {
    let t = byId(o.target);
    if (!t || t.team === e.team || t.team === NEUTRAL || hiddenFrom(t, e.team) || !canHit(e, t)) { e.order = o.resume || null; return; }   // gone, captured, knocked back to neutral, or out of its reach (an aircraft)
    // rushing to defend a building: an enemy already within reach (say, one shooting at it on the way) gets dealt with
    // first, instead of running past it to the one that raised the alarm (v5.78: your report)
    if (o.defend && edgeDist(e.x, e.y, t) > rangeOf(e)) { const n = findEnemyNear(e, rangeOf(e)); if (n && n !== t && canHit(e, n) && (isUnit(n) || STATS[n.type].dmg)) { o.target = n.id; t = n; } }   // (fighters and turrets, not just any building)
    // holding its ground: if the target has moved out of reach (or out of sight), let it go rather than follow it
    if (o.hold && (edgeDist(e.x, e.y, t) > rangeOf(e) + 4 || !visibleAt(t.x, t.y, e.team) || !canShoot(e, t))) { e.order = o.resume || null; return; }
    // a unit that slips into the fog is lost: go to where it was last seen, then stop (no tracking it through the fog)
    if (isUnit(t) && !visibleAt(t.x, t.y, e.team) && Math.hypot(t.x - e.x, t.y - e.y) > s.sight) {
      // head for the last spot it was seen, ready to fight anything met on the way
      e.order = o.resume || { type: 'attackmove', x: o.seenX !== undefined ? o.seenX : t.x, y: o.seenY !== undefined ? o.seenY : t.y };
      return;
    }
    o.seenX = t.x; o.seenY = t.y;
    if (s.minRange && isUnit(t) && edgeDist(e.x, e.y, t) < s.minRange) {   // too close to shell: back off (or find something else)
      const away = Math.atan2(e.y - t.y, e.x - t.x);
      if (navigate(e, e.x + Math.cos(away) * 60, e.y + Math.sin(away) * 60, dt)) { const f = findSiegeTarget(e, rangeOf(e)); e.order = f ? { type: 'attack', target: f.id, resume: o.resume } : o.resume || null; }
      return;
    }
    // artillery may shell a building it has seen before even if nobody is looking at it right now (buildings don't move)
    const seen = visibleAt(t.x, t.y, e.team) || (s.siege && isBuilding(t) && exploredAt(t.x, t.y, e.team));
    if (edgeDist(e.x, e.y, t) > rangeOf(e) || !seen || !canShoot(e, t)) {   // out of range, out of sight (e.g. up on a cliff) or rock in the way: close in
      // can't get to it (a building boxed in by others, say)? head for the nearest spot it can reach within range of it and shoot from there
      if (isBuilding(t) && o.ax === undefined && o.nx === undefined) {   // aim for a spot on this side of it, in range of its nearest edge
        const cx = Math.max(t.x - halfX(t), Math.min(t.x + halfX(t), e.x)), cy = Math.max(t.y - halfY(t), Math.min(t.y + halfY(t), e.y));
        const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(d, rangeOf(e) * 0.6);
        o.nx = cx + dx / d * k; o.ny = cy + dy / d * k;
      }
      if (navigate(e, o.ax !== undefined ? o.ax : o.nx !== undefined ? o.nx : t.x, o.ay !== undefined ? o.ay : o.ny !== undefined ? o.ny : t.y, dt) === 'fail') {
        const ap = isBuilding(t) && !o.approachTried ? approachSpot(e, t) : null;
        o.approachTried = true;
        if (ap) { o.ax = ap.x; o.ay = ap.y; e.nav = null; } else e.order = o.resume || null;
      }
    } else fireShot(e, t, s);
  }
}

// Aim at t and fire if the weapon is ready (used when attacking, and since v5.83 by units on the move: see runningShot)
function fireShot(e, t, s) {
  if (s.tank || s.siege) e.turret = Math.atan2(t.y - e.y, t.x - e.x);   // tanks swing the turret, not the hull
  else e.facing = Math.atan2(t.y - e.y, t.x - e.x);
  if (e.cooldown <= 0) {
    e.cooldown = s.cooldown;
    e.revealT = e.type === 'stalker' && terrainAt(e.x, e.y) === T.FOREST ? 0 : (s.reveal || 1.5);   // firing gives away your position (snipers only briefly; a Stalker in a forest not at all, v5.75)
    t.hitBy = e.id; t.hitAt = game.time;   // who shot it (so the owner's units nearby can deal with it, and the computer's Extractors can run the shooter down)
    if (s.rocket) {   // rocket: flies fast and homes in, so it's hard to dodge
      sfx('rocket', e.x, e.y);
      for (let k = 0; k < (s.rockets || 1); k++) {   // (the Rocket Bike fires one from each pod, v5.74)
        const side = s.rockets > 1 ? (k ? 5 : -5) : 0, px = -Math.sin(e.facing) * side, py = Math.cos(e.facing) * side;
        game.rockets.push({ x: e.x + Math.cos(e.facing) * 12 + px, y: e.y + Math.sin(e.facing) * 12 + py, target: t.id, tx: t.x, ty: t.y, team: e.team, dmg: s.dmg, life: 1.5, fromX: e.x, fromY: e.y, src: e.id, srcType: e.type });
      }
      e.throwT = 0.2;
    } else if (s.siege) {   // artillery shell: a long, high arc that lands near (not exactly on) the target (the Rocket Launcher fires a salvo of them, v5.69)
      const sp = isBuilding(t) && !s.salvo ? 0 : s.spread;
      sfx(s.salvo ? 'rocket' : 'artyFire', e.x, e.y);
      for (let k = 0; k < (s.salvo || 1); k++) {   // (each one of a salvo leaves s.salvoGap after the last; the Rocket Launcher's pair from its left and right rails, v5.72)
        const side = s.salvo ? (k % 2 ? 1 : -1) * 5 : 0, px = -Math.sin(e.turret) * side, py = Math.cos(e.turret) * side;
        game.grenades.push({ x0: e.x + Math.cos(e.turret) * 26 + px, y0: e.y + Math.sin(e.turret) * 26 + py, x: t.x + (Math.random() - .5) * 2 * sp, y: t.y + (Math.random() - .5) * 2 * sp,
                             t: -k * (s.salvoGap || 0.15), dur: s.flight, arc: s.arc, team: e.team, dmg: s.dmg, r: s.splash, vsBuilding: s.vsBuilding, vsVehicle: s.vsVehicle, shell: true, rocket: !!s.salvo, srcType: e.type });
      }
      game.effects.push({ kind: 'blast', x: e.x + Math.cos(e.turret) * (s.salvo ? 30 : 52), y: e.y + Math.sin(e.turret) * (s.salvo ? 30 : 52), r: 9, t: 0 });   // muzzle blast
    } else if (s.flame) {   // a jet of fire (v5.69): burns the target, scorches anyone right beside it, and sets trees alight
      const mult = isInfantry(t) ? s.vsInfantry : isBuilding(t) ? s.vsBuilding : s.vsVehicle;
      sfxEvery(e, 'flame', 1, e.x, e.y);
      hurt(t, s.dmg * mult, e.type, e.team);
      for (const o of game.ents) if (o !== t && o.team !== e.team && o.team !== NEUTRAL && isUnit(o) && !o.air && o.hp > 0 && Math.hypot(o.x - t.x, o.y - t.y) < (s.flameSplash || 18)) hurt(o, s.dmg * 0.5 * (isInfantry(o) ? s.vsInfantry : s.vsVehicle), e.type, e.team);
      const aim = s.tank ? e.turret : e.facing;
      game.effects.push({ kind: 'flame', x: e.x + Math.cos(aim) * (e.r + 4), y: e.y + Math.sin(aim) * (e.r + 4), x2: t.x, y2: t.y, t: 0, big: !!s.tank });
      igniteAt(t.x, t.y, e.team);
    } else if (s.splash) {   // grenade: flies for a moment, so fast targets can dodge it
      sfx('lob', e.x, e.y);
      game.grenades.push({ x0: e.x, y0: e.y, x: t.x + (Math.random() - .5) * 10, y: t.y + (Math.random() - .5) * 10,
                           t: 0, dur: s.flight, team: e.team, dmg: s.dmg, r: s.splash, src: e.id, srcType: e.type });
      e.throwT = 0.25;
    } else {
      if (s.tank) sfx(e.type === 'heavy' ? 'heavy' : 'cannon', e.x, e.y);
      else if (e.type === 'sniper') sfx('sniper', e.x, e.y);
      else if (s.cooldown <= 0.3) sfxEvery(e, 'mg', 0.45, e.x, e.y);
      else sfx('rifle', e.x, e.y);
      hurt(t, s.dmg * (isInfantry(t) ? 1 : isBuilding(t) ? (s.vsBuilding || 1) : (s.vsVehicle || 1)) * armour(e.type, t) * uphill(e.x, e.y, t) * (e.type === 'stalker' && terrainAt(e.x, e.y) === T.FOREST ? 1.5 : 1), e.type, e.team);
      if (s.tank) {   // shell burst: also nicks enemy infantry right next to the target (quarter damage)
        game.effects.push({ kind: 'blast', x: t.x, y: t.y, r: e.type === 'heavy' ? 18 : 13, t: 0 });
        for (const o of game.ents) if (o !== t && isInfantry(o) && o.hp > 0 && Math.hypot(o.x - t.x, o.y - t.y) < 22) hurt(o, s.dmg * 0.25 * armour(e.type, o) * uphill(e.x, e.y, o) * (o.team === e.team ? FRIENDLY_SPLASH : 1), e.type, e.team);   // (your own infantry too, a quarter of it, v5.75)
      }
      game.effects.push({ kind: 'shot', heavy: e.type === 'sniper' || !!s.tank, x: e.x, y: e.y, x2: t.x + (Math.random() - .5) * 8,
                          y2: t.y + (Math.random() - .5) * 8, team: e.team, t: 0 });
    }
    if (isCombat(t) && !t.order && !t.landed && canHit(t, e)) t.order = { type: 'attack', target: e.id };
  }
}
// Shooting on the run (v5.83, your call: enemies running past each other just ran past): a unit under a plain move order
// fires at the nearest enemy unit in range as it goes, without stopping or chasing. Artillery and Rocket Launchers still have
// to stop to fire, and buildings are left alone (only units)
function runningShot(e, s) {
  if (!s.dmg || s.siege || e.cooldown > 0) return;
  const R = rangeOf(e);
  let best = null, bestD = R, pref = null, prefD = R;
  for (const o of game.ents) {
    if (o.team === e.team || o.team === NEUTRAL || !isUnit(o) || o.hp <= 0 || o.boarded || o.onBoat) continue;
    const d = edgeDist(e.x, e.y, o);
    if (d >= bestD && d >= prefD) continue;
    if (hiddenFrom(o, e.team) || !canHit(e, o) || !visibleAt(o.x, o.y, e.team) || !canShoot(e, o)) continue;
    const likes = s.rocket ? !isInfantry(o) : e.type === 'sniper' ? isInfantry(o) : false;   // (rockets would rather hit a vehicle, snipers a man)
    if (likes && d < prefD) { prefD = d; pref = o; }
    if (d < bestD) { bestD = d; best = o; }
  }
  const t = pref || best;
  if (!t) return;
  const face = e.facing;
  fireShot(e, t, s);
  if (!s.tank && !s.rocket) e.facing = face;   // (keeps running the way it was going; the shot still flies at the target)
}
// Engineers: walk to a building, then either repair it (yours) or capture it (theirs). They're very fragile, so escort them.
const canCapture = b => isBuilding(b) && !isWallType(b.type) && !isDefenceType(b.type) && b.type !== 'house' && b.built;   // any finished building except walls, gates, turrets and SAM Sites. Capturing the enemy HQ wins the game, the same as destroying it
function updateEngineer(e, dt) {
  const o = e.order;
  e.working = false;
  if (!o) return;
  if (o.type === 'move') { if (navigate(e, o.x, o.y, dt)) e.order = null; return; }
  if (o.type === 'buildWall') {   // (v6.09) walk up to each queued Wall or Gate piece in turn and put it up
    if (e.wallQ && e.wallQ.length > 1 && game.credits[e.team] < COST[e.wallQ[0].kind]) {   // (short of money for this one: a cheaper piece further on first, v6.10)
      const k = e.wallQ.findIndex(w => COST[w.kind] <= game.credits[e.team]);
      if (k > 0) e.wallQ.unshift(...e.wallQ.splice(k, 1));
    }
    const q = e.wallQ && e.wallQ[0];
    if (!q) { e.order = null; e.wallQ = null; return; }
    const done = () => e.wallQ.shift();
    const skip = () => { done(); if (e.team === 0) flash = { text: "The Engineer can't get there", t: performance.now() }; else if (game.ai) (game.ai.wallSkip = game.ai.wallSkip || {})[q.x + ',' + q.y] = game.time; };
    if (!canPlaceWallPiece(e.team, q.kind, q.x, q.y, q.vertical)) { done(); return; }   // (taken, or out of view now: skip it)
    q.since = q.since ?? game.time;
    if (game.time - q.since > 25 && game.credits[e.team] >= COST[q.kind]) { skip(); return; }   // (v6.10: a piece he can't manage in 25 s, with the money there, is skipped: he never stands about for ever)
    const { hx, hy } = q.kind === 'gate' ? gateHalf(q.vertical) : { hx: TC / 2, hy: TC / 2 };
    const reach = e.r + TC * 1.6;   // (from up to about two tiles away, v6.10)
    if (Math.abs(e.x - q.x) > hx + reach || Math.abs(e.y - q.y) > hy + reach) {
      const nav = navigate(e, q.x, q.y, dt);
      // (v6.10) hasn't moved for 4 s (stopped short by rock or a crowd): skip this piece, or he stands there for ever
      if (!q.at || Math.hypot(e.x - q.at.x, e.y - q.at.y) > 8) q.at = { x: e.x, y: e.y, t: game.time };
      if (nav === 'fail' || game.time - q.at.t > 4) skip();
      return;
    }
    if (Math.abs(e.x - q.x) < hx + e.r && Math.abs(e.y - q.y) < hy + e.r) {   // standing on it: step off first
      const ax = Math.abs(e.x - q.x) / hx > Math.abs(e.y - q.y) / hy;
      const tx = ax ? q.x + Math.sign(e.x - q.x || 1) * (hx + e.r + 4) : e.x, ty = ax ? e.y : q.y + Math.sign(e.y - q.y || 1) * (hy + e.r + 4);
      if (navigate(e, tx, ty, dt) === 'fail') done();
      return;
    }
    e.facing = Math.atan2(q.y - e.y, q.x - e.x);
    if (game.credits[e.team] < COST[q.kind]) {   // (waits for the money)
      if (e.team === 0 && (!flash || performance.now() - flash.t > 2000)) flash = { text: `Not enough money for a ${NAMES[q.kind]} ($${COST[q.kind]})`, t: performance.now() };
      return;
    }
    spend(e.team, COST[q.kind]); game.stats[e.team].walls++;
    const w = spawn(q.kind, e.team, q.x, q.y); if (q.kind === 'gate') w.vertical = q.vertical;
    bldDirty = true; done();
    game.effects.push({ kind: 'dust', x: q.x, y: q.y, t: 0 });
    if (e.team === 0) sfxUI('place');
    return;
  }
  if (o.type === 'buildTurret') {   // walk to the spot, then build the turret there
    const far = Math.hypot(e.x - o.x, e.y - o.y);
    if (far > e.r + 14) {   // (in a crowd he may be stopped just short: close enough once he can get no nearer)
      const nav = navigate(e, o.x, o.y, dt);
      if (nav === 'fail') { e.order = null; if (e.team === 0) flash = { text: "The Engineer can't get there", t: performance.now() }; return; }
      if (!(nav === true && far < 60)) return;
    }
    const res = buildTurret(e);
    if (res === 'money' || res === 'spot') { if (e.team === 0) flash = { text: res === 'money' ? `Not enough money for a ${NAMES[o.kind]} ($${COST[o.kind]})` : `Can't build the ${NAMES[o.kind]} there: ${turretSiteProblem(e.team, o.kind, o.x, o.y) || 'blocked'}`, t: performance.now() }; e.order = null; }
    return;
  }
  const b = byId(o.target);
  if (!b) { e.order = null; return; }
  if (o.type === 'repair' && (b.team !== e.team || b.hp >= b.maxHp)) { e.order = null; return; }
  if (o.type === 'capture' && b.team === e.team) { e.order = null; return; }
  const ed = edgeDist(e.x, e.y, b);
  if (ed > e.r + 22) {   // close enough to work (routes keep a small gap from walls)
    const nav = navigate(e, b.x, b.y, dt);
    if (nav === 'fail') { e.order = null; return; }
    if (!(nav === true && ed < e.r + 45)) return;   // (v5.91: or as close as he can get: buildings sit on a 25 grid, so on some sides the route stops a few short, and he used to wait there for ever)
  }
  e.facing = Math.atan2(b.y - e.y, b.x - e.x);
  if (o.type === 'repair') {
    b.hp = Math.min(b.maxHp, b.hp + STATS.engineer.repair * (b.ruin ? RUIN_REPAIR : 1) * dt);   // old ruins are slow going: bring a crew
    e.working = true;
    if (Math.random() < dt * 8) game.effects.push({ kind: 'spark', x: b.x + (Math.random() - .5) * halfX(b) * 1.6, y: b.y + (Math.random() - .5) * halfY(b) * 1.6, t: 0 });
    if (b.hp >= b.maxHp) e.order = null;
  } else if (o.type === 'capture') {
    if (!canCapture(b)) { e.order = null; return; }
    captureBuilding(b, e.team);
    e.hp = 0; e.deployed = true;   // the engineer goes inside and takes it over
  }
}

// Turrets (v5.64): an Engineer walks to the spot and builds one there (the turret goes up on its own over its build time). Since v5.68 the
// Engineer isn't used up: it steps off the spot and can build again (Engineers cost $200, were $150).
// The spot: open ground you can see, clear of buildings and ore, and never within TURRET_KEEP_OUT of an enemy building.
// (only enemy buildings this side has found count: you can't learn what's hidden in the fog by trying to build next to it)
const knowsBuilding = (team, b) => team === 0 ? exploredAt(b.x, b.y) : (game.ai.known.has(b.id) || visibleAt(b.x, b.y, 1));
function nearEnemyBuilding(team, x, y) {
  return game.ents.some(b => isBuilding(b) && b.team !== team && b.team !== NEUTRAL && b.hp > 0 && !isWallType(b.type) && edgeDist(x, y, b) < TURRET_KEEP_OUT && knowsBuilding(team, b));
}
function turretSiteOk(team, type, x, y) {
  return unlocked(team, type) && visibleAt(x, y, team) && siteIsFree(x, y, STATS[type].size) && !nearEnemyBuilding(team, x, y) && !onDoorstep(x, y, STATS[type].size);   // (v6.13: not in a doorway either; the computer's Missile Turret sat in its own Refinery's bay, your spectator report)
}
function turretSiteProblem(team, type, x, y) {   // why a spot won't do, for the info box (null = fine)
  if (!visibleAt(x, y, team)) return "You can't see there";
  if (nearEnemyBuilding(team, x, y)) return 'Too close to an enemy building';
  if (!siteIsFree(x, y, STATS[type].size)) return "Can't build here";
  if (onDoorstep(x, y, STATS[type].size)) return 'Keep doorways clear';
  return null;
}
function buildTurret(en) {   // the Engineer has arrived: pay, and the turret starts going up where he stood
  const o = en.order;
  if (!o || o.type !== 'buildTurret') return 'gone';
  if (!turretSiteOk(en.team, o.kind, o.x, o.y)) return 'spot';
  const t = spawn(o.kind, en.team, o.x, o.y);
  t.built = false; t.progress = 0; t.hp = Math.max(1, t.maxHp * 0.1); t.payFor = COST[o.kind];   // (paid as it goes up, v5.86)
  aiCommit(en.team, COST[o.kind]);
  if (game.stats[en.team]) game.stats[en.team].buildings++;
  if (game.track && game.track.built) { const m = game.track.built[en.team]; m[o.kind] = (m[o.kind] || 0) + 1; }   // (v5.83)
  if (en.team === 1) game.ai.turretsBuilt = (game.ai.turretsBuilt || 0) + 1;
  game.effects.push({ kind: 'dust', x: o.x, y: o.y, t: 0 });
  en.order = null;   // (v5.68: the Engineer is no longer used up) it steps off the spot, to whichever side is clear
  const off = STATS[o.kind].size / 2 + en.r + 6;
  for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1], [0.7, 0.7], [-0.7, 0.7]]) { const nx = o.x + dx * off, ny = o.y + dy * off; if (walkable(terrainAt(nx, ny), false) && !game.ents.some(b => isSolid(b) && b !== t && Math.abs(b.x - nx) < halfX(b) + en.r && Math.abs(b.y - ny) < halfY(b) + en.r)) { en.x = nx; en.y = ny; break; } }
  bldDirty = true;
  return t;
}

function captureBuilding(b, team) {
  const was = b.team;
  b.team = team;
  b.takenAt = game.time;
  if (game.lost && was !== NEUTRAL) { game.lost[team] = game.lost[team].filter(id => id !== b.id); if (!game.lost[was].includes(b.id)) game.lost[was].push(b.id); }
  if (team === 0 || team === 1) game.stats[team].captured++;
  if (b.type === 'hq' && was !== NEUTRAL && !game.ents.some(e => e !== b && e.team === was && e.type === 'hq')) game.hqCaptured = true;   // that side has just lost its last HQ
  if (b.type === 'derrick') { b.payT = 0; if (!b.villageOut) { b.villageOut = true; villagersJoin(b, team); } }
  b.queue = 0; b.qTypes = []; b.trainT = 0; b.dockedBy = null; b.target = null;
  if (game.selected.has(b.id) && team !== 0) game.selected.delete(b.id);
  game.ai.known.delete(b.id);
  if (team === 0 || was === 0 || visibleAt(b.x, b.y)) game.effects.push({ kind: 'text', x: b.x, y: b.y - 30, text: team === 0 ? 'Captured!' : was === 0 ? 'Lost!' : 'Taken by the enemy', t: 0, color: team === 0 ? '#7dff7d' : '#ff6b6b' });
  bldDirty = true;
  if (team === 0 && was === 1) game.selected = new Set([b.id]);
}

// an owned Oil Derrick pumps money for its owner: $100 every 15 seconds
function updateDerrick(e, dt) {
  if (e.team === NEUTRAL) return;
  const s = STATS.derrick;
  e.payT = (e.payT || 0) + dt;
  // (v5.86, your call: the same $100 every 15 s, but it comes in $1 at a time, one every 0.15 s)
  const rate = (aiSide(e.team) ? s.pay * diff().income : s.pay) / s.payEvery;
  e.owe = (e.owe || 0) + rate * dt;
  while (e.owe >= 1) { e.owe -= 1; earn(e.team, 1); }
  if (e.payT >= s.payEvery) e.payT -= s.payEvery;
}

const VILLAGERS = 4;
function villagersJoin(derrick, team) {
  const houses = game.ents.filter(h => h.type === 'house' && Math.hypot(h.x - derrick.x, h.y - derrick.y) < 250);
  for (let n = 0; n < VILLAGERS && houses.length; n++) {   // 4 per village (v5.76, your call; it was 2 from each house, 4-6 a village), taking turns from each house
    const h = houses[n % houses.length], i = Math.floor(n / houses.length) % 2;
    {
      const c = spawn('civilian', team, h.x + (i ? 9 : -9), h.y + h.size / 2 + 12);
      c.facing = Math.PI / 2;
      c.order = { type: 'move', x: h.x + (i ? 22 : -22) + (derrick.x - h.x) * 0.3, y: h.y + h.size / 2 + 34 + (derrick.y - h.y) * 0.3 };
    }
  }
  if (team === 0 || visibleAt(derrick.x, derrick.y)) game.effects.push({ kind: 'text', x: derrick.x, y: derrick.y - 50, text: team === 0 ? 'The villagers join you!' : 'The villagers join the enemy', t: 0, color: team === 0 ? '#7dff7d' : '#ff6b6b' });
}

function moneyStall(e) {   // your building or Barracks has just stopped for want of money: a low buzz (at most every 8 s)
  if (e.team === 0 && !e.sfxStall) { e.sfxStall = true; sfxUI('nomoney'); }
}
function updateBuilding(e, dt) {
  const s = STATS[e.type];
  if (!e.built) {   // construction happens on its own
    if (e.hold) return;   // (the computer has put it on hold while it restarts its economy, v5.88)
    if (e.payFor && !payStep(e.team, e.payFor, Math.min(dt / (s.buildTime * slowOf(e)), 1 - e.progress))) { moneyStall(e); return; }   // (out of money: it waits, v5.86)
    e.sfxStall = false;
    e.progress += dt / (s.buildTime * slowOf(e));
    e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.9 * dt / (s.buildTime * slowOf(e)));
    if (e.progress >= 1) {
      e.progress = 1; e.built = true;
      if (e.team === 0) sfxUI('built');
      // every refinery comes with one free extractor (the computer's only while it's under its Extractor limit, v5.61: expanding used to take Hard past it)
      if (e.type === 'refinery' && !(aiSide(e.team) && game.ents.filter(x => x.team === e.team && x.type === 'extractor').length >= diff().extractors)) releaseUnit(e, 'extractor');
    }
    return;
  }
  if (e.type === 'medbay') { updateMedbay(e, dt); return; }
  if (!PRODUCES[e.type] || e.queue <= 0 || !ruinWorks(e)) return;   // a ruined Barracks knocked below half stops training until it's patched up
  if (e.hold) return;   // (on hold while the computer restarts its economy, v5.88)
  const tt = TRAIN_TIME[e.qTypes[0]] * slowOf(e), part = Math.min(dt, Math.max(0, tt - e.trainT)) / tt;
  const price = COST[e.qTypes[0]], pay = Math.min(part, Math.max(0, price - (e.qPaid || 0)) / price);   // (never more than its price in all, v5.88: a lost Power Plant slows training part way and used to charge it again)
  if (!payStep(e.team, price, pay)) { moneyStall(e); return; }   // (paid as it trains, v5.86: out of money, the bar waits)
  e.sfxStall = false;
  e.qPaid = (e.qPaid || 0) + price * pay;
  e.trainT += dt;
  if (e.trainT >= tt) {
    e.trainT = 0; e.queue--; e.qPaid = 0;
    if (e.team === 0) sfxUI(isInfantry({ type: e.qTypes[0] }) ? 'readyInf' : 'readyVeh');   // (own sounds for infantry and vehicles, v6.03)
    releaseUnit(e, e.qTypes.shift());
  }
}

// Turrets and SAM Sites shoot the nearest enemy in range on their own (v5.64)
const SAM_RISE = 1;   // seconds for a SAM Site to come up out of the ground (or sink back)
function updateTower(e, dt) {
  if (!e.built) return updateBuilding(e, dt);
  const s = STATS[e.type];
  e.cooldown -= dt;
  let t = e.target && byId(e.target);
  if (!t || t.hp <= 0 || t.team === e.team || t.team === NEUTRAL || !canHit(e, t) || hiddenFrom(t, e.team) || !visibleAt(t.x, t.y, e.team) || edgeDist(e.x, e.y, t) > rangeOf(e) || !canShoot(e, t)) { t = findEnemyNear(e, rangeOf(e)); e.target = t ? t.id : null; }
  // the Laser and Missile Turrets react to an enemy they can see within their sight (a little beyond their range), v5.65:
  // the Missile Turret's lights turn red, and the Laser only starts charging (and its legs spinning) once it has spotted one
  if (e.type === 'laser' || e.type === 'missile') e.spotted = !!(t || findEnemyNear(e, s.sight));
  if (e.type === 'missile') {   // motion sensors (v5.76): note each Veil they pick up, once each time it comes into range
    e.sensed = e.sensed || {};
    for (const v of game.ents) if (v.type === 'veil' && v.team !== e.team && v.hp > 0) {
      const inR = Math.hypot(v.x - e.x, v.y - e.y) < s.range;
      if (inR && !e.sensed[v.id]) { e.sensed[v.id] = true; e.pulse = game.time; if (e.team === 0 || v.team === 0) game.effects.push({ kind: 'text', x: v.x, y: v.y - 24, text: 'Motion detected', t: 0, color: e.team === 0 ? '#7dff7d' : '#ff9a7a' }); }
      else if (!inR) delete e.sensed[v.id];
    }
  }
  if (e.type === 'laser') {   // its three legs turn round the core, faster and faster as it charges; with nothing in sight the charge drains away and they slow to a stop
    if (!e.spotted) e.cooldown = Math.min(s.cooldown, e.cooldown + 2 * dt);
    const charge = Math.max(0, Math.min(1, 1 - e.cooldown / s.cooldown)), want = e.spotted ? 0.4 + 13.6 * charge * charge : 0;
    e.spinV = (e.spinV || 0) + (want - (e.spinV || 0)) * Math.min(1, dt * 3);
    e.spin = (e.spin || 0) + e.spinV * dt;
    if (!e.spotted) return;
  }
  if (e.type === 'sam') {   // the SAM Site waits underground and comes up only while an aircraft is in range
    e.up = Math.max(0, Math.min(1, (e.up || 0) + (t ? dt : -dt) / SAM_RISE));
    if (e.up < 1) { if (e.cooldown < 0.3) e.cooldown = 0.3; return; }
  }
  if (!t) { if (e.cooldown < 0) e.cooldown = 0; return; }
  e.aim = Math.atan2(t.y - e.y, t.x - e.x);
  if (e.cooldown > 0) return;
  e.cooldown = s.cooldown;
  if (e.type === 'sam') sfx('sam', e.x, e.y); else if (e.type === 'missile') sfx('rocket', e.x, e.y); else if (e.type === 'laser') sfx('zap', e.x, e.y);
  else if (e.type === 'cannon') sfx('cannon', e.x, e.y); else sfxEvery(e, 'mg', 0.45, e.x, e.y);
  if (e.type === 'sam') {   // a homing missile
    game.rockets.push({ x: e.x, y: e.y - 8, target: t.id, tx: t.x, ty: t.y, team: e.team, dmg: s.dmg, life: 2, fromX: e.x, fromY: e.y, src: e.id, srcType: e.type });
    e.fired = game.time;
    return;
  }
  if (e.type === 'missile') {   // a salvo of homing missiles, one from each pod
    for (let k = 0; k < s.salvo; k++) {
      const side = k % 2 ? 1 : -1, px = e.x + Math.cos(e.aim) * 10 - Math.sin(e.aim) * 8 * side, py = e.y - 12 + Math.sin(e.aim) * 10 + Math.cos(e.aim) * 8 * side;
      game.rockets.push({ x: px, y: py, target: t.id, tx: t.x, ty: t.y, team: e.team, dmg: s.dmg, life: 2.2, fromX: e.x, fromY: e.y, src: e.id, srcType: e.type });
    }
    e.fired = game.time;
  } else if (e.type === 'laser') {   // one big beam that can't miss
    hurt(t, s.dmg, e.type, e.team);
    game.effects.push({ kind: 'beam', x: e.x + Math.cos(e.aim) * 22, y: e.y + Math.sin(e.aim) * 22, x2: t.x, y2: t.y, team: e.team, t: 0 });
    e.fired = game.time;
  } else {   // machine gun and cannon
    const mult = isInfantry(t) ? (s.vsInfantry || 1) : isBuilding(t) ? (s.vsBuilding || 1) : (s.vsVehicle || 1);
    hurt(t, s.dmg * mult * uphill(e.x, e.y, t), e.type, e.team);
    const muzzle = e.type === 'cannon' ? 34 : 24;
    game.effects.push({ kind: 'shot', x: e.x + Math.cos(e.aim) * muzzle, y: e.y + Math.sin(e.aim) * muzzle, x2: t.x, y2: t.y, team: e.team, t: 0, heavy: e.type === 'cannon' });
    if (e.type === 'cannon') game.effects.push({ kind: 'blast', x: t.x, y: t.y, r: 14, t: 0 });
  }
  if (isCombat(t) && !t.order && canHit(t, e)) t.order = { type: 'attack', target: e.id };   // units charge the turret
}

// ---------- Aircraft: attack helicopters ----------
// Each one belongs to a Helipad. It flies straight over anything, fires its missiles, and flies home to land, reload and patch up.
const padHeli = b => game.ents.find(h => h.air && h.hp > 0 && h.pad === b.id && h.team === b.team);
const padOk = (b, team) => b && b.hp > 0 && b.type === 'helipad' && b.team === team && b.built;
function padOf(e) {   // its own pad, or (if that's gone) any free one of its side
  const p = e.pad && byId(e.pad);
  if (padOk(p, e.team)) return p;
  e.pad = null;
  let best = null, bd = Infinity;
  for (const b of game.ents) if (padOk(b, e.team) && !padHeli(b) && !b.queue) { const d = Math.hypot(b.x - e.x, b.y - e.y); if (d < bd) { bd = d; best = b; } }
  if (best) e.pad = best.id;
  return best;
}
// scout: false = it won't fly into land its side has never seen (black fog); it stops at the edge and returns 'edge'.
// Only an attack takes a helicopter into the unknown (v5.49.4); flying home is always allowed.
function flyToward(e, x, y, dt, scout = true) {
  const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy), step = Math.min(STATS[e.type].speed, e.marchSpeed || Infinity) * dt;   // (marchSpeed: a mission wave keeping together, v5.80)
  e.movedAt = game.time;
  e.facing = d > 0.01 ? Math.atan2(dy, dx) : e.facing;
  const nx = d <= step ? x : e.x + dx / d * step, ny = d <= step ? y : e.y + dy / d * step;
  if (!scout && !exploredAt(nx, ny, e.team)) return 'edge';
  e.x = nx; e.y = ny;
  return d <= step;
}
function heliFire(e, t) {
  const s = STATS[e.type];
  e.facing = Math.atan2(t.y - e.y, t.x - e.x);
  if (e.cooldown > 0 || e.ammo <= 0) return;
  e.cooldown = s.cooldown; e.ammo--; e.side = -(e.side || 1);   // missiles leave from alternate sides
  sfx('rocket', e.x, e.y);
  const px = -Math.sin(e.facing) * 7 * e.side, py = Math.cos(e.facing) * 7 * e.side;
  game.rockets.push({ x: e.x + px, y: e.y - e.alt * HELI_LIFT + py, target: t.id, tx: t.x, ty: t.y, team: e.team, dmg: s.dmg, life: 1.5, fromX: e.x, fromY: e.y, src: e.id, srcType: e.type });
  t.hitBy = e.id; t.hitAt = game.time;
  if (isCombat(t) && !t.order && !t.landed && canHit(t, e)) t.order = { type: 'attack', target: e.id };
}
const goHome = e => { e.order = padOf(e) ? { type: 'return' } : null; };
const HELI_IDLE = 0.5;   // (3 until v5.74: your call, land sooner) seconds a helicopter waits with nothing to shoot before it goes home (or, with no Helipad, lands where it is), v5.65
function updateHeli(e, dt) {
  const s = STATS[e.type];
  e.cooldown -= dt;
  e.alt += ((e.landed ? 0 : 1) - e.alt) * Math.min(1, dt * 2.5);   // climbs off the pad, settles back onto it
  const pad = padOf(e), o = e.order;
  // keep apart from other aircraft
  for (const h of game.ents) if (h !== e && h.air && h.hp > 0 && !h.landed && !e.landed) { const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy); if (d < 26 && d > 0.01) { e.x += dx / d * 20 * dt; e.y += dy / d * 20 * dt; } }
  e.x = Math.min(W - 10, Math.max(10, e.x)); e.y = Math.min(H - 10, Math.max(10, e.y));
  if (!o) {
    if (e.landed) {
      if (pad && Math.hypot(e.x - pad.x, e.y - pad.y) > 3) { e.landed = false; return; }   // landed away from a pad and one is free: up and home
      if (!pad) {   // landed out in the field with no Helipad to go to (v5.65): it sits there, and takes off only to fight
        if (e.ammo > 0 && findEnemyNear(e, rangeOf(e))) e.landed = false;
        return;
      }
      if (e.ammo < s.ammo) { e.reloadT = (e.reloadT || 0) + dt; const per = s.reload / s.ammo; while (e.reloadT >= per && e.ammo < s.ammo) { e.reloadT -= per; e.ammo++; } }
      else e.reloadT = 0;
      e.hp = Math.min(e.maxHp, e.hp + s.repair * dt);
      return;
    }
    if (pad) { e.order = { type: 'return' }; return; }
    const t = e.ammo > 0 && findEnemyNear(e, rangeOf(e));   // no pad to go home to: fight with what's left, and with nothing to fight it lands where it is (v5.65: it used to hover)
    if (t) { heliFire(e, t); e.idleT = 0; return; }
    if ((e.idleT = (e.idleT || 0) + dt) > HELI_IDLE) { e.idleT = 0; e.landed = true; }
    return;
  }
  e.landed = false;
  if (o.type === 'return') {
    if (!pad) { e.order = null; return; }
    if (flyToward(e, pad.x, pad.y, dt)) { e.order = null; e.landed = true; e.reloadT = 0; }
    return;
  }
  if (o.type === 'move' || o.type === 'attackmove') {   // fly there, shooting what comes in range; once it's there with nothing to shoot for a few seconds it goes home and lands (v5.65: it used to hover until out of missiles)
    if (!o.arrived) { const r = flyToward(e, o.x, o.y, dt, false); if (r) { o.arrived = true; if (r === true && o.face !== undefined) e.facing = o.face; } }   // (a move stops at the edge of land it has seen)
    if (e.ammo <= 0) { if (pad) goHome(e); else if (o.arrived) e.order = null; return; }   // (out of missiles with no Helipad to go to: it still flies where it's sent, then lands there)
    const t = findEnemyNear(e, rangeOf(e));
    if (t) { heliFire(e, t); e.idleT = 0; return; }
    if (o.arrived && (e.idleT = (e.idleT || 0) + dt) > HELI_IDLE) { e.idleT = 0; if (pad) goHome(e); else { e.order = null; e.landed = true; } }
    return;
  }
  if (o.type === 'attack') {
    const t = byId(o.target);
    if (!t || t.hp <= 0 || t.team === e.team || t.team === NEUTRAL || !canHit(e, t) || hiddenFrom(t, e.team) || e.ammo <= 0) { goHome(e); return; }
    if (isUnit(t) && !visibleAt(t.x, t.y, e.team)) { e.order = { type: 'move', x: o.seenX !== undefined ? o.seenX : t.x, y: o.seenY !== undefined ? o.seenY : t.y }; return; }   // lost in the fog: hover where it was last seen
    o.seenX = t.x; o.seenY = t.y;
    if (edgeDist(e.x, e.y, t) > rangeOf(e) - 4) flyToward(e, t.x, t.y, dt);
    else heliFire(e, t);
    return;
  }
  e.order = null;
}

// The Skylift (v5.76, your design): a twin-rotor transport helicopter, nobody's faction (missions only). Lands to take on up
// to 5 infantry (select them and tap it), flies straight to where it's sent over anything, lands on the nearest clear ground,
// and lets them out with Unload (pressed in the air, it lands where it is first). Unarmed; shot down, everyone aboard dies.
// Missions use airlift(team, units, from, to): it comes in from 'from', drops them at 'to' and (unless told to stay) flies off.
const AIRLIFT_LZ = 26;   // the clear ground it needs to set down
function landingOk(x, y) {
  if (x < 20 || y < 20 || x > W - 20 || y > HT - 20) return false;
  for (const [dx, dy] of [[0, 0], [-16, 0], [16, 0], [0, -12], [0, 12]]) { const t = terrainAt(x + dx, y + dy); if (t !== T.GRASS && t !== T.BRIDGE) return false; }
  return !game.ents.some(b => isBuilding(b) && b.hp > 0 && edgeDist(x, y, b) < AIRLIFT_LZ);
}
function landingNear(x, y) {   // the nearest spot it can set down, spiralling out (null if none close)
  if (landingOk(x, y)) return { x, y };
  for (let r = 16; r <= 240; r += 16) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (landingOk(px, py)) return { x: px, y: py }; }
  return null;
}
function airliftUnloadOrder(e) { const lz = landingNear(e.x, e.y); e.order = lz ? { type: 'move', x: lz.x, y: lz.y, unload: true } : e.order; }
function updateAirlift(e, dt) {
  e.alt += ((e.landed ? 0 : 1) - e.alt) * Math.min(1, dt * 2.2);
  for (const h of game.ents) if (h !== e && h.air && h.hp > 0 && !h.landed && !e.landed) { const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy); if (d < 34 && d > 0.01) { e.x += dx / d * 20 * dt; e.y += dy / d * 20 * dt; } }
  const o = e.order;
  if (!o || o.type !== 'leave') { e.x = Math.min(W - 10, Math.max(10, e.x)); e.y = Math.min(H - 10, Math.max(10, e.y)); }   // (only a mission's Skylift flies off the edge)
  if (!o) {
    if (!e.landed) { const lz = landingNear(e.x, e.y); if (lz) e.order = { type: 'move', x: lz.x, y: lz.y }; }   // never hovers with nothing to do
    return;
  }
  if (o.type === 'attack') { const t = byId(o.target); e.order = t ? { type: 'move', x: t.x, y: t.y } : null; return; }   // (unarmed: tapping an enemy just flies it there)
  if (o.type === 'leave') {   // a mission's Skylift flying off the map once it's done
    e.landed = false; if (e.alt < 0.6) return;
    if (flyToward(e, o.x, o.y, dt)) { e.hp = 0; e.sold = true; e.deployed = true; e.cargo = []; }   // (gone off the edge: not a loss)
    return;
  }
  if (!o.lz) { o.lz = landingNear(o.x, o.y) || { x: o.x, y: o.y, hover: true }; }
  if (e.landed && Math.hypot(e.x - o.lz.x, e.y - o.lz.y) > 3) { e.landed = false; }
  if (e.landed) {   // down at the spot
    if (e.alt > 0.05) return;
    if (o.unload) { const n = unloadCarrier(e); if (n && o.reinf && e.team === 0) reinforcementsArrived(); }
    if (o.then) { e.order = o.then; e.order.lz = null; return; }
    e.order = null; return;
  }
  if (e.alt < 0.6 && !o.started) return;   // lifting off
  o.started = true;
  if (flyToward(e, o.lz.x, o.lz.y, dt)) {
    if (o.lz.hover) { e.order = null; return; }   // nowhere to set down there: it'll look for the nearest spot
    e.landed = true; if (o.face !== undefined) e.facing = o.face;
  }
}
function airliftDown(e) {   // shot down: a crash, and everyone aboard dies
  const n = (e.cargo || []).length;
  for (const p of e.cargo || []) { if (game.stats[p.team]) { game.stats[p.team].unitsLost++; if (game.stats[1 - p.team]) game.stats[1 - p.team].kills++; } if (game.track && game.track.lost[p.team]) game.track.lost[p.team][p.type] = (game.track.lost[p.team][p.type] || 0) + 1; }
  e.cargo = [];
  if (!e.sold) { game.effects.push({ kind: 'blast', x: e.x, y: e.y, r: 34, t: 0, big: true }); if (n && (e.team === 0 || visibleAt(e.x, e.y))) game.effects.push({ kind: 'text', x: e.x, y: e.y - 30, text: `Skylift down: ${n} lost`, t: 0, color: '#ff9a7a' }); }
}
// For missions: bring infantry in by Skylift. units: types ('soldier') or existing units; from / to: {x, y}. Returns the Skylift.
// opts.stay: it stays where it lands (yours to fly) instead of leaving; opts.leaveTo: where it flies off to (default: back to 'from').
function airlift(team, units, from, to, opts = {}) {
  const a = spawn('airlift', team, from.x, from.y); a.landed = false; a.alt = 1; a.facing = Math.atan2(to.y - from.y, to.x - from.x);
  a.cargo = units.slice(0, BULWARK_CAP).map(u => { const p = typeof u === 'string' ? spawn(u, team, from.x, from.y) : u; game.ents = game.ents.filter(q => q !== p); p.order = null; p.gone = false; game.selected.delete(p.id); return p; });
  a.order = { type: 'move', x: to.x, y: to.y, unload: true, reinf: true, started: true, then: opts.stay ? null : { type: 'leave', x: (opts.leaveTo || from).x, y: (opts.leaveTo || from).y } };
  if (opts.auto) a.auto = true;   // (a mission's delivery flight: it can't be selected or boarded, so nothing interrupts it dropping its troops off and leaving, v5.80)
  return a;
}

// a new unit rolls out of the building's door
// Every building's front door faces the bottom of the screen.
const frontDoor = b => ({ x: b.x, y: b.y + b.size / 2 + 30 });

function releaseUnit(b, type) {
  if (type === 'heli') {   // a new helicopter sits on its pad, armed and ready
    const u = spawn('heli', b.team, b.x, b.y);
    if (capturedStyle(b)) u.style = b.style;
    u.pad = b.id; u.landed = true; u.facing = -Math.PI / 2;
    if (game.stats[b.team]) game.stats[b.team].units++;
    if (game.track && game.track.made[b.team]) { const m = game.track.made[b.team]; m.heli = (m.heli || 0) + 1; }
    return u;
  }
  const d = frontDoor(b);
  const u = spawn(type || PRODUCES[b.type][0], b.team, d.x, d.y - 10);
  if (capturedStyle(b)) u.style = b.style;   // made in a captured building: its design, your colours (v6.06)
  if (game.stats[b.team]) game.stats[b.team].units++;
  if (game.track && game.track.made[b.team]) { const m = game.track.made[b.team], k = type || PRODUCES[b.type][0]; m[k] = (m[k] || 0) + 1; }
  u.facing = Math.PI / 2;
  u.order = { type: 'move', x: d.x + (Math.random() - .5) * 70, y: d.y + 28 };
  if (b.rally && u.type !== 'extractor') u.order = { type: 'move', x: b.rally.x + (Math.random() - .5) * 50, y: b.rally.y + (Math.random() - .5) * 50 };   // its rally point (v6.13)
  return u;
}

// Refinery unloading bay: extractors line up at the front door, drive onto the pad, unload, back out.
const dockOf = r => ({ out: frontDoor(r), pad: { x: r.x, y: r.y + r.size / 2 - 6 } });   // parked with its front half in the bay, back end sticking out
// is the bay reserved by another extractor that's still using it?
function dockBusy(ref, e) {
  const id = ref.dockedBy;
  if (!id || id === e.id) return false;
  const o = byId(id), ord = o && o.order;
  const using = ord && ord.type === 'harvest' && ord.ref === ref.id && ['toBase', 'docking', 'unloading', 'undocking'].includes(ord.phase);
  if (!using) { ref.dockedBy = null; return false; }
  return true;
}
// where to wait (off to the side of the door) while the bay is in use
function waitSpot(ref, e) {
  const d = frontDoor(ref), side = e.id % 2 ? -1 : 1;
  for (const [dx, dy] of [[side * 50, 26], [-side * 50, 26], [side * 30, 55], [0, 60]]) {
    const x = d.x + dx, y = d.y + dy;
    if (walkable(terrainAt(x, y), true) && !game.ents.some(b => isSolid(b) && edgeDist(x, y, b) < 28)) return { x, y };
  }
  return { x: d.x, y: d.y + 40 };
}

// keep units from stacking on top of each other or driving through buildings
function separate() {
  const units = game.ents.filter(e => isUnit(e) && !e.air && !e.boarded && !e.landing);   // (aircraft fly over everything; the landing Settler isn't on the ground yet)
  for (const u of units) { u.px = u.x; u.py = u.y; }
  for (let i = 0; i < units.length; i++) {
    const a = units[i];
    for (let j = i + 1; j < units.length; j++) {
      const b = units[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      if (Math.abs(dx) > 40 || Math.abs(dy) > 40) continue;
      if (a.team !== b.team && ((a.rolling && crushable(a, b)) || (b.rolling && crushable(b, a)))) continue;   // a moving tank drives over enemy infantry (a Heavy Tank over Buggies and Rocket Bikes too, v5.74)
      const d = Math.hypot(dx, dy) || 0.01, min = a.r + b.r;
      if (d < min) {
        const push = (min - d) / 2;
        let wa = a.docked ? 0 : b.docked ? 2 : 1, wb = b.docked ? 0 : a.docked ? 2 : 1;
        if (!a.docked && !b.docked && a.team === b.team) {   // the one on the move has right of way; the parked one shuffles aside
          const am = game.time - (a.movedAt || -9) < 0.2, bm = game.time - (b.movedAt || -9) < 0.2;
          if (am && !bm) { wa = 0.25; wb = 1.75; } else if (bm && !am) { wa = 1.75; wb = 0.25; }
        }
        a.x -= dx / d * push * wa; a.y -= dy / d * push * wa;
        b.x += dx / d * push * wb; b.y += dy / d * push * wb;
      }
    }
    for (const bld of game.ents) {
      if (!isSolid(bld)) continue;   // (units stand on a Medbay)
      if (a.docked && a.order && a.order.ref === bld.id) continue;
      if (bld.type === 'gate' && bld.team === a.team) continue;
      const hx = halfX(bld) + a.r, hy = halfY(bld) + a.r, dx = a.x - bld.x, dy = a.y - bld.y;
      if (Math.abs(dx) < hx && Math.abs(dy) < hy) {
        if (hx - Math.abs(dx) < hy - Math.abs(dy)) a.x = bld.x + Math.sign(dx || 1) * hx;
        else a.y = bld.y + Math.sign(dy || 1) * hy;
      }
    }
    a.x = Math.min(W - a.r, Math.max(a.r, a.x));
    a.y = Math.min(HT - a.r, Math.max(a.r, a.y));   // (down onto the beach since v5.59; the water itself is blocked by the terrain)
  }
  for (const u of units) {
    if (!walkable(terrainAt(u.x, u.y), isVehicle(u)) || wallBlocks(u.x, u.y, u.team)) { u.x = u.px; u.y = u.py; }
  }
}

// ---------- Computer opponent ----------
// Inside its walls (v5.73, your call): once the computer has planned its walls, its base buildings go on the home side of
// them, so the walls stay round the edge of the base instead of ending up in the middle of it. "Inside" = the ground you
// can walk to from its first HQ without crossing a planned wall or gate (within 1,600). Not when the walls don't seal
// anything off (then everything near is inside), and only if there's room: after 70 tries it may still build outside.
// the ground you can walk to from (x, y) without crossing these walls (within 1,600): leaked = it got out (reached the edge
// of that area, or near the enemy HQ), so the walls don't close the base off
function floodInside(plans, hq) {
  const block = new Set(), tileOf = (x, y) => Math.floor(y / TC) * TCOLS + Math.floor(x / TC);
  for (const pl of plans) {
    for (const t of pl.tiles) block.add(tileOf(t.x, t.y));
    for (let k = -1; k <= 1; k++) block.add(tileOf(pl.gate.x + (pl.gate.vertical ? 0 : k * TC), pl.gate.y + (pl.gate.vertical ? k * TC : 0)));
  }
  const foe = hqOf(0) || START[0];
  const set = new Set(), start = tileOf(hq.x, hq.y), q = [start]; set.add(start);
  const sc = start % TCOLS, sr = Math.floor(start / TCOLS), lim = Math.ceil(1600 / TC);
  let leaked = false;
  while (q.length) {
    const i = q.pop(), c = i % TCOLS, r = Math.floor(i / TCOLS);
    if (Math.abs(c - sc) >= lim || Math.abs(r - sr) >= lim || Math.hypot(c * TC - foe.x, r * TC - foe.y) < 300) leaked = true;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr, ni = nr * TCOLS + nc;
      if (nc < 0 || nr < 0 || nc >= TCOLS || nr >= TROWS || set.has(ni) || block.has(ni) || Math.abs(nc - sc) > lim || Math.abs(nr - sr) > lim) continue;
      if (!walkable(terrain[ni], false)) continue;
      set.add(ni); q.push(ni);
    }
  }
  return { set, leaked };
}
// The computer's wall plans (Normal and Hard): one across each gap into its base. Since v5.73 (your call) only if together
// they really close the base off; if the base is open anyway (open ground round the side, or no gaps at all), walls and a
// gate would just stand in the middle of it, so it builds none (its turrets still guard the entrances).
function aiWallPlans(hq) {
  const pl = findEntrances(1).map(planGapWall).filter(Boolean);
  const plans = pl.length ? pl : [aiWallPlan(hq)];
  return floodInside(plans, hq).leaked ? [] : plans;
}
function aiInside() {
  const ai = game.ai, plans = ai.wallPlans, hq = hqOf(1);
  if (!plans || !plans.length || !hq) return null;
  if (ai.inside && ai.inside.n === plans.length && ai.inside.hq === hq.id) return ai.inside.set;
  const set = floodInside(plans, hq).set;
  ai.inside = { n: plans.length, hq: hq.id, set };
  return set;
}
function insideWalls(x, y, size) {
  const set = aiInside(); if (!set) return true;
  const h = size / 2;
  return [[0, 0], [-h, -h], [h, -h], [-h, h], [h, h]].every(([dx, dy]) => set.has(Math.floor((y + dy) / TC) * TCOLS + Math.floor((x + dx) / TC)));
}
// Dear buildings that make no units go deep in the base (v5.88, your call): the Tech Centre, Nuclear Reactor and Satellite Radar
// don't need to be near the fighting, so the computer tries spots all over its build area and takes the one furthest from its
// ways in and from the enemy (inside its walls if it has them). If none fits, aiPlace carries on as usual.
const PECKING_ORDER = ['outpost', 'forest', 'hill', 'garrison', 'fieldguard', 'guard'];   // computer: which standing jobs give up units to a wave first
const ENGINEER_ESCORTS = 2, ESCORT_NEAR = 220;   // computer, after 6:00: a capture Engineer waits until this many escorts are this close
const EARLY_ENG_BUILD = 3, EARLY_ENG_REPAIR = 1, EARLY_ENG_UNTIL = 360;   // computer: Engineers it may train before 6:00, for buildings and for repairs
const AI_DEEP = ['tech', 'reactor', 'satellite'];
function aiDeepScore(x, y, ents, foe) {
  let de = Infinity; for (const c of ents) de = Math.min(de, Math.hypot(c.x - x, c.y - y));
  if (!ents.length) de = 0;
  return de + 0.5 * Math.hypot(foe.x - x, foe.y - y);
}
function aiDeepSpot(type) {
  const size = STATS[type].size, ents = findEntrances(1), foe = hqOf(0) || { x: W - START[1].x, y: H - START[1].y };
  const hq = hqOf(1);
  const srcs = buildAreaSources(1).filter(s => !s.b.ruin && hq && Math.hypot(s.x - hq.x, s.y - hq.y) < 700);   // (its main base: not a forward Refinery or the jungle ruins)
  const look = () => {
    let best = null, bestS = -Infinity;
    for (const src of srcs) for (let k = 0; k < 300; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * (src.r + 40);
      const x = src.x + Math.cos(a) * d, y = src.y + Math.sin(a) * d;
      const sc = aiDeepScore(x, y, ents, foe);
      if (sc <= bestS || !insideWalls(x, y, size) || !canPlace(1, type, x, y)) continue;
      best = { x, y, score: sc, gap: aiGapNow }; bestS = sc;
    }
    return best;
  };
  const best = look();
  // a crowded base (Large: about 1 spot in 100 has the full lane round it): it looks with the tighter lane too, as aiPlace does, and takes
  // that spot when it's clearly deeper (a full-lane spot can be all that's left by an entrance)
  aiGapNow = AI_GAP_TIGHT;
  let tight; try { tight = look(); } finally { aiGapNow = AI_GAP; }
  return tight && (!best || tight.score > best.score + 150) ? tight : best;
}
function aiPlaceDeep(type) {
  const best = aiDeepSpot(type);
  if (!best) return false;
  aiGapNow = best.gap;   // (placed with the lane it was found with)
  try { return placeBuilding(1, type, best.x, best.y); } finally { aiGapNow = AI_GAP; }
}
function aiPlace(hq, type) {
  if (game.credits[1] < COST[type]) return false;
  if (AI_DEEP.includes(type) && aiPlaceDeep(type)) return true;
  const bases = buildAreaSources(1);
  const inside = !!aiInside(), most = inside ? 200 : 90;   // (with walls it looks harder for room inside them, v5.73)
  for (let tries = 0; tries < most; tries++) {
    const src = tries < 30 ? hq : bases[Math.floor(Math.random() * bases.length)].b;
    const toward = Math.atan2(H / 2 - src.y, W / 2 - src.x);
    const a = toward + (Math.random() - 0.5) * (tries < 60 ? 2.6 : 6.2), d = src.size / 2 + 60 + Math.random() * 200;
    const x = src.x + Math.cos(a) * d, y = src.y + Math.sin(a) * d;
    if (tries < most - 20 && !insideWalls(x, y, STATS[type].size)) continue;   // inside its walls first (v5.73)
    if (placeBuilding(1, type, x, y)) return true;
  }
  // no room with a full lane round it: one more go with a tighter lane before it gives up for a while (v5.73)
  aiGapNow = AI_GAP_TIGHT;
  try {
    for (let tries = 0; tries < 60; tries++) {
      const src = tries < 20 ? hq : bases[Math.floor(Math.random() * bases.length)].b, a = Math.random() * 6.3, d = src.size / 2 + 60 + Math.random() * 200;
      const x = src.x + Math.cos(a) * d, y = src.y + Math.sin(a) * d;
      if (tries < 45 && !insideWalls(x, y, STATS[type].size)) continue;
      if (placeBuilding(1, type, x, y)) return true;
    }
  } finally { aiGapNow = AI_GAP; }
  game.ai.cantPlace = game.ai.cantPlace || {};
  game.ai.cantPlace[type] = game.time;   // no room right now: don't keep saving for it
  return false;
}
const aiBlocked = type => game.ai.cantPlace && game.time - (game.ai.cantPlace[type] || -1e9) < 40;

// pick a spot the computer hasn't explored yet (far from its own HQ when scouting for you)
function aiExploreSpot(fromX, fromY, preferFar) {
  const hq = hqOf(1), f = fog[1];
  let best = null, bestScore = -Infinity;
  for (let tries = 0; tries < 40; tries++) {
    const i = Math.floor(Math.random() * f.exp.length);
    if (f.exp[i]) continue;
    const x = (i % COLS) * CELL + CELL / 2, y = Math.floor(i / COLS) * CELL + CELL / 2;
    // only open ground a vehicle can get its body into: not hard against the map edge or tucked into a pocket of rock
    if (x < 60 || y < 60 || x > W - 60 || y > H - 60 || [[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]].some(([dx, dy]) => !walkable(terrainAt(x + dx, y + dy), true))) continue;
    const score = preferFar && hq ? Math.hypot(x - hq.x, y - hq.y) : -Math.hypot(x - fromX, y - fromY);
    if (score > bestScore) { bestScore = score; best = { x, y }; }
  }
  return best;
}

// where its army gathers: a little way out from the HQ toward the middle of the map
// The choke point on the way into a base: walk the route from the HQ towards the enemy and find the narrowest
// gap (between rocks, river and map edge) a few hundred pixels out. Worked out once per base.
const chokeCache = {};
// narrowest gap on a route from the HQ towards (tx, ty), a few hundred pixels out from the HQ
function chokeOnRoute(hq, tx, ty) {
  const path = findPath(hq.x, hq.y, tx, ty, false, -1, true);
  if (!path) return null;
  const blocked = (x, y) => x < 10 || y < 10 || x > W - 10 || y > H - 10 || (() => { const t = terrainAt(x, y); return t === T.ROCK || t === T.WATER || t === T.CLIFF; })();
  let best = null, ax = hq.x, ay = hq.y;
  for (const pt of path) {
    const sl = Math.hypot(pt.x - ax, pt.y - ay), ux = (pt.x - ax) / (sl || 1), uy = (pt.y - ay) / (sl || 1);
    for (let d = 0; d < sl; d += 12) {
      const x = ax + ux * d, y = ay + uy * d, fromHq = Math.hypot(x - hq.x, y - hq.y);
      if (fromHq < 260 || fromHq > 700) continue;   // out past the buildings, where the rocks close in
      // the narrowest line through this spot that runs from blocked ground to blocked ground (any angle)
      let bw = null;
      for (let k = 0; k < 18; k++) {
        const th = k * Math.PI / 18, cx = Math.cos(th), cy = Math.sin(th);
        let l = 0, r = 0;
        while (l < 420 && !blocked(x - cx * (l + 8), y - cy * (l + 8))) l += 8;
        if (l >= 420) continue;
        while (r < 420 && !blocked(x + cx * (r + 8), y + cy * (r + 8))) r += 8;
        if (r >= 420 || l + r > 560) continue;
        if (!bw || l + r < bw.l + bw.r) bw = { l, r, cx, cy };
      }
      if (!bw) continue;   // open ground: not a gap
      const { l, r, cx, cy } = bw;
      if (!planGapWall({ ax: x - cx * (l + 4), ay: y - cy * (l + 4), bx: x + cx * (r + 4), by: y + cy * (r + 4) })) continue;   // trees or ore in the way: can't wall it
      const width = l + r + fromHq * 0.15;   // slight preference for gaps closer to home
      if (!best || width < best.width) best = { width, x: x + cx * (r - l) / 2, y: y + cy * (r - l) / 2, ux, uy, gap: l + r,
        ax: x - cx * (l + 4), ay: y - cy * (l + 4), bx: x + cx * (r + 4), by: y + cy * (r + 4) };   // centre of the gap and its two rocky ends
    }
    ax = pt.x; ay = pt.y;
  }
  return best;
}
// The ways into a base: the gaps in the rocks (or between rocks, river and map edge) that attackers come through.
// One route is straight from the enemy HQ (the main entrance); others come from each bridge on this side of the river.
function findEntrances(team) {
  const hq = hqOf(team);
  if (!hq) return [];
  const key = team + ':' + hq.id;
  if (chokeCache[key]) return chokeCache[key];
  const foe = hqOf(1 - team) || { x: W - START[team].x, y: H - START[team].y };
  const targets = [foe];
  for (let r = 0; r < TROWS; r += 2) for (let c = 0; c < TCOLS; c += 2) {
    const x = c * TC + TC / 2, y = r * TC + TC / 2;
    if (terrainAt(x, y) !== T.BRIDGE) continue;
    if (targets.some(t => t.bridge && Math.hypot(t.x - x, t.y - y) < 200)) continue;
    targets.push({ x, y, bridge: true });
  }
  // For each route in: find its gap, pretend that gap is sealed, and look again. Attackers walk round a wall,
  // so this keeps going until there's no way in left (or no more narrow gaps), finding the side ways in too.
  const out = [];
  P.block = new Set();
  const seal = ch => { const L = Math.hypot(ch.bx - ch.ax, ch.by - ch.ay);
    for (let d = 0; d <= L; d += 6) { const c = Math.floor((ch.ax + (ch.bx - ch.ax) * d / L) / TC), r = Math.floor((ch.ay + (ch.by - ch.ay) * d / L) / TC);
      for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) P.block.add((r + dr) * TCOLS + c + dc); } };
  try {
    for (const t of targets) for (let k = 0; k < 4; k++) {
      const ch = chokeOnRoute(hq, t.x, t.y);
      if (!ch) break;
      seal(ch);
      if (!out.some(o => Math.hypot(o.x - ch.x, o.y - ch.y) < 160)) out.push(ch);
    }
  } finally { P.block = null; }
  return (chokeCache[key] = out.slice(0, 4));
}
const findChoke = team => findEntrances(team)[0] || null;

// A wall that seals a gap from one rocky end to the other, with a gate in the middle. The wall is a 4-connected
// staircase of tiles (nothing slips through diagonally) and the gate always sits on a straight 3-tile stretch,
// lined up with the wall, so it works however the gap is angled.
function line4(c0, r0, c1, r1) {
  const out = [[c0, r0]], dc = Math.sign(c1 - c0), dr = Math.sign(r1 - r0), nc = Math.abs(c1 - c0), nr = Math.abs(r1 - r0);
  let c = c0, r = r0, ec = 0, er = 0;
  while (c !== c1 || r !== r1) {
    if (r === r1 || (c !== c1 && (ec + 0.5) * nr < (er + 0.5) * nc)) { c += dc; ec++; } else { r += dr; er++; }
    out.push([c, r]);
  }
  return out;
}
function planGapWall(ch) {
  let a = [Math.floor(ch.ax / TC), Math.floor(ch.ay / TC)], b = [Math.floor(ch.bx / TC), Math.floor(ch.by / TC)];
  const horiz = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]);
  if (horiz ? a[0] > b[0] : a[1] > b[1]) [a, b] = [b, a];   // a is left (or top) end
  const m = [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
  const g1 = horiz ? [m[0] - 1, m[1]] : [m[0], m[1] - 1], g2 = m, g3 = horiz ? [m[0] + 1, m[1]] : [m[0], m[1] + 1];   // the gate's three tiles, in a line along the wall
  const cells = [...line4(a[0], a[1], g1[0], g1[1]), g2, ...line4(g3[0], g3[1], b[0], b[1])];
  const blockedT = ([c, r]) => { const t = terrainAt(c * TC + TC / 2, r * TC + TC / 2); return t === T.ROCK || t === T.WATER || t === T.CLIFF; };
  const isGate = ([c, r]) => [g1, g2, g3].some(g => g[0] === c && g[1] === r);
  const wallCells = cells.filter(t => !blockedT(t) && !isGate(t));
  // every piece must be buildable: open grass (no trees) and clear of ore
  const okCell = ([c, r]) => { const x = c * TC + TC / 2, y = r * TC + TC / 2;
    return terrainAt(x, y) === T.GRASS && !game.ore.some(o => Math.abs(o.x - x) < TC / 2 + 10 && Math.abs(o.y - y) < TC / 2 + 10); };
  if (!wallCells.every(okCell) || !okCell(g1) || !okCell(g2) || !okCell(g3) || wallCells.length < 2) return null;
  const gate = { x: g2[0] * TC + TC / 2, y: g2[1] * TC + TC / 2, vertical: !horiz };
  return { tiles: wallCells.map(([c, r]) => ({ x: c * TC + TC / 2, y: r * TC + TC / 2 })), gate };
}
// where to put guard towers for a gap: just behind the wall, near each rocky end
function gapTowerSpots(ch) {
  const out = [];
  for (const end of [[ch.ax, ch.ay], [ch.bx, ch.by]]) {
    const ex = end[0] + (ch.x - end[0]) * 0.3 - ch.ux * 75, ey = end[1] + (ch.y - end[1]) * 0.3 - ch.uy * 75;   // far enough back to leave room for the wall
    out.push({ x: ex, y: ey });
  }
  return out;
}

function aiRally(hq) {
  const ch = findChoke(1);
  if (ch) {   // wait just inside the choke point, on the home side
    const x = ch.x - ch.ux * 40, y = ch.y - ch.uy * 40;
    if (bldDirty) rebuildBuildingGrid();
    P.team = 1; P.breakable = false;
    const t = nearestPassable(Math.floor(x / TC), Math.floor(y / TC), false);
    if (t) return { x: t[0] * TC + TC / 2, y: t[1] * TC + TC / 2 };
  }
  const a = Math.atan2(H / 2 - hq.y, W / 2 - hq.x);
  const x = hq.x + Math.cos(a) * 190, y = hq.y + Math.sin(a) * 190;
  if (bldDirty) rebuildBuildingGrid();
  P.team = 1; P.breakable = false;
  const t = nearestPassable(Math.floor(x / TC), Math.floor(y / TC), false);
  return t ? { x: t[0] * TC + TC / 2, y: t[1] * TC + TC / 2 } : { x, y };
}

// Where the units waiting for the next wave stand (v5.83, your call: they stood in one clump at the rally point):
// spread in small groups over every way into the base (just inside and just outside), its own side of the bridge to
// the middle island, and up to two forests near the base (infantry only). Normal and Hard; Easy keeps the one rally point.
function aiWaitSpots(hq) {
  const ai = game.ai;
  if (ai.waitSpots && ai.waitSpots.hq === hq.id && game.time - ai.waitSpots.at < 90) return ai.waitSpots.list;
  const list = [], ents = findEntrances(1);
  const add = (x, y, veh, kind) => {
    if (x < 40 || y < 40 || x > W - 40 || y > H - 40) return;
    const want = kind === 'forest' ? T.FOREST : T.GRASS;   // (vehicles can't stand in the trees: their spots are open ground)
    if (terrainAt(x, y) !== want || (want === T.GRASS && game.ents.some(b => isBuilding(b) && Math.abs(b.x - x) < b.size / 2 + 20 && Math.abs(b.y - y) < b.size / 2 + 20))) {
      let best = null;
      for (let r = 12; r <= 72 && !best; r += 12) for (let a = 0; a < 6.28 && !best; a += 0.5) {
        const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
        if (terrainAt(nx, ny) === want && !game.ents.some(b => isBuilding(b) && Math.abs(b.x - nx) < b.size / 2 + 20 && Math.abs(b.y - ny) < b.size / 2 + 20)) best = [nx, ny];
      }
      if (!best) return; x = best[0]; y = best[1];
    }
    if (list.some(o => Math.hypot(o.x - x, o.y - y) < 110)) return;
    list.push({ x, y, veh, kind });
  };
  for (const ch of ents) { add(ch.x - ch.ux * 90, ch.y - ch.uy * 90, true, 'inside'); add(ch.x + ch.ux * 130, ch.y + ch.uy * 130, true, 'outside'); }
  if (!MAP.solo) {   // the bridge to the middle island, on its own bank (your addition)
    const side = Math.sign(hq.x - riverX(hq.y)) || 1;
    const b = BRIDGES.find(b => Math.abs(b.y - H / 2) < 5 && Math.sign(b.x - ISLAND.x) === side);
    if (b) add(b.x + side * (b.hw + 80), b.y, true, 'bridge');
  }
  const foe = hqOf(0) || START[0], posts = ai.forestPosts || [], cands = [];
  for (let r = 1; r < TROWS - 1; r += 2) for (let c = 1; c < TCOLS - 1; c += 2) {
    if (terrain[r * TCOLS + c] !== T.FOREST) continue;
    let n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (terrain[(r + dr) * TCOLS + c + dc] === T.FOREST) n++;
    if (n < 7) continue;
    const x = c * TC + TC / 2, y = r * TC + TC / 2, dh = Math.hypot(x - hq.x, y - hq.y);
    if (dh < 250 || dh > 900 || dh > Math.hypot(x - foe.x, y - foe.y) || posts.some(q => Math.hypot(q.x - x, q.y - y) < 200)) continue;
    const de = ents.length ? Math.min(...ents.map(ch => Math.hypot(ch.x - x, ch.y - y))) : dh;
    cands.push({ x, y, score: de + dh * 0.3 });   // near the ways in
  }
  cands.sort((a, b) => a.score - b.score);
  let nf = 0; for (const c of cands) { if (nf >= 2) break; const before = list.length; if (list.every(o => o.kind !== 'forest' || Math.hypot(o.x - c.x, o.y - c.y) > 220)) add(c.x, c.y, false, 'forest'); if (list.length > before) nf++; }
  ai.waitSpots = { hq: hq.id, at: game.time, list };
  return list;
}
const waitSpotOf = u => { const w = game.ai.waitSpots; return w && u.wait !== undefined && w.list[u.wait] ? w.list[u.wait] : null; };

// a straight wall across the approach to its base, with a gate in the middle (Normal and Hard)
function aiWallPlan(hq) {
  const a = Math.atan2(H / 2 - hq.y, W / 2 - hq.x), R = 330;
  const cx = hq.x + Math.cos(a) * R, cy = hq.y + Math.sin(a) * R;
  const vertical = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a));   // facing mostly sideways → wall runs up/down
  const tiles = [], gateAt = { x: Math.floor(cx / TC) * TC + TC / 2, y: Math.floor(cy / TC) * TC + TC / 2 };
  for (let k = -7; k <= 7; k++) {
    if (Math.abs(k) <= 1) continue;   // the gate's three tiles
    const x = vertical ? gateAt.x : gateAt.x + k * TC, y = vertical ? gateAt.y + k * TC : gateAt.y;
    tiles.push({ x, y });
  }
  return { tiles, gate: { ...gateAt, vertical } };
}

// Engineer raid: pick one of your buildings it knows about (not the HQ), then sneak round the edge of the map to it and capture it
// what an attack wave heads for
function aiWaveTarget(from, targets, focus) {
  const pref = focus === 'defences' ? ['mg', 'cannon', 'missile', 'laser', 'sam', 'gate', 'refinery', 'extractor'] : focus === 'economy' ? ['refinery', 'extractor', 'power'] : [];
  for (const kind of pref) {
    let best = null, bd = Infinity;
    for (const t of targets) if (t.type === kind) { const d = Math.hypot(t.x - from.x, t.y - from.y); if (d < bd) { bd = d; best = t; } }
    if (best) return best;
  }
  let best = null, bd = Infinity;
  for (const t of targets) { const d = Math.hypot(t.x - from.x, t.y - from.y); if (d < bd) { bd = d; best = t; } }
  return best;
}

function aiRaidPlan(en) {
  const prize = { refinery: 5, factory: 5, tech: 6, power: 3, barracks: 4 };
  let best = null, bestS = -1;
  for (const [id] of game.ai.known) {
    const b = byId(id);
    if (!b || b.team !== 0 || !canCapture(b) || b.type === 'hq') continue;   // HQs can be captured, but raids don't set out to steal one
    const hqA = hqOf(1);
    if (b.ruin && hqA && (b.x - W / 2) * (hqA.x - W / 2) < 0) continue;   // your ruined base is yours to keep: it only fights over its own
    if (b.type === 'derrick' && diff().ownHalf && hqA && (b.x - W / 2) * (hqA.x - W / 2) < 0) continue;   // (Easy/Normal: villages on your half are yours, v5.76)
    if (b.type === 'derrick' && game.time - ((game.ai.derrickLostAt || {})[b.id] || -999) < 60) continue;   // a Derrick it just lost: leave it for now
    const sc = (prize[b.type] || 1) + Math.random() * 2;
    if (sc > bestS) { bestS = sc; best = b; }
  }
  if (!best) return null;
  // the long way round: out to a far corner first, then along the edge towards the target
  const home = hqOf(1) || best;
  const corners = [{ x: 90, y: 90 }, { x: W - 90, y: 90 }, { x: 90, y: H - 90 }, { x: W - 90, y: H - 90 }]
    .filter(k => Math.hypot(k.x - best.x, k.y - best.y) > 500 && Math.hypot(k.x - home.x, k.y - home.y) > 500);   // corners away from both bases
  const c = corners.length ? corners[Math.floor(Math.random() * corners.length)] : { x: W / 2, y: H / 2 };
  const mid = { x: c.x < W / 2 ? 90 : W - 90, y: best.y };
  const along = { x: best.x, y: c.y < H / 2 ? 90 : H - 90 };
  return { target: best.id, way: [c, Math.abs(best.x - c.x) > Math.abs(best.y - c.y) ? along : mid], step: 0 };
}
function aiRunRaid(en) {
  const r = en.raid;
  if (!r) return;
  const t = byId(r.target);
  if (!t || t.team !== 0) {   // gone or already ours: pick another, or give up and go home
    en.raid = aiRaidPlan(en);
    if (!en.raid) en.order = null;
    return;
  }
  if (en.order && en.order.type === 'capture') return;
  if (r.step < r.way.length) {
    if (!en.order) {
      const w = r.way[r.step];
      if (r.step > 0 && Math.hypot(en.x - w.x, en.y - w.y) < 60) { r.step++; return; }
      if (en.reached === r.step) { r.step++; en.reached = null; return; }
      en.order = { type: 'move', x: w.x, y: w.y };
      en.reached = r.step;
    }
    return;
  }
  en.order = { type: 'capture', target: t.id };
}

// When a building is under attack, every combat unit of the same side within reach drops what it's doing
// (unless it's already fighting, or you've just given it a move order) and goes after the attacker.
function defendBuildings() {
  game.defendT = (game.defendT || 0) - 1;
  if (game.defendT > 0) return;
  game.defendT = 5;   // every quarter of a second
  const alarms = [];
  for (const b of game.ents) {
    if (!isBuilding(b) || b.team === NEUTRAL || !b.hitAt || game.time - b.hitAt > 2) continue;
    if (aiSide(b.team) && !inBaseArea(b)) continue;   // (the computer's turrets, SAM Sites and buildings out past its base area fend for themselves, v6.14)
    const foe = byId(b.hitBy);
    if (foe && foe.hp > 0 && foe.team !== b.team) alarms.push({ b, foe, hit: true });
  }
  // (v5.94, your call) the computer's Extractors under fire raise the alarm too: its units come to drive off the raiders (it lost 32 of 34 in one game)
  for (const x of game.ents) {
    if (x.type !== 'extractor' || !aiSide(x.team) || !x.hitAt || game.time - x.hitAt > 2) continue;
    const foe = byId(x.hitBy);
    if (foe && foe.hp > 0 && foe.team !== x.team && foe.team !== NEUTRAL) alarms.push({ b: x, foe, hit: true, field: true });
  }
  // enemy fighters walking into your base (close to one of your buildings) raise the alarm too, before they start shooting
  for (const foe of game.ents) {
    if (!isCombat(foe) || alarms.some(a => a.foe === foe)) continue;
    const b = game.ents.find(b => isBuilding(b) && b.team !== foe.team && b.team !== NEUTRAL && !isWallType(b.type) && b.built && Math.hypot(b.x - foe.x, b.y - foe.y) < 250 && (!aiSide(b.team) || inBaseArea(b)));
    if (b && visibleAt(foe.x, foe.y, b.team) && !hiddenFrom(foe, b.team) && clearShot(b.x, b.y, foe.x, foe.y)) alarms.push({ b, foe });   // (not from behind a mountain or cliff, v5.93: your report, Legion 2)
  }
  for (const { b, foe, hit, field } of alarms) {
    for (const u of game.ents) {
      // anyone busy within 300 comes; units standing idle within 500
      const d = Math.hypot(u.x - b.x, u.y - b.y);
      if (u.team !== b.team || !isCombat(u) || u.air || !canHit(u, foe) || d > (u.order || u.role === 'wave' ? 300 : field ? 800 : 500)) continue;   // (an Extractor out in the fields: idle units come from further, v5.94)   // (was 450 / 1000: units ran too far to help)
      if ((u.role === 'hill' || u.role === 'garrison' || u.role === 'outpost' || u.role === 'forest' || u.role === 'fieldguard') && d > 300) continue;
      if (u.role === 'heal' && u.hp < u.maxHp * 0.35) continue;   // (off to the Medbay nearly dead: let it go, v5.78)
      if (u.cliffAt) continue;   // (v6.14, your call) posted on the plateau (Legion 4): it stays up there and fights only what comes in range, never chasing down off it
      if (!u.order && holdsGround(u) && d > rangeOf(u) + 60) continue;   // snipers and units on high ground stay put unless the fight is right there   // they hold their post unless the fight is right there
      const o = u.order;
      if (o && o.type === 'man') continue;   // on the way to man a Turret: that's the best help it can give
      if (o && o.type === 'attack' && byId(o.target) && byId(o.target).hp > 0 && !isBuilding(byId(o.target))) continue;   // already fighting a unit
      if (o && o.type === 'move' && u.team === 0 && game.time - (o.given || 0) < 3) continue;   // you only just told it where to go
      if (u.role === 'wave' && Math.hypot(u.x - b.x, u.y - b.y) > 300) continue;
      if (!clearShot(u.x, u.y, foe.x, foe.y) && (!hit || u.order)) continue;   // (v5.93, your report: units can't see through rock; one with no line to the enemy only comes when a building is actually being hit, and only if it's idle)
      u.order = visibleAt(foe.x, foe.y, u.team) ? { type: 'attack', target: foe.id, defend: true } : { type: 'attackmove', x: foe.x, y: foe.y };   // (defend: it fights whatever it meets on the way, v5.78)
      u.passive = false;
    }
  }
}

// Restarting a dead economy (v5.88, your call): a computer with no Extractors and not enough money left for one sells buildings
// until it can buy one: an Extractor at its War Factory if it has a finished Refinery and War Factory, otherwise a Refinery (which
// comes with a free one). One spare Refinery goes first (it keeps the one with the most ore by it); then the cheapest building that
// covers what's missing (or the dearest, if none does), keeping its turrets, then its last Barracks, then its last War Factory till last.
// While it restarts, everything else it's building or training waits (b.hold) so the money goes to the Extractor.
const RESTART_THINK = 0.5, RESTART_SELL_GAP = 2;
function aiRestartEconomy(dt) {
  const ai = game.ai, hq = hqOf(1);
  if (!ai || !hq || (game.mission && game.mission.id !== 'legion4')) return;   // (on in Legion 4 since v6.12, your call: its Ashen went broke for good once their Extractors were lost)
  ai.restartT = (ai.restartT || 0) - dt;
  if (ai.restartT > 0) return;
  ai.restartT = RESTART_THINK;
  const mine = game.ents.filter(e => e.team === 1 && e.hp > 0);
  if (mine.some(e => e.type === 'extractor')) {   // running (again): lift any holds
    ai.hadExtractor = true;
    if (ai.restart) { ai.restart = null; for (const b of mine) b.hold = false; }
    return;
  }
  if (!ai.hadExtractor) return;   // (still getting going at the start: not a restart)
  const refs = mine.filter(e => e.type === 'refinery' && !e.ruin), built = refs.filter(r => r.built);
  const factories = mine.filter(e => e.type === 'factory' && e.built && !e.ruin && ruinWorks(e));
  const viaFactory = built.length > 0 && factories.length > 0 && unlocked(1, 'extractor');
  const oreBy = r => game.ore.reduce((n, o) => n + (o.amount > 0 && Math.hypot(o.x - r.x, o.y - r.y) < 700 ? o.amount : 0), 0);
  let keepRef = null, f = null, need;
  if (viaFactory) {
    keepRef = built.reduce((a, b) => oreBy(b) > oreBy(a) ? b : a);
    f = factories.find(x => x.qTypes[0] === 'extractor') || factories.find(x => x.qTypes.includes('extractor')) || factories[0];
    need = COST.extractor - (f.qTypes[0] === 'extractor' ? f.qPaid || 0 : 0);
  } else {
    keepRef = refs.filter(r => !r.built).sort((a, b) => b.progress - a.progress)[0] || null;   // one going up already: finish that
    need = keepRef ? keepRef.payFor * (1 - keepRef.progress) : COST.refinery;
  }
  if (!ai.restart) {
    if (game.credits[1] >= need) return;   // the money's there: the usual plan buys it
    ai.restart = { since: game.time, lastSell: -99 };
  }
  // the Extractor goes to the front of its War Factory's queue (whatever was training there gets its money back)
  if (viaFactory && f.qTypes[0] !== 'extractor') {
    const i = f.qTypes.indexOf('extractor');
    if (i >= 0) f.qTypes.splice(i, 1); else if (f.queue >= STATS.factory.maxQueue) f.qTypes.pop(); else f.queue++;
    game.credits[1] += f.qPaid || 0;
    f.qTypes.unshift('extractor'); f.trainT = 0; f.qPaid = 0;
  }
  // everything else waits
  for (const b of mine) if (isBuilding(b)) b.hold = b !== f && b !== keepRef && (!b.built || b.queue > 0);
  // no Refinery going up: put one down once it can
  if (!viaFactory && !keepRef && canStartBuilding(1) && game.credits[1] >= COST.refinery && aiPlaceRefinery(hq)) return;
  const short = need - game.credits[1];
  if (short <= 0 || game.time - ai.restart.lastSell < RESTART_SELL_GAP) return;
  const lastOf = t => mine.filter(e => e.type === t && !e.ruin).length <= 1;
  const spare = mine.filter(b => canSell(b) && b !== keepRef && b !== f && !isWallType(b.type));
  const tiers = [
    !viaFactory && !keepRef && !canStartBuilding(1) ? spare.filter(b => !b.built && countsAsConstruction(b.type)) : [],   // something half-built is in the way of a new Refinery
    refs.length > 1 && !(ai.restart.sold || []).includes('refinery') ? spare.filter(b => b.type === 'refinery') : [],       // a spare Refinery first (your call; one, then the rest as below)
    spare.filter(b => !isTurretType(b.type) && b.type !== 'sam' && !((b.type === 'barracks' || b.type === 'factory') && lastOf(b.type))),
    spare.filter(b => isTurretType(b.type) || b.type === 'sam'),
    spare.filter(b => b.type !== 'factory'),   // its last Barracks
    spare,                                     // and last of all its last War Factory (Extractors are bought there)
  ];
  const pool = tiers.find(t => t.length);
  if (!pool) return;   // nothing left to sell: wait for an Oil Derrick's money
  const covers = pool.filter(b => sellValue(b) >= short).sort((a, b) => sellValue(a) - sellValue(b));
  const pick = covers[0] || pool.reduce((a, b) => sellValue(b) > sellValue(a) ? b : a);
  if (sellBuilding(pick)) { ai.restart.lastSell = game.time; ai.restart.sold = (ai.restart.sold || []).concat(pick.type); }
}

// The computer plans with what it has left after what it still owes (v5.86): during its turn its money reads that much lower,
// and each thing it starts takes its price off at once, so it never starts more than it can pay for. Afterwards it's put back.
let aiBudget = null;
function aiCommit(team, n) { if (aiBudget && aiBudget.team === team) { game.credits[team] -= n; aiBudget.n += n; } }
function runAI(dt) {
  aiRestartEconomy(dt);
  const owed = game.ai && game.ai.restart ? game.credits[1] : owedBy(1);   // (restarting its economy, v5.88: every dollar is for the Extractor, so its usual plan sees none, walls and gates included)
  game.credits[1] -= owed; aiBudget = { team: 1, n: 0 };
  try { runAIInner(dt); } finally { game.credits[1] += owed + aiBudget.n; aiBudget = null; }
}
function runAIInner(dt) {
  const ai = game.ai;
  ai.timer -= dt;
  if (ai.timer > 0) return;
  ai.timer = diff().think;
  const D = diff();

  const mine = game.ents.filter(e => e.team === 1);
  const of = t => mine.filter(e => e.type === t && !e.ruin);   // (a captured ruin is a bonus: it doesn't stand in for the buildings it makes at home)
  const settler = of('settler')[0], hq = of('hq')[0];
  const barracks = of('barracks'), refineries = of('refinery'), extractors = of('extractor');
  const army = mine.filter(e => isCombat(e) && !e.air && !e.mission);   // soldiers, buggies and tanks (its helicopters fly their own raids: aiHelis; a mission's posted troops are the mission's)
  const cash = game.credits[1];
  // its Rocket Soldiers gang up on your Heavy Tanks: each one within 350 of a Heavy Tank it can see goes for the nearest (v5.50)
  const yourHeavies = game.ents.filter(v => v.team === 0 && v.type === 'heavy' && v.hp > 0 && visibleAt(v.x, v.y, 1));
  if (yourHeavies.length) for (const r of army) {
    if (r.type !== 'rocket' || r.role === 'heal' || AI_ERRANDS.includes(r.role) || (r.order && r.order.type === 'man')) continue;
    const cur = r.order && r.order.type === 'attack' ? byId(r.order.target) : null;
    if (cur && cur.type === 'heavy' && cur.hp > 0) continue;
    const h = yourHeavies.reduce((b, v) => Math.hypot(v.x - r.x, v.y - r.y) < Math.hypot(b.x - r.x, b.y - r.y) ? v : b);
    if (Math.hypot(h.x - r.x, h.y - r.y) < 350) r.order = { type: 'attack', target: h.id, resume: r.order && r.order.type !== 'attack' ? r.order : (r.order && r.order.resume) || null };
  }

  // remember any of your buildings it has seen; forget ones it sees are gone
  for (const e of game.ents) if (e.team === 0 && isBuilding(e) && !isWallType(e.type) && visibleAt(e.x, e.y, 1)) ai.known.set(e.id, { x: e.x, y: e.y, type: e.type });
  for (const [id, k] of ai.known) if (!byId(id) && visibleAt(k.x, k.y, 1)) ai.known.delete(id);

  if (settler && !hq && game.time >= (game.aiDeployAt || 0)) deploy(settler);   // (waits while your Settler lands, v5.58)
  if (!hq) return;

  // ---- base building (army comes first: extras only once it has a decent force) ----
  ai.waveSize = ai.waveSize || D.attackAt;
  // After each wave goes out it spends ~45s investing (refinery, towers, walls) before saving for the next wave.
  // how far along its building plan is: by waves sent, or on Normal and Hard by time too (as if it had sent its first wave after 5 minutes and its second after 8),
  // so waiting to gather a full wave doesn't hold up its War Factory, Radar, Medbay, walls and second Refinery
  const sent = Math.max(ai.wavesSent || 0, D.walls ? (game.time > 480 ? 2 : game.time > 300 ? 1 : 0) : 0);
  // its defences (v5.64: turrets built by its Engineers; the first ones guard its entrances, like its Guard Towers used to)
  const defs = game.ents.filter(e => e.team === 1 && (isTurretType(e.type) || (e.type === 'engineer' && e.turretAt)));
  const entranceDefs = defs.filter(e => isTurretType(e.type) ? e.entrance : e.turretAt.entrance).length;
  const wantTowers = sent === 0 ? (D.towers && barracks.some(b => b.built) && extractors.length >= 3 && game.time > 150 ? 1 : 0) : sent === 1 ? Math.min(1, D.towers) : D.towers;   // first tower early, at the choke point
  const haveKind = k => defs.filter(d => (isTurretType(d.type) ? d.type : d.turretAt.kind) === k).length;
  // (v5.79) on top of those: a Laser Turret once its Reactor is up, and the Legion a Missile Turret at home once it has a Radar (a second once it has seen a Veil: its motion sensors find them)
  const wantLaser = D.reactor && unlocked(1, 'laser') ? 1 : 0, wantMissile = allowed(1, 'missile') && unlocked(1, 'missile') && game.time > 300 ? (ai.seenVeil ? 2 : 1) : 0;
  const techDefs = Math.max(wantLaser, haveKind('laser')) + Math.max(wantMissile, haveKind('missile'));
  const extraDefs = (game.time > 300 ? (D.turrets || 0) : 0) + techDefs, entranceNext = entranceDefs < wantTowers;
  const nextKind = aiTurretKind(D, defs, entranceNext), turretNeed = defs.length < wantTowers + extraDefs && unlocked(1, nextKind);   // (none it can't build yet, v5.74)
  // Hard puts down a second refinery straight away (after a minute); everyone builds the rest once its economy and first wave are going
  const reqRefineries = !D.factory ? D.refineries : extractors.length >= 3 && sent >= 1 ? D.refineries : D.earlyRefinery && game.time > 60 ? 2 : 1;   // (Easy has no War Factory to buy Extractors at, so it builds its Refineries for their free ones, v5.55)
  // the build phase lasts until this stage's extras are built (or 90s, so it never stalls)
  const wantFactory = D.factory && game.time >= (D.factoryAt || 0) && (sent >= 1 || !of('factory').length) && of('factory').length < (sent >= 3 && of('factory').some(f => f.built) ? (D.factories || 1) : 1) && unlocked(1, 'factory') && !aiBlocked('factory');   // (Hard adds a second one after 3 waves; Normal starts its first no earlier than 2:30, v5.61)
  // Normal (which waits until 2:30 to start its War Factory) saves for its first one even in a build phase or with a wave due, and builds nothing cheaper
  // in front of it: that War Factory is its economy, as Extractors are bought there (v5.61)
  const firstFactory = !!D.factoryAt && wantFactory && !of('factory').length;
  // (and on every level, its first War Factory is still saved for when an attack is due and it's short of troops: without it, a computer stuck on one Extractor could never get out, v5.64)
  const wantTech = (D.heavyTanks || D.techUnits) && (sent >= 2 || (D.reactorAt && game.time >= D.reactorAt - 120)) && of('factory').some(f => f.built) && !of('tech').length && unlocked(1, 'tech') && !aiBlocked('tech');
  const reactorDue = D.reactor && game.time >= (D.reactorAt || 0), satelliteDue = D.reactor && game.time >= (D.satelliteAt || 0);   // (v5.79: by time as well as by waves sent: its waves often go out slower than planned, and it never got there)
  const wantReactor = D.reactor && (sent >= 2 && !D.reactorAt || reactorDue) && !of('reactor').length && unlocked(1, 'reactor') && !aiBlocked('reactor');   // Hard (v5.67): its Heavy Tanks and Lasers need one
  const wantSatellite = D.reactor && (sent >= 3 && !D.satelliteAt || satelliteDue) && of('reactor').some(r => r.built) && !of('satellite').length && unlocked(1, 'satellite') && !aiBlocked('satellite');   // Hard: for its Napalm Strike
  const wantRadar = D.walls && (sent >= 1 || (D.sams && ai.seenAir)) && !of('radar').length && unlocked(1, 'radar') && !aiBlocked('radar');   // (sooner once it has seen your aircraft: its SAM Sites need one, v5.67)   // Normal and Hard
  const wantMedbay = D.walls && sent >= 1 && of('factory').some(f => f.built) && !of('medbay').length && unlocked(1, 'medbay') && !aiBlocked('medbay');   // Normal and Hard: somewhere to patch up the wounded (v5.61: only once its War Factory is up)
  const wantPad = D.helis && sent >= 2 && of('factory').some(f => f.built) && of('helipad').length < aiHeliPads(D) && (game.ai.heliMode === 'wave' || !of('helipad').some(p => !padHeli(p)))   /* no second pad while one stands empty (except while it builds up a bigger wave) */ && unlocked(1, 'helipad') && !aiBlocked('helipad');   // 1 on Normal, 2 on Hard
  const wantSam = D.sams && ai.seenAir && of('sam').length < D.sams && unlocked(1, 'sam') && !aiBlocked('sam');
  const extrasDone = (refineries.length >= reqRefineries || aiBlocked('refinery')) && entranceDefs >= wantTowers && !wantFactory && !wantTech && !wantReactor && !wantSatellite;
  const building = game.time < (ai.buildUntil || 0) && !extrasDone;
  if (!canStartBuilding(1)) { /* a building is still going up: wait for it before starting the next (v5.70) */ }
  else if (refineries.length === 0) aiPlaceRefinery(hq);
  else if (barracks.length === 0) aiPlace(hq, 'barracks');
  else if (wantSam && cash >= COST.sam) aiPlaceSam(hq, refineries);   // your aircraft are about: a SAM Site first
  else if (D.sams && ai.seenAir && wantRadar && !of('sam').length && cash >= COST.radar) aiPlace(hq, 'radar');   // (no Radar yet for its SAM Site: that first, v5.67)
  else if (of('power').length < D.plants && cash >= COST.power) aiPlace(hq, 'power');
  else if (refineries.length < reqRefineries && cash >= COST.refinery && !aiBlocked('refinery')) aiPlaceRefinery(hq);
  else if (wantFactory && cash >= COST.factory) aiPlace(hq, 'factory');   // War Factory before any extra Barracks (v5.61: Hard used to build its 2nd and 3rd Barracks first)
  else if (barracks.length < D.barracks && cash >= 900) aiPlace(hq, 'barracks');
  else if (wantTech && cash >= COST.tech) aiPlace(hq, 'tech');
  else if (wantReactor && cash >= COST.reactor) aiPlace(hq, 'reactor');
  else if (wantSatellite && cash >= COST.satellite) aiPlace(hq, 'satellite');
  else if (wantMedbay && cash >= COST.medbay) aiPlace(hq, 'medbay');
  else if (wantRadar && !firstFactory && cash >= COST.radar + 150) aiPlace(hq, 'radar');
  else if (wantPad && cash >= COST.helipad + (D.heliSpare ?? AI_SPARE)) aiPlace(hq, 'helipad');   // helicopters are bought with spare money only (v5.49.2; Hard needs none to spare, v5.49.3)

  // expand toward fresh ore once the ore by its refineries is running out
  const expanding = aiExpand(hq, refineries, sent);

  // wall line + gate across the approach, a few pieces at a time
  if (D.walls && sent >= 1 && game.credits[1] >= ((ai.wallPlans || []).some(pl => pl.done) ? COST.wall + 20 : 200)) {   // (a finished wall with a piece knocked out: patched even when money is short, v5.78: your report, infantry walking through a gap)
    // every way into the base gets its own wall and gate (the main entrance first)
    if (!ai.wallPlans) { ai.wallPlans = aiWallPlans(hq); ai.gateTried = []; }
    let n = 0;
    for (let i = 0; i < ai.wallPlans.length; i++) {
      const plan = ai.wallPlans[i];
      const hasGate = of('gate').some(g => Math.hypot(g.x - plan.gate.x, g.y - plan.gate.y) < 30);
      if (!hasGate) {
        if (!aiWallQueued(plan.gate) && game.time - (ai.gateTried[i] || -99) > 20 && game.credits[1] >= COST.gate + 100) {   // (try again now and then if it didn't fit)
          ai.gateTried[i] = game.time;
          const g = snapGate(plan.gate.x, plan.gate.y, !!plan.gate.vertical);
          if (canPlaceWallPiece(1, 'gate', g.x, g.y, g.vertical)) aiWallJob({ kind: 'gate', x: g.x, y: g.y, vertical: g.vertical });
        }
        break;   // never wall itself in: each gate goes up before that wall's pieces, and one entrance at a time
      }
      let missing = 0;
      for (const t of plan.tiles) {
        if (game.ents.some(w => w.type === 'wall' && w.team === 1 && Math.abs(w.x - t.x) < 1 && Math.abs(w.y - t.y) < 1)) continue;
        if (game.time - ((ai.wallSkip || {})[t.x + ',' + t.y] ?? -999) < 60) continue;   // (its Engineer couldn't get to it a moment ago, v6.10)
        missing++;
        if (aiWallQueued(t)) { n++; continue; }
        if (n >= 3 || game.credits[1] < COST.wall + (plan.done ? 20 : 150)) continue;
        if (canPlaceWallPiece(1, 'wall', t.x, t.y) && aiWallJob({ kind: 'wall', x: t.x, y: t.y })) n++;
      }
      if (!missing) plan.done = true;   // (built all the way across once: from now on a gap is a repair)
      if (n >= 3) break;
    }
  }

  // ---- economy ----
  const wantExtractors = Math.min(D.extractors, refineries.filter(r => r.built).length * 3);
  const xFactories = of('factory').filter(f => f.built);   // Extractors are bought at the War Factory (v5.55), one at a time per factory
  const qx = xFactories.reduce((n, f) => n + f.qTypes.filter(t => t === 'extractor').length, 0);
  for (const f of xFactories) if (extractors.length + qx < wantExtractors && !f.qTypes.includes('extractor') && f.queue < STATS.factory.maxQueue && (extractors.length < 3 || game.time - (ai.extractorAt || -99) > 30) && produce(f, 'extractor')) { ai.extractorAt = game.time; break; }   // (replacing lost ones: one every 30 s at most, so the money goes into troops)
  for (const x of extractors) {   // idle extractors go to ore it knows about, or drive off to look for some
    if (x.order || autoHarvest(x)) continue;
    const spot = aiExploreSpot(x.x, x.y, false);
    if (spot) x.order = { type: 'move', x: spot.x, y: spot.y };
  }

  // ---- training ----
  const xWanted = xFactories.length && extractors.length + qx < wantExtractors;   // (no War Factory yet: nothing to save for)
  let reserve = xWanted ? COST.extractor : 0;
  const defended = army.length >= D.guard + 2;   // never stops training while its home is thin
  if (expanding && defended) reserve += expanding;   // saving for a stepping stone or a new refinery
  if (building && defended) {   // in a build phase: save for the next thing it wants, not for units
    if (refineries.length < reqRefineries && !aiBlocked('refinery')) reserve += COST.refinery;
    else if (entranceDefs < wantTowers) reserve += COST.mg + COST.engineer;
  }
  const pendingTurrets = of('engineer').reduce((n, en) => n + (en.turretAt ? COST[en.turretAt.kind] : 0), 0);   // Engineers already on their way or waiting at the spot
  const turretSaving = pendingTurrets || (turretNeed && (entranceNext || !building) ? COST[nextKind] + (of('engineer').length ? 0 : COST.engineer) : 0);
  if (defended) reserve += turretSaving;   // saving for its turrets, and an Engineer to build them (v5.64)
  const padEmpty = D.heliSave && game.ai.heliMode !== 'done' && army.length >= D.minWave + D.guard && of('helipad').some(p => p.built && !padHeli(p) && !p.queue);   // Hard: an empty Helipad makes its Barracks wait (not its War Factories), so it can afford the helicopter, but only once it has a full wave's worth of troops (v5.49.6: it used to starve its army waiting)
  if (padEmpty) reserve += COST.heli;
  if (wantSam && defended) reserve += COST.sam;   // your aircraft are about: a SAM Site comes before more troops and tanks
  const vReserve = reserve - (padEmpty ? COST.heli : 0);   // vehicles don't wait for the Tech Centre savings, or for a helicopter
  // the War Factory (and later the Tech Centre) are worth saving for whenever home is safe
  const otherExtrasDone = (refineries.length >= reqRefineries || aiBlocked('refinery')) && entranceDefs >= wantTowers;
  if (defended && (!building || otherExtrasDone || firstFactory || (wantReactor && reactorDue) || (wantSatellite && satelliteDue))) reserve += wantFactory ? COST.factory : wantTech ? COST.tech : wantReactor ? COST.reactor : wantSatellite ? COST.satellite : 0;
  // an attack is due but there aren't enough troops yet: troops come first, savings wait (it never stops attacking)
  const waveDue = game.time >= D.attackAfter && game.time >= (ai.nextWave || 0);
  if (waveDue && army.filter(u => !u.role).length < D.minWave + 4) reserve = Math.min(reserve, (xWanted ? COST.extractor : 0) + (wantSam && defended ? COST.sam : 0) + (padEmpty ? COST.heli : 0) + (wantFactory && !of('factory').length && defended ? COST.factory : 0) + (defended && (pendingTurrets || (turretNeed && entranceNext)) ? turretSaving : 0) + (defended && (building || (wantReactor ? reactorDue : satelliteDue)) && (wantReactor || wantSatellite) ? (wantReactor ? COST.reactor : COST.satellite) : 0));   // (v5.79: once they're due by the clock, kept even while a wave is short of troops)   // (Hard's Reactor and Satellite Radar: saved for in the building spell after each wave, v5.67)   // (its turrets too, v5.64)   // (a SAM Site it needs, and on Hard a helicopter for an empty pad, still come first)
  const queued = barracks.reduce((n, b) => n + b.queue, 0) + of('factory').reduce((n, f) => n + f.queue, 0);
  const qBuggies = of('factory').reduce((n, b) => n + b.qTypes.filter(t => t === 'buggy').length, 0);
  const wantBuggy = D.buggies && unlocked(1, 'buggy') && (of('buggy').length + qBuggies < (of('soldier').length + 2) / ((game.ai.seen && game.ai.seen.snipers >= 3) ? 1.3 : 2) || (ai.patrolWant && !qBuggies));   // (or one for its scouting loop, v5.66)   // ~1 per 2 soldiers, more if you field snipers/grenadiers
  const ruinBarracks = mine.filter(e => e.type === 'barracks' && e.ruin && e.built && ruinWorks(e));   // (its captured jungle Barracks: where its Stalkers come from, v5.84)
  const qOf = t => barracks.concat(ruinBarracks).reduce((n, b) => n + b.qTypes.filter(q => q === t).length, 0);
  const wantGren = D.grenadiers && unlocked(1, 'grenadier') && of('grenadier').length + qOf('grenadier') < (of('soldier').length + 1) / ((ai.seen && ai.seen.infantry >= 8) ? 2 : 3);   // ~1 per 3 soldiers, 1 per 2 against big infantry armies
  // rocket soldiers once it has seen your vehicles: about one for each buggy it has spotted
  // what it has seen of your army (the most of each kind at once): it trains counters to match
  const seenNow = { infantry: 0, vehicles: 0, snipers: 0 };
  for (const v of game.ents) if (v.team === 0 && isCombat(v) && visibleAt(v.x, v.y, 1) && !hiddenFrom(v, 1)) {
    if (isInfantry(v)) seenNow.infantry++; else seenNow.vehicles++;
    if (v.type === 'sniper' || v.type === 'grenadier') seenNow.snipers++;
  }
  if (game.ents.some(v => v.team === 0 && v.type === 'veil' && v.hp > 0 && visibleAt(v.x, v.y, 1) && !hiddenFrom(v, 1))) ai.seenVeil = true;   // (a second Missile Turret against them, v5.79)
  ai.seen = ai.seen || { infantry: 0, vehicles: 0, snipers: 0 };
  for (const k in seenNow) ai.seen[k] = Math.max(ai.seen[k], seenNow[k]);
  ai.seenBuggies = Math.max(ai.seenBuggies || 0, game.ents.filter(v => v.team === 0 && (v.type === 'buggy' || isTank(v) || v.air) && visibleAt(v.x, v.y, 1)).length);
  // your aircraft: once it has seen one it builds SAM Sites, and it keeps a heat map of where they fly (squares of 150) to put them under the busiest spots
  ai.airHeat = ai.airHeat || {};
  for (const v of game.ents) if (v.team === 0 && v.air && !v.landed && visibleAt(v.x, v.y, 1)) { ai.seenAir = true; const k = Math.floor(v.x / AIR_HEAT) + ',' + Math.floor(v.y / AIR_HEAT); ai.airHeat[k] = (ai.airHeat[k] || 0) + 1; }
  // Hard sizes its answer to your vehicles by what it has seen of them (still alive), heavier ones counting for more:
  // one Rocket Soldier per point (Buggy or Artillery 1, Light Tank 1.5, Heavy Tank 2.5), up to antiArmor; Normal keeps the simple rule
  ai.seenVeh = ai.seenVeh || {};
  for (const v of game.ents) if (v.team === 0 && (v.type === 'buggy' || isTank(v) || v.type === 'artillery' || v.air) && visibleAt(v.x, v.y, 1)) { ai.seenVeh[v.id] = v.type; if (v.air) ai.seenAir = true; }
  for (const id in ai.seenVeh) { const v = byId(+id); if (!v || v.hp <= 0 || v.team !== 0) delete ai.seenVeh[id]; }
  const armour = Object.values(ai.seenVeh).reduce((s, t) => s + (t === 'heavy' ? 2.5 : t === 'heli' ? 2 : t === 'light' ? 1.5 : 1), 0);   // (a helicopter counts 2)
  const tanksSeen = Object.values(ai.seenVeh).filter(t => t === 'light' || t === 'heavy').length;
  const wantRocket = D.rockets && unlocked(1, 'rocket') && (D.antiArmor
    ? armour > 0 && of('rocket').length + qOf('rocket') < Math.min(D.antiArmor, Math.ceil(armour))
    : (ai.seenBuggies || 0) > 0 && of('rocket').length + qOf('rocket') < Math.min(6, ai.seenBuggies));
  const wantFlamer = D.techUnits && unlocked(1, 'flamer') && (ai.seen && ai.seen.infantry >= 6) && of('flamer').length + qOf('flamer') < D.techUnits + 1;
  // (v5.79, your call: the forest posts wait until its first wave has gone or 6 minutes, whichever comes first; until then it keeps 2 Stalkers at home:
  // spending $1,800 on 6 Stalkers at 3:00 and posting them away left its base empty, and the Legion's first wave killed its HQ at 5-7 minutes)
  // (v5.81, your call "fix the Stalkers": the posts now wait for its last home Refinery instead of its first wave, as the Stalkers ate the money it was saving for it)
  const forestOn = ai.forestOn = D.label === 'Mission' || refineries.filter(r => r.built).length >= (D.refineries || 1) || game.time >= 360;
  const stalkerCap = Math.min(forestOn ? STALKERS_BY[D.label] || 2 : 2, Math.max(2, (ai.forestPosts || aiForestPosts()).length * 2));
  const wantStalker = unlocked(1, 'stalker') && game.time > 180 && of('stalker').length + qOf('stalker') < stalkerCap;   // the Ashen's Stalkers (v5.75): enough to hold its forest posts, 2 a post (v5.78)
  const wantSniper = unlocked(1, 'sniper') && game.time > 240 && (of('sniper').length + qOf('sniper') < D.snipers || (ai.harassWant && !qOf('sniper')));   // (or one to harass your base, v5.66)   // (the ones it has go up the plateaus first)
  // engineers: a repairer only when something is badly damaged, and now and then a raider sent the long way round to steal a building
  const repairers = of('engineer').filter(en => !en.raid).length + qOf('engineer') - (ai.raidPending ? 1 : 0);
  const needsFix = mine.some(b => isBuilding(b) && !isWallType(b.type) && b.built && b.hp < b.maxHp * 0.6);
  const brokenRuin = mine.some(b => b.ruin && !ruinWorks(b));   // a ruin it has taken but not yet patched up: worth one extra repairer
  const raidDue = D.raidEvery && game.time > 360 && game.time - (ai.lastRaid || 0) > D.raidEvery && !ai.raidPending && [...ai.known.keys()].some(id => { const b = byId(id); return b && b.team === 0 && b.type !== 'hq' && canCapture(b); });
  // win back buildings your engineers took: send an engineer with an escort (try again if it's killed)
  const retake = D.engineers > 0 ? game.lost[1].map(byId).filter(b => b && b.team === 0 && canCapture(b)) : [];
  const onMySide = b => (b.x - W / 2) * (hq.x - W / 2) > 0;   // (Easy and Normal only go for villages and ruins on their own half, v5.76: your call)
  if (D.ownHalf) for (let i = retake.length - 1; i >= 0; i--) if ((retake[i].type === 'derrick' || retake[i].ruin) && !onMySide(retake[i])) retake.splice(i, 1);
  if (D.derricks && game.time > D.derrickAfter) for (const d of game.ents) if (d.type === 'derrick' && d.team !== 1 && !retake.includes(d) && (!D.ownHalf || onMySide(d))) retake.push(d);
  if (factionOf(1) === 'ashen' && D.label !== 'Mission' && game.time > Math.min(D.ruinAfter || Infinity, 150)) for (const r of game.ents) if (r.ruin && r.type === 'barracks' && r.team !== 1 && onMySide(r) && canCapture(r) && !retake.includes(r)) retake.unshift(r);   // (v5.84: the Ashen need their jungle Barracks for Stalkers, so they go for it first, from 2:30)
  // (v5.88, your call) once the jungle Barracks is theirs, the rest of that ruined base (its Power Plant and Radar) comes straight after, ahead of
  // Oil Derricks, instead of waiting for ruinAfter; its Engineers then patch them up like the Barracks
  const myRuinBarracks = factionOf(1) === 'ashen' && D.label !== 'Mission' ? mine.filter(b => b.ruin && b.type === 'barracks') : [];
  for (const rb of myRuinBarracks) for (const r of game.ents) if (r.ruin && r.team !== 1 && r !== rb && Math.hypot(r.x - rb.x, r.y - rb.y) < 600 && canCapture(r) && !retake.includes(r)) retake.splice(retake[0] && retake[0].ruin && retake[0].type === 'barracks' ? 1 : 0, 0, r);
  if (game.time > (D.ruinAfter || Infinity)) for (const r of game.ents) if (r.ruin && r.team !== 1 && (r.x - W / 2) * (hq.x - W / 2) > 0 && canCapture(r) && !retake.includes(r)) retake.push(r);   // the old ruined base on its own half (yours it leaves alone), one building at a time, without rushing
  // an Oil Derrick it held and lost: leave it for a minute before going back for it (a longer wait cost it too much income)
  ai.heldDerricks = ai.heldDerricks || {};
  for (const d of game.ents) if (d.type === 'derrick') { if (d.team === 1) ai.heldDerricks[d.id] = true; else if (ai.heldDerricks[d.id]) { delete ai.heldDerricks[d.id]; (ai.derrickLostAt = ai.derrickLostAt || {})[d.id] = game.time; } }
  for (let i = retake.length - 1; i >= 0; i--) if (retake[i].type === 'derrick' && game.time - ((ai.derrickLostAt || {})[retake[i].id] || -999) < 60) retake.splice(i, 1);   // it knows where the villages are, like a player who knows the map   // and Oil Derricks it has found
  // a capture attempt that cost an Engineer (killed on the way) puts that target off limits for 3 minutes, so it doesn't throw Engineers at it
  ai.retakeWatch = (ai.retakeWatch || []).filter(w => { const en = byId(w.en), t = byId(w.t); if (en && en.hp > 0) return true; if (t && t.team !== 1) (ai.retakeFail = ai.retakeFail || {})[w.t] = game.time; return false; });
  for (let i = retake.length - 1; i >= 0; i--) if (game.time - ((ai.retakeFail || {})[retake[i].id] || -999) < 180) retake.splice(i, 1);
  const retaking = of('engineer').some(en => en.retake) || ai.retakePending;
  const retakeDue = (D.engineers > 0 || D.derricks) && retake.length && !retaking && game.time - (ai.lastRetake || -99) > 45;
  // turrets (v5.64): an Engineer walks out and builds one - first at its entrances (as many as it used to have Guard Towers), then one more
  // at the pinch on its side of the river or by an Oil Derrick (from 5 minutes). Which kind depends on what it has seen of your army.
  // (the Engineer goes as soon as it has half the price; it waits at the spot for the rest)
  const turretSoon = turretNeed && game.time - (ai.lastTurret || -99) > (entranceNext ? 20 : 60) && (entranceNext || game.time - (ai.turretLostAt || -999) > 180);
  const turretDue = turretSoon && game.credits[1] >= COST[nextKind] * 0.5;   // (an Engineer for it is trained as soon as one is wanted, below)
  const idleEng = of('engineer').find(en => en.id !== ai.wallEng && !en.raid && !en.retake && !en.turretAt && (!en.order || en.order.type === 'move'));   // (its wall Engineer stays home for the walls, v6.10)
  if (turretDue && idleEng) { const spot = entranceNext ? aiEntranceTurretSpot(hq, nextKind) : aiTurretSpot(hq, nextKind); if (spot) { idleEng.turretAt = { ...spot, kind: nextKind, entrance: entranceNext }; idleEng.order = null; ai.lastTurret = game.time; } }
  const engCount = of('engineer').length + qOf('engineer');
  // (v5.96, your call) at most 4 Engineers trained in the first 6 minutes: 3 for buildings (capturing ruins, Oil Derricks and your buildings,
  // and building turrets) and 1 for repairs. The Ashen were spending $1,800 on 9 early and falling behind on Extractors. Lost Engineers
  // count, so it can't keep replacing them.
  const early = D.label !== 'Mission' && game.time < EARLY_ENG_UNTIL;
  const engForBuildings = raidDue || retakeDue || (turretSoon && !idleEng) || (game.time - (ai.wallWantsEng ?? -99) < 10 && !byId(ai.wallEng));   // (or for its walls, v6.10)
  const engForRepairs = (D.engineers > 0 || brokenRuin) && needsFix && repairers < D.engineers + (brokenRuin ? 1 : 0);
  const buildOk = engForBuildings && !(early && (ai.engMadeB || 0) >= EARLY_ENG_BUILD), repairOk = engForRepairs && !(early && (ai.engMadeR || 0) >= EARLY_ENG_REPAIR);
  const wallNeedsEng = game.time - (ai.wallWantsEng ?? -99) < 10 && !byId(ai.wallEng);
  const wantEngineer = engCount < (D.engineerCap || 3) + (turretSoon && !idleEng ? 1 : 0) + (wallNeedsEng ? 1 : 0) && (buildOk || repairOk);
  // War Factory first: buggies (about one per two soldiers) and tanks (a share of its army; heavies once it has a Tech Centre).
  // While it wants a vehicle, the barracks hold back so the money can build up.
  const qF = t => of('factory').reduce((n, f) => n + f.qTypes.filter(q => q === t).length, 0);
  const lights = of('light').length + qF('light'), heavies = of('heavy').length + qF('heavy');
  const wantTank = D.tanks > 0 && lights + heavies < Math.max(1, Math.floor(army.length * D.tanks * ((ai.seen && ai.seen.infantry >= 10) ? 1.5 : 1) * (D.antiArmor && tanksSeen >= 3 ? 1.33 : 1)));   // more tanks against infantry-heavy armies (and on Hard, against tank-heavy ones)
  // artillery once it has attacked a couple of times, to crack towers and walls from beyond their reach
  const guns = of('artillery').length + qF('artillery');
  const wantArty = D.artillery > 0 && sent >= 2 && unlocked(1, 'artillery') && guns < D.artillery;
  // Tech Centre units (v5.69, Normal and Hard): a Rocket Launcher or two once it's attacking, a Flame Tank or two against infantry
  const mrls = of('mrl').length + qF('mrl'), flameTanks = of('flametank').length + qF('flametank');
  const wantMrl = D.techUnits && sent >= 2 && unlocked(1, 'mrl') && mrls < D.techUnits;
  const bulwarks = of('bulwark').length + qF('bulwark');   // the Legion's Bulwarks (v5.74): one, and one more for every 15 in its army; they fight with its tanks
  const wantBulwark = D.techUnits && unlocked(1, 'bulwark') && bulwarks < 1 + Math.floor(army.length / 15);
  const veils = of('veil').length + qF('veil');   // the Ashen's Veils (v5.75): one, and one more for every 15 in its army
  const wantVeil = D.techUnits && unlocked(1, 'veil') && veils < 1 + Math.floor(army.length / 15);
  const bikes = of('bike').length + qF('bike');   // the Ashen's Rocket Bikes (v5.74): a couple, and one more for every 10 in its army
  const wantBike = D.techUnits && unlocked(1, 'bike') && bikes < 2 + Math.floor(army.length / 10);
  const wantFlameTank = D.techUnits && unlocked(1, 'flametank') && (ai.seen && ai.seen.infantry >= 8) && flameTanks < D.techUnits;
  const vehicle = !of('factory').some(f => f.built) ? null
    : ai.patrolWant && !qBuggies && unlocked(1, 'buggy') ? 'buggy'   // a Buggy for its scouting loop comes first (v5.66)
    : wantArty && (!wantTank || lights + heavies >= 1) ? 'artillery'
    : wantVeil && veils < 1 ? 'veil'   // (its first Veil before anything else from the Tech Centre, no tank needed first: v5.79, it often never came)
    : wantMrl && lights + heavies >= 1 ? 'mrl'
    : wantFlameTank && lights + heavies >= 1 ? 'flametank'
    : wantBike && lights + heavies >= 1 ? 'bike'
    : wantVeil && lights + heavies >= 1 ? 'veil'
    : wantBulwark && lights + heavies >= 1 ? 'bulwark'
    : wantTank && (unlocked(1, 'light') || unlocked(1, 'heavy')) ? (unlocked(1, 'heavy') && D.heavyTanks && (heavies <= lights || !unlocked(1, 'light')) ? 'heavy' : 'light')   // (Light Tanks need a Power Plant since v5.69)
    : wantBuggy ? 'buggy' : null;
  // (v5.79) once its Reactor or Satellite Radar is due by the clock, its War Factories wait for that money too (they never waited, and it never had it)
  const techWait = !defended ? 0 : wantReactor && reactorDue ? COST.reactor : wantSatellite && satelliteDue ? COST.satellite : 0;
  for (const f of of('factory')) {
    if (!vehicle || !f.built || f.queue >= 1 || army.length + queued >= D.maxArmy) continue;
    if (wantStalker && ruinBarracks.some(b => b.queue < 2) && game.credits[1] < COST.stalker + COST[vehicle] * 0.5 + vReserve) continue;   // (the Ashen saving for a Stalker at the jungle Barracks: its War Factories wait as well as its other Barracks, v5.94; starting vehicles at half price had left it 1 Stalker instead of 6)
    const v = allowedAt(f, vehicle) ? vehicle : wantTank && unlockedAt(f, 'light') ? 'light' : unlockedAt(f, 'buggy') ? 'buggy' : null;   // (a vehicle only a captured War Factory makes: the others make a tank or a Buggy meanwhile, v6.06)
    if (v && game.credits[1] >= COST[v] * 0.5 + vReserve + techWait) produce(f, v);   // (half the price in hand, v5.94: since money trickles it's paid as it's built and counts as owed from then on, so the Barracks hold back; waiting for the whole price, its War Factories stood idle 74-92% of the time and the Legion made 2-4 tanks a game)
  }
  if (vehicle && defended && !of('factory').some(f => f.queue > 0)) reserve += COST[vehicle];
  aiHelis(D);
  for (const b of ruinBarracks) {   // its Stalkers, from the captured jungle Barracks (v5.84)
    if (b.queue >= 2 || !wantStalker) continue;   // (not held back by its army cap: they're for the forest posts, a job of their own, v5.84)
    if (game.credits[1] >= COST.stalker + reserve + ((game.track && game.track.made[1].stalker || 0) >= stalkerCap ? 300 : 0)) produce(b, 'stalker');   // (v5.81: they wait for its savings like everything else, and a lost one is replaced only with $300 to spare)
  }
  const stalkerWait = wantStalker && ruinBarracks.some(b => b.queue < 2);   // (saving up for one there: the other Barracks hold off, as they did when any Barracks trained them)
  for (const b of barracks) {
    if (b.queue >= 2) continue;
    if (wantEngineer && game.credits[1] >= COST.engineer && produce(b, 'engineer')) {
      if (buildOk) ai.engMadeB = (ai.engMadeB || 0) + 1; else ai.engMadeR = (ai.engMadeR || 0) + 1;
      if (!buildOk) { /* a repairer */ } else if (retakeDue) { ai.retakePending = true; ai.lastRetake = game.time; } else if (raidDue) { ai.raidPending = true; ai.lastRaid = game.time; } else if (turretDue && !idleEng) { ai.turretPending = true; ai.lastTurret = game.time; }
      continue;
    }
    if (army.length + queued >= D.maxArmy) continue;
    if (wantRocket) { if (game.credits[1] >= COST.rocket) produce(b, 'rocket'); }   // answering your vehicles comes before saving up
    else if (wantSniper && allowedAt(b, 'sniper')) { if (game.credits[1] >= COST.sniper) produce(b, 'sniper'); }
    else if (stalkerWait) { }
    else if (wantFlamer && allowedAt(b, 'flamer')) { if (game.credits[1] >= COST.flamer + reserve) produce(b, 'flamer'); }   // (v5.69: a few Flamethrowers against big infantry armies)
    else if (wantGren && allowedAt(b, 'grenadier')) { if (game.credits[1] >= COST.grenadier + reserve) produce(b, 'grenadier'); }
    else if (game.credits[1] >= COST.soldier + reserve) produce(b, 'soldier');
  }
  // engineers fix its most damaged building, and otherwise wait safely by the HQ
  // an engineer already standing about at home takes the job straight away
  if ((D.engineers > 0 || D.derricks) && retake.length && !of('engineer').some(en => en.retake)) {
    const spare = of('engineer').find(en => en.id !== ai.wallEng && !en.raid && !en.turretAt && (!en.order || en.order.type === 'move'));
    if (spare) { spare.retake = true; spare.order = null; ai.retakePending = false; }
  }
  for (const en of of('engineer')) {
    if (ai.retakePending && en.id !== ai.wallEng && !en.raid && !en.retake && !en.turretAt && !en.order && retake.length) { en.retake = true; ai.retakePending = false; }
    if (en.retake) {
      const t = retake.sort((a, b) => Math.hypot(a.x - en.x, a.y - en.y) - Math.hypot(b.x - en.x, b.y - en.y))[0];
      if (!t) { en.retake = false; continue; }
      // (v5.97, your call) after the first 6 minutes a capture Engineer only goes with at least 2 escorts near it; otherwise it waits
      // where it is. Engineers walking out alone to ruins and Oil Derricks were dying all game (the Legion lost 18 of 23 in one game).
      if (D.label !== 'Mission' && game.time >= EARLY_ENG_UNTIL) {
        const near = army.filter(u => (u.role === 'guard' || !u.role) && !u.air && u.type !== 'engineer' && Math.hypot(u.x - en.x, u.y - en.y) < ESCORT_NEAR).length;
        const pool = army.filter(u => (u.role === 'guard' || !u.role) && !u.air && u.type !== 'engineer').length;
        if (near < ENGINEER_ESCORTS) {
          if (en.order && en.order.type === 'capture') en.order = null;
          if (Math.hypot(en.x - hq.x, en.y - hq.y) > 300 && !en.order) { const rp = aiRally(hq); en.order = { type: 'move', x: (hq.x + rp.x) / 2, y: (hq.y + rp.y) / 2 }; }   // (out on its own: back towards home to wait, not standing in the open)
          en.waitingEscort = true;
          if (pool >= ENGINEER_ESCORTS) for (const u of army.filter(u => (u.role === 'guard' || !u.role) && !u.air && u.type !== 'engineer').sort((a, b) => Math.hypot(a.x - en.x, a.y - en.y) - Math.hypot(b.x - en.x, b.y - en.y)).slice(0, ENGINEER_ESCORTS))
            if (!u.order || u.order.type === 'move') { u.order = { type: 'move', x: en.x + (Math.random() - 0.5) * 50, y: en.y + (Math.random() - 0.5) * 50 }; }   // (call the nearest two over)
          continue;
        }
        en.waitingEscort = false;
      }
      if (!en.order || en.order.target !== t.id) { en.order = { type: 'capture', target: t.id }; ai.retakeWatch = (ai.retakeWatch || []).filter(w => w.en !== en.id); ai.retakeWatch.push({ en: en.id, t: t.id }); }
      for (const u of army) if (u.order && u.order.type === 'attack' && u.order.target === t.id) u.order = null;   // stop shooting what it's taking back
      // escort: up to four home units clear the way just ahead of it
      const escort = army.filter(u => u.role === 'guard' || !u.role).sort((a, b) => Math.hypot(a.x - en.x, a.y - en.y) - Math.hypot(b.x - en.x, b.y - en.y)).slice(0, D.escort || 4);
      for (const u of escort) if (!u.order || u.order.type === 'move') { u.order = { type: 'attackmove', x: en.x + (t.x - en.x) * 0.5, y: en.y + (t.y - en.y) * 0.5 }; u.passive = false; }
      continue;
    }
    if (en.turretAt) {   // walk to the spot and build the turret (another spot if this one won't do; wait if it's short of money)
      const sp = en.turretAt;
      if (Math.hypot(en.x - sp.x, en.y - sp.y) > en.r + 12) {
        if (!en.order || en.order.type !== 'move') {   // (its last walk ended short of the spot: after a few goes, the spot can't be reached - pick another)
          en.turretWalks = (en.turretWalks || 0) + 1;
          if (en.turretWalks > 4) { const nsp = sp.entrance ? aiEntranceTurretSpot(hq, sp.kind) : aiTurretSpot(hq, sp.kind); en.turretWalks = 0; en.turretAt = nsp ? { ...nsp, kind: sp.kind, entrance: sp.entrance } : null; continue; }
          en.order = { type: 'move', x: sp.x, y: sp.y };
        }
        continue;
      }
      en.order = { type: 'buildTurret', kind: sp.kind, x: sp.x, y: sp.y };
      const r = buildTurret(en);
      if (typeof r === 'object') { r.entrance = !!sp.entrance; en.turretAt = null; en.turretWalks = 0; continue; }   // (the Engineer lives on since v5.68: free for its next job)
      en.order = null;
      if (r === 'spot') { const nsp = sp.entrance ? aiEntranceTurretSpot(hq, sp.kind) : aiTurretSpot(hq, sp.kind); en.turretAt = nsp ? { ...nsp, kind: sp.kind, entrance: sp.entrance } : null; }
      continue;
    }
    if (ai.raidPending && en.id !== ai.wallEng && !en.raid && !en.order) { en.raid = aiRaidPlan(en); ai.raidPending = false; }
    if (en.raid) { aiRunRaid(en); continue; }
    if (en.order) continue;
    const hurt = mine.filter(b => isBuilding(b) && !isWallType(b.type) && b.built && b.hp < b.maxHp * 0.75).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (hurt) en.order = { type: 'repair', target: hurt.id };
    else if (Math.hypot(en.x - hq.x, en.y - hq.y) > 140) en.order = { type: 'move', x: hq.x + (Math.random() - .5) * 80, y: hq.y + hq.size / 2 + 50 };
  }

  // ---- army ----
  const rally = aiRally(hq);
  const targets = game.ents.filter(e => e.team === 0 && !isWallType(e.type) && visibleAt(e.x, e.y, 1) && !hiddenFrom(e, 1)).map(e => ({ x: e.x, y: e.y, type: e.type }));
  for (const [id, k] of ai.known) if (!beingRetaken(byId(id) || {}, 1)) targets.push(k);
  const nearest = (u, list) => { let b = null, bd = Infinity; for (const t of list) { const d = Math.hypot(t.x - u.x, t.y - u.y); if (d < bd) { bd = d; b = t; } } return b; };

  // scout: one unit (a buggy if it has one) looks for your base, then runs home to report
  const scout = ai.scout && byId(ai.scout);
  if (!ai.known.size && army.length) {
    const sc = scout || army.find(u => u.type === 'buggy' && !u.role) || army.find(u => !u.role && u.type !== 'flamer');   // (never a Flamethrower, v6.05)
    if (sc) {
      ai.scout = sc.id; sc.role = 'scout'; sc.passive = true;
      // scouts fight each other (v5.83, your call): it goes for the other side's scout (or a lone Buggy or Rocket Bike, which is
      // what scouts you) when it sees one, gives up if it gets away, then carries on looking
      const sight = STATS[sc.type].sight;
      if (sc.order && sc.order.type === 'attack') {
        const t = byId(sc.order.target);
        if (!t || t.hp <= 0 || Math.hypot(t.x - sc.x, t.y - sc.y) > sight * 1.6) sc.order = null;
      } else {
        const isScout = o => o.role === 'scout' || ((o.type === 'buggy' || o.type === 'bike') && !game.ents.some(m => m !== o && m.team === o.team && isCombat(m) && m.hp > 0 && Math.hypot(m.x - o.x, m.y - o.y) < 250));
        const foe = game.ents.find(o => o.team === 0 && isUnit(o) && o.hp > 0 && !o.air && Math.hypot(o.x - sc.x, o.y - sc.y) < sight && visibleAt(o.x, o.y, 1) && !hiddenFrom(o, 1) && isScout(o) && canHit(sc, o));
        if (foe) sc.order = { type: 'attack', target: foe.id };
      }
      if (!sc.order) { const spot = aiExploreSpot(sc.x, sc.y, true); if (spot) sc.order = { type: 'move', x: spot.x, y: spot.y }; }
    }
  } else if (scout) {
    scout.order = { type: 'move', x: rally.x, y: rally.y }; scout.passive = false; scout.role = null; ai.scout = null;
  }

  // field guards first (v5.94): a raided field gets the next units out, ahead of the home guard, the next wave, hills and Derricks
  aiGuardFields(army, () => army.filter(u => !u.role && u.type !== 'stalker' && !(u.order && u.order.type === 'attack')), D);
  // home guard: keep a few units at home (the first wave gets priority, so guards are picked from what's left over)
  const guards = army.filter(u => u.role === 'guard');
  const free = army.filter(u => !u.role);
  for (const u of free) {
    if (guards.length >= D.guard || (!ai.wavesSent && free.length - (D.guard - guards.length) < ai.waveSize)) break;
    u.role = 'guard'; guards.push(u);
  }
  // HQ guard: a few more stand right by the Headquarters (losing it loses the game), picked once the entrance guards are in place
  const hqGuards = army.filter(u => u.role === 'hqguard');
  if (guards.length >= D.guard) for (const u of army.filter(u => !u.role)) {
    if (hqGuards.length >= (D.hqGuard || 0) || (!ai.wavesSent && army.filter(v => !v.role).length <= ai.waveSize)) break;
    u.role = 'hqguard'; u.passive = false; hqGuards.push(u);
  }
  // high ground and derricks: once it has a few units to spare, it holds its best plateaus with its longest-range
  // units, and leaves a small garrison at every Oil Derrick it owns. Losses are topped up from new units.
  const keepStalker = u => (u.type === 'stalker' && !!(ai.forestPosts || aiForestPosts()).length) || u.type === 'flamer';   // (v5.81: its Stalkers are kept for the forest posts, not sent on waves or other jobs first; its Flamethrowers too since v6.05: forest ambushes or the base entrances)
  const spare = () => army.filter(u => !u.role && !keepStalker(u) && !(u.order && u.order.type === 'attack'));
  const spareNow = (ai.wavesSent || 0) >= 1 || army.length >= D.guard + D.minWave + 2;
  // more waiting at home than the next wave needs: the extras go out (one at a time) to hold useful ground instead of
  // crowding the base: bigger hill squads, bigger Derrick garrisons, then the middle island and the river crossings
  const homeOf = u => waitSpotOf(u) || rally;   // (its waiting spot since v5.83, else the rally point)
  const atHome = army.filter(u => !u.role && Math.hypot(u.x - homeOf(u).x, u.y - homeOf(u).y) < 300).length;
  const surplus = spareNow && atHome > (ai.waveSize || D.minWave) + 4;
  if (spareNow && D.hill && game.time > D.hillAfter) aiHoldHills(army, spare, surplus ? 6 : D.hillSize);
  if (spareNow && D.garrison) aiGarrisonDerricks(army, spare, surplus ? 5 : D.garrison);
  if (surplus) aiManOutposts(army, spare);
  aiHeal(army, of('medbay').find(b => b.built));
  aiFlamers(army);   // Flamethrowers ambush from the forest posts or guard the entrances (v6.05)
  if (ai.forestOn) aiForestStalkers(army);   // the Ashen post their Stalkers in the forests (v5.78; once its last home Refinery is up or at 6 minutes since v5.81)
  aiBulwarks(army, rally);   // the Legion carry infantry in their Bulwarks (v5.78)

  // defend: if your units come near its base, the guards and everyone gathering (and any wave close to home) fight back
  const base = mine.filter(e => isBuilding(e) && inBaseArea(e));   // (v6.14, your call: only its base area; not its turrets or SAM Sites; walls never)
  const intruders = game.ents.filter(e => e.team === 0 && isUnit(e) && visibleAt(e.x, e.y, 1) && !hiddenFrom(e, 1) &&
    base.some(b => Math.hypot(b.x - e.x, b.y - e.y) < 450));
  const hqThreat = (hq.hitAt && game.time - hq.hitAt < 4) || intruders.some(e => Math.hypot(e.x - hq.x, e.y - hq.y) < 450);
  if (!intruders.length) aiOutlyingSquads(army);   // (v6.14, your call) trouble at a building out past its base area: a small squad goes, not everyone
  if (intruders.length) {
    for (const u of army) {
      if (u.role === 'scout' || AI_ERRANDS.includes(u.role)) continue;   // (scouts and units on an errand, v5.66, carry on)
      if (u.role === 'heal' && u.hp < u.maxHp * 0.35) continue;   // (nearly dead, on its way to the Medbay: let it go, v5.78)
      // posted units and waves out in the field stay put, unless the HQ itself is under threat: then waves within reach come home
      const far = Math.hypot(u.x - hq.x, u.y - hq.y);
      if ((u.role === 'hill' || u.role === 'garrison' || u.role === 'outpost' || u.role === 'fieldguard') && far > 700) continue;   // (the forest Stalkers come home from any post, v5.79: they stood in the trees while the HQ fell; back to their posts afterwards)
      if (u.role === 'wave' && far > (hqThreat ? 1600 : 700)) continue;
      if (u.order && u.order.type === 'attack' && byId(u.order.target)) continue;
      const t = nearest(u, intruders);
      u.order = { type: 'attack', target: t.id }; u.passive = false;
    }
  } else {
    // guards stand watch at the ways into the base (spread over all of them); new units wait at the rally point
    const ents = findEntrances(1);
    hqGuards.forEach((u, k) => {   // in front of the HQ, spread across its face
      if (u.order) return;
      const a = Math.atan2(H / 2 - hq.y, W / 2 - hq.x) + (k - (hqGuards.length - 1) / 2) * 0.6, d = hq.size / 2 + 40;
      const x = hq.x + Math.cos(a) * d, y = hq.y + Math.sin(a) * d;
      if (Math.hypot(u.x - x, u.y - y) > 40) u.order = { type: 'move', x, y };
    });
    guards.forEach((u, k) => {
      if (u.order || !ents.length) return;
      const ch = ents[k % ents.length], x = ch.x - ch.ux * 35 + (Math.random() - 0.5) * 40, y = ch.y - ch.uy * 35 + (Math.random() - 0.5) * 40;
      if (Math.hypot(u.x - x, u.y - y) > 60) u.order = { type: 'move', x, y };
    });
    const spots = D.spread ? aiWaitSpots(hq) : [], vehSpots = spots.map((o, i) => i).filter(i => spots[i].veh);
    const waiting = army.filter(u => !(u.role === 'wave' || u.role === 'scout' || AI_ERRANDS.includes(u.role) || u.role === 'hill' || u.role === 'garrison' || u.role === 'outpost' || u.role === 'fieldguard' || u.role === 'forest' || u.role === 'heal' || u.role === 'hqguard' || u.role === 'guard' && ents.length));
    if (spots.length) {   // waiting units share out over the spots, a few at each (v5.83); vehicles only where there's open ground
      const count = spots.map((o, i) => waiting.filter(u => u.wait === i).length);
      for (const u of waiting) {
        const veh = !isInfantry(u), ok = u.wait !== undefined && spots[u.wait] && (!veh || spots[u.wait].veh);
        if (ok) continue;
        const pool = veh ? vehSpots : spots.map((o, i) => i);
        if (!pool.length) { u.wait = undefined; continue; }
        const k = pool.reduce((b, i) => count[i] < count[b] || (count[i] === count[b] && Math.hypot(spots[i].x - u.x, spots[i].y - u.y) < Math.hypot(spots[b].x - u.x, spots[b].y - u.y)) ? i : b, pool[0]);
        if (u.wait !== undefined && count[u.wait]) count[u.wait]--;
        u.wait = k; count[k]++;
      }
    } else for (const u of waiting) u.wait = undefined;
    for (const u of waiting) {
      if (u.order) continue;
      const sp = spots[u.wait];
      if (sp) {
        const j = waiting.filter(v => v.wait === u.wait).indexOf(u), a = j * 2.4, rr = (isInfantry(u) ? 16 : 26) * Math.sqrt(j);
        const x = sp.x + Math.cos(a) * rr, y = sp.y + Math.sin(a) * rr;
        if (Math.hypot(u.x - x, u.y - y) > 40) u.order = { type: 'move', x, y };
        continue;
      }
      if (Math.hypot(u.x - rally.x, u.y - rally.y) > 90) u.order = { type: 'move', x: rally.x + (Math.random() - .5) * 60, y: rally.y + (Math.random() - .5) * 60 };
    }
  }

  // waves: it keeps attacking until the game is over, one wave every few minutes (4 on Easy, 3 on Normal, 2 on Hard).
  // When a wave is due it sends whatever has gathered (as long as there's a minimum), and each wave aims a little bigger.
  // Easy goes for the nearest building, Normal for your economy, Hard for your towers and walls first.
  // when you're nearly beaten (only a few buildings left that it knows of, and it clearly has the bigger army) it goes all in, guards too
  const yourArmy = game.ents.filter(e => e.team === 0 && isCombat(e) && visibleAt(e.x, e.y, 1)).length;
  const allIn = ai.known.size > 0 && ai.known.size <= 3 && army.length >= Math.max(6, yourArmy * 2);
  const keepSnipers = D.hill > 0 && game.time > D.hillAfter && (game.ai.hills || []).length;   // Snipers wait for a place on the high ground instead of joining waves
  const gathered = army.filter(u => u.type !== 'flamer' && !(keepSnipers && u.type === 'sniper' && !allIn) && !(keepStalker(u) && !allIn) && !(!allIn && ((ai.harassWant && u.type === 'sniper') || (ai.patrolWant && u.type === 'buggy'))) &&   /* (one held back for an errand, v5.66) */ (allIn ? u.role !== 'scout' && u.role !== 'wave' && u.role !== 'hill' && u.role !== 'garrison' && u.role !== 'outpost' && u.role !== 'forest' : !u.role) && (allIn || Math.hypot(u.x - homeOf(u).x, u.y - homeOf(u).y) < 160));
  const lost = !ai.known.size && game.time > D.attackAfter + 90;   // still hasn't found you: go looking in force
  if (D.firstMax && !ai.wavesSent) { const g = gathered.filter(u => !isTank(u)).slice(0, D.firstMax); gathered.length = 0; gathered.push(...g); }   // a gentler first wave: no tanks, at most firstMax (Legion 4: 8, your call)
  const due = game.time >= D.attackAfter && game.time >= (ai.nextWave || 0);
  // when it's due it waits for a full wave (its target size), but not for ever: after waveWait more seconds it goes with what it has, as long as there's a minimum
  const riders = gathered.reduce((n, u) => n + (u.cargo && u.cargo.length ? u.cargo.length : 0), 0), gatheredN = gathered.length + riders;   // (infantry riding in Bulwarks count, v5.78)
  const fullWave = Math.min(D.firstMax && !ai.wavesSent ? D.firstMax : Infinity, Math.max(D.minWave, Math.min(ai.waveSize, army.length + riders - D.guard)));
  let enough = gatheredN >= fullWave || (gatheredN >= D.minWave && game.time >= (ai.nextWave || 0) + (D.waveWait || 0));
  // (v5.97, your call: a pecking order) a wave that's due but short takes units off its standing jobs, least important first:
  // outposts, the forest posts, hills, Oil Derrick garrisons, field guards, then entrance guards (2 always stay; HQ guards never go).
  // Posted units used to soak up the whole army, so on Hard the Legion stopped attacking after its first few waves.
  if (!intruders.length && due && !enough && !allIn && (ai.known.size || lost)) {
    const pool = [];
    let guardsLeft = army.filter(u => u.role === 'guard').length;
    for (const r of PECKING_ORDER) for (const u of army) {
      if (u.role !== r || u.air || u.type === 'engineer' || (u.order && u.order.type === 'attack' && byId(u.order.target)) || (D.firstMax && !ai.wavesSent && isTank(u))) continue;
      if (r === 'guard') { if (guardsLeft <= 2) continue; guardsLeft--; }
      pool.push(u);
    }
    if (gatheredN + pool.length >= D.minWave) {
      const take = pool.slice(0, Math.max(0, fullWave - gatheredN));
      for (const u of take) { u.role = null; u.post = undefined; u.hill = undefined; gathered.push(u); }
      ai.peckPulled = (ai.peckPulled || 0) + take.length;   // (for tests and the game report)
      enough = true;
    }
  }
  if (!intruders.length && due && enough && (ai.known.size || lost)) {
    const target = aiWaveTarget(rally, targets, D.focus) || aiExploreSpot(hq.x, hq.y, true);
    if (target) {
      ai.waveInfo = { size: gathered.length, vehicles: gathered.filter(u => !isInfantry(u)).length, fled: false };   // (for the retreat, v5.66)
      gathered.forEach((u, k) => { const a = k * 2.4, rr = 14 * Math.sqrt(k); u.role = 'wave'; u.passive = false; u.order = { type: 'attackmove', x: target.x + Math.cos(a) * rr, y: target.y + Math.sin(a) * rr }; });   // spread out so they don't queue nose to tail
      ai.waveSize = Math.min(D.maxWave, (D.maxArmy === Infinity ? 99 : D.maxArmy - D.guard), ai.waveSize + (D.waveGrow || 2));   // each wave a little bigger
      ai.wavesSent = (ai.wavesSent || 0) + 1;
      ai.nextWave = game.time + D.waveEvery;
      ai.buildUntil = game.time + Math.min(60, D.waveEvery / 3);   // a short spell of building after each wave
      ai.waveTarget = target;
    }
  }

  // keep each wave together: units that run ahead wait for the rest; idle wave units pick the next target
  const wave = army.filter(u => u.role === 'wave');
  if (wave.length) {
    if (!targets.length && (!ai.exploreTarget || exploredAt(ai.exploreTarget.x, ai.exploreTarget.y, 1))) ai.exploreTarget = aiExploreSpot(hq.x, hq.y, true);
    const goal = ai.waveTarget || ai.exploreTarget;
    if (goal) {
      const dists = wave.map(u => Math.hypot(u.x - goal.x, u.y - goal.y)).sort((a, b) => a - b);
      const middle = dists[Math.floor(dists.length / 2)];
      for (const u of wave) {
        const d = Math.hypot(u.x - goal.x, u.y - goal.y);
        u.holdUntil = d < middle - 140 && d > 260 ? game.time + D.think + 0.1 : 0;
      }
    }
    // a target that's gone (destroyed, captured, or a Derrick knocked back to neutral): don't all pile onto the empty spot
    const enemyBuildingAt = (x, y) => game.ents.some(b => b.team === 0 && isBuilding(b) && !isWallType(b.type) && Math.abs(b.x - x) < 60 && Math.abs(b.y - y) < 60);
    if (ai.waveTarget && ai.waveTarget.type && !enemyBuildingAt(ai.waveTarget.x, ai.waveTarget.y) && wave.some(u => Math.hypot(u.x - ai.waveTarget.x, u.y - ai.waveTarget.y) < 220)) ai.waveTarget = null;
    for (const u of wave) {
      if (u.order && u.order.type === 'attackmove' && u.order.bld && Math.hypot(u.x - u.order.x, u.y - u.order.y) < 220 && !enemyBuildingAt(u.order.x, u.order.y)) u.order = null;
      if (u.order) continue;
      const t = aiWaveTarget(u, targets, D.focus) || ai.exploreTarget;
      if (t) { u.order = { type: 'attackmove', x: t.x, y: t.y, bld: !!t.type }; ai.waveTarget = t; }
    }
  }
  if (D.behaviours) aiBehaviours(D, army, hq, rally);
  if (D.reactor) aiNapalm();
}

// ---------- Forest fires (v5.69) ----------
// Flame units set trees alight: a burning patch of forest (one tile) burns for 4 s, hurting anyone standing in it
// on the other side (infantry 25 a second, vehicles 6; never the side that lit it), and after 1.2 s the fire jumps to the trees touching it, up to 5 steps from where it
// started. Then it burns out to scorched ground for good: open to vehicles, and nowhere for infantry to hide.
const FIRE_BURN = 4, FIRE_SPREAD_AT = 1.2, FIRE_STEPS = 5, FIRE_DPS = { infantry: 25, vehicle: 6 };
let mmDirty = false;
function igniteAt(x, y, team, step = 0) {
  const c = Math.floor(x / TC), r = Math.floor(y / TC);
  if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) return false;
  const i = r * TCOLS + c;
  if (terrain[i] !== T.FOREST || game.fires[i]) return false;
  game.fires[i] = { t: 0, team, step, spread: false };
  return true;
}
// Friendly fire (v5.75, your design): blasts hurt your own units a little - shells and grenades (Grenadiers, Artillery, the
// Rocket Launcher, the Orbital Barrage), every rocket's small blast, and tank shell splash all do a quarter to your own side.
const FRIENDLY_SPLASH = 0.25, ROCKET_BLAST = 18;
const FRIENDLY_FLAME_VEHICLE = 0.1;   // your own vehicles in your own fire or Napalm take even less: a tenth (v5.75, your call)
const ownFlame = e => isInfantry(e) ? FRIENDLY_SPLASH : FRIENDLY_FLAME_VEHICLE;
function rocketMult(srcType, t) {   // how hard a rocket of this kind hits this target
  const S = STATS[srcType] || STATS.rocket;
  return srcType === 'sam' ? 1
    : srcType === 'missile' ? (t.air ? S.vsAir : isInfantry(t) ? S.vsInfantry : isBuilding(t) ? S.vsBuilding : S.vsVehicle)   // Missile Turret: anything, aircraft best
    : srcType === 'heli' ? (isInfantry(t) ? S.vsInfantry : isBuilding(t) ? S.vsBuilding : S.vsVehicle)   // helicopter missiles: made for tanks and buildings
    : (t.air ? S.vsAir : isInfantry(t) ? S.vsInfantry : isBuilding(t) ? S.vsBuilding : t.type === 'heavy' ? S.vsHeavy : S.vsVehicle) || 1;   // the heavy tank's thick armour shrugs off some of it
}
// Fuel explosions (v5.75, your design): a Flamethrower that's destroyed can go up 35% of the time (the Flame Tank could too until v5.76),
// hurting everyone around it, friend and foe: full damage at the middle, nothing at the edge. It sets trees alight.
const FUEL_BLAST = { flamer: { chance: 0.35, dmg: 45, r: 50 } };   // (v5.76, your calls: 45 at the middle (was 60); only the Flamethrower can go up now; the Flame Tank, 60% for 150 across 90 in v5.75, doesn't)
function fuelBlast(e) {
  const b = FUEL_BLAST[e.type];
  for (const o of game.ents) {
    if (o === e || o.hp <= 0 || o.air || o.boarded || (o.team === NEUTRAL && o.type !== 'civilian')) continue;
    const d = Math.max(0, Math.hypot(o.x - e.x, o.y - e.y) - (isBuilding(o) ? o.size / 2 : (o.r || 0) * 0.5));
    if (d < b.r) hurt(o, b.dmg * (1 - d / b.r) * (isBuilding(o) ? 0.5 : 1), 'fuel', e.team);
  }
  game.effects.push({ kind: 'blast', x: e.x, y: e.y, r: b.r * 0.7, t: 0, big: true }, { kind: 'boom', x: e.x, y: e.y, t: 0, big: true });
  for (let dx = -b.r * 0.6; dx <= b.r * 0.6; dx += TC) for (let dy = -b.r * 0.6; dy <= b.r * 0.6; dy += TC) igniteAt(e.x + dx, e.y + dy, e.team);
  if (e.team === 0 || visibleAt(e.x, e.y)) game.effects.push({ kind: 'text', x: e.x, y: e.y - 26, text: 'Fuel blast!', t: 0, color: '#ffb070' });
}
function updateFires(dt) {
  for (const k in game.fires) {
    const f = game.fires[k], i = +k, c = i % TCOLS, r = Math.floor(i / TCOLS), cx = c * TC + TC / 2, cy = r * TC + TC / 2;
    f.t += dt;
    for (const e of game.ents) if (isUnit(e) && !e.air && e.hp > 0 && !e.boarded && e.team !== NEUTRAL && Math.abs(e.x - cx) < TC * 0.7 && Math.abs(e.y - cy) < TC * 0.7)   // (the side that lit it takes a quarter, v5.75, your call)
      hurt(e, (isInfantry(e) ? FIRE_DPS.infantry : FIRE_DPS.vehicle) * dt * (e.team === f.team ? ownFlame(e) : 1), 'fire', f.team);
    if (!f.spread && f.t > FIRE_SPREAD_AT) {
      f.spread = true;
      if (f.step < FIRE_STEPS) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.random() < 0.8) igniteAt(cx + dc * TC, cy + dr * TC, f.team, f.step + 1);
    }
    if (f.t > FIRE_BURN) { delete game.fires[k]; terrain[i] = T.GRASS; scorch(cx, cy, i); }
  }
}
// burnt-out forest: ash and charred stumps painted onto the ground for good
var burnt = [];   // every scorched tile, with the ground it covered, so a restart can put the forest back (var: newGame can run first)
function scorch(cx, cy, i) {
  const b = bg.getContext('2d');
  burnt.push({ i, x: cx - TC, y: cy - TC, img: b.getImageData(cx - TC, cy - TC, TC * 2, TC * 2) });
  let s = (cx * 73856093 ^ cy * 19349663) >>> 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = b.createRadialGradient(cx, cy, 2, cx, cy, TC * 0.95);
  g.addColorStop(0, 'rgba(42,36,30,0.95)'); g.addColorStop(0.7, 'rgba(56,48,38,0.85)'); g.addColorStop(1, 'rgba(70,62,46,0)');
  b.fillStyle = g; b.beginPath(); b.arc(cx, cy, TC * 0.95, 0, Math.PI * 2); b.fill();
  for (let k = 0; k < 3; k++) { const x = cx + (rnd() - 0.5) * TC, y = cy + (rnd() - 0.5) * TC; b.fillStyle = '#1e1a16'; b.beginPath(); b.arc(x, y, 2 + rnd() * 1.5, 0, Math.PI * 2); b.fill(); b.fillStyle = '#4a3a2a'; b.beginPath(); b.arc(x - 0.6, y - 0.6, 1, 0, Math.PI * 2); b.fill(); }
  for (let k = 0; k < 4; k++) { b.fillStyle = `rgba(120,115,105,${0.25 + rnd() * 0.2})`; b.beginPath(); b.arc(cx + (rnd() - 0.5) * TC * 1.2, cy + (rnd() - 0.5) * TC * 1.2, 1 + rnd() * 2, 0, Math.PI * 2); b.fill(); }   // ash
  mmDirty = true;
}
function drawFires() {
  const now = performance.now() / 1000;
  if (mmDirty && Math.floor(now * 2) !== drawFires.mmT) { drawFires.mmT = Math.floor(now * 2); mmDirty = false; const m = mmBg.getContext('2d'); m.drawImage(bg, 0, 0, mmBg.width, mmBg.height); }
  for (const k in game.fires) {
    const f = game.fires[k], i = +k, cx = (i % TCOLS) * TC + TC / 2, cy = Math.floor(i / TCOLS) * TC + TC / 2;
    if (!visibleAt(cx, cy)) continue;
    const life = Math.min(1, f.t / 0.5) * (f.t > FIRE_BURN - 1 ? (FIRE_BURN - f.t) : 1);
    for (let j = 0; j < 4; j++) {
      const a = j * 1.7 + i, x = cx + Math.cos(a) * 7, y = cy + Math.sin(a) * 7, fl = 0.6 + 0.4 * Math.sin(now * 12 + j * 2 + i), r = (8 + 6 * fl) * life;
      puff('fire', x, y - r * 0.2, r * 1.4, 0.95 * life);
    }
    for (let j = 0; j < 3; j++) {   // a column of smoke, drifting on the wind (v6.18)
      const p = (now * 0.45 + i * 0.13 + j / 3) % 1;
      puff('smokeD', cx + p * 18 + Math.sin(now + j) * 2, cy - 10 - p * 46, 7 + p * 15, 0.55 * (1 - p) * Math.min(1, p * 6) * life);
    }
    for (let j = 0; j < 3; j++) {   // embers
      const p = (now * 0.9 + i * 0.29 + j * 0.37) % 1, x = cx + Math.sin(i + j * 2.3) * 9 + p * 10, y = cy - p * 34;
      ctx.fillStyle = `rgba(255,${190 - 90 * p | 0},70,${(1 - p) * life})`; ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
}

// ---------- Napalm Strike (v5.67) ----------
// With a Satellite Radar you can call a Napalm Strike once every 5 minutes (the first as soon as the Radar is up): a plane
// comes in from your side and lays a 300-long strip of fire on ground you can see, centred where you tapped. The fire burns
// for 6 s: deadly to infantry (70 a second), it hurts vehicles a little (12) and buildings a bit (20, was 15). It never hurts your
// own side, and aircraft fly over it. The computer (Hard) calls it on your bunched-up units.
const NAPALM_EVERY = 300, NAPALM_LEN = 300, NAPALM_HALF = 26, NAPALM_DELAY = 1.6, NAPALM_BURN = 6, NAPALM_FLIGHT = 0.5;
const NAPALM_PASSES = [0, Math.PI / 3, -Math.PI / 3], NAPALM_PASS_GAP = 3;   // (v5.84, your call: the plane turns round and makes 3 passes, each across the target at another angle, 3 s apart)
const NAPALM_DPS = { infantry: 55, vehicle: 10, building: 17 };   // (v5.85, your call: lowered to meet the Orbital Barrage in the middle now it makes 3 passes; was 70 / 12 / 20)   // (buildings 15 until v5.74: your call, slightly more)
const hasSatellite = team => game.ents.some(b => b.team === team && b.type === 'satellite' && b.built && b.hp > 0);
const strikeKind = team => allowed(team, 'napalm') ? 'napalm' : 'barrage';   // the Satellite Radar's power: Napalm (the Ashen) or the Orbital Barrage (the Legion), v5.74
const hasNapalm = team => hasSatellite(team);   // (either power; see strikeKind)
const napalmReady = team => hasNapalm(team) && (game.napalmAt[team] === null || game.time >= game.napalmAt[team]);
const napalmWait = team => game.napalmAt[team] === null ? 0 : Math.max(0, game.napalmAt[team] - game.time);
function napalmLine(team, x, y) {   // the strip: along the plane's path, which comes from the caller's HQ toward the target
  const from = hqOf(team) || { x: START[team].x, y: START[team].y };
  let dx = x - from.x, dy = y - from.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  return { x1: x - dx * NAPALM_LEN / 2, y1: y - dy * NAPALM_LEN / 2, x2: x + dx * NAPALM_LEN / 2, y2: y + dy * NAPALM_LEN / 2, dx, dy };
}
function napalmLines(team, x, y) {   // all 3 passes: the first from the caller's HQ, the others turned 60 degrees either way
  const l = napalmLine(team, x, y);
  return NAPALM_PASSES.map(a => { const c = Math.cos(a), sn = Math.sin(a), dx = l.dx * c - l.dy * sn, dy = l.dx * sn + l.dy * c;
    return { x1: x - dx * NAPALM_LEN / 2, y1: y - dy * NAPALM_LEN / 2, x2: x + dx * NAPALM_LEN / 2, y2: y + dy * NAPALM_LEN / 2, dx, dy }; });
}
function callNapalm(team, x, y) {
  if (!napalmReady(team) || !visibleAt(x, y, team)) return false;
  if (strikeKind(team) === 'barrage') return callBarrage(team, x, y);
  napalmLines(team, x, y).forEach((l, k) => game.strikes.push({ team, ...l, t: -k * NAPALM_PASS_GAP }));   // (3 passes, v5.84)
  game.napalmAt[team] = game.time + NAPALM_EVERY;
  if (team === 1 && visibleAt(x, y, 0)) game.effects.push({ kind: 'text', x, y: y - 30, text: 'Napalm incoming!', t: 0, color: '#ff8a50' });
  return true;
}
const segDistTo = (px, py, s) => segDist(px, py, s.x1, s.y1, s.x2, s.y2);
function updateNapalm(dt) {
  for (const st of game.strikes) {
    st.t += dt;
    const burn = st.t - NAPALM_DELAY;
    if (burn >= 0 && !st.sfx) { st.sfx = true; sfx('napalm', (st.x1 + st.x2) / 2, (st.y1 + st.y2) / 2); }
    if (burn < 0 || burn > NAPALM_BURN) continue;
    const lit = Math.min(1, burn / NAPALM_FLIGHT);   // the fire spreads along the strip as the plane passes
    const ex = st.x1 + (st.x2 - st.x1) * lit, ey = st.y1 + (st.y2 - st.y1) * lit, seg = { x1: st.x1, y1: st.y1, x2: ex, y2: ey };
    if (burn <= NAPALM_FLIGHT + dt) for (let k = 0; k <= lit * NAPALM_LEN; k += TC / 2) for (const side of [-NAPALM_HALF * 0.6, 0, NAPALM_HALF * 0.6])   // the trees under it catch fire (v5.84, your call), and spread as forest fires do
      igniteAt(st.x1 + st.dx * k - st.dy * side, st.y1 + st.dy * k + st.dx * side, st.team);
    for (const e of game.ents) {
      const own = e.team === st.team;   // (the caller's own units take a quarter, its buildings nothing, v5.75, your call)
      if ((own && !isUnit(e)) || e.team === NEUTRAL || e.hp <= 0 || e.air || e.boarded) continue;
      if (isWallType(e.type)) continue;
      const reach = isBuilding(e) ? NAPALM_HALF + Math.max(halfX(e), halfY(e)) * 0.7 : NAPALM_HALF + e.r * 0.5;
      if (segDistTo(e.x, e.y, seg) > reach) continue;
      const dps = isBuilding(e) ? NAPALM_DPS.building : isInfantry(e) ? NAPALM_DPS.infantry : NAPALM_DPS.vehicle;
      hurt(e, dps * dt * (own ? ownFlame(e) : 1), 'napalm', st.team);
      if (e.hp <= 0 && isInfantry(e) && Math.random() < 0.5) game.effects.push({ kind: 'text', x: e.x, y: e.y - 10, text: 'Burned!', t: 0, color: '#ffb070' });
    }
  }
  game.strikes = game.strikes.filter(st => st.t < NAPALM_DELAY + NAPALM_BURN + 6);   // (the scorch mark fades for 6 s after)
}
function drawNapalm() {
  const now = performance.now() / 1000;
  for (const st of game.strikes) {
    const burn = st.t - NAPALM_DELAY, len = NAPALM_LEN;
    // scorched ground: dark, fading out after the fire
    if (burn > 0) {
      const lit = Math.min(1, burn / NAPALM_FLIGHT), fade = burn > NAPALM_BURN ? Math.max(0, 1 - (burn - NAPALM_BURN) / 6) : 1;
      const ex = st.x1 + (st.x2 - st.x1) * lit, ey = st.y1 + (st.y2 - st.y1) * lit;
      if (visibleAt((st.x1 + ex) / 2, (st.y1 + ey) / 2) || visibleAt(st.x1, st.y1) || visibleAt(ex, ey)) {
        ctx.strokeStyle = `rgba(30,22,16,${0.45 * fade})`; ctx.lineCap = 'round'; ctx.lineWidth = NAPALM_HALF * 2;
        ctx.beginPath(); ctx.moveTo(st.x1, st.y1); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineCap = 'butt';
      }
      if (burn < NAPALM_BURN) {   // the flames: flickering tongues all along the strip, dying down at the end
        const die = burn > NAPALM_BURN - 1.5 ? (NAPALM_BURN - burn) / 1.5 : 1;
        for (let k = 0; k <= lit * len; k += 11) {
          const px = st.x1 + st.dx * k, py = st.y1 + st.dy * k;
          if (!visibleAt(px, py)) continue;
          const j = Math.sin(k * 1.7 + now * 11) * 0.5 + 0.5, side = Math.sin(k * 0.9 + now * 3) * NAPALM_HALF * 0.55;
          const qx = px - st.dy * side, qy = py + st.dx * side, r = (10 + 8 * j) * die;
          const g = ctx.createRadialGradient(qx, qy - r * 0.3, 1, qx, qy, r * 1.6);
          g.addColorStop(0, `rgba(255,240,170,${0.9 * die})`); g.addColorStop(0.4, `rgba(255,140,40,${0.75 * die})`); g.addColorStop(1, 'rgba(200,40,10,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(qx, qy, r * 1.6, 0, Math.PI * 2); ctx.fill();
          if ((k / 11 | 0) % 3 === 0) { ctx.fillStyle = `rgba(60,55,50,${0.25 * die})`; ctx.beginPath(); ctx.arc(qx + 4, qy - 14 - j * 10, 7 + j * 5, 0, Math.PI * 2); ctx.fill(); }   // smoke
        }
      }
    }
    // the plane: a dark jet with a shadow, flying in along the strip and away
    const along = (st.t - NAPALM_DELAY) / NAPALM_FLIGHT * len;   // distance past the strip's start
    if (along > -2200 && along < len + 1600) {
      const px = st.x1 + st.dx * along, py = st.y1 + st.dy * along, a = Math.atan2(st.dy, st.dx);
      ctx.save(); ctx.translate(px + 26, py + 34); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-14, -18); ctx.lineTo(-8, 0); ctx.lineTo(-14, 18); ctx.closePath(); ctx.fill(); ctx.restore();   // shadow on the ground
      ctx.save(); ctx.translate(px, py - 10); ctx.rotate(a);
      ctx.fillStyle = '#4a4f55'; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-14, -19); ctx.lineTo(-7, 0); ctx.lineTo(-14, 19); ctx.closePath(); ctx.fill();
      ctx.fillStyle = TEAMS[st.team].color; ctx.fillRect(-10, -3, 26, 6);
      ctx.fillStyle = '#9fd8ff'; ctx.fillRect(12, -1.5, 6, 3);
      ctx.fillStyle = 'rgba(255,170,80,0.8)'; ctx.beginPath(); ctx.arc(-12, 0, 3 + Math.random() * 2, 0, Math.PI * 2); ctx.fill();   // afterburner
      ctx.restore();
    }
  }
}
// ---------- Orbital Barrage (v5.74, the Legion's power from the Satellite Radar, your pick) ----------
// Every 5 minutes (sharing the Napalm timer): a blue lock-on marker, then 1.6 s later 10 heavy shells streak down at random
// spots inside a circle 120 across where you tapped, 0.18 s apart. Each: 65 damage (110 at first: it flattened a Refinery), splash 30; 1.6x buildings, 1.3x vehicles,
// 0.6x infantry; never your own side; aircraft untouched. Strong against bases and tank groups.
const BARRAGE_R = 120, BARRAGE_SHELLS = 12, BARRAGE_DMG = 70, BARRAGE_SPLASH = 30,   /* (v5.85, your call: raised to meet the Napalm in the middle; was 10 shells of 65, splash 30) */ BARRAGE_DELAY = 1.6, BARRAGE_GAP = 0.18;
function callBarrage(team, x, y) {
  for (let k = 0; k < BARRAGE_SHELLS; k++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * BARRAGE_R, gx = x + Math.cos(a) * r, gy = y + Math.sin(a) * r;
    game.grenades.push({ x0: gx + 40, y0: gy - 320, x: gx, y: gy, t: -(BARRAGE_DELAY + k * BARRAGE_GAP), dur: 0.45, arc: 1, team, dmg: BARRAGE_DMG, r: BARRAGE_SPLASH,
                         vsBuilding: 1.6, vsVehicle: 1.3, vsInfantry: 0.6, shell: true, orbital: true, srcType: 'barrage' });
  }
  game.napalmAt[team] = game.time + NAPALM_EVERY;
  game.effects.push({ kind: 'lock', x, y, t: 0, team });
  if (team === 1 && visibleAt(x, y, 0)) game.effects.push({ kind: 'text', x, y: y - 30, text: 'Orbital Barrage incoming!', t: 0, color: '#8cc4ff' });
  return true;
}
// the computer (the Legion, Hard) aims it at a cluster of your buildings and vehicles it can see or knows of
function aiBarrage() {
  const targets = game.ents.filter(u => u.team === 0 && u.hp > 0 && !u.air && (isBuilding(u) ? !isWallType(u.type) && game.ai.known.has(u.id) : visibleAt(u.x, u.y, 1) && !hiddenFrom(u, 1)));
  let best = null, bs = 0;
  for (const c of targets) {
    if (!visibleAt(c.x, c.y, 1) && !hasSatellite(1)) continue;
    let sc = 0; for (const u of targets) if (Math.hypot(u.x - c.x, u.y - c.y) < BARRAGE_R + 20) sc += isBuilding(u) ? 1.5 : isInfantry(u) ? 0.4 : 1;
    if (sc > bs && visibleAt(c.x, c.y, 1)) { bs = sc; best = c; }
  }
  if (best && bs >= (strikeWaited() > 60 ? 2.5 : 4)) callNapalm(1, best.x, best.y);   // (after a minute ready with nothing that good, a smaller target will do, v5.79)
}
// how long the computer's strike has been ready and unused (v5.79)
function strikeWaited() {
  const ai = game.ai;
  if (!napalmReady(1)) { ai.strikeReadyAt = null; return 0; }
  if (ai.strikeReadyAt == null) ai.strikeReadyAt = game.time;
  return game.time - ai.strikeReadyAt;
}

// The computer (Hard) calls its Napalm Strike on a bunch of your units: the spot where the most of them (infantry count
// full, vehicles a third) stand within reach of one strip, if that's at least 5.
function aiNapalm() {
  if (!napalmReady(1)) return;
  if (strikeKind(1) === 'barrage') return aiBarrage();   // (the Legion's power instead, v5.74)
  // (v5.79) after a minute ready with no bunch of 5, it settles for less, and your turrets in view count too (one each): it burns a way in for its wave
  const waited = strikeWaited() > 60;
  const yours = game.ents.filter(u => u.team === 0 && (isUnit(u) || (waited && isTurretType(u.type))) && !u.air && u.hp > 0 && visibleAt(u.x, u.y, 1) && !hiddenFrom(u, 1));
  let best = null, bs = 0;
  for (const c of yours) {
    const lines = napalmLines(1, c.x, c.y);
    let sc = 0; for (const u of yours) if (lines.some(line => segDist(u.x, u.y, line.x1, line.y1, line.x2, line.y2) < NAPALM_HALF + 10)) sc += isTurretType(u.type) ? 1 : isInfantry(u) ? 1 : 0.33;   // (all 3 passes, v5.84)
    if (sc > bs) { bs = sc; best = c; }
  }
  if (best && bs >= (waited ? 3 : 5)) callNapalm(1, best.x, best.y);
}

// ---------- Computer behaviours (v5.66, Normal and Hard) ----------
// Errands that take a unit or two away from the usual jobs for a while: a Buggy's scouting loop round the map (every 3 minutes),
// a Sniper harassing the edge of your base (every 7 minutes), and a pair of infantry going after an Extractor (every 4 minutes).
// Plus the retreat: a wave of 7+ that's losing and down to its last 2 runs home (infantry; a vehicle runs when it's the last of 4+).
// (Tanks running over infantry and infantry dodging tanks happen unit by unit: updateSoldier.)
const AI_ERRANDS = ['patrol', 'harass', 'xraid', 'retreat'];
// (v6.14, your call) a building of its outside its base area (or a turret or SAM Site anywhere) under fire, or with your units by it:
// a fifth of its army (at least 2) goes from home to deal with it; inside its base area everyone comes (the intruder rule).
// One squad a building at a time; another only once that one is gone or after 30 s.
const OUTLYING_SHARE = 5, OUTLYING_MIN = 2, OUTLYING_NEAR = 250, OUTLYING_AGAIN = 30;
function aiOutlyingSquads(army) {
  const ai = game.ai; ai.outSquads = ai.outSquads || {};
  const fighters = army.filter(u => u.type !== 'engineer');
  for (const b of game.ents) {
    if (b.team !== 1 || !isBuilding(b) || isWallType(b.type) || b.hp <= 0 || inBaseArea(b)) continue;
    let foe = b.hitAt && game.time - b.hitAt < 2 ? byId(b.hitBy) : null;
    if (!foe || foe.hp <= 0 || foe.team === 1 || foe.team === NEUTRAL) foe = null;
    if (!foe) { let bd = OUTLYING_NEAR; for (const e of game.ents) { if (e.team !== 0 || !isUnit(e) || e.hp <= 0) continue; const d = Math.hypot(e.x - b.x, e.y - b.y); if (d < bd && visibleAt(e.x, e.y, 1) && !hiddenFrom(e, 1)) { bd = d; foe = e; } } }
    if (!foe) continue;
    const sq = ai.outSquads[b.id];
    if (sq && game.time - sq.at < OUTLYING_AGAIN && sq.ids.some(id => { const u = byId(id); return u && u.hp > 0 && u.team === 1; })) continue;   // its squad is on the way
    const want = Math.max(OUTLYING_MIN, Math.round(fighters.length / OUTLYING_SHARE));
    const free = fighters.filter(u => (!u.role || u.role === 'guard') && !(u.order && u.order.type === 'attack' && byId(u.order.target)) && canHit(u, foe))
      .sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y)).slice(0, want);
    if (!free.length) continue;
    for (const u of free) { u.order = visibleAt(foe.x, foe.y, 1) ? { type: 'attack', target: foe.id, defend: true } : { type: 'attackmove', x: foe.x, y: foe.y }; u.passive = false; }
    ai.outSquads[b.id] = { ids: free.map(u => u.id), at: game.time };
  }
}
const PATROL_CLEAR = 700;   // how far its scouting loop keeps from any base
const PATROL_EVERY = 180, HARASS_EVERY = 420, XRAID_EVERY = 240, HARASS_TIME = 150, XRAID_TIME = 90;
// a spot near (x, y) that a unit can stand on (nudged toward the middle of the map if it's water or rock)
function landNear(x, y, vehicle) {
  for (let k = 0; k <= 12; k++) {
    const px = x + (W / 2 - x) * k / 14, py = y + (H / 2 - y) * k / 14;
    if (walkable(terrainAt(px, py), vehicle) && !elevAt(px, py)) return { x: px, y: py };
  }
  return null;
}
function aiBehaviours(D, army, hq, rally) {
  const ai = game.ai, now = game.time;
  const free = army.filter(u => !u.role && !(u.order && u.order.type === 'attack'));
  const yoursNear = (u, r) => game.ents.filter(o => o.team === 0 && isCombat(o) && !o.air && o.hp > 0 && visibleAt(o.x, o.y, 1) && !hiddenFrom(o, 1) && Math.hypot(o.x - u.x, o.y - u.y) < r);
  const sendHome = u => { u.role = null; u.passive = false; u.order = { type: 'move', x: rally.x + (Math.random() - .5) * 60, y: rally.y + (Math.random() - .5) * 60 }; u.errand = null; };

  // ---- retreat: a wave of 7+ that is losing and down to fewer than 3 runs home (infantry only); a vehicle runs when it's the
  // last one left of a group of 4+ vehicles. "Losing": more of your fighters near them than they have left.
  const wave = army.filter(u => u.role === 'wave'), wi = ai.waveInfo;
  if (wi && wave.length) {
    const near = new Set(); for (const u of wave) for (const o of yoursNear(u, 350)) near.add(o);
    const losing = near.size > wave.length;
    const inf = wave.filter(isInfantry), veh = wave.filter(u => !isInfantry(u));
    const run = [];
    if (losing && wi.size >= 7 && wave.length < 3) run.push(...inf);
    if (losing && wi.vehicles >= 4 && veh.length === 1) run.push(veh[0]);
    for (const u of run) { u.role = 'retreat'; u.passive = true; u.order = { type: 'move', x: rally.x, y: rally.y }; u.holdUntil = 0; }
    if (run.length) wi.fled = true;
  }
  for (const u of army.filter(u => u.role === 'retreat')) if (!u.order || Math.hypot(u.x - rally.x, u.y - rally.y) < 120) { u.role = null; u.passive = false; }

  // ---- scout patrol: a Buggy drives a loop round the map every 3 minutes, without stopping to fight
  const pat = army.find(u => u.role === 'patrol');
  const patrolDue = !pat && now - (ai.patrolAt ?? -999) > PATROL_EVERY && now > 180;
  const buggyFor = u => u.type === 'buggy' && (!u.role || u.role === 'guard' || u.role === 'hqguard') && !(u.order && u.order.type === 'attack');   // (a guard can go: one takes its place)
  ai.patrolWant = patrolDue && !army.some(buggyFor);   // none spare: its War Factory makes one for the job
  if (patrolDue) {
    const b = army.find(buggyFor);
    if (b) {
      // the loop skips the bases (v5.72, your call): no point within 700 of either side's start, any HQ, or a building of yours it has seen
      const bases = [START[0], START[1], ...game.ents.filter(e => e.type === 'hq' && e.hp > 0), ...[...ai.known.values()].filter(k => k.type !== 'wall' && k.type !== 'gate')];
      const m = 260, pts = [[m, m], [W / 2, m], [W - m, m], [W - m, H / 2], [W - m, H - m - 180], [W / 2, H - m - 180], [m, H - m - 180], [m, H / 2]].map(([x, y]) => landNear(x, y, false)).filter(p => p && !bases.some(q => Math.hypot(q.x - p.x, q.y - p.y) < PATROL_CLEAR));
      let first = 0, bd = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; first = i; } });
      b.role = 'patrol'; b.passive = true; b.errand = { pts: pts.slice(first).concat(pts.slice(0, first)), i: 0 }; b.order = null;
      ai.patrolAt = now;
    }
  }
  if (pat) {
    const er = pat.errand;
    if (!er || er.i >= er.pts.length) sendHome(pat);
    else if (!pat.order) { const p = er.pts[er.i]; if (Math.hypot(pat.x - p.x, pat.y - p.y) < 90) er.i++; else if (er.last === er.i) er.i++; else { er.last = er.i; pat.order = { type: 'move', x: p.x, y: p.y }; } }   // (a point it couldn't reach: on to the next)
  }

  // ---- harassing Sniper: every 7 minutes one goes to the edge of your base, picks off what comes in range, and runs off
  // when your units come close, then comes back; after 2.5 minutes it goes home
  const har = army.find(u => u.role === 'harass');
  const yourBuildings = [...ai.known.values()].filter(k => k.type !== 'wall' && k.type !== 'gate');
  const harassDue = !har && now - (ai.harassAt ?? -999) > HARASS_EVERY && now > 300 && yourBuildings.length;
  const sniperFor = u => u.type === 'sniper' && (!u.role || u.role === 'hill') && !(u.order && u.order.type === 'attack');
  ai.harassWant = harassDue && !army.some(sniperFor);   // none spare (they've all gone off with waves): its Barracks trains one for the job
  if (harassDue) {
    const sn = army.find(sniperFor);
    if (sn) {
      const b = yourBuildings.reduce((a, k) => Math.hypot(k.x - hq.x, k.y - hq.y) < Math.hypot(a.x - hq.x, a.y - hq.y) ? k : a);   // your building nearest its side
      const ang = Math.atan2(hq.y - b.y, hq.x - b.x), spot = landNear(b.x + Math.cos(ang) * 260, b.y + Math.sin(ang) * 260, false);
      if (spot) {
        const back = landNear(spot.x + Math.cos(ang) * 260, spot.y + Math.sin(ang) * 260, false) || spot;
        sn.role = 'harass'; sn.passive = true; sn.errand = { spot, back, phase: 'go', until: now + HARASS_TIME }; sn.order = { type: 'move', x: spot.x, y: spot.y };
        ai.harassAt = now;
      }
    }
  }
  if (har) {
    const er = har.errand;
    if (!er || now > er.until) sendHome(har);
    else {
      const close = yoursNear(har, 130).length > 0;
      if (close && er.phase !== 'flee') { er.phase = 'flee'; har.passive = true; har.order = { type: 'move', x: er.back.x, y: er.back.y }; }   // too close: run
      else if (er.phase === 'flee' && !har.order && !yoursNear(har, 200).length) { er.phase = 'go'; har.order = { type: 'move', x: er.spot.x, y: er.spot.y }; }   // shaken off: back to the edge
      else if (er.phase === 'go' && !har.order) { er.phase = 'snipe'; har.passive = false; }   // in place: snipe (it holds its ground and shoots what's in range)
    }
  }

  // ---- Extractor raid: every 4 minutes two infantry (Rocket Soldiers if it has them) go after one of your Extractors:
  // the last one it saw, or else the ore by one of your Refineries; they don't stop to fight on the way
  ai.seenX = ai.seenX || {};
  for (const x of game.ents) if (x.team === 0 && x.type === 'extractor' && visibleAt(x.x, x.y, 1)) ai.seenX[x.id] = { x: x.x, y: x.y, t: now };
  for (const id in ai.seenX) { const x = byId(+id); if (!x || x.hp <= 0 || x.team !== 0) delete ai.seenX[id]; }
  const raiders = army.filter(u => u.role === 'xraid');
  if (!raiders.length && now - (ai.xraidAt ?? -999) > XRAID_EVERY && now > 300) {
    const seen = Object.values(ai.seenX).sort((a, b) => b.t - a.t)[0];
    const ref = yourBuildings.find(k => k.type === 'refinery');
    const ore = !seen && ref ? findOre(ref.x, ref.y, 500, 0, false) : null;
    const goal = seen ? { x: seen.x, y: seen.y } : ore ? { x: ore.x, y: ore.y } : null;
    const pick = free.filter(u => isInfantry(u) && u.type !== 'sniper' && u.type !== 'engineer' && u.type !== 'civilian').sort((a, b) => (b.type === 'rocket') - (a.type === 'rocket')).slice(0, 2);
    if (goal && pick.length === 2) {
      for (const u of pick) { u.role = 'xraid'; u.passive = true; u.errand = { goal, until: now + XRAID_TIME + Math.hypot(goal.x - u.x, goal.y - u.y) / STATS[u.type].speed, look: 0 }; u.order = { type: 'move', x: goal.x, y: goal.y }; }
      ai.xraidAt = now;
    }
  }
  for (const u of raiders) {
    const er = u.errand;
    if (!er || now > er.until) { sendHome(u); continue; }
    if (u.order && u.order.type === 'attack' && byId(u.order.target) && byId(u.order.target).hp > 0) continue;
    const x = game.ents.filter(v => v.team === 0 && v.type === 'extractor' && v.hp > 0 && visibleAt(v.x, v.y, 1) && Math.hypot(v.x - u.x, v.y - u.y) < 400).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
    if (x) { u.passive = false; u.order = { type: 'attack', target: x.id }; continue; }
    if (!u.order) { if (++er.look > 20 / D.think) sendHome(u); else { const s2 = Object.values(ai.seenX).sort((a, b) => b.t - a.t)[0]; if (s2 && Math.hypot(s2.x - u.x, s2.y - u.y) > 60) u.order = { type: 'move', x: s2.x, y: s2.y }; } }   // nothing here: try where one was last seen, else give up
  }
}

// The plateaus worth holding, best first: on its own half of the map, the river lookouts first, then the ones
// nearest the middle. Each comes with a few spots along its top edge, facing the middle (where enemies come from).
function aiHillSpots(team = 1) {   // (the test player borrows this for its own side)
  const hq = hqOf(team); if (!hq) return [];
  const foe = START[1 - team], mid = { x: W / 2, y: H / 2 }, out = [];
  for (const base of MAP.plateaus || []) for (const pl of [base, { ...base, x: W - base.x, y: H - base.y }]) {
    if (Math.hypot(pl.x - hq.x, pl.y - hq.y) > Math.hypot(pl.x - foe.x, pl.y - foe.y)) continue;   // the enemy's half
    // every bit of standable high ground on this plateau; the edge that faces the middle is where to stand
    const tiles = [], R = Math.max(pl.rx, pl.ry) + 30;
    for (let y = pl.y - R; y <= pl.y + R; y += TC) for (let x = pl.x - R; x <= pl.x + R; x += TC) {
      const cx = (Math.floor(x / TC) + 0.5) * TC, cy = (Math.floor(y / TC) + 0.5) * TC;
      if (elevAt(cx, cy) && terrainAt(cx, cy) === T.GRASS && Math.hypot(cx - pl.x, cy - pl.y) < R) tiles.push({ x: cx, y: cy, d: Math.hypot(cx - mid.x, cy - mid.y) });
    }
    if (tiles.length < 6) continue;
    tiles.sort((p, q) => p.d - q.d);
    const spots = [];
    for (const t of tiles) { if (spots.length >= 5) break; if (Math.hypot(t.x - tiles[0].x, t.y - tiles[0].y) < 90 && spots.every(s => Math.hypot(s.x - t.x, s.y - t.y) >= 26)) spots.push({ x: t.x, y: t.y }); }
    if (spots.length) out.push({ x: pl.x, y: pl.y, spots, score: (pl.overhang ? -10000 : 0) + Math.hypot(pl.x - mid.x, pl.y - mid.y) });
  }
  return out.sort((p, q) => p.score - q.score);
}
// The Ashen's forest ambushes (v5.78, your idea): it picks a few deep patches of forest on its half of the map, near the
// way between the bases, and posts its Stalkers there two at a time. In the trees they're hidden even when firing, so
// they pick off whatever walks past; they hold their spot rather than chase out into the open.
const STALKERS_BY = { Easy: 2, Normal: 4, Hard: 6, Mission: 2 };
function aiForestPosts() {
  const ai = game.ai, hq = hqOf(1); if (!hq) return [];
  if (ai.forestPosts) return ai.forestPosts;
  const foe = hqOf(0) || START[0], posts = [], cands = [];
  for (let r = 1; r < TROWS - 1; r += 2) for (let c = 1; c < TCOLS - 1; c += 2) {
    if (terrain[r * TCOLS + c] !== T.FOREST) continue;
    let n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (terrain[(r + dr) * TCOLS + c + dc] === T.FOREST) n++;
    if (n < 8) continue;   // deep enough to hide in
    const x = c * TC + TC / 2, y = r * TC + TC / 2, dh = Math.hypot(x - hq.x, y - hq.y), df = Math.hypot(x - foe.x, y - foe.y);
    if (dh < 300 || dh > df) continue;   // its own half, not on top of its base
    cands.push({ x, y, score: segDist(x, y, hq.x, hq.y, foe.x, foe.y) + dh * 0.15 });   // near the road between the bases
  }
  cands.sort((a, b) => a.score - b.score);
  for (const p of cands) { if (posts.length >= 4) break; if (posts.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 260)) posts.push({ x: p.x, y: p.y }); }
  ai.forestPosts = posts;
  return posts;
}
// The computer's Flamethrowers (v6.05, your call "smarter"): they're deadly up close but die crossing open ground (a Sniper
// outranges them about 3 to 1), so they no longer go on attack waves. One waits hidden at each forest post (beside the
// Stalkers) to burn whatever comes past; the rest, and all of them on a map with no forest posts, guard the base entrances.
function aiFlamers(army) {
  const posts = aiForestPosts(), flamers = army.filter(u => u.type === 'flamer');
  for (const u of flamers) {
    if (u.role === 'forest' || (u.role && u.role !== 'guard')) continue;   // (posted, or busy: healing, a wave it was already on)
    const k = posts.findIndex((p, i) => !flamers.some(v => v.role === 'forest' && v.post === i));
    if (k >= 0) { u.role = 'forest'; u.post = k; u.passive = false; u.order = null; }
    else if (!u.role) u.role = 'guard';
  }
  for (const u of flamers) if (u.role === 'forest') {
    const p = posts[u.post % posts.length], x = p.x, y = p.y + 24;
    if (!u.order && Math.hypot(u.x - x, u.y - y) > 30) u.order = { type: 'move', x, y };
  }
}
function aiForestStalkers(army) {
  const posts = aiForestPosts(); if (!posts.length) return;
  const stalkers = army.filter(u => u.type === 'stalker');
  for (const u of stalkers) {
    if (u.role === 'forest') continue;
    if (u.role && u.role !== 'guard') continue;   // (busy: healing, an errand, a wave)
    const k = posts.map((p, i) => i).sort((a, b) => stalkers.filter(v => v.role === 'forest' && v.post === a).length - stalkers.filter(v => v.role === 'forest' && v.post === b).length)[0];
    if (stalkers.filter(v => v.role === 'forest' && v.post === k).length >= 2) continue;   // every post has its pair
    u.role = 'forest'; u.post = k; u.passive = false; u.order = null;
  }
  stalkers.filter(u => u.role === 'forest').forEach((u, j) => {
    const p = posts[u.post % posts.length], side = j % 2 ? 18 : -18, x = p.x + side, y = p.y + (j % 2 ? 10 : -10);
    if (!u.order && Math.hypot(u.x - x, u.y - y) > 30) u.order = { type: 'move', x, y };
  });
}
// The Legion's Bulwarks carry infantry (v5.78, you noticed it never did): an empty or part-full Bulwark at home calls the
// infantry waiting there to climb in (up to 5); it rides out with the wave, and the moment enemies are close it lets them
// out to fight beside it. Riders count towards the wave's size.
const BULWARK_RIDERS = ['soldier', 'grenadier', 'rocket', 'flamer', 'stalker', 'sniper'];
function aiBulwarks(army, rally) {
  for (const c of army.filter(u => u.type === 'bulwark' && u.hp > 0)) {
    const cargo = c.cargo || [];
    const foe = game.ents.find(o => o.team !== c.team && o.team !== NEUTRAL && o.hp > 0 && !o.air && (isUnit(o) || STATS[o.type].dmg || isBuilding(o)) && Math.hypot(o.x - c.x, o.y - c.y) < 280 && visibleAt(o.x, o.y, c.team) && !hiddenFrom(o, c.team));
    if (foe && cargo.length) {   // trouble: everybody out, and into the fight
      const dest = c.order && (c.order.type === 'attackmove' || c.order.type === 'move') ? { x: c.order.x, y: c.order.y } : { x: foe.x, y: foe.y };
      const out = cargo.slice(); unloadCarrier(c);
      for (const p of out) { p.role = c.role === 'wave' ? 'wave' : null; p.passive = false; p.order = { type: 'attackmove', x: dest.x + (Math.random() - 0.5) * 50, y: dest.y + (Math.random() - 0.5) * 50 }; }
      continue;
    }
    const home = Math.hypot(c.x - rally.x, c.y - rally.y) < 400 || (!c.role && !!waitSpotOf(c));   // (or waiting at its spot, v5.83)
    if (foe || !home || c.role === 'wave' || cargo.length >= BULWARK_CAP) continue;
    const boarding = army.filter(u => u.order && u.order.board === c.id).length;
    let room = BULWARK_CAP - cargo.length - boarding;
    if (room <= 0) continue;
    const near = army.filter(u => BULWARK_RIDERS.includes(u.type) && !u.role && !(u.order && (u.order.board || u.order.type === 'attack')) && Math.hypot(u.x - c.x, u.y - c.y) < (waitSpotOf(u) ? 1000 : 350))   /* (infantry waiting at another spot walk over, v5.83) */
      .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    for (const u of near) { if (room-- <= 0) break; u.order = { type: 'move', x: c.x, y: c.y, board: c.id }; }
  }
}
const RANGED = ['sniper', 'rocket', 'grenadier', 'soldier', 'civilian'];   // who it sends up the hills, best first
function aiHoldHills(army, spare, size) {
  const ai = game.ai, D = diff();
  if (!ai.hills) ai.hills = aiHillSpots().slice(0, D.hill);
  let sentOne = false;
  ai.hills.forEach((h, k) => {
    const squad = army.filter(u => u.role === 'hill' && u.hill === k);
    const earlierFull = ai.hills.slice(0, k).every((_, i) => army.filter(u => u.role === 'hill' && u.hill === i).length >= size);
    if (squad.length < size && earlierFull && !sentOne) {
      const pick = spare().filter(u => RANGED.includes(u.type)).sort((a, b) => RANGED.indexOf(a.type) - RANGED.indexOf(b.type)).slice(0, 1);
      if (pick.length) sentOne = true;
      for (const u of pick) { u.role = 'hill'; u.hill = k; u.passive = false; u.order = null; squad.push(u); }
    }
    // a Sniper waiting at home takes the place of a lesser unit up there (Snipers are the best at holding high ground)
    if (squad.length >= size && !sentOne) {
      const sn = spare().find(u => u.type === 'sniper'), worst = squad.filter(u => u.type !== 'sniper').sort((a, b) => RANGED.indexOf(b.type) - RANGED.indexOf(a.type))[0];
      if (sn && worst) { worst.role = null; worst.order = null; squad.splice(squad.indexOf(worst), 1, sn); sn.role = 'hill'; sn.hill = k; sn.passive = false; sn.order = null; sentOne = true; }
    }
    squad.forEach((u, j) => {
      const s = h.spots[j % h.spots.length], k2 = Math.floor(j / h.spots.length), x = s.x + k2 * 12, y = s.y - k2 * 10;   // a second lot stands just beside the first
      if (!u.order && Math.hypot(u.x - x, u.y - y) > 30) u.order = { type: 'move', x, y };
    });
  });
}
// wounded units at home (guards and those waiting for the next wave), and badly hurt ones posted out or on a wave not far off,
// go and stand on the Medbay until they're patched up:
// up to 5 infantry at a time, or one vehicle when no infantry are waiting
const foeNear = u => game.ents.some(o => o.team !== u.team && o.team !== NEUTRAL && o.hp > 0 && (isUnit(o) || STATS[o.type].dmg) && Math.hypot(o.x - u.x, o.y - u.y) < STATS[u.type].sight);
function aiHeal(army, med) {
  const healers = army.filter(u => u.role === 'heal');
  for (const u of healers) {
    if (!med || u.hp >= u.maxHp * 0.95) { u.role = null; if (u.order && u.order.type === 'move') u.order = null; }
    else if (!u.order) { const p = medbaySpots(med)[healers.filter(v => v.role === 'heal').indexOf(u) % 5]; if (Math.hypot(u.x - p.x, u.y - p.y) > 12) u.order = { type: 'move', x: p.x, y: p.y }; }
  }
  if (!med) return;
  const now = army.filter(u => u.role === 'heal');
  const vehicleIn = now.some(u => !isInfantry(u));
  const away = u => u.role === 'hill' || u.role === 'garrison' || u.role === 'outpost' || u.role === 'forest' || u.role === 'fieldguard' || u.role === 'wave';   // posted out, or on a wave: only when badly hurt and not far off
  const critical = u => u.hp < u.maxHp * 0.35 && Math.hypot(u.x - med.x, u.y - med.y) < 500;   // nearly dead with the Medbay close by: go now, even out of a fight (v5.78: your report, a tank dying right beside one)
  const wounded = army.filter(u => u.role !== 'mission' && critical(u) || !(u.order && u.order.type === 'attack') && (
      ((!u.role || u.role === 'guard' || u.role === 'hqguard') && u.hp < u.maxHp * 0.55 && Math.hypot(u.x - med.x, u.y - med.y) < 900) ||
      (u.role === 'wave' && !u.order && u.hp < u.maxHp * 0.6 && !foeNear(u)) ||   // left idle after a fight, wounded: its chance to get patched up
      (away(u) && u.hp < u.maxHp * 0.4 && Math.hypot(u.x - med.x, u.y - med.y) < 700)))
    .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
  const inf = wounded.filter(isInfantry), veh = wounded.filter(u => !isInfantry(u));
  let add = [];
  if (!vehicleIn && inf.length) add = inf.slice(0, Math.max(0, STATS.medbay.slots - now.length));
  else if (!now.length && veh.length) add = [veh[0]];
  const spots = medbaySpots(med);
  for (const u of add) { u.role = 'heal'; u.passive = false; const p = spots[now.length % 5]; now.push(u); u.order = { type: 'move', x: p.x, y: p.y }; }
}

function aiGarrisonDerricks(army, spare, size) {
  for (const u of army) if (u.role === 'garrison') { const d = byId(u.post); if (!d || d.team !== 1) { u.role = null; u.post = null; } }   // lost it: back to the pool
  for (const d of game.ents) {
    if (d.type !== 'derrick' || d.team !== 1) continue;
    const g = army.filter(u => u.role === 'garrison' && u.post === d.id);
    if (g.length < size) {
      const pick = spare().sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y)).slice(0, 1);   // one at a time
      for (const u of pick) { u.role = 'garrison'; u.post = d.id; u.passive = false; u.order = null; g.push(u); }
    }
    g.forEach((u, j) => {
      const a = 1.2 + j * 2.1, rr = 70 + Math.floor(j / 3) * 26, x = d.x + Math.cos(a) * rr, y = d.y + Math.sin(a) * rr;
      if (!u.order && Math.hypot(u.x - x, u.y - y) > 40) u.order = { type: 'move', x, y };
    });
  }
}

// Field guards (v5.94, your call: "guard extractors properly"): where one of its Extractors is attacked, the computer posts a few spare
// units (Hard 3, Normal 2) at that spot and keeps them there until 5 minutes after the last attack, up to 3 fields at once. They hold
// their spot like its Derrick guards: the base alarm only pulls them in if it's close, and waves don't take them.
const FIELD_GUARDS = { Hard: 3, Normal: 2 }, FIELD_GUARD_FOR = 300, FIELD_GUARD_MAX = 3;
function aiGuardFields(army, spare, D) {
  const ai = game.ai, size = FIELD_GUARDS[D.label] || 0;
  if (!size) return;
  ai.fields = (ai.fields || []).filter(f => game.time - f.t < FIELD_GUARD_FOR);
  for (const x of game.ents) {   // a raid on one of its Extractors: note the spot (or freshen one close by)
    if (x.type !== 'extractor' || x.team !== 1 || !x.hitAt || game.time - x.hitAt > 2) continue;
    const foe = byId(x.hitBy), by = foe ? foe.team : x.lastHitTeam;   // (the raider may be dead or gone by now: the hit still counts)
    if (by !== 0 && by !== 1 || by === 1) continue;
    const f = ai.fields.find(f => Math.hypot(f.x - x.x, f.y - x.y) < 300);
    if (f) f.t = game.time; else if (ai.fields.length < FIELD_GUARD_MAX) ai.fields.push({ id: (ai.fieldN = (ai.fieldN || 0) + 1), x: x.x, y: x.y, t: game.time });
  }
  for (const u of army) if (u.role === 'fieldguard' && !ai.fields.some(f => f.id === u.post)) { u.role = null; u.post = null; }   // all quiet there: back to the pool
  for (const f of ai.fields) {
    const g = army.filter(u => u.role === 'fieldguard' && u.post === f.id);
    if (g.length < size) {
      const pick = spare().filter(u => !isVehicle(u) || u.type === 'buggy' || u.type === 'light' || u.type === 'bike').sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y)).slice(0, size - g.length);
      for (const u of pick) { u.role = 'fieldguard'; u.post = f.id; u.passive = false; u.order = null; g.push(u); }
    }
    g.forEach((u, j) => {
      const a = j * 2.1, x = f.x + Math.cos(a) * 60, y = f.y + Math.sin(a) * 60;
      if (!u.order && Math.hypot(u.x - x, u.y - y) > 40) u.order = { type: 'attackmove', x, y };
    });
  }
}

// Places worth holding with spare units, on its own side: among the gold on the middle island under its lookout,
// the middle of the island, and its ends of the river crossings. Worked out once per game.
function aiOutpostSpots() {
  const hq = hqOf(1); if (!hq) return [];
  const side = Math.sign(hq.x - riverX(hq.y)) || 1, out = [];
  const look = (MAP.plateaus || []).map(pl => [pl, { ...pl, x: W - pl.x, y: H - pl.y }]).flat().filter(pl => pl.overhang && Math.sign(pl.x - riverX(pl.y)) === side)[0];
  if (look) { const a = Math.atan2(look.y - ISLAND.y, look.x - ISLAND.x); out.push({ key: 'island-gold', x: ISLAND.x + Math.cos(a) * 330, y: ISLAND.y + Math.sin(a) * 330, cap: 6 }); }
  out.push({ key: 'island-middle', x: ISLAND.x + side * 60, y: ISLAND.y, cap: 4 });
  for (const b of BRIDGES) out.push({ key: 'bridge@' + Math.round(b.x) + ',' + Math.round(b.y), x: b.x + side * (b.hw + 70), y: b.y, cap: 4 });
  return out.filter(o => { const t = terrainAt(o.x, o.y); return t === T.GRASS || t === T.FOREST; }).filter(o => Math.sign(o.x - riverX(o.y)) === side || o.key.startsWith('island'));
}
function aiManOutposts(army, spare) {
  const ai = game.ai;
  if (!ai.outposts) ai.outposts = aiOutpostSpots();
  let sent = false;
  for (const o of ai.outposts) {
    const crew = army.filter(u => u.role === 'outpost' && u.post === o.key);
    if (!sent && crew.length < o.cap) {
      const u = spare().sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0];
      if (u) { u.role = 'outpost'; u.post = o.key; u.passive = false; u.order = null; crew.push(u); sent = true; }
    }
    crew.forEach((u, j) => {
      const a = j * 2.4, rr = 18 * Math.sqrt(j), x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr;
      if (!u.order && Math.hypot(u.x - x, u.y - y) > 35) u.order = { type: 'move', x, y };
    });
  }
}

// When the ore near its refineries is nearly gone, it heads for the nearest field it knows about:
// cheap Power Plants as stepping stones to stretch its build area, then a refinery right by the ore.
// Returns how much money it wants to keep for that (0 if it isn't expanding).
function aiExpand(hq, refineries, sent) {
  if (aiRunSettler()) return 0;   // a Settler it bought is on its way to a new base: nothing else until it has deployed
  if (!canStartBuilding(1)) return 0;   // one building at a time (v5.70)
  if (refineries.length >= 4 || (!sent && game.time < 200) || aiBlocked('expand')) return 0;
  const oreNear = (x, y, r) => game.ore.reduce((s, o) => s + (o.amount > 0 && Math.hypot(o.x - x, o.y - y) < r ? o.amount : 0), 0);
  if (refineries.some(r => !r.built || oreNear(r.x, r.y, 450) > (diff().expandAt || 600) * ORE_MULT)) return 0;   // still plenty to mine (Hard moves on sooner)
  // never more than a few stepping stones
  if (game.ents.filter(e => e.team === 1 && e.type === 'power').length >= diff().plants + 4) return 0;
  // the nearest known ore on its own side of the river (it can't build across water) that isn't already by a refinery
  const mySide = Math.sign(hq.x - riverX(hq.y));
  let target = null, td = Infinity;
  for (const o of game.ore) {
    if (o.amount < 100 * ORE_MULT || !exploredAt(o.x, o.y, 1) || refineries.some(r => Math.hypot(r.x - o.x, r.y - o.y) < 450)) continue;
    if (Math.sign(o.x - riverX(o.y)) !== mySide || Math.hypot(o.x - ISLAND.x, o.y - ISLAND.y) < ISLAND.r + 40) continue;
    const d = Math.hypot(o.x - hq.x, o.y - hq.y);
    if (d < td) { td = d; target = o; }
  }
  if (!target) return 0;
  // the spot in its build area that gets closest to that ore
  let best = null, bd = Infinity;
  for (const src of buildAreaSources(1)) {
    for (let k = 0; k < 40; k++) {
      const a = Math.atan2(target.y - src.y, target.x - src.x) + (Math.random() - 0.5) * 1.6, d = src.r * (0.5 + Math.random() * 0.5);
      const x = src.x + Math.cos(a) * d, y = src.y + Math.sin(a) * d, dd = Math.hypot(target.x - x, target.y - y);
      if (dd < bd && canPlace(1, 'power', x, y)) { bd = dd; best = { x, y }; }
    }
  }
  const giveUp = () => { game.ai.cantPlace = game.ai.cantPlace || {}; game.ai.cantPlace.expand = game.time; return 0; };
  if (!best) return giveUp();
  if (bd >= 600) { const s = aiBuySettler(hq, target, sent); if (s) return s; }   // too far for a stepping stone or two: a new Settler, if it can spare one (v5.65)
  if (bd < 280) {   // close enough: put the refinery down by the ore
    if (game.credits[1] >= COST.refinery) {
      const before = refineries.length;
      aiPlaceRefinery(hq);
      if (game.ents.filter(e => e.team === 1 && e.type === 'refinery').length === before) return giveUp();
    }
    return COST.refinery;
  }
  if (game.credits[1] >= COST.power && !placeBuilding(1, 'power', best.x, best.y)) return giveUp();   // stepping stone
  return COST.power;
}

// A new Settler (v5.65): bought at the War Factory ($3,000 since v5.67, 40 s; needs a Nuclear Reactor and a Satellite Radar) and driven to fresh ore too far away to reach with
// stepping stones, where it deploys as a second HQ. The computer is careful with them: Normal and Hard only, never in its
// first 8 minutes or before two waves, only with a rich field to go for, its home well guarded and the Settler's price to spare beyond
// what it is saving for, one at a time, and at least 5 minutes after the last one (bought or lost).
const SETTLER_GAP = 300;
function aiBuySettler(hq, target, sent) {
  const D = diff(), ai = game.ai;
  if (!D.settlers || sent < 2 || game.time < 480 || game.time - (ai.settlerAt ?? -999) < SETTLER_GAP) return 0;
  const field = game.ore.reduce((s, o) => s + (o.amount > 0 && Math.hypot(o.x - target.x, o.y - target.y) < 300 ? o.amount : 0), 0);
  if (field < 2500 * ORE_MULT) return 0;   // not worth a whole new base
  if ([...ai.known.values()].some(k => Math.hypot(k.x - target.x, k.y - target.y) < 700)) return 0;   // not on your doorstep
  const army = game.ents.filter(e => e.team === 1 && isCombat(e) && !e.air).length;
  if (army < D.guard + D.minWave) return 0;   // home stays guarded
  const f = game.ents.find(e => e.team === 1 && e.type === 'factory' && e.built && !e.queue);
  if (!f) return 0;
  if (game.credits[1] < COST.settler + 500) return COST.settler + 500;   // save up for it (with a cushion)
  if (!produce(f, 'settler')) return 0;
  ai.settlerAt = game.time; ai.settlerGoal = { x: target.x, y: target.y }; ai.settlerTries = 0;
  return 0;
}
// drives its bought Settler to the new ore and deploys it close by; returns true while one is queued or on its way
function aiRunSettler() {
  const ai = game.ai;
  if (!ai.settlerGoal) return false;
  const queued = game.ents.some(e => e.team === 1 && e.type === 'factory' && e.qTypes.includes('settler'));
  const s = game.ents.find(e => e.team === 1 && e.type === 'settler' && e.hp > 0);
  if (!s) { if (!queued) { ai.settlerGoal = null; ai.settlerAt = game.time; } return queued; }   // lost on the way (or deployed): the 5-minute wait starts again
  const g = ai.settlerGoal;
  if (!ai.settlerSpot) {   // a free spot for the HQ near the ore, on the side facing home
    const hq = hqOf(1) || s;
    for (let k = 0; k < 60 && !ai.settlerSpot; k++) {
      const a = Math.atan2(hq.y - g.y, hq.x - g.x) + (Math.random() - 0.5) * 2.4, d = 150 + Math.random() * 150;
      const x = g.x + Math.cos(a) * d, y = g.y + Math.sin(a) * d;
      if (x > 60 && y > 60 && x < W - 60 && y < H - 60 && siteIsFree(x, y, STATS.hq.size)) ai.settlerSpot = { x, y };
    }
    if (!ai.settlerSpot) ai.settlerSpot = { x: g.x, y: g.y };
    // a small escort clears the way
    game.ents.filter(u => u.team === 1 && isCombat(u) && !u.air && !u.role).slice(0, 3).forEach(u => { u.order = { type: 'attackmove', x: ai.settlerSpot.x, y: ai.settlerSpot.y }; u.passive = false; });
  }
  const sp = ai.settlerSpot;
  // stuck (hasn't got 30 further in 15 s): try another spot, and after a few goes settle for wherever it can deploy
  if (!s.stuckAt || Math.hypot(s.x - s.stuckAt.x, s.y - s.stuckAt.y) > 30) s.stuckAt = { x: s.x, y: s.y, t: game.time };
  else if (game.time - s.stuckAt.t > 15) {
    s.stuckAt = null; s.order = null; ai.settlerTries++;
    if (ai.settlerTries > 4 && deploy(s)) { ai.settlerGoal = ai.settlerSpot = null; return false; }
    ai.settlerSpot = null;
    if (ai.settlerTries > 6) {   // still trapped: the nearest open ground it can see, in widening rings
      for (let r = 120; r <= 600 && !ai.settlerSpot; r += 80) for (let k = 0; k < 16 && !ai.settlerSpot; k++) {
        const a = k * Math.PI / 8, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r;
        if (x > 60 && y > 60 && x < W - 60 && y < H - 60 && siteIsFree(x, y, STATS.hq.size) && walkable(terrainAt(x, y), true)) ai.settlerSpot = { x, y };
      }
    }
    return true;
  }
  if (Math.hypot(s.x - sp.x, s.y - sp.y) > 40) { if (!s.order) { if (++ai.settlerTries > 8) { if (deploy(s)) ai.settlerGoal = ai.settlerSpot = null; } else s.order = { type: 'move', x: sp.x, y: sp.y }; } return true; }
  if (deploy(s)) { ai.settlerGoal = ai.settlerSpot = null; return false; }
  ai.settlerSpot = null; ai.settlerTries++;   // no room right there: look for another spot
  return true;
}

// a new refinery goes as close as it can get to ore it knows about that still has plenty left
function aiPlaceRefinery(hq) {
  const ore = game.ore.filter(o => o.amount > 100 * ORE_MULT && (exploredAt(o.x, o.y, 1) || Math.hypot(o.x - hq.x, o.y - hq.y) < 600));
  if (!ore.length) return aiPlace(hq, 'refinery');
  let best = null, bestD = Infinity;
  for (const src of buildAreaSources(1)) {
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * (src.r + 40);
      const x = src.x + Math.cos(a) * d, y = src.y + Math.sin(a) * d;
      let od = Infinity; for (const o of ore) od = Math.min(od, Math.hypot(o.x - x, o.y - y));
      if (od < bestD && canPlace(1, 'refinery', x, y)) { bestD = od; best = { x, y }; }
    }
  }
  if (best && placeBuilding(1, 'refinery', best.x, best.y)) return true;
  return aiPlace(hq, 'refinery');
}

// Pinch points: the narrow pass between two plateaus that stand close together (the river lookout and the road plateau beside it).
// Returns the middle of each pass on low ground, for both sides; worked out once.
let pinchCache = null;
function pinchSpots() {
  if (pinchCache) return pinchCache;
  const pls = [];
  for (const pl of MAP.plateaus || []) { pls.push(pl); const [x, y] = mirror([pl.x, pl.y]); pls.push({ ...pl, x, y }); }
  const tilesOf = pl => { const out = []; for (let r = 0; r < TROWS; r++) for (let c = 0; c < TCOLS; c++) { const x = c * TC + TC / 2, y = r * TC + TC / 2, dx = x - pl.x, dy = y - pl.y, co = Math.cos(pl.tilt), si = Math.sin(pl.tilt); const u = (dx * co + dy * si) / pl.rx, v = (-dx * si + dy * co) / pl.ry; if (Math.hypot(u, v) < 1.1 && elev[r * TCOLS + c]) out.push([x, y]); } return out; };
  const tiles = pls.map(tilesOf);
  pinchCache = [];
  for (let i = 0; i < pls.length; i++) for (let j = i + 1; j < pls.length; j++) {
    if (Math.hypot(pls[i].x - pls[j].x, pls[i].y - pls[j].y) > Math.max(pls[i].rx, pls[i].ry) + Math.max(pls[j].rx, pls[j].ry) + 220) continue;
    let best = null, bd = Infinity;
    for (const a of tiles[i]) for (const b of tiles[j]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < bd) { bd = d; best = [a, b]; } }
    if (!best || bd - TC > 160) continue;   // a real pinch: no more than about 160 wide
    const x = (best[0][0] + best[1][0]) / 2, y = (best[0][1] + best[1][1]) / 2;
    pinchCache.push({ x, y, width: bd - TC });
  }
  return pinchCache;
}

// where the computer digs in its next Turret: just inside a way into its base (clear of its planned walls), at the pinch on its side of
// the river, or by one of its Oil Derricks - each about equally likely to be its first choice
const aiTurretsAndPlans = () => game.ents.filter(e => e.team === 1 && (isTurretType(e.type) || (e.type === 'engineer' && e.turretAt))).map(t => isTurretType(t.type) ? t : t.turretAt);
// (v6.10, your call) the computer's walls and gates are put up by an Engineer, like yours: it walks to each piece and pays as it goes.
// One Engineer does the walls; if it has none free, one is trained for the job.
const aiWallQueued = t => game.ents.some(en => en.team === 1 && en.type === 'engineer' && en.hp > 0 && en.wallQ && en.wallQ.some(q => Math.abs(q.x - t.x) < 1 && Math.abs(q.y - t.y) < 1));
function aiWallJob(item) {
  const ai = game.ai, free = en => en.team === 1 && en.type === 'engineer' && en.hp > 0 && !en.raid && !en.retake && !en.turretAt && !en.waitingEscort;
  let en = byId(ai.wallEng);
  if (!en || !free(en) || (en.order && en.order.type !== 'buildWall' && en.order.type !== 'move' && en.order.type !== 'repair')) {
    en = game.ents.filter(e => free(e) && (!e.order || e.order.type === 'move' || e.order.type === 'repair')).sort((a, b) => Math.hypot(a.x - item.x, a.y - item.y) - Math.hypot(b.x - item.x, b.y - item.y))[0];
    if (!en) { ai.wallWantsEng = game.time; return false; }
    ai.wallEng = en.id;
  }
  if (!en.order || en.order.type !== 'buildWall') { en.wallQ = []; en.order = { type: 'buildWall' }; }
  en.wallQ.push(item);
  return true;
}
const aiOnWallPlan = (x, y, pad = 45) => (game.ai.wallPlans || []).some(pl => [...pl.tiles, pl.gate].some(t => Math.abs(t.x - x) < pad && Math.abs(t.y - y) < pad));
function aiTurretSpot(hq, kind = 'mg') {
  const turrets = aiTurretsAndPlans();
  const taken = (x, y) => turrets.some(p => Math.hypot(p.x - x, p.y - y) < 90);
  const onPlan = (x, y) => (game.ai.wallPlans || []).some(pl => [...pl.tiles, pl.gate].some(t => Math.abs(t.x - x) < 45 && Math.abs(t.y - y) < 45));
  const mySide = p => (p.x - W / 2) * (hq.x - W / 2) > 0;   // on the computer's half of the map
  const pinches = pinchSpots().filter(mySide).map(p => ({ x: p.x, y: p.y, pull: 0, lowGround: true }));
  const entrances = findEntrances(1).map(ch => ({ x: ch.x, y: ch.y, pull: 80 }));
  const derricks = game.ents.filter(d => d.type === 'derrick' && d.team === 1).map(d => ({ x: d.x, y: d.y, pull: 70 }));
  // first choice at random, equal odds, among the kinds of spot it has: an entrance, the pinch, or one of its Oil Derricks; then the rest in that order
  const kinds = [entrances, pinches, derricks].filter(k => k.length), first = kinds.splice(Math.floor(Math.random() * kinds.length), 1)[0] || [];
  const near = [...first, ...kinds.flat()];
  for (const p of near) {
    const a = Math.atan2(hq.y - p.y, hq.x - p.x);
    for (const [da, dd] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 30], [0.8, 20], [-0.8, 20]]) {
      const x = p.x + Math.cos(a + da) * (p.pull + dd), y = p.y + Math.sin(a + da) * (p.pull + dd);
      if (p.lowGround && elevAt(x, y)) continue;   // in the pass itself, not up on a plateau
      if (!taken(x, y) && !onPlan(x, y) && !inGateLane(1, x, y, STATS[kind].size / 2) && turretSiteOk(1, kind, x, y)) return { x, y };
    }
  }
  return null;
}

// towers go near its gate (if it has one) or toward the middle from the HQ
// SAM Site: under the busiest spot on its heat map of your aircraft that it can build on (or close enough to cover it),
// skipping spots another of its SAM Sites already covers; with nothing on the heat map yet, beside a Refinery (the one nearest you first), else by its HQ
const AIR_HEAT = 150;
const AI_SPARE = 300;   // the computer buys a Helipad or helicopter only with this much to spare on top of its price
function aiPlaceSam(hq, refineries) {
  const have = game.ents.filter(e => e.team === 1 && e.type === 'sam');
  const hot = Object.entries(game.ai.airHeat || {}).map(([k, n]) => { const [c, r] = k.split(',').map(Number); return { x: (c + 0.5) * AIR_HEAT, y: (r + 0.5) * AIR_HEAT, n }; })
    .filter(h => !have.some(s => Math.hypot(s.x - h.x, s.y - h.y) < STATS.sam.range * 0.8) && inBuildArea(1, h.x, h.y, WALL_REACH + STATS.sam.range * 0.7)).sort((a, b) => b.n - a.n);   // (only spots it could cover from where it can build)
  for (const h of hot.slice(0, 6)) {   // from the hot spot, walk toward its HQ until there's room to build, as long as the spot stays in reach
    const d = Math.hypot(hq.x - h.x, hq.y - h.y) || 1, ux = (hq.x - h.x) / d, uy = (hq.y - h.y) / d;
    for (let along = 0; along <= STATS.sam.range * 0.7; along += 20)
      for (const side of [0, 30, -30, 60, -60]) {
        const x = h.x + ux * along - uy * side, y = h.y + uy * along + ux * side;
        if (placeBuilding(1, 'sam', x, y)) return true;
      }
  }
  const yours = hqOf(0) || { x: W / 2, y: H / 2 };
  const refs = refineries.filter(r => r.built && !have.some(s => Math.hypot(s.x - r.x, s.y - r.y) < 200)).sort((a, b) => Math.hypot(a.x - yours.x, a.y - yours.y) - Math.hypot(b.x - yours.x, b.y - yours.y));
  for (const r of refs) for (let tries = 0; tries < 25; tries++) {
    const a = Math.random() * Math.PI * 2, d = r.size / 2 + 40 + Math.random() * 70;
    if (placeBuilding(1, 'sam', r.x + Math.cos(a) * d, r.y + Math.sin(a) * d)) return true;
  }
  return aiPlace(hq, 'sam');
}
// The computer's helicopters: each Helipad keeps one. Fully armed and patched up, it raids the closest of your buildings it knows of,
// keeping clear of SAM Sites it has spotted; badly hurt, it flies home.
// Giving up on helicopters (v5.65): a helicopter that dies having done less damage than its own price is a cheap loss.
// After 3 cheap losses it tries one bigger wave: twice its usual Helipads (2 on Normal, 4 on Hard), all helicopters held
// on their pads until every one is ready (or 4 minutes have passed, with at least 2), then sent together. If that wave
// also does less damage than it cost, it stops buying helicopters for the rest of the game (the ones it has keep flying).
// If the wave pays for itself, it goes back to raiding as before and the count starts again.
// Defence (v5.65): whenever your units are on its half of the map (past the river), its helicopters that are ready go after
// them first. Deaths on defence don't count as cheap losses, and after giving up on raids it keeps its usual Helipads filled for defence only.
const HELI_CHEAP_LOSSES = 3, HELI_WAVE_WAIT = 240;
const heliDamage = () => ((game.track && game.track.hits[1].heli) || { damageValue: 0 }).damageValue;
const aiHeliPads = D => !D.helis ? 0 : game.ai.heliMode === 'wave' ? D.helis * 2 : D.helis;   // (after giving up on raids: its usual pads, for defence)
function aiHelis(D) {
  if (!D.helis) return;
  const ai = game.ai, mine = game.ents.filter(h => h.team === 1 && h.air && h.type !== 'airlift' && h.hp > 0);
  ai.heliMode = ai.heliMode || 'raid'; ai.heliCheap = ai.heliCheap || 0;
  // which of its helicopters have died since it last looked, and how much they had done since the one before
  const ids = new Set(mine.map(h => h.id)), dmg = heliDamage();
  ai.heliDef = (ai.heliDef || []).filter(id => { const h = byId(id); return h && h.hp > 0 && !(h.landed && !h.order) || !ids.has(id); });
  for (const id of ai.heliIds || []) if (!ids.has(id) && !(ai.heliWave && ai.heliWave.ids.includes(id)) && !ai.heliDef.includes(id)) {   // (lost on defence: doesn't count)
    if (dmg - (ai.heliDmgMark || 0) < COST.heli) ai.heliCheap++; else ai.heliCheap = 0;
    ai.heliDmgMark = dmg;
  }
  ai.heliIds = [...ids]; ai.heliDef = ai.heliDef.filter(id => ids.has(id));
  if (ai.heliMode === 'raid' && ai.heliCheap >= HELI_CHEAP_LOSSES) { ai.heliMode = 'wave'; ai.heliWaveSince = game.time; }
  // the bigger wave: when it's out, wait for every one of its helicopters to be shot down or back home, then judge it
  const wv = ai.heliWave;
  if (wv && !wv.ids.some(id => { const h = byId(id); return h && h.hp > 0 && !(h.landed && !h.order); })) {
    const paid = dmg - wv.dmg >= wv.ids.length * COST.heli;
    ai.heliWave = null; ai.heliCheap = 0; ai.heliDmgMark = dmg;
    ai.heliMode = paid ? 'raid' : 'done';
  }
  let room = ai.heliMode === 'done' ? D.helis - mine.length - game.ents.filter(p => p.team === 1 && p.type === 'helipad' && p.queue).length : Infinity;   // (defence only: just its usual number, even with the wave's extra pads)
  for (const p of game.ents) if (room > 0 && p.team === 1 && p.type === 'helipad' && p.built && !padHeli(p) && !p.queue && game.credits[1] >= COST.heli + (D.heliSpare ?? AI_SPARE) && produce(p, 'heli')) room--;
  const sams = [...ai.known.values()].filter(k => k.type === 'sam');
  const safe = (x, y) => !sams.some(k => Math.hypot(k.x - x, k.y - y) < STATS.sam.range + 60);
  const target = h => { let best = null, bd = Infinity;   // the closest of your buildings it knows of (not walls or gates), away from SAM Sites (v5.65: it used to go for Extractors and Artillery first, then Refineries)
    for (const [id, k] of ai.known) if (!isWallType(k.type) && safe(k.x, k.y)) { const b = byId(id); const d = Math.hypot(k.x - h.x, k.y - h.y); if (b && b.team === 0 && d < bd) { bd = d; best = b; } }
    return best; };
  const ready = h => h.landed && !h.order && h.ammo >= STATS.heli.ammo && h.hp >= h.maxHp * 0.8;
  for (const h of mine) if (!h.landed && h.hp < h.maxHp * 0.4 && padOf(h)) { if (!h.order || h.order.type !== 'return') h.order = { type: 'return' }; }
  const home = hqOf(1), mySide = home ? Math.sign(home.x - riverX(home.y)) : 0;
  // (a helicopter left hovering where its target slipped into the fog now goes home by itself: updateHeli, HELI_IDLE)
  // one whose Helipad is gone (and no other is free) used to hover where it was for good: now it spends its missiles on the
  // closest target, then waits by its HQ until a Helipad is free again (it rebuilds lost pads as usual)
  for (const h of mine) {
    if (h.order || padOf(h) || (h.landed && !h.ammo)) continue;   // (landed out in the field with missiles left: it goes again)
    const t = h.ammo > 0 && (target(h) || null);
    if (t) h.order = { type: 'attack', target: t.id };
    else if (!h.landed && home && Math.hypot(h.x - home.x, h.y - home.y) > 120) h.order = { type: 'move', x: home.x + 60, y: home.y - 80 };   // (and lands there)
  }
  // defence first: your units it can see on its half of the map
  const intruders = mySide ? game.ents.filter(u => u.team === 0 && isUnit(u) && u.hp > 0 && !u.air && Math.sign(u.x - riverX(u.y)) === mySide && visibleAt(u.x, u.y, 1) && !hiddenFrom(u, 1) && safe(u.x, u.y)) : [];
  if (intruders.length) for (const h of mine) {
    if (!h.landed || h.order || h.ammo < STATS.heli.ammo / 2 || h.hp < h.maxHp * 0.5) continue;
    let t = null, td = Infinity; for (const u of intruders) { const d = Math.hypot(u.x - h.x, u.y - h.y); if (d < td && canHit(h, u)) { td = d; t = u; } }
    if (t) { h.order = { type: 'attack', target: t.id }; if (!ai.heliDef.includes(h.id)) ai.heliDef.push(h.id); }
  }
  if (ai.heliMode === 'done') return;   // given up on raids: defence only
  if (ai.heliMode === 'wave' && !ai.heliWave) {   // hold them all on their pads until the wave is ready, then send them together
    const pads = game.ents.filter(p => p.team === 1 && p.type === 'helipad' && p.built).length, set = mine.filter(ready);
    const full = pads >= D.helis * 2 && set.length >= pads, late = game.time - (ai.heliWaveSince || 0) > HELI_WAVE_WAIT && set.length >= 2;
    if ((full || late) && set.length) {
      const t = target(set[0]);
      if (t) { for (const h of set) h.order = { type: 'attack', target: t.id }; ai.heliWave = { ids: set.map(h => h.id), dmg }; }
    }
    return;
  }
  if (ai.heliWave) return;   // (the wave finds its own next targets once its first is gone)
  for (const h of mine) { if (!ready(h)) continue; const t = target(h); if (t) h.order = { type: 'attack', target: t.id }; }
}
// an entrance turret: just behind each gap in its base wall in turn (main one first), near a rocky end, then a second at each from the other end
// the lane through a gate (v5.78: your reports): 90 out both sides of each gate it has or plans, as wide as the gate, kept
// clear of its buildings and turrets so its own units (and Extractors) can always get through
function inGateLane(team, x, y, h) {
  for (const g of game.ents) {
    if (g.type !== 'gate' || g.team !== team) continue;
    const along = g.vertical ? Math.abs(g.x - x) : Math.abs(g.y - y), across = g.vertical ? Math.abs(g.y - y) : Math.abs(g.x - x);
    if (along < h + 90 && across < h + GATE_HALF + 10) return true;
  }
  return team === 1 && !!game.ai && (game.ai.wallPlans || []).some(pl => pl.gate && Math.abs(pl.gate.x - x) < h + 90 && Math.abs(pl.gate.y - y) < h + 90);
}
function aiEntranceTurretSpot(hq, kind) {
  const ents = findEntrances(1), have = aiTurretsAndPlans().filter(p => p.entrance).length;
  const ok = (x, y) => !aiOnWallPlan(x, y, STATS[kind].size / 2 + 22) && !inGateLane(1, x, y, STATS[kind].size / 2) && turretSiteOk(1, kind, x, y) && !aiTurretsAndPlans().some(p => Math.hypot(p.x - x, p.y - y) < 60);
  if (ents.length) {
    const ch = ents[have % ents.length], spot = gapTowerSpots(ch)[Math.floor(have / ents.length) % 2];
    for (let tries = 0; tries < 25; tries++) {
      const x = spot.x + (Math.random() - 0.5) * tries * 3, y = spot.y + (Math.random() - 0.5) * tries * 3;
      if (ok(x, y)) return { x, y };
    }
  }
  const gate = game.ents.find(e => e.type === 'gate' && e.team === 1);
  if (gate) for (let tries = 0; tries < 30; tries++) {
    const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90, x = gate.x + Math.cos(a) * d, y = gate.y + Math.sin(a) * d;
    if (Math.hypot(x - hq.x, y - hq.y) < Math.hypot(gate.x - hq.x, gate.y - hq.y) && ok(x, y)) return { x, y };   // on the inside of the wall
  }
  for (let tries = 0; tries < 40; tries++) {   // otherwise toward the middle of the map from its HQ
    const a = Math.atan2(H / 2 - hq.y, W / 2 - hq.x) + (Math.random() - 0.5) * 1.6, d = 150 + Math.random() * 120, x = hq.x + Math.cos(a) * d, y = hq.y + Math.sin(a) * d;
    if (ok(x, y)) return { x, y };
  }
  return null;
}
// which turret to build next, from what it has seen of your army: a Laser now and then on Hard once it has a Tech Centre and money to spare,
// a Missile Turret once it has seen your aircraft (if it has a Helipad), Cannons against vehicles, Machine Guns against infantry
function aiTurretKind(D, defs, entranceNext = false) {
  const ai = game.ai, seen = ai.seen || { infantry: 0, vehicles: 0 }, have = k => defs.filter(d => (isTurretType(d.type) ? d.type : d.turretAt.kind) === k).length;
  if (!entranceNext && D.reactor && unlocked(1, 'laser') && have('laser') < 1) return 'laser';   // (v5.79: it saves for it; it used to need $1,300 in hand at the moment it chose, and never had it)
  if (allowed(1, 'missile') && unlocked(1, 'missile') && have('missile') < (ai.seenVeil ? 2 : 1) && (ai.seenAir || ((ai.seenVeil || game.time > 300) && !entranceNext))) return 'missile';   // (not for its entrance turrets, which come first and cheap, unless it has seen aircraft)   // (the Legion: one at home, a second against Veils, v5.79)
  if (unlocked(1, 'cannon') && seen.vehicles * 2 >= seen.infantry && have('cannon') <= have('mg')) return 'cannon';
  return allowed(1, 'mg') ? 'mg' : 'cannon';   // (the Ashen have no Machine Gun Turret, v5.74)
}

// ---------- Drawing ----------
// Cast shadows (v6.17, your call: more realistic): everything standing on the ground throws a shadow away from the same
// north-west sun that lights the ground (45 degrees up, so a thing's shadow reaches as far as it is tall, down and to the
// right). Every shadow goes into one shape, filled once, so overlapping ones (a line of walls, a crowd) don't stack darker;
// a wider, fainter copy underneath softens the edges.
const CAST_H = { hq: 34, barracks: 22, refinery: 26, factory: 30, tech: 28, power: 26, radar: 30, reactor: 38, satellite: 34, helipad: 3, medbay: 18, wall: 14, gate: 14, derrick: 30, house: 18, mg: 14, cannon: 16, missile: 16, laser: 20, sam: 16 };
const CAST_UNIT_H = { soldier: 9, grenadier: 9, engineer: 9, rocket: 9, sniper: 9, civilian: 9, flamer: 9, stalker: 9, buggy: 10, bike: 9, extractor: 16, light: 12, heavy: 15, flametank: 13, mrl: 14, artillery: 13, bulwark: 15, veil: 12, settler: 20 };
const SHADOW_K = Math.SQRT1_2;
const ROUND_B = { medbay: 0.97, radar: 0.97, satellite: 0.95 };   // buildings that stand round, not square (their light and shadow follow it)   // how far a shadow reaches, down and right, for each unit of height
// ---------- Effects art (v6.18): soft sprites drawn once and stamped, instead of a new gradient for every puff ----------
const SPR = {};
function sprite(name) {
  if (SPR[name]) return SPR[name];
  const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), h = N / 2;
  const rad = (stops, x = h, y = h, r = h) => { const gr = g.createRadialGradient(x, y, 0, h, h, r); for (const [o, col] of stops) gr.addColorStop(o, col); g.fillStyle = gr; g.fillRect(0, 0, N, N); };
  if (name === 'fire') rad([[0, 'rgba(255,250,215,1)'], [0.25, 'rgba(255,215,110,0.95)'], [0.55, 'rgba(255,120,30,0.75)'], [0.8, 'rgba(190,40,10,0.3)'], [1, 'rgba(120,20,5,0)']]);
  else if (name === 'oreGlow') rad([[0, 'rgba(255,220,90,0.35)'], [0.5, 'rgba(240,200,70,0.12)'], [1, 'rgba(240,200,70,0)']]);
  else if (name === 'flash') rad([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,250,220,0.85)'], [0.6, 'rgba(255,210,120,0.35)'], [1, 'rgba(255,180,80,0)']]);
  else if (name === 'smokeD' || name === 'smokeL' || name === 'dust') {   // a puff lit from the top left: shaded body, sunlit cap, soft edge, a little texture
    const base = name === 'smokeD' ? [34, 31, 28] : name === 'smokeL' ? [120, 116, 108] : [176, 154, 112], [r, gg, b] = base;
    rad([[0, `rgba(${r},${gg},${b},0.95)`], [0.6, `rgba(${r},${gg},${b},0.7)`], [1, `rgba(${r},${gg},${b},0)`]]);
    g.globalCompositeOperation = 'source-atop';
    const hi = g.createRadialGradient(h * 0.7, h * 0.65, 0, h * 0.7, h * 0.65, h * 0.8); hi.addColorStop(0, 'rgba(255,250,235,0.32)'); hi.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = hi; g.fillRect(0, 0, N, N);
    const lo = g.createRadialGradient(h * 1.35, h * 1.4, 0, h * 1.35, h * 1.4, h * 0.9); lo.addColorStop(0, 'rgba(0,0,0,0.3)'); lo.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lo; g.fillRect(0, 0, N, N);
    let sd = name.length * 7 + 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 18; i++) { const x = h + (rnd() - 0.5) * N * 0.7, y = h + (rnd() - 0.5) * N * 0.7, rr = 4 + rnd() * 9, gr = g.createRadialGradient(x, y, 0, x, y, rr); const lit = rnd() < 0.5; gr.addColorStop(0, lit ? 'rgba(255,250,235,0.12)' : 'rgba(0,0,0,0.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }   // billows
    g.globalCompositeOperation = 'source-over';
  } else if (name === 'glint') rad([[0, 'rgba(255,252,235,0.5)'], [1, 'rgba(255,252,235,0)']]);
  else if (name === 'net') {   // (v6.18) a helmet's netting and camouflage band, cut to a circle, drawn over the dome
    g.beginPath(); g.arc(h, h, h, 0, Math.PI * 2); g.clip();
    g.strokeStyle = 'rgba(0,0,0,0.13)'; g.lineWidth = 2; for (let k = -N; k <= 2 * N; k += 10) { g.beginPath(); g.moveTo(k - N, 0); g.lineTo(k, N); g.moveTo(k, 0); g.lineTo(k - N, N); g.stroke(); }
    g.fillStyle = 'rgba(80,90,50,0.55)'; g.fillRect(0, N * 0.8, N, N * 0.15);
  } else if (name === 'scorch') {   // a burn mark on the ground: black middle, sooty ragged edge
    let sd = 99; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = rnd() * h * 0.55, x = h + Math.cos(a) * d, y = h + Math.sin(a) * d, rr = h * (0.2 + rnd() * 0.3), gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(18,14,10,0.32)'); gr.addColorStop(1, 'rgba(18,14,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, N, N); }
    rad([[0, 'rgba(12,10,8,0.55)'], [0.4, 'rgba(24,19,14,0.32)'], [0.75, 'rgba(34,27,20,0.1)'], [1, 'rgba(34,27,20,0)']]);
    for (let i = 0; i < 10; i++) { const a = rnd() * 6.28, d = h * (0.35 + rnd() * 0.5); g.strokeStyle = 'rgba(15,12,9,0.18)'; g.lineWidth = 0.8 + rnd(); g.beginPath(); g.moveTo(h + Math.cos(a) * h * 0.2, h + Math.sin(a) * h * 0.2); g.lineTo(h + Math.cos(a) * d, h + Math.sin(a) * d); g.stroke(); }   // blast streaks
  }
  return (SPR[name] = c);
}
function puff(name, x, y, r, a = 1) { if (a <= 0.01 || r <= 0.3) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(sprite(name), x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; }
const fxRand = (fx, i) => { const v = Math.sin((fx.x * 12.9898 + fx.y * 78.233 + i * 37.719)) * 43758.5453; return v - Math.floor(v); };
// burn marks left on the ground by explosions (looks only: not saved, fading out after half a minute, at most 90)
const fxMarks = { list: [], game: null };
function addMark(x, y, r) { if (fxMarks.game !== game) { fxMarks.list = []; fxMarks.game = game; } fxMarks.list.push({ x, y, r, t: game.time, a: (x * 7 + y * 3) % 6.28 }); if (fxMarks.list.length > 90) fxMarks.list.shift(); }
function drawMarks() {
  if (fxMarks.game !== game) { fxMarks.list = []; fxMarks.game = game; return; }
  fxMarks.list = fxMarks.list.filter(m => game.time - m.t < 45);
  for (const m of fxMarks.list) {
    if (!exploredAt(m.x, m.y)) continue;
    const age = game.time - m.t, a = age < 30 ? 1 : 1 - (age - 30) / 15;
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); puff('scorch', 0, 0, m.r, a * 0.75); ctx.restore();
  }
}
// an explosion: a white flash, a fireball of rolling puffs, a ring of dust along the ground, flying debris and embers,
// then sunlit smoke rising and drifting with the wind. R is its size; k runs 0..1 over its life (life seconds).
function drawExplosion(fx, R, life, nFire, dark) {
  const t = fx.t, rr = i => fxRand(fx, i);
  if (!fx.marked) { fx.marked = true; if (R >= 12) addMark(fx.x, fx.y, R * 0.75); }
  // ground ring of dust
  if (t < 0.45) { const k = t / 0.45; ctx.strokeStyle = `rgba(190,170,130,${0.4 * (1 - k)})`; ctx.lineWidth = R * 0.25 * (1 - k) + 0.5; ctx.beginPath(); ctx.ellipse(fx.x, fx.y + R * 0.1, R * (0.5 + 1.3 * k), R * (0.45 + 1.15 * k), 0, 0, Math.PI * 2); ctx.stroke(); }
  // smoke, rising and drifting right on the wind
  const nS = Math.max(3, nFire - 1);
  for (let i = 0; i < nS; i++) {
    const t0 = 0.08 + rr(i + 20) * 0.15, p = (t - t0) / (life - t0); if (p <= 0 || p >= 1) continue;
    const a = rr(i + 30) * 6.28, d = R * (0.2 + rr(i + 40) * 0.5);
    const x = fx.x + Math.cos(a) * d + p * R * 0.9, y = fx.y + Math.sin(a) * d * 0.7 - p * R * (1.2 + rr(i + 50));
    puff(dark ? 'smokeD' : 'smokeL', x, y, R * (0.35 + rr(i + 60) * 0.25) * (0.7 + p * 1.6), 0.7 * Math.min(1, p * 5) * (1 - p));
  }
  // fireball
  if (t < 0.55) {
    const k = t / 0.55;
    for (let i = 0; i < nFire; i++) {
      const a = rr(i) * 6.28, d = R * (0.15 + rr(i + 10) * 0.45) * Math.min(1, k * 2.5), r = R * (0.3 + rr(i + 70) * 0.3) * (0.6 + k * 0.9);
      puff('fire', fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d - k * R * 0.35, r, Math.min(1, (1 - k) * 1.6) * (1 - k * 0.6));
    }
  }
  // the flash
  if (t < 0.12) puff('flash', fx.x, fx.y, R * (1.1 - t / 0.25), 1 - t / 0.12);
  // debris and embers flying out on arcs
  if (t < 0.7) {
    const k = t / 0.7, n = Math.round(nFire * 1.2);
    for (let i = 0; i < n; i++) {
      const a = rr(i + 80) * 6.28, v = R * (0.9 + rr(i + 90) * 1.4), x = fx.x + Math.cos(a) * v * k, y = fx.y + Math.sin(a) * v * k * 0.8 - Math.sin(k * Math.PI) * R * (0.4 + rr(i + 95) * 0.6);
      if (k < 0.12 && i % 2 === 0) continue;   // (the chunks show once they're clear of the fireball)
      if (i % 2) { ctx.fillStyle = `rgba(255,${210 - 110 * k | 0},90,${1 - k})`; ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); }
      else { ctx.fillStyle = `rgba(48,40,32,${0.9 - k * 0.7})`; ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8); }
    }
  }
}
// ---------- Moving water (v6.18): sun glints drifting over the river and sea, and waves washing up the beach ----------
var waterMask, glints;   // (no starting value: the ground, made earlier when the script loads, sets them)
// Glints: points well inside the water, chosen once (sorted top to bottom); each frame only those on screen are drawn, each a
// little dash of light that flares and fades on its own beat, so the water twinkles in the sun
function makeGlints(d, w4, h4) {
  let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pts = [];
  for (let y = 0; y < HT; y += 16) for (let x = 0; x < W; x += 16) {
    const px = x + rnd() * 16, py = y + rnd() * 16, mx = Math.min(w4 - 1, px / 4 | 0), my = Math.min(h4 - 1, py / 4 | 0);
    if (d[(my * w4 + mx) * 4 + 3] > 220 && rnd() < 0.55) pts.push(px, py, 2 + rnd() * 5, rnd() * 6.28, 0.6 + rnd() * 1.4);
  }
  return new Float32Array(pts);
}
function drawWater(vx, vy, vw, vh) {
  if (!glints) return;
  const t = performance.now() / 1000, G = glints, n = G.length / 5;
  let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (G[m * 5 + 1] < vy - 4) lo = m + 1; else hi = m; }   // the first one on screen
  ctx.fillStyle = '#f2fbff';
  for (let k = lo; k < n; k++) {
    const o = k * 5, y = G[o + 1]; if (y > vy + vh + 4) break;
    const x = G[o]; if (x < vx - 8 || x > vx + vw + 8) continue;
    const a = Math.sin(t * G[o + 4] + G[o + 3]); if (a < 0.55) continue;
    const f = (a - 0.55) / 0.45, l = G[o + 2] * (0.5 + f);
    const gx = x + Math.sin(t * 0.6 + G[o + 3]) * 2;
    ctx.globalAlpha = f * 0.25; ctx.fillRect(gx - l * 1.3, y - 0.6, 2.6 * l, 2.1);   // its soft halo
    ctx.globalAlpha = f * 0.8; ctx.fillRect(gx - l, y, 2 * l, 0.8);
  }
  ctx.globalAlpha = 1;
  if (SEA > 0 && vy + vh > H - 40) {   // the beach: two waves running up the sand and sinking back, their foam thinning out
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const p = (t / 4.5 + k / 2) % 1, run = Math.sin(p * Math.PI), off = 6 - run * 10, a = Math.sin(p * Math.PI) * 0.8;
      ctx.beginPath();
      for (let x = Math.max(0, vx - 10); x <= Math.min(W, vx + vw + 10); x += 12) ctx.lineTo(x, coastY(x) + off + Math.sin(x / 17 + k * 3 + t * 0.7) * 1.6);
      ctx.strokeStyle = `rgba(250,253,255,${a * 0.3})`; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = `rgba(250,253,255,${a})`; ctx.lineWidth = 2.6 - p * 1.4; ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
}
// ---------- Cloud shadows (v6.18): a few big soft shadows drifting slowly over the map with the wind ----------
function drawClouds(vx, vy, vw, vh) {
  const N = 128, S = 820;
  if (!SPR.cloud) {   // a lumpy blob made from soft puffs
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    let sd = 41; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, d = rnd() * N * 0.22, x = N / 2 + Math.cos(a) * d * 1.3, y = N / 2 + Math.sin(a) * d, r = N * (0.16 + rnd() * 0.16), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(10,16,28,0.55)'); gr.addColorStop(1, 'rgba(10,16,28,0)'); g.fillStyle = gr; g.fillRect(0, 0, N, N); }
    SPR.cloud = c;
  }
  const t = performance.now() / 1000, n = Math.max(3, Math.round(W * HT / (1400 * 1400))), spanX = W + 2 * S, spanY = HT + 2 * S;
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < n; i++) {
    const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12345.678, fx = r1 - Math.floor(r1), fy = r2 - Math.floor(r2);
    const sz = S * (0.7 + 0.5 * ((fx * 7) % 1)), x = ((fx * spanX + t * 9) % spanX) - S, y = ((fy * spanY + t * 3.5) % spanY) - S;
    if (x + sz < vx || x - sz > vx + vw || y + sz * 0.7 < vy || y - sz * 0.7 > vy + vh) continue;
    ctx.drawImage(SPR.cloud, x - sz, y - sz * 0.7, 2 * sz, 1.4 * sz);
  }
  ctx.globalAlpha = 1;
}
function rectSweep(P, x, y, hx, hy, o, grow) {   // a rectangle's footprint swept down-right by o (v6.17)
  const a = hx + grow, b = hy + grow; P.moveTo(x - a, y - b); P.lineTo(x + a, y - b); P.lineTo(x + a + o, y - b + o); P.lineTo(x + a + o, y + b + o); P.lineTo(x - a + o, y + b + o); P.lineTo(x - a, y + b); P.closePath();
}
function hullSweep(P, pts, o) {   // any four-cornered footprint swept down-right by o: the outline round it and its moved copy
  const all = pts.concat(pts.map(([x, y]) => [x + o, y + o])).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (O, A, B) => (A[0] - O[0]) * (B[1] - O[1]) - (A[1] - O[1]) * (B[0] - O[0]), lo = [], hi = [];
  for (const p of all) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = all.length - 1; i >= 0; i--) { const p = all[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const h = lo.slice(0, -1).concat(hi.slice(0, -1));
  let area = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; area += p[0] * q[1] - q[0] * p[1]; }
  if (area < 0) h.reverse();   // (wound the same way as the other shadows, or the overlaps would cancel out)
  P.moveTo(h[0][0], h[0][1]); for (let i = 1; i < h.length; i++) P.lineTo(h[i][0], h[i][1]); P.closePath();
}
function drawCastShadows(ents) {
  const paths = [new Path2D(), new Path2D()], units = new Path2D();   // buildings: [soft outer edge, main shadow]; units
  const square = (P, x, y, hs, o, grow) => {   // a square footprint swept down-right by o: a six-sided shape
    const a = hs + grow; P.moveTo(x - a, y - a); P.lineTo(x + a, y - a); P.lineTo(x + a + o, y - a + o); P.lineTo(x + a + o, y + a + o); P.lineTo(x - a + o, y + a + o); P.lineTo(x - a, y + a); P.closePath();
  };
  const round = (P, x, y, r, o, grow) => {   // a round footprint swept down-right: two circles and the band between them
    const R = r + grow, k = R * SHADOW_K;
    P.moveTo(x + R, y); P.arc(x, y, R, 0, Math.PI * 2); P.moveTo(x + o + R, y + o); P.arc(x + o, y + o, R, 0, Math.PI * 2);
    P.moveTo(x + k, y - k); P.lineTo(x + k + o, y - k + o); P.lineTo(x - k + o, y + k + o); P.lineTo(x - k, y + k); P.closePath();
  };
  for (const e of ents) {
    if (e.air || (e.boarded && !e.onBoat) || e.hp <= 0) continue;
    if (e.type === 'wall' || e.type === 'gate') {   // (v6.17) long thin shapes, not the square they're counted as
      const o = (e.built === false ? 0.4 : 1) * CAST_H[e.type] * SHADOW_K;
      for (const [P, grow] of [[paths[0], 2], [paths[1], 0]]) {
        if (e.type === 'gate') { const g = gateHalf(e.vertical), hx = e.vertical ? 9 : g.hx, hy = e.vertical ? g.hy : 9; rectSweep(P, e.x, e.y, hx, hy, o, grow); continue; }
        rectSweep(P, e.x, e.y, POST_H, POST_H, o * 1.15, grow);
        for (const [dc, dr] of wallLinks(e)) {
          const l = Math.hypot(dc, dr) * (TC / 2 + 1), ux = dc / Math.hypot(dc, dr), uy = dr / Math.hypot(dc, dr), t = WALL_T + grow, nx = -uy * t, ny = ux * t, ex = e.x + ux * l, ey = e.y + uy * l;
          hullSweep(P, [[e.x + nx, e.y + ny], [e.x - nx, e.y - ny], [ex + nx, ey + ny], [ex - nx, ey - ny]], o);
        }
      }
      continue;
    }
    if (isBuilding(e)) {
      const hgt = (CAST_H[e.type] || 20) * (e.built === false ? 0.3 + 0.7 * (e.progress || 0) : 1), o = hgt * SHADOW_K, hs = (e.size || STATS[e.type].size) / 2;
      const roundish = isTurretType(e.type) || e.type === 'sam' || ROUND_B[e.type];
      for (const [P, grow] of [[paths[0], 3], [paths[1], 0]]) (roundish ? round(P, e.x, e.y, hs * (ROUND_B[e.type] || 0.92), o, grow) : square(P, e.x, e.y, hs + 2, o, grow));
    } else {
      // a unit: one oval, stretched along the shadow's direction (much cheaper than the swept shape, and as good at this size)
      const r = STATS[e.type].r || 9, o = (CAST_UNIT_H[e.type] || 10) * SHADOW_K, cx = e.x + o / 2, cy = e.y + o / 2, a = r * 0.95 + o * 0.5;
      units.moveTo(cx + a * SHADOW_K, cy + a * SHADOW_K); units.ellipse(cx, cy, a, r * 0.95, Math.PI / 4, 0, Math.PI * 2);
    }
  }
  ctx.fillStyle = 'rgba(10,16,6,0.16)'; ctx.fill(paths[0], 'nonzero');
  ctx.fillStyle = 'rgba(10,16,6,0.3)'; ctx.fill(paths[1], 'nonzero');
  ctx.fillStyle = 'rgba(10,16,6,0.34)'; ctx.fill(units, 'nonzero');
}
// Buildings as solid blocks (v6.17, your call: more realistic): after a building is drawn, the same north-west sun lights
// it: the roof goes from lit at the top-left to shade at the bottom-right, its top and left edges catch the light and its
// bottom and right edges fall into shade, like the sides of a block. Round ones (turrets, SAM Sites) get a rounded version.
const LIGHT_SKIP = { wall: 1, gate: 1, helipad: 1 };
const lightGrads = new Map();   // one gradient per size, made once, drawn with the building's position as an offset
function drawBuildingLight(e) {
  if (LIGHT_SKIP[e.type]) return;
  const size = e.size || STATS[e.type].size, round = isTurretType(e.type) || e.type === 'sam' || !!ROUND_B[e.type];
  const hs = round ? size / 2 * (ROUND_B[e.type] || 0.95) : size / 2 + 3, key = (round ? 'r' : 's') + hs;
  let g = lightGrads.get(key);
  if (!g) {
    if (round) { g = ctx.createRadialGradient(-hs * 0.35, -hs * 0.35, hs * 0.1, 0, 0, hs * 1.05); g.addColorStop(0, 'rgba(255,250,225,0.22)'); g.addColorStop(0.55, 'rgba(255,250,225,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); }
    else { g = ctx.createLinearGradient(-hs, -hs, hs, hs); g.addColorStop(0, 'rgba(255,250,225,0.2)'); g.addColorStop(0.45, 'rgba(255,250,225,0)'); g.addColorStop(1, 'rgba(0,0,0,0.26)'); }
    lightGrads.set(key, g);
  }
  ctx.save(); ctx.translate(e.x, e.y); ctx.fillStyle = g;
  if (round) { ctx.beginPath(); ctx.arc(0, 0, hs, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
  ctx.fillRect(-hs, -hs, hs * 2, hs * 2);
  ctx.fillStyle = 'rgba(255,252,235,0.42)'; ctx.fillRect(-hs, -hs, hs * 2, 2); ctx.fillRect(-hs, -hs, 2, hs * 2);          // edges in the sun
  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(-hs, hs - 3, hs * 2, 3); ctx.fillRect(hs - 3, -hs, 3, hs * 2);            // edges in shade
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(-hs + 2, -hs + 2, hs * 2 - 5, 2.5); ctx.fillRect(-hs + 2, -hs + 4.5, 2.5, hs * 2 - 7.5);   // the roof edge's shade just inside it (v6.17)
  ctx.restore();
}
// Units lit by the sun (v6.17, your call: more realistic): a soft highlight on the north-west side of each soldier and
// vehicle and shade on the south-east side. The highlight fades out inside the body, and the shade melts into the unit's
// own shadow on the ground, so neither shows as a shape of its own. Gradients are made once per size.
const unitGrads = new Map();
function drawUnitLight(e) {
  const r = STATS[e.type].r;
  let g = unitGrads.get(r);
  if (!g) {
    const hi = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 0, -r * 0.35, -r * 0.4, r * 0.75);
    hi.addColorStop(0, 'rgba(255,252,235,0.34)'); hi.addColorStop(1, 'rgba(255,252,235,0)');
    const lo = ctx.createRadialGradient(r * 0.45, r * 0.45, 0, r * 0.45, r * 0.45, r * 0.95);
    lo.addColorStop(0, 'rgba(0,0,0,0.24)'); lo.addColorStop(1, 'rgba(0,0,0,0)');
    unitGrads.set(r, g = { hi, lo });
  }
  const lift = isInfantry(e) ? infLift(e) : 0;   // (on the head and shoulders, up where they're drawn)
  ctx.save(); ctx.translate(e.x, e.y - lift);
  ctx.fillStyle = g.lo; ctx.beginPath(); ctx.arc(r * 0.45, r * 0.45, r * 0.95, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = g.hi; ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.4, r * 0.75, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawArt(e) {
  if (e.type === 'hq') drawHQ(e);
  else if (e.type === 'barracks') drawBarracks(e);
  else if (e.type === 'refinery') drawRefinery(e);
  else if (isDefenceType(e.type)) drawDefence(e);
  else if (e.type === 'power') drawPower(e);
  else if (e.type === 'radar') drawRadar(e);
  else if (e.type === 'reactor') drawReactor(e);
  else if (e.type === 'satellite') drawSatellite(e);
  else if (e.type === 'medbay') drawMedbay(e);
  else if (e.type === 'wall') drawWall(e);
  else if (e.type === 'gate') drawGate(e);
  else if (e.type === 'settler') drawSettler(e);
  else if (e.type === 'extractor') drawExtractor(e);
  else if (e.type === 'buggy') { const st = e.style || factionOf(e.team); if (st === 'legion') drawBuggyLegion(e); else if (st === 'ashen') drawBuggyAshen(e); else drawBuggy(e); }
  else if (e.type === 'bike') drawBike(e);
  else if (e.type === 'veil') drawVeil(e);
  else if (e.type === 'bulwark') drawBulwark(e);
  else if (e.type === 'grenadier' || e.type === 'engineer' || e.type === 'rocket' || e.type === 'sniper' || e.type === 'civilian' || e.type === 'flamer' || e.type === 'stalker') drawSoldier(e);
  else if (e.type === 'factory') drawFactory(e);
  else if (e.type === 'tech') drawTech(e);
  else if (e.type === 'light') { const st = e.style || factionOf(e.team); if (st === 'legion') drawLightLegion(e); else if (st === 'ashen') drawLightAshen(e); else drawTank(e); }
  else if (e.type === 'flametank') drawFlameTank(e);
  else if (e.type === 'mrl') drawRocketLauncher(e);
  else if (e.type === 'heavy') drawHeavyTank(e);
  else if (e.type === 'artillery') drawArtillery(e);
  else if (e.type === 'derrick') drawDerrick(e);
  else if (e.type === 'house') drawHouse(e);
  else if (e.type === 'helipad') drawHelipad(e);
  else if (e.type === 'airlift') drawAirlift(e);
  else if (e.air) drawHeli(e);
  else drawSoldier(e);
}

// The vehicles' finish (v6.17 graphics experiment): worn paint (specks, scratches, dust and dirt streaks), the sun from
// the north-west across it, a bright rim on its lit edges and a dark one on the far ones, all kept to the vehicle itself.
// It's worked out in a side canvas from the vehicle's shape and kept, and only made again when the vehicle turns, the
// zoom changes or every 2 s or so; each frame the vehicle is drawn as before and this laid on top.
let FINISHED = new Set(['settler', 'extractor', 'buggy', 'bike', 'veil', 'bulwark', 'light', 'heavy', 'artillery', 'flametank', 'mrl']);
// buildings too (their turrets aside: those turn all the time), once they're built; they keep still, so theirs is made rarely
const FIN_SKIP_B = new Set(['mg', 'cannon', 'missile', 'laser', 'sam', 'wall', 'gate']);   // (walls and gates: their own wear, and too many of them)
const finishes = e => FINISHED.has(e.type) || (isBuilding(e) && e.built !== false && !FIN_SKIP_B.has(e.type) && !e.ruin);
const fin = { a: document.createElement('canvas'), b: document.createElement('canvas'), grime: null, cache: new WeakMap(), first: false };
fin.ac = fin.a.getContext('2d'); fin.bc = fin.b.getContext('2d');
// (the old flat drop shadow each vehicle drew first, under itself, is left out: the sun's cast shadow does that job now)
for (const cx of [ctx, fin.ac]) for (const f of ['fill', 'fillRect']) { const orig = CanvasRenderingContext2D.prototype[f]; cx[f] = function (...a) { if (fin.first) { fin.first = false; if (/^rgba\(0, 0, 0, 0\.3\d*\)$/.test(this.fillStyle)) return; } return orig.apply(this, a); }; }
function grimeTile() {
  const t = document.createElement('canvas'); t.width = t.height = 128; const g = t.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {   // dust and dirt patches
    const x = rnd() * 128, y = rnd() * 128, r = 6 + rnd() * 16, gr = g.createRadialGradient(x, y, 0, x, y, r);
    const c = rnd() < 0.6 ? '96,80,52' : '20,18,14'; gr.addColorStop(0, `rgba(${c},${0.06 + rnd() * 0.08})`); gr.addColorStop(1, `rgba(${c},0)`);
    for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { g.save(); g.translate(ox, oy); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.55 ? `rgba(0,0,0,${0.03 + rnd() * 0.07})` : `rgba(255,250,230,${0.02 + rnd() * 0.05})`; g.fillRect(rnd() * 128, rnd() * 128, 0.6 + rnd(), 0.6 + rnd()); }   // specks
  for (let i = 0; i < 30; i++) { const x = rnd() * 128, y = rnd() * 128, l = 6 + rnd() * 18; const gr = g.createLinearGradient(x, y, x - l, y); gr.addColorStop(0, 'rgba(30,26,18,0.12)'); gr.addColorStop(1, 'rgba(30,26,18,0)'); g.fillStyle = gr; g.fillRect(x - l, y, l, 0.8 + rnd()); }   // streaks of dirt washed back
  g.lineWidth = 0.7;
  for (let i = 0; i < 40; i++) { const x = rnd() * 128, y = rnd() * 128, a = rnd() * Math.PI, l = 3 + rnd() * 9; g.strokeStyle = `rgba(235,235,225,${0.08 + rnd() * 0.12})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }   // scratches
  return t;
}
function makeFinish(e, k, n, R, o) {   // the finish for e as it is now, in a canvas n pixels square with e at its middle
  const { a, b, ac, bc } = fin, bld = isBuilding(e), r = bld ? halfX(e) : STATS[e.type].r;
  if (a.width < n) { a.width = a.height = b.width = b.height = n; }
  ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, n, n); ac.globalCompositeOperation = 'source-over'; ac.globalAlpha = 1;
  ac.setTransform(k, 0, 0, k, n / 2 - k * e.x, n / 2 - k * e.y);
  const main = ctx, lx = e.lx, ly = e.ly, tu = e.turret, fx = game.effects.length, rnd = Math.random;
  ctx = ac; fin.first = true; fin.hullOnly = true; Math.random = () => 1;   // (drawn only for its shape: no dust puffs, and its "moving" check left as it was)
  try { drawArt(e); } finally { ctx = main; fin.first = false; fin.hullOnly = false; Math.random = rnd; e.lx = lx; e.ly = ly; e.turret = tu; game.effects.length = fx; }
  if (!o || o.width !== n) { o = document.createElement('canvas'); o.width = o.height = n; }
  const oc = o.getContext('2d'); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.clearRect(0, 0, n, n);
  oc.setTransform(k, 0, 0, k, n / 2 - k * e.x, n / 2 - k * e.y);
  oc.save(); oc.translate(e.x, e.y); oc.rotate(e.facing || 0);   // the wear goes round with the hull
  if (!fin.grime) fin.grime = oc.createPattern(grimeTile(), 'repeat');
  fin.grime.setTransform(new DOMMatrix([0.22, 0, 0, 0.22, (e.id * 37) % 28, (e.id * 53) % 28]));
  oc.fillStyle = fin.grime; oc.fillRect(-R, -R, 2 * R, 2 * R); oc.restore();
  if (!bld) {   // (a building has its own light already, drawBuildingLight)
    const g = oc.createLinearGradient(e.x - r, e.y - r, e.x + r, e.y + r);
    g.addColorStop(0, 'rgba(255,250,225,0.2)'); g.addColorStop(0.45, 'rgba(255,250,225,0)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.26)');
    oc.fillStyle = g; oc.fillRect(e.x - R, e.y - R, 2 * R, 2 * R);
  }
  oc.setTransform(1, 0, 0, 1, 0, 0);
  // the rims: the vehicle's outline, less itself moved a little away from (or towards) the sun
  const d = Math.max(1, 1.1 * k);
  for (const [col, sx, al] of [['rgb(255,250,228)', d, 0.42], ['rgb(0,0,0)', -d, 0.5]]) {
    bc.setTransform(1, 0, 0, 1, 0, 0); bc.globalCompositeOperation = 'source-over'; bc.clearRect(0, 0, n, n);
    bc.drawImage(a, 0, 0, n, n, 0, 0, n, n);
    bc.globalCompositeOperation = 'source-in'; bc.fillStyle = col; bc.fillRect(0, 0, n, n);
    bc.globalCompositeOperation = 'destination-out'; bc.drawImage(a, 0, 0, n, n, sx, sx, n, n);
    oc.globalAlpha = al; oc.drawImage(b, 0, 0, n, n, 0, 0, n, n);
  }
  oc.globalAlpha = 1; oc.globalCompositeOperation = 'destination-in'; oc.drawImage(a, 0, 0, n, n, 0, 0, n, n);   // kept to the vehicle
  return o;
}
function drawFinished(e) {
  fin.first = true; try { drawArt(e); } finally { fin.first = false; }   // the vehicle itself, as before
  const bld = isBuilding(e), m = ctx.getTransform(), k = Math.hypot(m.a, m.b), R = bld ? Math.max(halfX(e), halfY(e)) * 1.5 + 20 : STATS[e.type].r * 2.6 + 16;
  const kk = Math.min(k, 900 / (2 * R)), n = Math.ceil(2 * R * kk) + 2, z = k / kk;   // (made at most 900 pixels across, and stretched if need be)
  const base = `${Math.round((e.facing || 0) * 40)}|${n}`, key = base + '|' + Math.floor(game.time / 2 + (e.id % 7) / 7);
  let f = fin.cache.get(e);
  if (!f || f.key !== key) {
    if (fin.budget > 0) { fin.budget--; fin.cache.set(e, f = { key, base, c: makeFinish(e, kk, n, R, f && f.c) }); }   // (a few a frame at most, so there's no stutter)
    else if (!f || f.base !== base) { if (!bld) drawUnitLight(e); return; }   // (turned since: the plain light this frame, its finish soon)
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(f.c, m.a * e.x + m.e - n * z / 2, m.d * e.y + m.f - n * z / 2, n * z, n * z); ctx.restore();
}
function draw() {
  const { dpr } = scr, s = scale();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const ox = scr.w / 2 - cam.x * s, oy = scr.h / 2 - cam.y * s;
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);

  // only draw the part of the background that's on screen
  const vx = Math.max(0, cam.x - scr.w / 2 / s), vy = Math.max(0, cam.y - scr.h / 2 / s);
  const vw = Math.min(W - vx, scr.w / s + 2), vh = Math.min(HT - vy, scr.h / s + 2);
  if (vw > 0 && vh > 0) ctx.drawImage(bg, vx, vy, vw, vh, vx, vy, vw, vh);

  if (vw > 0 && vh > 0) drawWater(vx, vy, vw, vh);   // (moving glints and waves, v6.18)
  drawMarks();   // (burn marks, v6.18)
  for (const o of game.ore) if (exploredAt(o.x, o.y)) drawOre(o);

  const sel = game.selected;
  fin.budget = 6;
  const ents = game.ents.filter(canSee).sort((a, b) => (isBuilding(b) - isBuilding(a)) || (!!a.air - !!b.air) || a.y - b.y);   // buildings, then ground units, then aircraft on top
  if (game.landing) drawBoat(game.landing);
  for (const B of game.boats || []) drawBoat(B);   // reinforcements (v5.71)
  drawCastShadows(ents);
  for (const e of ents) {
    if (e.boarded && !e.onBoat) continue;   // drawn on its boat (troops riding a reinforcement boat are drawn as usual, on its deck)
    if (sel.has(e.id)) drawSelection(e);
    if (finishes(e)) drawFinished(e); else drawArt(e);
    if (isBuilding(e) && e.built !== false) drawBuildingLight(e);   // (lit roof, shaded sides, v6.17)
    else if (!e.air && !isBuilding(e) && STATS[e.type].r && !FINISHED.has(e.type)) drawUnitLight(e);   // (lit by the sun, v6.17)
    if (e.ruin && !ruinWorks(e)) drawRuin(e);
    if (e.hp < e.maxHp * DMG_DAMAGED) drawDamageMarks(e);
  }
  for (const e of ents) if (e.hp < e.maxHp * DMG_DAMAGED) drawDamageSmoke(e);   // smoke and fire over everything on the ground
  for (const e of ents) if ((sel.has(e.id) || e.hp < e.maxHp) && e.type !== 'house') drawHealth(e);
  for (const e of ents) if (sel.has(e.id) && isBuilding(e)) drawNameTag(e);
  for (const e of ents) if (sel.has(e.id) && e.rally && e.team === 0) drawRally(e);
  for (const e of ents) if (sel.has(e.id) && isDefenceType(e.type)) drawRange(e.x, e.y, rangeOf(e));
  for (const e of ents) if (sel.has(e.id) && e.type === 'artillery' && e.team === 0) drawRange(e.x, e.y, rangeOf(e));

  if (game.mission) drawMissionMarks();
  for (const fx of game.effects) {
    if (fx.kind !== 'marker' && fx.kind !== 'text' && !visibleAt(fx.x, fx.y)) continue;
    if (fx.kind === 'flame') {   // a jet of fire (v5.69): puffs of flame along the line, swelling as they go
      const k = fx.t / 0.3, dx = fx.x2 - fx.x, dy = fx.y2 - fx.y, n = fx.big ? 7 : 5;
      for (let j = 0; j < n; j++) {
        const f = Math.min(1, (j / n) + k * 0.5), x = fx.x + dx * f + (Math.random() - 0.5) * 5, y = fx.y + dy * f + (Math.random() - 0.5) * 5, r = (fx.big ? 5 : 3.5) + f * (fx.big ? 9 : 6);
        puff('fire', x, y, r * 1.15, 0.95 * (1 - k));
        if (j === n - 1 && k > 0.3) puff('smokeD', x + 4, y - 6, r, 0.35 * (1 - k));   // (a curl of black smoke off the end)
      }
      continue;
    }
    if (fx.kind === 'beam') {   // the Laser Turret's shot: a thick glowing beam with a white core that fades out
      const k = 1 - fx.t / 0.35;
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(120,230,255,${0.55 * k})`; ctx.lineWidth = 9 * k + 1; ctx.beginPath(); ctx.moveTo(fx.x, fx.y); ctx.lineTo(fx.x2, fx.y2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3 * k + 0.5; ctx.beginPath(); ctx.moveTo(fx.x, fx.y); ctx.lineTo(fx.x2, fx.y2); ctx.stroke();
      ctx.fillStyle = `rgba(200,250,255,${0.8 * k})`; ctx.beginPath(); ctx.arc(fx.x2, fx.y2, 10 * k + 2, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'butt';
    } else if (fx.kind === 'shot') {
      // (v6.18) a tracer: a faint glowing trail ending in a hot streak near the target, and a spark where it lands
      const k = fx.t / 0.08, hx = fx.x + (fx.x2 - fx.x) * (0.55 + 0.45 * k), hy = fx.y + (fx.y2 - fx.y) * (0.55 + 0.45 * k), tx = fx.x + (fx.x2 - fx.x) * 0.25, ty = fx.y + (fx.y2 - fx.y) * 0.25;
      ctx.lineCap = 'round';
      ctx.strokeStyle = fx.heavy ? 'rgba(255,200,90,0.28)' : 'rgba(255,220,150,0.18)'; ctx.lineWidth = fx.heavy ? 5 : 3; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = fx.heavy ? '#fff1b8' : fx.team === 0 ? '#eef5ff' : '#fff0e8'; ctx.lineWidth = fx.heavy ? 2.2 : 1.2; ctx.beginPath(); ctx.moveTo(fx.x + (hx - fx.x) * 0.7, fx.y + (hy - fx.y) * 0.7); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.lineCap = 'butt';
      if (k > 0.5) puff('flash', fx.x2, fx.y2, fx.heavy ? 7 : 4, 0.8);
    } else if (fx.kind === 'boom') {
      drawExplosion(fx, fx.big ? 44 : 18, 1.6, fx.big ? 10 : 6, true);   // (v6.18)
    } else if (fx.kind === 'marker') {
      const k = fx.t / 0.6;
      ctx.strokeStyle = fx.color || `rgba(120,255,120,${1 - k})`; ctx.globalAlpha = 1 - k; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(fx.x, fx.y, 6 + 14 * k, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (fx.kind === 'blast') {   // grenade explosion
      drawExplosion(fx, fx.r * 0.85, 0.9, fx.big ? 7 : fx.r >= 12 ? 5 : 3, false);   // (v6.18)
    } else if (fx.kind === 'lock') {   // the Orbital Barrage locking on: a blue ring closing in, cross hairs, the target circle (v5.74)
      if (fx.team === 1 && !visibleAt(fx.x, fx.y)) { /* (you only see its marker if you can see the spot) */ } else {
        const k = Math.min(1, fx.t / BARRAGE_DELAY), pulse = 0.5 + 0.5 * Math.sin(fx.t * 14);
        ctx.strokeStyle = `rgba(120,190,255,${0.35 + 0.3 * pulse})`; ctx.lineWidth = 2; ctx.setLineDash([10, 7]);
        ctx.beginPath(); ctx.arc(fx.x, fx.y, BARRAGE_R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(160,215,255,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(fx.x, fx.y, BARRAGE_R * (1.6 - k) * 0.6 + 8, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx.x - 16, fx.y); ctx.lineTo(fx.x + 16, fx.y); ctx.moveTo(fx.x, fx.y - 16); ctx.lineTo(fx.x, fx.y + 16); ctx.stroke();
      }
    } else if (fx.kind === 'spark') {   // engineer repairing
      const k = fx.t / 0.3;
      ctx.fillStyle = fx.weld ? `rgba(255,190,90,${1 - k})` : `rgba(150,255,170,${1 - k})`;   // (orange: welding in an Ashen War Factory, v5.74)
      ctx.beginPath(); ctx.arc(fx.x, fx.y - k * 8, fx.weld ? 1.6 : 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(fx.x - 4, fx.y - k * 8 - 0.8, 8, 1.6); ctx.fillRect(fx.x - 0.8, fx.y - k * 8 - 4, 1.6, 8);
    } else if (fx.kind === 'dust') {
      const k = fx.t / 0.9;
      puff('dust', fx.x + k * 4, fx.y - k * 3, 4 + k * 9, 0.5 * (1 - k) * Math.min(1, k * 8 + 0.3));   // (v6.18: a sunlit puff)
    } else if (fx.kind === 'text') {
      const k = fx.t / 1.2;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = fx.color || '#ffd86b'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx.x, fx.y - 25 * k); ctx.globalAlpha = 1;
    }
  }

  drawNapalm();
  drawFires();
  // grenades in flight: a little ball on an arc
  for (const g of game.grenades) {
    if (g.t < 0) continue;   // (a Rocket Launcher's rocket still waiting its turn in the salvo)
    const arc = g.arc || (g.rocket ? 60 : g.shell ? 90 : 28), k = g.t / g.dur, gx = g.x0 + (g.x - g.x0) * k, gy = g.y0 + (g.y - g.y0) * k, x = gx, y = gy - Math.sin(k * Math.PI) * arc;
    if (!visibleAt(gx, gy)) continue;
    if (g.orbital) {   // an Orbital Barrage shell streaking down (v5.74)
      const tx = x - (g.x0 - g.x) * 0.12, ty = y - (g.y0 - g.y) * 0.12;
      ctx.strokeStyle = 'rgba(170,215,255,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo((tx + x) / 2, (ty + y) / 2); ctx.lineTo(x, y); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(g.x, g.y, 3 + 5 * k, 0, Math.PI * 2); ctx.fill();   // its shadow growing where it'll land
      continue;
    }
    if (g.rocket) {   // the Rocket Launcher's missile (v5.72): a long white body, red nose, four fins, and a long hot exhaust flame for its speed
      const k2 = Math.min(1, k + 0.04), nx = g.x0 + (g.x - g.x0) * k2, ny = g.y0 + (g.y - g.y0) * k2 - Math.sin(k2 * Math.PI) * arc, a = Math.atan2(ny - y, nx - x);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      const fl = 14 + Math.random() * 6;
      ctx.fillStyle = 'rgba(255,120,40,0.55)'; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(-8 - fl - 6, 0); ctx.lineTo(-8, 3); ctx.closePath(); ctx.fill();   // flame
      ctx.fillStyle = 'rgba(255,235,160,0.95)'; ctx.beginPath(); ctx.moveTo(-8, -1.6); ctx.lineTo(-8 - fl * 0.55, 0); ctx.lineTo(-8, 1.6); ctx.closePath(); ctx.fill();   // white-hot core
      ctx.fillStyle = '#4a4d44'; ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-11, -5); ctx.lineTo(-5, -2); ctx.moveTo(-8, 2); ctx.lineTo(-11, 5); ctx.lineTo(-5, 2); ctx.fill();   // tail fins
      ctx.fillStyle = '#eceae2'; ctx.fillRect(-8, -2, 15, 4);                                                                       // body
      ctx.fillStyle = '#4a4d44'; ctx.fillRect(-1, -2, 1.5, 4);                                                                      // a band round its middle
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(11.5, 0); ctx.lineTo(7, 2); ctx.closePath(); ctx.fill();   // nose
      ctx.restore();
      if (Math.random() < 0.8) game.effects.push({ kind: 'dust', x: x - Math.cos(a) * 14, y: y - Math.sin(a) * 14, t: 0.2 });   // smoke trail
      continue;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(gx, gy, g.shell ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g.shell ? '#2a2a24' : '#3d4a2a'; ctx.beginPath(); ctx.arc(x, y, g.shell ? 4.2 : 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // rockets in flight: a small missile with a bright exhaust
  for (const r of game.rockets) {
    if (!visibleAt(r.x, r.y)) continue;
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.ang || 0);
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(-6, 0, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#555c48'; ctx.fillRect(-5, -1.6, 9, 3.2);
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(4, -1.6); ctx.lineTo(7, 0); ctx.lineTo(4, 1.6); ctx.fill();
    ctx.restore();
  }

  if (vw > 0 && vh > 0) drawClouds(vx, vy, vw, vh);   // (cloud shadows over everything on the ground, v6.18)
  // fog on top of the world
  ctx.imageSmoothingEnabled = true;
  if (!game.spectate) ctx.drawImage(fogCanvas, 0, 0, COLS, ROWS, 0, 0, W, HT);   // (spectating: no fog, v5.77)

  if (game.placing) drawPlacement();

  if (input.box) {
    const b = input.box;
    ctx.strokeStyle = '#7dff7d'; ctx.lineWidth = 2 / s; ctx.fillStyle = 'rgba(125,255,125,0.1)';
    ctx.fillRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
    ctx.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
  }

  drawVignette();   // (v6.18)
  if (minimapOn()) drawMinimap();
}

function drawPlacement() {
  if (game.placing.rally) return;   // (the flag is drawn with the building)
  if (game.placing.strike && strikeKind(0) === 'barrage') {   // the Orbital Barrage: the circle the shells will fall in (v5.74)
    const g = game.placing.ghost; if (!g) return;
    const ok = visibleAt(g.x, g.y, 0);
    ctx.fillStyle = ok ? 'rgba(120,190,255,0.18)' : 'rgba(255,60,60,0.18)'; ctx.beginPath(); ctx.arc(g.x, g.y, BARRAGE_R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ok ? '#9cd0ff' : '#ff6b6b'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(g.x, g.y, BARRAGE_R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(ok ? 'Tap again to call the Orbital Barrage' : "You can't see there", g.x, g.y - BARRAGE_R - 10);
    return;
  }
  if (game.placing.strike) {   // the Napalm Strike: where the strip of fire will go
    const g = game.placing.ghost; if (!g) return;
    const ok = visibleAt(g.x, g.y, 0);
    for (const l of napalmLines(0, g.x, g.y)) {   // (the 3 passes, v5.84)
      ctx.strokeStyle = ok ? 'rgba(255,140,60,0.28)' : 'rgba(255,60,60,0.25)'; ctx.lineWidth = NAPALM_HALF * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.strokeStyle = ok ? '#ffb070' : '#ff6b6b'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(ok ? 'Tap again to call the Napalm Strike' : "You can't see there", g.x, g.y - NAPALM_HALF - 12);
    return;
  }
  const type = game.placing.type, size = STATS[type].size;
  const extra = isWallType(type) || type === 'sam' ? WALL_REACH : 0;
  const areas = game.placing.turret || game.placing.eng ? [] : buildAreaSources(0);
  if (areas.length) {   // the build area: all the circles merged into one shape
    ctx.fillStyle = 'rgba(125,255,125,0.08)';
    ctx.beginPath();
    for (const a of areas) { ctx.moveTo(a.x + a.r + extra, a.y); ctx.arc(a.x, a.y, a.r + extra, 0, Math.PI * 2); }
    ctx.fill();
    ctx.strokeStyle = 'rgba(125,255,125,0.35)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 2;
    ctx.stroke(); ctx.setLineDash([]);
  }
  if (type === 'wall') {
    const p = game.placing;
    if (!p.anchor) return;
    const tiles = p.end ? wallLine(p.anchor, p.end) : [p.anchor];
    let cost = 0;
    for (const t of tiles) {
      const ok = canPlaceWallPiece(0, 'wall', t.x, t.y);
      if (ok) cost += COST.wall;
      ctx.fillStyle = ok ? 'rgba(80,255,80,0.4)' : 'rgba(255,60,60,0.4)';
      ctx.fillRect(t.x - TC / 2 + 1, t.y - TC / 2 + 1, TC - 2, TC - 2);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(p.anchor.x - TC / 2, p.anchor.y - TC / 2, TC, TC);
    const last = tiles[tiles.length - 1];
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(`$${cost} — tap ${p.end ? 'the end' : 'it'} again to build`, last.x, last.y - 18);
    return;
  }
  const g = game.placing.ghost;
  if (game.placing.turret) {   // a turret: anywhere you can see, but not within TURRET_KEEP_OUT of an enemy building (their no-build rings show in red)
    const cx = g ? g.x : cam.x, cy = g ? g.y : cam.y;
    ctx.strokeStyle = 'rgba(255,90,90,0.45)'; ctx.fillStyle = 'rgba(255,60,60,0.06)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2;
    for (const b of game.ents) {
      if (!isBuilding(b) || b.team === 0 || b.team === NEUTRAL || isWallType(b.type) || b.hp <= 0 || !knowsBuilding(0, b) || Math.hypot(b.x - cx, b.y - cy) > 1400) continue;
      ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(halfX(b), halfY(b)) + TURRET_KEEP_OUT, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.setLineDash([]);
    if (!g) return;
    const ok = turretSiteOk(0, type, g.x, g.y) && game.credits[0] >= COST[type];
    drawRange(g.x, g.y, STATS[type].range * (elevAt(g.x, g.y) ? HIGH_RANGE : 1));
    ctx.fillStyle = ok ? 'rgba(80,255,80,0.3)' : 'rgba(255,60,60,0.3)'; ctx.strokeStyle = ok ? '#7dff7d' : '#ff6b6b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(g.x, g.y, size / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(NAMES[type], g.x, g.y - size / 2 - 18);
    ctx.font = '11px system-ui';
    ctx.fillText(ok ? 'Tap again to send your Engineer' : (turretSiteProblem(0, type, g.x, g.y) || "Can't build here"), g.x, g.y - size / 2 - 5);
    return;
  }
  if (!g) return;
  if (type === 'gate') {
    const ok = canPlaceWallPiece(0, 'gate', g.x, g.y, g.vertical) && game.credits[0] >= COST.gate;
    const { hx, hy } = gateHalf(g.vertical);
    ctx.fillStyle = ok ? 'rgba(80,255,80,0.35)' : 'rgba(255,60,60,0.35)';
    ctx.strokeStyle = ok ? '#7dff7d' : '#ff6b6b'; ctx.lineWidth = 2;
    ctx.fillRect(g.x - hx, g.y - hy, hx * 2, hy * 2); ctx.strokeRect(g.x - hx, g.y - hy, hx * 2, hy * 2);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(ok ? 'Gate — tap again' : "Can't build here", g.x, g.y - hy - 8);
    return;
  }
  const ok = canPlace(0, type, g.x, g.y) && game.credits[0] >= COST[type];
  if (type === 'sam') drawRange(g.x, g.y, STATS.sam.range);
  ctx.fillStyle = ok ? 'rgba(80,255,80,0.3)' : 'rgba(255,60,60,0.3)';
  ctx.strokeStyle = ok ? '#7dff7d' : '#ff6b6b'; ctx.lineWidth = 2;
  ctx.fillRect(g.x - size / 2, g.y - size / 2, size, size);
  ctx.strokeRect(g.x - size / 2, g.y - size / 2, size, size);
  ctx.fillRect(g.x - 14, g.y + size / 2, 28, 12);   // front door / apron
  ctx.strokeRect(g.x - 14, g.y + size / 2, 28, 12);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(NAMES[type], g.x, g.y - 4);
  ctx.font = '11px system-ui';
  ctx.fillText(ok ? 'Tap again to build' : "Can't build here", g.x, g.y + 12);
}

// (v6.18) a soft darkening towards the corners of the screen, drawn over the world (under the minimap and buttons), to
// draw the eye to the middle; made once per screen size
const vign = { c: null, w: 0, h: 0 };
function drawVignette() {
  const w = scr.w, h = scr.h; if (!w || !h) return;
  if (!vign.c || vign.w !== w || vign.h !== h) {
    const c = vign.c || document.createElement('canvas'); c.width = Math.ceil(w / 4); c.height = Math.ceil(h / 4); const g = c.getContext('2d');
    const r = Math.hypot(c.width, c.height) / 2, gr = g.createRadialGradient(c.width / 2, c.height / 2, r * 0.55, c.width / 2, c.height / 2, r);
    gr.addColorStop(0, 'rgba(8,10,16,0)'); gr.addColorStop(1, 'rgba(8,10,16,0.32)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    Object.assign(vign, { c, w, h });
  }
  ctx.setTransform(scr.dpr, 0, 0, scr.dpr, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(vign.c, 0, 0, w, h);
}
function drawMinimap() {
  const { dpr } = scr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const k = MM.w / W;
  ctx.fillStyle = '#000'; ctx.fillRect(MM.x - 2, MM.y - 2, MM.w + 4, MM.h + 4);
  ctx.drawImage(mmBg, 0, 0, mmBg.width, mmBg.height, MM.x, MM.y, MM.w, MM.h);
  ctx.fillStyle = '#e6c34a';
  for (const o of game.ore) if (exploredAt(o.x, o.y)) ctx.fillRect(MM.x + o.x * k - 1.5, MM.y + o.y * k - 1.5, 3, 3);
  for (const e of game.ents) {
    if (!canSee(e)) continue;
    ctx.fillStyle = TEAMS[e.team].color;
    const sz = isWallType(e.type) ? 2 : isBuilding(e) ? 6 : 3;
    ctx.fillRect(MM.x + e.x * k - sz / 2, MM.y + e.y * k - sz / 2, sz, sz);
  }
  ctx.imageSmoothingEnabled = true;
  if (!game.spectate) ctx.drawImage(fogCanvas, 0, 0, COLS, ROWS, MM.x, MM.y, MM.w, MM.h);
  // camera rectangle
  const s = scale();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
  const rx = MM.x + (cam.x - scr.w / 2 / s) * k, ry = MM.y + (cam.y - scr.h / 2 / s) * k;
  ctx.save(); ctx.beginPath(); ctx.rect(MM.x, MM.y, MM.w, MM.h); ctx.clip();
  ctx.strokeRect(rx, ry, scr.w / s * k, scr.h / s * k); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.strokeRect(MM.x - 0.5, MM.y - 0.5, MM.w + 1, MM.h + 1);
}

function drawOre(o) {   // (v6.18) faceted crystals: a sunlit face and a shaded face each, a bright edge, a soft glow round the cluster and a glint
  const k = Math.sqrt(o.amount / o.max), r = 5 + 11 * k, c = Math.cos(o.rot), sn = Math.sin(o.rot);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(o.x + 3, o.y + 4, r * 1.2, r * 0.75, o.rot, 0, Math.PI * 2); ctx.fill();
  puff('oreGlow', o.x, o.y, r * 2.1, 0.5);
  const shards = [[0.1, -0.6, 0.6], [-0.7, 0.3, 0.7], [0, 0, 1], [0.6, 0.4, 0.75], [-0.25, 0.65, 0.45]];
  for (const [sx0, sy0, m] of shards) {
    const bx = o.x + (sx0 * c - sy0 * sn) * r, by = o.y + (sx0 * sn + sy0 * c) * r, h = r * m * 1.3, w = r * m * 0.55, x = 0, y = 0;
    ctx.save(); ctx.translate(bx, by); ctx.rotate((bx - o.x) / r * 0.55 + Math.sin(o.rot * 5 + m * 9) * 0.25);   // each leans out from the middle of the cluster
    ctx.fillStyle = '#e8c84a'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h * 0.4); ctx.lineTo(x - w, y); ctx.closePath(); ctx.fill();   // the face towards the sun
    ctx.fillStyle = '#9c7a18'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h * 0.4); ctx.closePath(); ctx.fill();   // the face away from it
    ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.moveTo(x, y - h * 0.55); ctx.lineTo(x + w * 0.45, y); ctx.lineTo(x, y + h * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,200,0.85)'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - w * 0.45, y - h * 0.1); ctx.lineTo(x - w * 0.15, y - h * 0.05); ctx.closePath(); ctx.fill();   // its lit tip
    ctx.strokeStyle = 'rgba(255,250,215,0.7)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h * 0.4); ctx.stroke();   // the ridge
    ctx.restore();
  }
  const tw = (performance.now() / 1000 * 0.6 + o.x * 0.013 + o.y * 0.007) % 1;   // a glint now and then
  if (tw < 0.12) { const a = Math.sin(tw / 0.12 * Math.PI), gx = o.x - r * 0.15, gy = o.y - r * 0.9; ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.fillRect(gx - 3 * a, gy - 0.5, 6 * a, 1); ctx.fillRect(gx - 0.5, gy - 3 * a, 1, 6 * a); puff('flash', gx, gy, 3 * a, a * 0.8); }
}

function drawSelection(e) {
  ctx.strokeStyle = '#7dff7d'; ctx.lineWidth = 2;
  if (isBuilding(e)) {
    const hx = halfX(e) + 5, hy = halfY(e) + 5;
    ctx.strokeRect(e.x - hx, e.y - hy, hx * 2, hy * 2);
  } else {
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.5, e.r + 5, (e.r + 5) * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---- Visible damage (v5.51; vehicle fires drawn bigger than a scaled-down building fire so they read at normal zoom) ----
// Buildings and vehicles show how hurt they are: below 2/3 health scorch marks, cracks or dents and a thin wisp of smoke;
// below 1/3 more scorching, flickering fires, thick black smoke and sparks. Infantry don't show it.
const DMG_DAMAGED = 2 / 3, DMG_CRITICAL = 1 / 3;
const DMG_VEHICLES = new Set(['settler', 'extractor', 'buggy', 'bike', 'bulwark', 'veil', 'light', 'heavy', 'artillery', 'heli', 'flametank', 'mrl']);
function dmgShows(e) { return e.built !== false && e.type !== 'house' && !(e.ruin && !ruinWorks(e)) && (isBuilding(e) || DMG_VEHICLES.has(e.type)); }
function dmgRand(e, i) { const x = Math.sin(e.id * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); }   // the same marks every frame for a given unit
function dmgSpots(e, n, salt) {   // spots spread over a building's footprint, or over a vehicle's hull (in its own turned frame)
  const out = [];
  if (isBuilding(e)) { const hx = halfX(e) * 0.75, hy = halfY(e) * 0.7; for (let i = 0; i < n; i++) out.push({ x: e.x + (dmgRand(e, salt + i * 2) * 2 - 1) * hx, y: e.y + (dmgRand(e, salt + i * 2 + 1) * 2 - 1) * hy, s: 0.6 + dmgRand(e, salt + i + 50) * 0.6 }); }
  else { const r = e.r * 0.7; for (let i = 0; i < n; i++) out.push({ x: (dmgRand(e, salt + i * 2) * 2 - 1) * r, y: (dmgRand(e, salt + i * 2 + 1) * 2 - 1) * r * 0.6, s: 0.6 + dmgRand(e, salt + i + 50) * 0.6 }); }
  return out;
}
function dmgScale(e) { return isBuilding(e) ? Math.max(0.5, Math.min(2.2, Math.min(halfX(e), halfY(e)) / 30)) : e.r / 14; }
function dmgVehicleFrame(e) { ctx.translate(e.x, e.y - (e.air ? (e.alt || 0) * HELI_LIFT : 0)); ctx.rotate(e.facing || 0); }
function drawDamageMarks(e) {
  if (!dmgShows(e)) return;
  const crit = e.hp < e.maxHp * DMG_CRITICAL, sc = dmgScale(e), wall = e.type === 'wall' || e.type === 'gate';
  ctx.save();
  if (!isBuilding(e)) dmgVehicleFrame(e);
  else { ctx.beginPath(); ctx.rect(e.x - halfX(e), e.y - halfY(e), halfX(e) * 2, halfY(e) * 2); ctx.clip(); }   // marks stay on the building
  // scorch marks: soft dark blotches
  for (const p of dmgSpots(e, wall ? (crit ? 2 : 1) : crit ? 5 : 3, 1)) {
    const r = (isBuilding(e) ? 11 : 5) * sc * p.s;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, 'rgba(20,16,12,0.75)'); g.addColorStop(0.6, 'rgba(30,24,18,0.4)'); g.addColorStop(1, 'rgba(30,24,18,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  }
  // cracks on buildings, dents and scrapes on vehicles
  ctx.strokeStyle = 'rgba(15,12,10,0.8)'; ctx.lineWidth = isBuilding(e) ? 1.4 : 1; ctx.lineCap = 'round';
  for (const [k, p] of dmgSpots(e, crit ? 4 : 2, 20).entries()) {
    let x = p.x, y = p.y, a = dmgRand(e, 70 + k) * Math.PI * 2;
    const len = (isBuilding(e) ? 7 : 3) * sc, steps = isBuilding(e) ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < steps; j++) { a += (dmgRand(e, 90 + k * 7 + j) - 0.5) * 1.6; x += Math.cos(a) * len; y += Math.sin(a) * len; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  if (crit && isBuilding(e) && !wall) {   // holes punched through the roof
    for (const p of dmgSpots(e, 2, 40)) { ctx.fillStyle = 'rgba(8,6,5,0.85)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 4.5 * sc * p.s, 3 * sc * p.s, dmgRand(e, p.x | 0), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
function drawDamageSmoke(e) {
  if (!dmgShows(e)) return;
  const crit = e.hp < e.maxHp * DMG_CRITICAL, sc = dmgScale(e), t = performance.now() / 1000, wall = e.type === 'wall' || e.type === 'gate';
  if (wall && !crit) return;
  // where the smoke comes from, in world space (vehicles: turned with the hull)
  const src = dmgSpots(e, wall ? 1 : isBuilding(e) ? (crit ? 3 : 1) : 1, 40).map(p => {
    if (isBuilding(e)) return p;
    const lift = e.air ? (e.alt || 0) * HELI_LIFT : 0, c = Math.cos(e.facing || 0), s = Math.sin(e.facing || 0);
    return { x: e.x + p.x * c - p.y * s, y: e.y - lift + p.x * s + p.y * c, s: p.s };
  });
  for (const [k, p] of src.entries()) {
    const seed = dmgRand(e, 200 + k), n = crit ? 7 : 4, life = crit ? 2.2 : 2.6, rise = (crit ? 46 : 32) * Math.max(0.7, sc);
    for (let i = 0; i < n; i++) {
      const f = ((t / life) + i / n + seed) % 1;   // 0 = just out, 1 = gone
      const x = p.x + f * 14 * Math.max(0.7, sc) + Math.sin((t + i) * 1.7 + seed * 9) * 2.5, y = p.y - f * rise;
      const r = (crit ? 4 : 3) * Math.max(0.7, sc) * (0.6 + f * 1.8), a = (crit ? 0.6 : 0.45) * (1 - f) * Math.min(1, f * 6);
      puff(crit ? 'smokeD' : 'smokeL', x, y, r * 1.35, a * 1.15);   // (v6.18: sunlit puffs)
    }
    if (!crit) continue;
    // fire: flickering flames, a hot core and a lick of flame above (v6.18)
    const fr = (isBuilding(e) ? 6 * Math.max(0.7, sc) : 6.5 * Math.max(1, sc)) * p.s;
    for (let j = 0; j < 3; j++) {
      const fl = 0.75 + 0.25 * Math.sin(t * 13 + j * 2.1 + seed * 20) + 0.1 * Math.sin(t * 29 + j);
      puff('fire', p.x + (j - 1) * fr * 0.5, p.y - fr * 0.4 * fl, fr * (0.9 + 0.35 * fl), 0.95);
    }
    const lick = (t * 2.2 + seed * 7) % 1;
    puff('fire', p.x + lick * 3, p.y - fr * (0.9 + lick * 1.4), fr * 0.7 * (1 - lick), 0.85 * (1 - lick));
    puff('flash', p.x, p.y - fr * 0.2, fr * 0.7, 0.55 + 0.2 * Math.sin(t * 17 + seed * 9));
    // sparks now and then
    if (Math.sin(t * 7 + seed * 40) > 0.6) for (let j = 0; j < 3; j++) {
      const a = dmgRand(e, (t * 10 | 0) + j) * Math.PI * 2, d = 4 + dmgRand(e, (t * 10 | 0) + j + 9) * 8 * Math.max(0.7, sc);
      ctx.fillStyle = 'rgba(255,240,170,0.95)'; ctx.fillRect(p.x + Math.cos(a) * d, p.y - 3 + Math.sin(a) * d * 0.6, 1.6, 1.6);
    }
  }
}

function drawHealth(e) {
  const w = isBuilding(e) ? halfX(e) * 2 : e.r * 2.6;
  const top = isBuilding(e) ? e.y - halfY(e) - 10 : e.y - e.r - 9 - (e.air ? e.alt * HELI_LIFT : 0);
  const k = Math.max(0, e.hp / e.maxHp);
  if (e.air && e.team === 0 && e.type !== 'airlift') for (let i = 0; i < STATS.heli.ammo; i++) { ctx.fillStyle = i < e.ammo ? '#ffd86b' : 'rgba(0,0,0,0.5)'; ctx.fillRect(e.x - w / 2 + i * (w / STATS.heli.ammo), top + 5, w / STATS.heli.ammo - 1, 3); }   // missiles left
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - w / 2 - 1, top - 1, w + 2, 6);
  ctx.fillStyle = k > 0.5 ? '#4ade80' : k > 0.25 ? '#facc15' : '#ef4444';
  ctx.fillRect(e.x - w / 2, top, w * k, 4);
  if (e.type === 'extractor' && e.cargo > 0) {
    const c = e.cargo / STATS.extractor.capacity;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - w / 2 - 1, top + 5, w + 2, 5);
    ctx.fillStyle = '#ffd86b'; ctx.fillRect(e.x - w / 2, top + 6, w * c, 3);
  }
}

// The landing craft: seen from above, bow (and its ramp) to the north, a wheelhouse at the stern, your colour along the sides
function drawBoat(L) {
  const t = performance.now() / 1000, moving = L.phase === 'sail' || (L.phase === 'leave' && L.t > 0.6);
  ctx.save(); ctx.translate(L.x, L.y); ctx.scale(BOAT_K, BOAT_K);   // (1.4x since v5.59, to carry the bigger Settler)
  if (moving) {   // wake: a white V behind it and foam at the bow
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 14, 30); ctx.quadraticCurveTo(sg * 22, 55, sg * 36, 82); ctx.stroke(); }
    for (let k = 0; k < 9; k++) { const p = (t * 1.6 + k / 9) % 1; ctx.fillStyle = `rgba(250,253,255,${0.55 * (1 - p)})`; ctx.beginPath(); ctx.arc(Math.sin(t * 5 + k * 1.7) * (6 + p * 14), 34 + p * 60, 2.5 + p * 6, 0, Math.PI * 2); ctx.fill(); }   // (v6.18) churned foam spreading behind
    ctx.fillStyle = 'rgba(250,253,255,0.6)'; ctx.beginPath(); ctx.ellipse(0, -36, 14, 4, 0, 0, Math.PI * 2); ctx.fill();   // bow wave
  } else { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 4, 24, 40, 0, 0, Math.PI * 2); ctx.stroke(); }   // ripples round it while it waits
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.roundRect(-16, -30, 36, 70, 6); ctx.fill();   // shadow
  // ramp: a ridged steel plate hinged at the bow, folding down onto the sand
  const rl = 6 + 16 * L.ramp;
  ctx.fillStyle = '#6d6f62'; ctx.fillRect(-13, -34 - rl, 26, rl + 4);
  ctx.strokeStyle = '#4b4d43'; ctx.lineWidth = 1.2; for (let y = -34 - rl + 3; y < -32; y += 3.5) { ctx.beginPath(); ctx.moveTo(-12, y); ctx.lineTo(12, y); ctx.stroke(); }
  // hull, deck and side walls
  ctx.fillStyle = '#4f5a46'; ctx.beginPath(); ctx.roundRect(-18, -34, 36, 70, 7); ctx.fill();
  { const hg = ctx.createLinearGradient(-18, 0, 18, 0); hg.addColorStop(0, 'rgba(255,250,230,0.22)'); hg.addColorStop(0.35, 'rgba(255,250,230,0)'); hg.addColorStop(0.7, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = hg; ctx.fill(); }   // (v6.18) the round of the hull in the sun
  ctx.fillStyle = 'rgba(20,22,18,0.55)'; ctx.fillRect(-18, -34, 36, 2); ctx.fillStyle = 'rgba(160,60,40,0.5)'; ctx.fillRect(-17, 33, 34, 2.5);   // fender rail; red antifouling showing at the stern
  ctx.fillStyle = TEAMS[L.team || 0].color; ctx.fillRect(-18, -20, 3, 36); ctx.fillRect(15, -20, 3, 36);   // its side's colour along both sides (an Ashen landing in a mission flies red, v5.79)
  ctx.fillStyle = '#6a7560'; ctx.fillRect(-13, -30, 26, 50);                                      // the well deck
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1; for (let y = -26; y < 20; y += 6) { ctx.beginPath(); ctx.moveTo(-13, y); ctx.lineTo(13, y); ctx.stroke(); }
  texFill('roof', -13, -30, 26, 50);   // (v6.18) wear on the deck plates
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-13, -30, 2, 50); ctx.fillRect(-13, -30, 26, 1.6);   // the side walls' shade on the deck
  for (const [bx, by] of [[-15.5, -28], [15.5, -28], [-15.5, 12], [15.5, 12]]) { ctx.fillStyle = '#2c2f28'; ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx - 1, by - 1.2, 1, 1); }   // bollards
  // wheelhouse at the stern, with windows and a little flag
  ctx.fillStyle = '#3c4536'; ctx.beginPath(); ctx.roundRect(-11, 20, 22, 13, 2); ctx.fill();
  glass(-8, 21.5, 16, 3, 0.8);   // (v6.18)
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-11, 20, 22, 1.2);
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, 26); ctx.lineTo(8, 15); ctx.stroke();
  ctx.fillStyle = TEAMS[L.team || 0].color; ctx.beginPath(); ctx.moveTo(8, 15); ctx.lineTo(14 + Math.sin(t * 6) * 1.2, 17); ctx.lineTo(8, 19); ctx.fill();
  ctx.restore();
  const s = byId(L.sid); if (s && s.boarded) drawSettler(s);   // its cargo, riding on the deck
}
// The Settler (v5.59): a big mobile-HQ truck, seen from above, nose along +x: a cab in your colour, six big wheels,
// and the folded Headquarters on its back (panel seams, its faction's crest, a folded radar dish, hazard stripes on the tail)
function drawSettler(e) { ctx.save(); ctx.translate(e.x, e.y); drawTruck(e.team, e.facing); ctx.restore(); }
function drawTruck(team, facing) {   // drawn at the current origin
  const c = TEAMS[team];
  ctx.save(); ctx.rotate(facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-23, -14, 52, 34);                              // shadow
  for (const wx of [-18, -6, 15]) for (const sg of [-1, 1]) tyre(wx, sg * 16, 10, 7);            // tyres
  ctx.fillStyle = '#34342f'; ctx.fillRect(-25, -12, 50, 24);                                      // chassis
  // the folded HQ: a concrete-grey module with your colour along its edges
  ctx.fillStyle = '#a3a39a'; ctx.beginPath(); ctx.roundRect(-25, -15, 34, 30, 3); ctx.fill();
  ctx.fillStyle = volume(facing, 18, -8); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(-25, -15, 34, 3); ctx.fillRect(-25, 12, 34, 3);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let x = -17; x <= 1; x += 6) { ctx.beginPath(); ctx.moveTo(x, -12); ctx.lineTo(x, 12); ctx.stroke(); }   // folding panel seams
  const fac = factionOf(team);
  if (fac && CRESTS[fac]) { ctx.save(); ctx.translate(-5, 0); ctx.rotate(Math.PI / 2); drawCrest(fac, 0, 0, 19); ctx.restore(); }   // its faction's crest, as on the HQ (v5.76, your call; it was a star)
  else {
    ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(-5, 0, 7.5, 0, Math.PI * 2); ctx.fill();         // the star emblem (no factions: test tools only)
    ctx.fillStyle = '#f2efe6'; ctx.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.4 : 5.6, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(-5 + Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#d9d9d0'; ctx.beginPath(); ctx.arc(-18, -5, 5, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();   // folded radar dish
  ctx.strokeStyle = '#6b6b63'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-18, -5); ctx.lineTo(-13, -5); ctx.stroke();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(6, 8); ctx.stroke();   // aerial, laid flat
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#222' : '#f2c230'; ctx.fillRect(-27, -15 + i * 6, 2, 6); }   // hazard stripes on the tail
  // cab
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.roundRect(9, -13, 18, 26, 4); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.roundRect(10, -12, 15, 24, 4); ctx.fill();
  ctx.fillStyle = volume(facing, 12, 17); ctx.fill();
  glass(19, -9, 5, 18, 2);
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(12, -4, 4, 8);                                           // roof hatch
  ctx.fillStyle = '#ffe9a0'; ctx.fillRect(25.5, -11, 1.6, 3.5); ctx.fillRect(25.5, 7.5, 1.6, 3.5);   // headlights
  ctx.restore();
}

function drawExtractor(e) {
  // while it's in a refinery's bay, only the part still outside shows normally; the part under the roof is hidden,
  // and the part in the open bay is in shadow — so it looks like it has driven in
  const o = e.order, ref = e.docked && o && o.ref && byId(o.ref);
  if (ref && ref.type === 'refinery') {
    const h = ref.size / 2, x0 = ref.x - h, y0 = ref.y - h;
    ctx.save(); ctx.beginPath(); ctx.rect(e.x - 60, e.y - 60, 120, 120); ctx.rect(x0, y0, ref.size, ref.size); ctx.clip('evenodd');
    drawExtractorBody(e); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(ref.x - 20, y0 + ref.size - 24, 40, 24); ctx.clip();
    drawExtractorBody(e);
    ctx.fillStyle = 'rgba(20,18,14,0.45)'; ctx.fillRect(ref.x - 20, y0 + ref.size - 24, 40, 24);   // shade inside the bay
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(ref.x - 20, y0 + ref.size - 26, 40, 3);        // edge of the roof over the bay
    return;
  }
  drawExtractorBody(e);
}

// Extractor art (v5.54, your pick): a big mining dump truck
function drawExtractorBody(e) {
  const moving = e.exLx !== undefined && Math.hypot(e.x - e.exLx, e.y - e.exLy) > 0.2;
  e.exLx = e.x; e.exLy = e.y;
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.facing);
  drawExtractorTruck(e, TEAMS[e.team], moving, performance.now() / 1000, e.cargo / STATS.extractor.capacity);
  ctx.restore();
  drawExtractorIdle(e);
}
function drawExtractorIdle(e) {
  if (e.team === 0 && !e.order) {   // "!" when idle so you notice it
    ctx.fillStyle = e.outOfOre ? '#ff9b3d' : '#ffd86b'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('!', e.x, e.y - e.r - 14);
  }
}
// ore crystals heaped in a load: up to n little gold shards, the same spots every frame
function drawOreHeap(x0, y0, w, h, fill, n) {
  const k = Math.round(n * fill);
  for (let i = 0; i < k; i++) {
    const rx = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, ry = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
    const x = x0 + 2 + rx * (w - 4), y = y0 + 2 + ry * (h - 4), s = 1.8 + (i % 3) * 0.6;
    ctx.fillStyle = i % 4 === 0 ? '#fff1a8' : i % 2 ? '#f2c94c' : '#d9a520';
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.3); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill();
  }
}
function drawBeacon(x, y, t, on) {   // amber roof light, flashing while it works
  const lit = on && Math.sin(t * 9) > 0;
  if (lit) { ctx.fillStyle = 'rgba(255,170,40,0.35)'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = lit ? '#ffb02e' : '#8a5a12'; ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
}
// The mining truck — six fat tyres, a ribbed tipper body that heaps up with ore, a rounded cab and a drill on the front
function drawExtractorTruck(e, c, moving, t, fill) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-15, -10, 36, 24);
  { const spin = moving ? (performance.now() / 35) % 1.6 : 0; for (const wx of [-13, -4, 11]) for (const s of [-1, 1]) tyre(wx + 0.5, s * 11, 8, 6, spin); }   // tyres
  ctx.fillStyle = '#3a3a35'; ctx.fillRect(-16, -8, 34, 16);                                   // chassis
  // tipper body: ribbed sides, hazard stripes on the tail
  ctx.fillStyle = '#c4952c'; ctx.beginPath(); ctx.moveTo(-17, -10); ctx.lineTo(4, -10); ctx.lineTo(6, -8); ctx.lineTo(6, 8); ctx.lineTo(4, 10); ctx.lineTo(-17, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = volume(e.facing, 14, -5); ctx.fill();
  ctx.fillStyle = '#5a4416'; ctx.fillRect(-15, -8, 19, 16);                                   // the tub
  drawOreHeap(-15, -8, 19, 16, fill, 22);
  ctx.strokeStyle = '#8f6b1c'; ctx.lineWidth = 1;
  for (let x = -14; x <= 3; x += 4) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, -8); ctx.moveTo(x, 8); ctx.lineTo(x, 10); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#222' : '#f2c230'; ctx.fillRect(-18, -10 + i * 5, 2, 5); }
  // cab, in team colour, with a windscreen, a roof light and an exhaust stack
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.roundRect(6, -9, 13, 18, 3); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.roundRect(7, -8, 11, 16, 3); ctx.fill();
  ctx.fillStyle = volume(e.facing, 9, 12.5); ctx.fill();
  glass(13.5, -6, 3.5, 12, 1.5);
  ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(8.5, -6.5, 1.6, 0, Math.PI * 2); ctx.fill();   // exhaust
  drawBeacon(10, 0, t, moving || e.mining || (e.order && e.order.phase === 'unloading'));
  ctx.fillStyle = '#ffe9a0'; ctx.fillRect(18.5, -7, 1.2, 2.5); ctx.fillRect(18.5, 4.5, 1.2, 2.5);   // headlights
  if (e.mining) {   // a spinning drill bit on an arm
    ctx.fillStyle = '#6b6b63'; ctx.fillRect(18, -1.5, 4, 3);
    const a = t * 18; ctx.fillStyle = '#d8d8d0';
    ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(29, 0); ctx.lineTo(22, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a7a70'; ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) { const x = 22.5 + ((a + k * 2.3) % 6); ctx.beginPath(); ctx.moveTo(x, -3.5 + (x - 22) * 0.55); ctx.lineTo(x + 1.2, 3.5 - (x - 22) * 0.55); ctx.stroke(); }
  }
}
// The tilt experiment (v6.17, your idea, trying it out): infantry seen about 10 degrees from straight down, so a little of
// the body shows below the head. A soldier is about 78 units tall at this scale (1.8 m; shoulders about 20 across), so at
// 10 degrees the shoulders show about 11 units above the feet. 0 = straight down, as before.
let INF_TILT = 0;   // (an experiment, off: only switched on for preview pictures; your call, 18 Dec: never released unless you say so)
// how far up the head and shoulders are drawn: their own depth on screen below the middle, plus a few units of leg that
// peek out below them (about 5 at 20 degrees), so the feet stay where the soldier stands
const infLift = e => { if (!INF_TILT) return 0; const k = Math.sin(INF_TILT * Math.PI / 180), a = 5.5 * 1.15, b = 8.5 * 1.15;
  return Math.hypot(a * Math.sin(e.facing), b * Math.cos(e.facing)) * Math.cos(INF_TILT * Math.PI / 180) + 14 * k; };   // (the shoulders' lower edge, then the leg below it)
function drawSoldierBody(e, c, moving, lift) {
  // The head and shoulders hide almost all of the body: only the lower legs and boots peek out below them, pointing the
  // way the soldier faces, with a stride when running. Shins: tapered trousers lit on the sun (north-west) side with a
  // crease, tucked into the boots with a little bulge; boots: leather with a lit toe cap, a darker heel and a sole that
  // shows when the foot lifts mid-stride (the knee bends, so that shin looks shorter).
  const x = e.x, y = e.y, f = e.facing, cf = Math.cos(f), sf = Math.sin(f);
  const ph = moving ? Math.sin(performance.now() / 90 + e.id) : 0;
  const legs = [-1, 1].map(side => {
    const st = side * ph, up = moving && st > 0 ? st : 0;          // +: this leg forward and lifting
    const px = -sf * side * 2.7, py = cf * side * 2.7 * 0.35;        // where the leg sits across the body (squashed by the angle)
    const fx = x + px + cf * (1.2 + st * 2.8), fy = y + py + sf * (1.2 + st * 2.8) * 0.3 - up * 1.4;
    const kx = x + px * 0.9 + cf * (0.8 + up * 2), ky = y - lift * 0.5 - up * 0.6;   // the knee, up under the shoulders
    return { side, fx, fy, kx, ky, up, back: st < 0 };
  });
  legs.sort((l1, l2) => l1.fy - l2.fy);   // the leg further back is drawn first
  for (const L of legs) {
    const { fx, fy, kx, ky, up } = L, ax = fx - cf * 0.6, ay = fy - 1.6;   // ankle
    const dx = ax - kx, dy = ay - ky, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const wk = 1.75, wa = 1.35;                                    // half widths at knee and ankle
    // shin: trouser cloth, lit side and shaded side
    ctx.fillStyle = c.dark; ctx.beginPath();
    ctx.moveTo(kx + nx * wk, ky + ny * wk); ctx.lineTo(ax + nx * wa, ay + ny * wa); ctx.lineTo(ax - nx * wa, ay - ny * wa); ctx.lineTo(kx - nx * wk, ky - ny * wk); ctx.closePath(); ctx.fill();
    const litSide = nx * -0.7 + ny * -0.7 > 0 ? 1 : -1;            // which edge faces the north-west sun
    ctx.fillStyle = 'rgba(40,36,26,0.35)'; ctx.fill();   // (the trousers a duller, darker cloth than the jacket)
    ctx.strokeStyle = 'rgba(255,250,225,0.22)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(kx + nx * wk * litSide * 0.8, ky + ny * wk * litSide * 0.8); ctx.lineTo(ax + nx * wa * litSide * 0.8, ay + ny * wa * litSide * 0.8); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(kx - nx * wk * litSide * 0.8, ky - ny * wk * litSide * 0.8); ctx.lineTo(ax - nx * wa * litSide * 0.8, ay - ny * wa * litSide * 0.8); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ax, ay); ctx.stroke();   // crease
    // the trouser tucked in: a little bulge just above the boot
    ctx.fillStyle = c.dark; ctx.beginPath(); ctx.ellipse(ax, ay + 0.2, wa + 0.45, 0.9, Math.atan2(ny, nx), 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill();
    // boot: heel, upper, toe cap catching the light, and the sole when the foot lifts
    const bl = 2.6 + Math.abs(cf) * 0.9, bw = 1.5 + Math.abs(sf) * 0.4, ang = Math.atan2(sf * 0.35, cf);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(ang);
    if (up > 0.25) { ctx.fillStyle = '#6a5f50'; ctx.beginPath(); ctx.ellipse(-0.4, 0.6, bl * 0.95, bw * 0.8, 0, 0, Math.PI * 2); ctx.fill(); }   // sole
    ctx.fillStyle = '#18140f'; ctx.beginPath(); ctx.ellipse(-bl * 0.35, 0, bw * 0.95, bw, 0, 0, Math.PI * 2); ctx.fill();   // heel
    ctx.fillStyle = '#2b2219'; ctx.beginPath(); ctx.ellipse(0.2, 0, bl, bw, 0, 0, Math.PI * 2); ctx.fill();                  // upper
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-bl * 0.9, bw * 0.55, bl * 1.8, 0.5);                                       // welt where it meets the sole
    ctx.strokeStyle = 'rgba(200,175,140,0.3)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(0.2, 0, bl * 0.82, bw * 0.62, 0, -1.25, -0.05); ctx.stroke();   // a faint sheen along the toe, on the sun side
    ctx.restore();
  }
}
// (v6.18) the sun for infantry: the north-west, turned into a unit's own frame (it is drawn facing +x, then turned by
// `facing`)
function infSun(f) { const wx = -0.7071, wy = -0.7071, c = Math.cos(f), s = Math.sin(f); return [c * wx + s * wy, -s * wx + c * wy];
}
// Round shading without gradients (they are slow to fill hundreds of times a frame): the shape darkened all over, then its
// own colour again, a little smaller and nudged towards the sun, leaving a shaded crescent on the far side; then a soft
// sheen on the near side
function shadeDisc(sun, cx, cy, rx, ry, col, dark, lit) {
  ctx.fillStyle = `rgba(10,12,20,${dark})`; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx + sun[0] * rx * 0.16, cy + sun[1] * ry * 0.16, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2); ctx.fill();
  if (lit) { ctx.fillStyle = `rgba(255,248,220,${lit})`; ctx.beginPath(); ctx.ellipse(cx + sun[0] * rx * 0.42, cy + sun[1] * ry * 0.42, rx * 0.42, ry * 0.42, 0, 0, Math.PI * 2); ctx.fill(); }
}
function drawSoldier(e) {   // soldiers, grenadiers and engineers share a body; their kit differs
  const c = TEAMS[e.team];
  const hidden = e.team === 0 && hiddenFrom(e, 1);   // your infantry is hidden in a forest
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.05;
  e.lx = e.x; e.ly = e.y;
  if (hidden && e.type !== 'stalker') ctx.globalAlpha = 0.55;   // (a Stalker is drawn as usual: the forest is its home, v5.76)
  const kind = e.type;
  e.throwT = Math.max(0, (e.throwT || 0) - 1 / 60);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(e.x + 2, e.y + 4, 9, 7, 0, 0, Math.PI * 2); ctx.fill();

  // (the tilt experiment, v6.17: seen a few degrees from the south, the body stands up from the feet and the top-down
  // head and shoulders sit on top of it)
  const lift = infLift(e);
  if (lift) drawSoldierBody(e, c, moving, lift);
  // drawn from above, facing along +x, then rotated to where they're looking
  ctx.save(); ctx.translate(e.x, e.y - lift); if (lift) ctx.scale(1, Math.cos(INF_TILT * Math.PI / 180)); ctx.rotate(e.facing); ctx.scale(1.15, 1.15);
  // legs (step back and forth while walking)
  const step = moving ? Math.sin(performance.now() / 90 + e.id) * 4 : 0;
  ctx.fillStyle = '#2a2a24';
  ctx.beginPath(); ctx.ellipse(step, -3.5, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-step, 3.5, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  // pack: backpack, grenade satchel or tool bag
  ctx.fillStyle = kind === 'engineer' ? '#7a5a32' : kind === 'grenadier' ? '#3f4a2c' : kind === 'rocket' ? '#5a5240' : kind === 'sniper' ? '#4a5a34' : '#4b4f30';
  const sun = infSun(e.facing), fine = scale() >= 1.15;   // (v6.18) which way the sun is, in the soldier's own turned frame; and whether it's near enough to show the small kit
  if (kind !== 'civilian' && kind !== 'flamer') {
    ctx.beginPath(); ctx.roundRect(-9.2, -4.6, 5.4, 9.2, 1.4); ctx.fill();
    ctx.fillStyle = 'rgba(10,12,20,0.35)';                                                      // the half away from the sun in shade
    if (Math.abs(sun[0]) > Math.abs(sun[1])) ctx.fillRect(sun[0] > 0 ? -9.2 : -6.5, -4.6, 2.7, 9.2); else ctx.fillRect(-9.2, sun[1] > 0 ? -4.6 : 0, 5.4, 4.6);
    if (fine) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.rect(-5.6, -3.6, 1.2, 1.6); ctx.rect(-5.6, 2, 1.2, 1.6); ctx.fill(); }   // buckles
    if (fine && kind === 'soldier') { ctx.fillStyle = '#5c5a44'; ctx.beginPath(); ctx.roundRect(-10.6, -5.2, 2.4, 10.4, 1.2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.5; for (const yy of [-3, 3]) { ctx.beginPath(); ctx.moveTo(-10.6, yy); ctx.lineTo(-8.2, yy); ctx.stroke(); } }   // a rolled bedroll strapped on top
  }
  if (kind === 'flamer') { for (const ty of [-3, 3]) { ctx.fillStyle = '#b5332a'; ctx.beginPath(); ctx.ellipse(-8, ty, 3.2, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-9.5, ty - 1.8, 2, 0.9); shadeDisc(sun, -8, ty, 3.2, 2.8, '#b5332a', 0.4, 0.25); ctx.fillStyle = '#3a3a36'; ctx.beginPath(); ctx.arc(-8, ty, 0.9, 0, Math.PI * 2); ctx.fill(); } }   // twin fuel tanks on the back (v5.69)
  if (kind === 'engineer') { ctx.fillStyle = '#c9a227'; ctx.fillRect(-8.5, -1, 4, 2); }   // tape measure / buckle
  // shoulders / uniform in team colour
  ctx.fillStyle = c.color; ctx.strokeStyle = c.dark; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(-0.5, 0, 5.5, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  shadeDisc(sun, -0.5, 0, 5.5, 8.5, c.color, 0.4, 0);   // round shoulders in the sun (v6.18)
  if (fine && kind !== 'civilian') {   // (v6.18) the cloth: creases at the shoulders, webbing straps over them and pouches on the chest
    if (kind !== 'stalker' && kind !== 'sniper') {
      ctx.fillStyle = 'rgba(48,44,30,0.85)'; ctx.beginPath(); ctx.rect(-4.1, -7, 7.2, 1.6); ctx.rect(-4.1, 5.4, 7.2, 1.6); ctx.fill();   // shoulder straps (over the part of the shoulders the helmet leaves showing)
      ctx.fillStyle = 'rgba(70,66,46,0.95)'; ctx.beginPath(); ctx.rect(2.2, -8, 2.6, 2.8); ctx.rect(2.2, 5.2, 2.6, 2.8); ctx.fill();   // ammo pouches
      ctx.fillStyle = 'rgba(255,250,225,0.25)'; ctx.beginPath(); ctx.rect(2.4, -7.9, 2.1, 0.6); ctx.rect(2.4, 5.3, 2.1, 0.6); ctx.fill();
    }
  }
  ctx.lineCap = 'round';
  if (kind === 'grenadier') {
    // no gun (v6.17, your call): pouches of grenades across the chest, one grenade in the throwing hand (ridged olive body,
    // the lever along it and the pin's ring), the other hand free; flung forward when it throws, the hand empty
    ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(3, 6); ctx.stroke();
    for (const [gx, gy] of [[-2.6, -3.6], [-0.6, 0], [1.4, 3.6]]) { ctx.fillStyle = '#4a5533'; ctx.fillRect(gx - 1.5, gy - 1.3, 3, 2.6); ctx.fillStyle = 'rgba(255,255,230,0.25)'; ctx.fillRect(gx - 1.5, gy - 1.3, 3, 0.6); }
    const fling = e.throwT > 0;
    ctx.strokeStyle = c.dark; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(fling ? 10 : 3.5, fling ? 4 : 9.5); ctx.stroke();
    if (!fling) {
      const gx = 6, gy = 10.2;
      ctx.fillStyle = '#5a6a38'; ctx.strokeStyle = '#14170c'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(gx, gy, 3.1, 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // the grenade
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 0.35;
      for (const k of [-1.5, 0, 1.5]) { ctx.beginPath(); ctx.moveTo(gx + k, gy - 2.3); ctx.lineTo(gx + k, gy + 2.3); ctx.stroke(); }   // its ridges
      ctx.beginPath(); ctx.moveTo(gx - 2.9, gy); ctx.lineTo(gx + 2.9, gy); ctx.stroke();
      ctx.fillStyle = 'rgba(235,240,200,0.55)'; ctx.beginPath(); ctx.ellipse(gx - 0.6, gy - 1.1, 1.3, 0.7, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a9a99a'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(gx + 0.5, gy - 2.5); ctx.lineTo(gx + 3.6, gy - 1.2); ctx.stroke();   // the lever
      ctx.strokeStyle = '#d6d6cc'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(gx + 3.9, gy - 2.6, 1, 0, Math.PI * 2); ctx.stroke();       // the pin's ring
      ctx.fillStyle = '#e0b48a'; ctx.beginPath(); ctx.arc(gx - 2.4, gy - 0.2, 1.7, 0, Math.PI * 2); ctx.fill();                                // fingers round it
    }
    ctx.fillStyle = '#e0b48a'; ctx.beginPath(); ctx.arc(fling ? 10.5 : 3.5, fling ? 4 : 9.5, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -4.5, 1.8, 0, Math.PI * 2); ctx.fill();   // the free hand, forward for balance
    ctx.lineCap = 'butt';
  } else if (kind === 'rocket') {
    // a fat launcher tube on the right shoulder (v6.17): flared blast cone at the back, bands, a sight box, a grip, and the
    // bulbous warhead in the front when loaded; kicks back when it fires
    const k = e.throwT > 0 ? -2.5 : 0;
    ctx.fillStyle = '#2a2e24'; ctx.beginPath(); ctx.moveTo(-9 + k, 1.6); ctx.lineTo(-12.5 + k, 0.2); ctx.lineTo(-12.5 + k, 8.8); ctx.lineTo(-9 + k, 7.4); ctx.closePath(); ctx.fill();   // blast cone
    ctx.fillStyle = '#121410'; ctx.fillRect(-12.6 + k, 1.4, 0.9, 6.2);
    ctx.fillStyle = '#4e5a3a'; ctx.fillRect(-9 + k, 1.6, 24, 5.8);                                               // the tube
    ctx.fillStyle = 'rgba(255,255,220,0.22)'; ctx.fillRect(-9 + k, 1.6, 24, 1.3);                               // lit along the top
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-9 + k, 6.2, 24, 1.2);
    ctx.fillStyle = '#3a4330'; for (const bx of [-1, 8.5, 14]) ctx.fillRect(bx + k, 1.4, 1.1, 6.2);              // bands
    ctx.fillStyle = '#25291e'; ctx.fillRect(2 + k, -0.4, 4.2, 2.2); ctx.fillStyle = '#7fb6ff'; ctx.fillRect(5.6 + k, 0, 0.7, 1.3);   // sight box
    ctx.fillStyle = '#1e1e1c'; ctx.fillRect(3.6 + k, 7.4, 1.8, 2.2);                                               // grip
    if (e.throwT <= 0) {   // the warhead loaded
      ctx.fillStyle = '#5d6b3f'; ctx.beginPath(); ctx.ellipse(18.2, 4.5, 3.4, 2.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#717c4c'; ctx.beginPath(); ctx.moveTo(20.8, 2.6); ctx.lineTo(24, 4.5); ctx.lineTo(20.8, 6.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(16.4, 2, 0.9, 5);
      ctx.fillStyle = 'rgba(255,255,220,0.3)'; ctx.beginPath(); ctx.ellipse(17.6, 3.3, 1.6, 0.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e0b48a';
    ctx.beginPath(); ctx.arc(4.5 + k, 9.4, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10 + k, 7.8, 1.9, 0, Math.PI * 2); ctx.fill();
    // a spare rocket strapped to the pack
    ctx.fillStyle = '#555c48'; ctx.fillRect(-9.5, -6.5, 7, 2.4); ctx.fillStyle = '#c0392b'; ctx.fillRect(-2.6, -6.5, 1.8, 2.4);
  } else if (kind === 'flamer') {
    // the flame gun (v6.17): a ribbed hose from the tanks on the back to a wide grip, a heat shield, a long thin nozzle
    // with a flared tip, the igniter under it and a flickering pilot flame
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1d1d1b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-7, 1); ctx.bezierCurveTo(-6, 9, -1, 9, 1.5, 5.6); ctx.stroke();   // hose
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.6; ctx.setLineDash([0.4, 1.1]); ctx.stroke(); ctx.setLineDash([]);              // its ribs
    ctx.fillStyle = '#3b3833'; ctx.beginPath(); ctx.roundRect(0, 2.8, 7, 4.4, 1.3); ctx.fill();                    // grip and body
    ctx.fillStyle = '#5c584e'; ctx.fillRect(6.8, 1.8, 1.8, 6.4);                                                    // heat shield
    ctx.fillStyle = '#2b2a27'; ctx.fillRect(8.6, 4.1, 8.6, 1.8);                                                   // nozzle
    ctx.fillStyle = 'rgba(255,255,230,0.25)'; ctx.fillRect(8.6, 4.1, 8.6, 0.5);
    ctx.fillStyle = '#8a6d3b'; ctx.beginPath(); ctx.moveTo(16.8, 4.1); ctx.lineTo(18.8, 3.3); ctx.lineTo(18.8, 6.7); ctx.lineTo(16.8, 5.9); ctx.closePath(); ctx.fill();   // flared brass tip
    ctx.fillStyle = '#6b6352'; ctx.fillRect(11.5, 5.75, 2.8, 1.2);                                                  // igniter
    const fl = 0.6 + 0.4 * Math.sin(performance.now() / 70 + e.id);
    ctx.fillStyle = `rgba(255,170,60,${fl})`; ctx.beginPath(); ctx.ellipse(19.7, 5, 1.6, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(120,170,255,${fl * 0.8})`; ctx.beginPath(); ctx.arc(19.1, 5, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#e0b48a';
    ctx.beginPath(); ctx.arc(2.8, 5.2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, 5, 1.9, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'stalker') {
    // a short suppressed carbine held low and ready (v5.75; redrawn v6.17): a folding wire stock, a matt black receiver
    // with a short magazine and a small red-dot sight, wrapped in rag strips for the jungle, and a long fat suppressor
    ctx.strokeStyle = '#1c1c1c'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(1, 3.2); ctx.lineTo(-3.5, 3.4); ctx.lineTo(-3.5, 5.6); ctx.lineTo(1, 5.2); ctx.stroke();   // wire stock
    ctx.fillStyle = '#202122'; ctx.fillRect(1, 2.7, 7.5, 2.9);                                                        // receiver
    ctx.fillStyle = '#2c2d2e'; ctx.fillRect(4.2, 5.6, 1.9, 2.6);                                                      // short magazine
    ctx.fillStyle = '#111'; ctx.fillRect(3, 2.9, 2.4, 2); ctx.fillStyle = '#c03a3a'; ctx.fillRect(5.1, 3.7, 0.35, 0.45);   // red dot
    ctx.fillStyle = '#4a4a30'; ctx.fillRect(8.5, 2.6, 3.6, 3.1);                                                      // handguard, wrapped in rag
    ctx.strokeStyle = '#33331f'; ctx.lineWidth = 0.5; for (const wx of [9.3, 10.5, 11.6]) { ctx.beginPath(); ctx.moveTo(wx, 2.6); ctx.lineTo(wx - 0.6, 5.7); ctx.stroke(); }
    ctx.fillStyle = '#262626'; ctx.fillRect(12, 2.5, 7, 3.3);                                                         // suppressor
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(12, 2.5, 7, 0.7); ctx.fillStyle = '#121212'; ctx.fillRect(18.6, 3.4, 0.5, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(1, 2.7, 7.5, 0.5);
    ctx.fillStyle = '#5a5a40'; ctx.beginPath(); ctx.arc(2.4, 5, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(9.8, 5.3, 1.9, 0, Math.PI * 2); ctx.fill();   // gloved hands
    // the knife (v5.76): in its sheath on the left hip, or out in the left hand, thrust forward, mid-stab
    if (e.stabT > 0) { const k = Math.sin(e.stabT / 0.25 * Math.PI) * 5;
      ctx.fillStyle = '#c8a07a'; ctx.beginPath(); ctx.arc(5 + k, -4.5, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(6 + k, -5.6, 3, 2.2); ctx.fillStyle = '#eef2f5'; ctx.strokeStyle = '#6b7178'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(9 + k, -6.1); ctx.lineTo(18.5 + k, -4.5); ctx.lineTo(9 + k, -2.9); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { ctx.fillStyle = '#5a4630'; ctx.fillRect(-7.5, -7.6, 3.4, 2.2); ctx.fillStyle = '#9aa0a6'; ctx.fillRect(-4.3, -7.9, 1.2, 2.8); ctx.fillStyle = '#2b2118'; ctx.fillRect(-3.2, -7.7, 8, 2.4); ctx.fillStyle = '#c9ced3'; ctx.fillRect(4.4, -7.2, 1.2, 1.4); }   // sheathed: handle, guard, sheath
  } else if (kind === 'sniper') {
    // a long bolt-action rifle (v6.17): wooden stock with a cheek rest, a big scope with a glinting lens, the bolt handle
    // sticking out to the side, a long thin barrel with a suppressor and the bipod folded under it
    ctx.fillStyle = '#6b4a2c'; ctx.beginPath(); ctx.moveTo(-6, 2.9); ctx.lineTo(4, 3.3); ctx.lineTo(4, 5.4); ctx.lineTo(-6, 6.2); ctx.closePath(); ctx.fill();   // stock
    ctx.fillStyle = '#7d5a37'; ctx.fillRect(-4, 3.1, 4.5, 1.1);                                                       // cheek rest
    ctx.fillStyle = '#1e1a16'; ctx.fillRect(-6.6, 2.9, 0.9, 3.3);                                                     // butt pad
    ctx.fillStyle = '#2a2c2e'; ctx.fillRect(4, 3.2, 6.5, 2.4);                                                        // receiver
    ctx.strokeStyle = '#2e2e2e'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6, 5.4); ctx.lineTo(6.8, 7.4); ctx.stroke();
    ctx.fillStyle = '#3c3c3c'; ctx.beginPath(); ctx.arc(6.9, 7.6, 0.8, 0, Math.PI * 2); ctx.fill();                   // bolt handle
    ctx.fillStyle = '#1c1c1c'; ctx.fillRect(10.3, 3.85, 15, 1);                                                       // barrel
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(24.5, 3.3, 5, 2.1);                                                       // suppressor
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(12, 5.2); ctx.lineTo(18.5, 5.2); ctx.moveTo(12, 3.4); ctx.lineTo(18.5, 3.4); ctx.stroke();   // bipod legs, folded
    ctx.fillStyle = '#111'; ctx.fillRect(4, 1.6, 8, 1.8);                                                             // scope
    ctx.fillRect(10.8, 1.1, 2.2, 2.8); ctx.fillRect(3.2, 1.3, 1.2, 2.4);                                              // front and rear bells
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(7.2, 0.6, 1.3, 1.1);                                                      // turret knob
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(4, 1.6, 8, 0.45);
    ctx.fillStyle = '#9fd0ff'; ctx.fillRect(12.8, 1.4, 0.5, 2.2);                                                     // lens glint
    ctx.fillStyle = '#e0b48a';
    ctx.beginPath(); ctx.arc(2, 5.4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, 5, 1.9, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'engineer') {
    // toolbox carried at the side; when working, it's set down and the free hand reaches forward
    const work = e.working, wob = work ? Math.sin(performance.now() / 70) * 1.5 : 0;
    const bx = work ? 5 : -2, by = work ? 8.5 : 7.5;
    ctx.fillStyle = '#c0392b'; ctx.strokeStyle = '#6e1f17'; ctx.lineWidth = 0.9;
    ctx.fillRect(bx - 4, by - 2.2, 8, 4.4); ctx.strokeRect(bx - 4, by - 2.2, 8, 4.4);
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(bx - 4, by - 0.5, 8, 1);   // metal latch strip
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(bx - 1.8, by - 2.2); ctx.lineTo(bx - 1.2, by - 3.6); ctx.lineTo(bx + 1.2, by - 3.6); ctx.lineTo(bx + 1.8, by - 2.2); ctx.stroke();   // handle
    ctx.fillStyle = '#e0b48a';
    if (work) { ctx.beginPath(); ctx.arc(9 + wob, -3, 2, 0, Math.PI * 2); ctx.fill(); }   // reaching in to fix something
    else { ctx.beginPath(); ctx.arc(-1.5, 5.2, 2, 0, Math.PI * 2); ctx.fill(); }          // hand on the toolbox handle
  } else if (kind === 'civilian') {
    // handgun held out in one hand, the other arm down by the side
    ctx.strokeStyle = c.dark; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 4.5); ctx.lineTo(7, 3.5); ctx.stroke();
    ctx.fillStyle = '#1c1c1c'; ctx.fillRect(7.5, 2.4, 5, 2);
    ctx.fillStyle = '#e0b48a';
    ctx.beginPath(); ctx.arc(7.5, 3.6, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-1.5, -6.5, 1.7, 0, Math.PI * 2); ctx.fill();
  } else {
    // an assault rifle held forward (v6.17): short stock, a receiver with a small optic, the curved magazine, a vented
    // handguard, the barrel and a muzzle brake; a sling from the shoulder
    ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-3, -5); ctx.quadraticCurveTo(-1, 3, 1, 4.5); ctx.stroke();   // sling
    ctx.fillStyle = '#26282a'; ctx.beginPath(); ctx.moveTo(-4, 2.6); ctx.lineTo(1.5, 2.9); ctx.lineTo(1.5, 5.6); ctx.lineTo(-4, 6.2); ctx.closePath(); ctx.fill();   // stock
    ctx.fillStyle = '#34373b'; ctx.fillRect(1.5, 2.4, 8.5, 3.3);                                                      // receiver
    ctx.fillStyle = '#4a4436'; ctx.beginPath(); ctx.moveTo(4.6, 5.6); ctx.lineTo(7.4, 5.6); ctx.quadraticCurveTo(7.2, 8.2, 5.6, 9.6); ctx.lineTo(3.8, 8.8); ctx.quadraticCurveTo(5.2, 7.6, 4.6, 5.6); ctx.fill();   // curved magazine
    ctx.fillStyle = '#16171a'; ctx.fillRect(3.8, 2.8, 3.2, 2.4); ctx.fillStyle = '#d04040'; ctx.fillRect(6.6, 3.7, 0.45, 0.6);   // optic, its red dot
    ctx.fillStyle = '#3f4448'; ctx.fillRect(10, 2.7, 6.5, 2.7);                                                       // handguard
    ctx.fillStyle = '#1b1c1e'; for (const vx of [10.8, 12.4, 14, 15.6]) ctx.fillRect(vx, 3.2, 0.8, 0.6);                // vents
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(16.5, 3.55, 3.6, 1);                                                      // barrel
    ctx.fillStyle = '#2c2c2c'; ctx.fillRect(19.9, 3, 1.9, 2.1);                                                       // muzzle brake
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(1.5, 2.4, 15, 0.55);                                        // lit along the top
    ctx.fillStyle = '#e0b48a';
    ctx.beginPath(); ctx.arc(2.8, 5.4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12.5, 5.2, 1.9, 0, Math.PI * 2); ctx.fill();
  }
  // headgear: engineers wear a yellow hard hat, grenadiers a helmet with a team stripe
  if (kind === 'engineer') {
    // white hard hat: wide brim that sticks out at the front, a dome, and a raised ridge front-to-back
    ctx.fillStyle = '#e9e6dc'; ctx.strokeStyle = '#9c988c'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(1.3, 0, 6, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // brim
    ctx.fillStyle = '#fbfaf5'; ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // dome
    shadeDisc(sun, 0, 0, 3.8, 3.8, '#fbfaf5', 0.25, 0);
    ctx.fillStyle = '#d8d4c8'; ctx.fillRect(-3.6, -0.8, 7.2, 1.6);   // ridge
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(4.6, 0, 1.4, 0, Math.PI * 2); ctx.fill();   // team badge on the front
  } else if (kind === 'stalker') {
    // a ragged ghillie of dark leaves over the shoulders, a charcoal hood and a red rag tied round it (v5.75)
    ctx.fillStyle = '#2f3d22'; for (const [px, py, pr] of [[-4, -5.5, 2.4], [-4, 5.5, 2.4], [-6, 0, 2.4], [-1, -7, 1.8], [-1, 7, 1.8], [-7.5, -3.5, 1.6], [-7.5, 3.5, 1.6]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#1e231a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); shadeDisc(sun, 0, 0, 5, 5, '#1e231a', 0.4, 0.08);
    ctx.strokeStyle = c.color; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 4.2, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(-4, 0.5); ctx.lineTo(-8.5, 2.5); ctx.lineTo(-8, -0.5); ctx.fill();   // the rag's loose end
  } else if (kind === 'sniper') {
    // camouflage hood with leafy patches over the shoulders, team colour band
    ctx.fillStyle = '#6b8a40'; for (const [px, py, pr] of [[-3.5, -5, 2], [-3.5, 5, 2], [-5.5, 0, 2], [0.5, -6, 1.6], [0.5, 6, 1.6]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#3a4d26'; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill(); shadeDisc(sun, 0, 0, 5.2, 5.2, '#3a4d26', 0.4, 0.1);
    ctx.fillStyle = '#56733a'; ctx.beginPath(); ctx.arc(-1.5, -1.5, 1.6, 0, Math.PI * 2); ctx.arc(1.2, 1.8, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.color; ctx.fillRect(-0.6, -4.8, 2.2, 9.6);   // team stripe like the others
  } else if (kind === 'civilian') {
    // bare head: skin with a mop of hair (dark, brown or fair) on top
    ctx.fillStyle = '#e0b48a'; ctx.beginPath(); ctx.arc(0.5, 0, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ['#3b2a1e', '#6e4a2a', '#c9a35e'][e.id % 3];
    ctx.beginPath(); ctx.arc(-0.6, 0, 4, Math.PI * 0.45, Math.PI * 1.55); ctx.fill();
    ctx.beginPath(); ctx.arc(-0.2, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  } else {
    // (v6.18) a steel helmet: a rim that throws a shadow on the shoulders, a domed shell with netting, and a camouflage
    // band; the stripe painted over the top for Grenadiers and Rocket troops
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(0.5 - sun[0] * 1.4, -sun[1] * 1.4, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(0.5, 0, 5.3, 0, Math.PI * 2); ctx.fill();
    shadeDisc(sun, 0.5, 0, 4.3, 4.3, c.dark, 0.45, 0.14);
    if (fine) ctx.drawImage(sprite('net'), 0.5 - 4.3, -4.3, 8.6, 8.6);   // the net and band
    if (kind === 'grenadier') { ctx.fillStyle = '#f2c230'; ctx.fillRect(-0.6, -4.2, 2.2, 8.4); }
    if (kind === 'rocket') { ctx.fillStyle = '#d64535'; ctx.fillRect(-0.6, -4.2, 2.2, 8.4); }   // red stripe
  }
  ctx.drawImage(sprite('glint'), 0.5 + sun[0] * 2 - 2.6, sun[1] * 2 - 2.6, 5.2, 5.2);   // the sun's glint on top of the head (v6.18: always on the sun's side)
  ctx.restore();

  if (kind === 'rocket' && e.throwT > 0.1) {   // back-blast
    ctx.fillStyle = 'rgba(255,200,120,0.7)';
    ctx.beginPath(); ctx.arc(e.x - Math.cos(e.facing) * 13, e.y - Math.sin(e.facing) * 13, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (kind === 'sniper' && e.cooldown > STATS.sniper.cooldown - 0.08) {   // sniper muzzle flash
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath(); ctx.arc(e.x + Math.cos(e.facing) * 35, e.y + Math.sin(e.facing) * 35, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // muzzle flash right after a rifle shot
  if ((kind === 'soldier' || kind === 'civilian') && e.cooldown > STATS[kind].cooldown - 0.07) {
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath(); ctx.arc(e.x + Math.cos(e.facing) * (kind === 'soldier' ? 26 : 17), e.y + Math.sin(e.facing) * (kind === 'soldier' ? 26 : 17), 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Heavy tank: a different silhouette from the light tank — wide boxy hull with side skirts and road wheels,
// a big angular turret set back on the hull, twin long barrels with muzzle brakes, fuel drums on the back
function drawHeavyTank(e) {
  const c = TEAMS[e.team];
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (e.turret === undefined) e.turret = e.facing;
  if (!e.order || e.order.type !== 'attack') { let d = e.facing - e.turret; d = Math.atan2(Math.sin(d), Math.cos(d)); e.turret += d * 0.06; }
  if (moving && Math.random() < 0.45) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 22, y: e.y - Math.sin(e.facing) * 22, t: 0 });
  const L = 23, Wd = 17;
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(-L + 4, -Wd + 5, L * 2, Wd * 2);
  // wide tracks with road wheels showing under the skirts
  { const off = moving ? (performance.now() / 45) % 2.5 : 0; for (const y0 of [-Wd, Wd - 8]) realTrack(-L, L, y0, 8, off, '#151513', '#2e2e2a'); }
  // armoured side skirts in the dark team colour
  ctx.fillStyle = c.dark; ctx.fillRect(-L + 3, -Wd + 1, L * 2 - 8, 3); ctx.fillRect(-L + 3, Wd - 4, L * 2 - 8, 3);
  // boxy hull: dark armour with a team-colour deck, angled glacis plate at the front
  ctx.fillStyle = c.dark; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-L + 1, -Wd + 5); ctx.lineTo(L - 7, -Wd + 5); ctx.lineTo(L, -Wd + 10); ctx.lineTo(L, Wd - 10); ctx.lineTo(L - 7, Wd - 5); ctx.lineTo(-L + 1, Wd - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 22, 0, 0, 0.8); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(-L + 4, -Wd + 8, L * 2 - 12, Wd * 2 - 16);
  ctx.fillStyle = volume(e.facing, 18, -2, 0, 0.6); ctx.fillRect(-L + 4, -Wd + 8, L * 2 - 12, Wd * 2 - 16);
  ctx.fillStyle = 'rgba(220,225,230,0.55)'; for (let k = -L + 6; k < L - 8; k += 4.5) for (const ry of [-Wd + 6.3, Wd - 6.3]) ctx.fillRect(k, ry - 0.35, 0.7, 0.7);   // bolts along the skirts
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(L - 7, -Wd + 9, 5, Wd * 2 - 18);   // glacis highlight
  // engine deck grilles and two fuel drums on the back
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 4; k++) ctx.fillRect(-L + 6 + k * 2.5, -6, 1.2, 12);
  ctx.fillStyle = '#5a5a4c'; ctx.strokeStyle = '#2a2a22'; ctx.lineWidth = 1;
  for (const dy of [-6.5, 6.5]) { ctx.beginPath(); ctx.ellipse(-L - 1, dy, 2.6, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  // big angular turret set back on the hull, with twin long barrels
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const recoil = e.cooldown > STATS.heavy.cooldown - 0.18 ? -4 : 0;
  for (const gy of [-3, 3]) { gunTube(4, L + 12 + recoil, gy, 3.4, '#34342d', e.turret); gunTube(L - 2 + recoil, L + 2 + recoil, gy, 4.2, '#2a2a24', e.turret); gunTube(L + 11 + recoil, L + 15 + recoil, gy, 4, '#22221d', e.turret); ctx.fillStyle = '#0c0c0a'; ctx.fillRect(L + 12.6 + recoil, gy - 2, 0.6, 4); }   // twin guns: fume extractors, muzzle brakes
  ctx.fillStyle = c.dark; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-12, -9); ctx.lineTo(4, -9); ctx.lineTo(9, -5); ctx.lineTo(9, 5); ctx.lineTo(4, 9); ctx.lineTo(-12, 9); ctx.lineTo(-14, 5); ctx.lineTo(-14, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.turret, 12, -2); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(-10, -6.5); ctx.lineTo(3, -6.5); ctx.lineTo(6.5, -3.5); ctx.lineTo(6.5, 3.5); ctx.lineTo(3, 6.5); ctx.lineTo(-10, 6.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = volume(e.turret, 9, -2, 0, 0.9); ctx.fill();
  ctx.fillStyle = c.dark; ctx.fillRect(-9, -4, 5, 8);                                  // commander's hatch
  ctx.fillStyle = '#2a2a24'; ctx.fillRect(-1, 3.5, 4, 2);                              // periscope
  ctx.strokeStyle = '#2a2a24'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, -7); ctx.lineTo(-17, -11); ctx.stroke();   // radio antenna
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-9, -6, 10, 1.6);
  if (recoil) { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(L + 17, -3, 4.5, 0, Math.PI * 2); ctx.arc(L + 17, 3, 4.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// Artillery: a long, low six-wheeled carriage with an open gun deck, a small gun shield and one very long barrel
// (with a big muzzle brake) that swings round on its own. Two stabiliser spades fold down at the back.
function drawArtillery(e) {
  const c = TEAMS[e.team];
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (e.turret === undefined) e.turret = e.facing;
  if (!e.order || e.order.type !== 'attack') { let d = e.facing - e.turret; d = Math.atan2(Math.sin(d), Math.cos(d)); e.turret += d * 0.05; }
  if (moving && Math.random() < 0.3) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 18, y: e.y - Math.sin(e.facing) * 18, t: 0 });
  const L = 19, Wd = 8;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1.2, 1.2);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-L + 3, -Wd + 3, L * 2, Wd * 2);
  // six chunky wheels
  const spin = moving ? (performance.now() / 60) % 3 : 0;
  for (const wx of [-13, -1, 11]) for (const wy of [-Wd, Wd - 4.5]) tyre(wx, wy + 2.25, 9, 4.5, spin);
  // stabiliser spades at the back
  ctx.strokeStyle = '#2b2b25'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-L + 2, -3.5); ctx.lineTo(-L - 6, -6); ctx.moveTo(-L + 2, 3.5); ctx.lineTo(-L - 6, 6); ctx.stroke();
  ctx.fillStyle = '#2b2b25'; ctx.fillRect(-L - 8, -8, 3, 4); ctx.fillRect(-L - 8, 4, 3, 4);
  // long, narrow carriage: cab at the front, open gun deck behind it
  ctx.fillStyle = c.dark; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-L + 1, -Wd + 3); ctx.lineTo(L - 3, -Wd + 3); ctx.lineTo(L, -Wd + 5); ctx.lineTo(L, Wd - 5); ctx.lineTo(L - 3, Wd - 3); ctx.lineTo(-L + 1, Wd - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 16, 0, 0, 0.8); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.roundRect(L - 11, -Wd + 4, 9, Wd * 2 - 8, 1.5); ctx.fill();   // cab roof
  ctx.fillStyle = volume(e.facing, 5, L - 6.5, 0); ctx.fill();
  glass(L - 3.6, -3, 2, 6, 0.6);                                                         // windscreen
  ctx.fillStyle = '#5c5a4c'; ctx.fillRect(-L + 3, -Wd + 4, L * 2 - 16, Wd * 2 - 8);    // steel gun deck
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  for (let k = -L + 6; k < L - 13; k += 4) { ctx.beginPath(); ctx.moveTo(k, -Wd + 4); ctx.lineTo(k, Wd - 4); ctx.stroke(); }   // deck plates
  ctx.fillStyle = '#7a6a3a'; ctx.fillRect(-L + 4, -Wd + 4.5, 4, 2.5); ctx.fillRect(-L + 4, Wd - 7, 4, 2.5);   // shell crates
  ctx.restore();
  // the gun: turntable, small team-coloured shield, and a very long barrel
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const recoil = e.cooldown > STATS.artillery.cooldown - 0.25 ? -5 : 0;
  ctx.fillStyle = '#2a2a24'; ctx.beginPath(); ctx.arc(-4, 0, 5, 0, Math.PI * 2); ctx.fill();   // turntable
  ctx.fillStyle = volume(e.turret, 5, -4); ctx.fill();
  gunTube(-6, 40 + recoil, 0, 3.2, '#33332b', e.turret);                                      // the long barrel
  gunTube(-8, 4 + recoil * 0.5, 0, 4.5, '#3e3e35', e.turret);                                 // recoil cylinder
  gunTube(20 + recoil, 23 + recoil, 0, 4, '#2b2b24', e.turret);                               // fume extractor
  gunTube(38 + recoil, 44 + recoil, 0, 6, '#24241f', e.turret);                               // muzzle brake
  ctx.fillStyle = '#0b0b09'; for (const bx of [39.5, 41.5]) ctx.fillRect(bx + recoil, -3, 0.7, 6);
  ctx.fillStyle = c.color; ctx.strokeStyle = c.dark; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(2, -6.5); ctx.lineTo(5.5, -5); ctx.lineTo(5.5, 5); ctx.lineTo(2, 6.5); ctx.lineTo(0, 5); ctx.lineTo(0, -5); ctx.closePath(); ctx.fill(); ctx.stroke();   // gun shield
  ctx.fillStyle = volume(e.turret, 6, 2.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(3, -4.5, 1.5, 9);
  if (recoil) { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(47, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(46, 0, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// Rocket Launcher (v5.69): a six-wheeled truck with a cab at the front and, on a turntable behind it, two launch rails
// (v5.72; a box of 6 tubes before) each with a big missile; the rails empty as it fires and are loaded again before the next pair
function drawRocketLauncher(e) {
  const c = TEAMS[e.team], s = STATS.mrl;
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (e.turret === undefined) e.turret = e.facing;
  if (!e.order || e.order.type !== 'attack') { let d = e.facing - e.turret; d = Math.atan2(Math.sin(d), Math.cos(d)); e.turret += d * 0.05; }
  if (moving && Math.random() < 0.3) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 18, y: e.y - Math.sin(e.facing) * 18, t: 0 });
  const L = 18, Wd = 9;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1.15, 1.15);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-L + 3, -Wd + 3, L * 2, Wd * 2);
  const spin = moving ? (performance.now() / 60) % 3 : 0;
  for (const wx of [-12, -1, 10]) for (const wy of [-Wd, Wd - 4.5]) tyre(wx, wy + 2.25, 9, 4.5, spin);
  ctx.fillStyle = c.dark; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-L, -Wd + 3); ctx.lineTo(L - 3, -Wd + 3); ctx.lineTo(L, -Wd + 6); ctx.lineTo(L, Wd - 6); ctx.lineTo(L - 3, Wd - 3); ctx.lineTo(-L, Wd - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 16, 0, 0, 0.8); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.roundRect(L - 10, -Wd + 4, 8, Wd * 2 - 8, 1.5); ctx.fill();   // cab
  ctx.fillStyle = volume(e.facing, 5, L - 6); ctx.fill();
  glass(L - 3.2, -3, 2, 6, 0.6);                                                           // windscreen
  ctx.fillStyle = '#4e4c42'; ctx.fillRect(-L + 2, -Wd + 4, L * 2 - 14, Wd * 2 - 8);       // flatbed
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.5; for (let k = -L + 5; k < L - 12; k += 3.5) { ctx.beginPath(); ctx.moveTo(k, -Wd + 4); ctx.lineTo(k, Wd - 4); ctx.stroke(); }   // its planks
  ctx.restore();
  // the launcher (v5.72): a turntable carrying two long launch rails side by side, a big missile on each; they fire as a pair,
  // and each rail is loaded again a moment before the next pair (a missile slides forward onto it)
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const reload = Math.max(0, Math.min(1, 1 - e.cooldown / s.cooldown)), slide = e.cooldown <= 0.05 ? 1 : Math.max(0, (reload - 0.35) / 0.65);
  ctx.fillStyle = '#2a2a24'; ctx.beginPath(); ctx.arc(-5, 0, 6, 0, Math.PI * 2); ctx.fill();          // turntable
  ctx.fillStyle = volume(e.turret, 6, -5); ctx.fill();
  ctx.fillStyle = '#5b5e52'; ctx.strokeStyle = '#2b2b25'; ctx.lineWidth = 1.1; ctx.fillRect(-11, -8, 10, 16); ctx.strokeRect(-11, -8, 10, 16);   // the mount
  ctx.fillStyle = volume(e.turret, 8, -6); ctx.fillRect(-11, -8, 10, 16);
  ctx.fillStyle = c.color; ctx.fillRect(-11, -8, 10, 2.2);
  for (const sy of [-4, 4]) {
    gunTube(-13, 13, sy, 4.8, '#3a3c34', e.turret);                                                    // the rail
    ctx.fillStyle = '#6b6e62'; ctx.fillRect(-13, sy - 0.6, 26, 1.2);
    if (slide > 0) {                                                                                   // its missile, sliding up the rail as it's loaded
      const mx = -14 + slide * 4;
      ctx.fillStyle = '#4a4d44'; ctx.beginPath(); ctx.moveTo(mx, sy - 1.8); ctx.lineTo(mx - 2.5, sy - 3.6); ctx.lineTo(mx + 3, sy - 1.8); ctx.moveTo(mx, sy + 1.8); ctx.lineTo(mx - 2.5, sy + 3.6); ctx.lineTo(mx + 3, sy + 1.8); ctx.fill();   // fins
      gunTube(mx, mx + 20, sy, 3.6, '#eceae2', e.turret);                                              // body
      ctx.fillStyle = '#4a4d44'; ctx.fillRect(mx + 9, sy - 1.8, 1.2, 3.6);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(mx + 20, sy - 1.8); ctx.lineTo(mx + 24, sy); ctx.lineTo(mx + 20, sy + 1.8); ctx.closePath(); ctx.fill();   // red nose
    }
  }
  if (e.cooldown > s.cooldown - 0.35) { ctx.fillStyle = 'rgba(255,200,120,0.55)'; ctx.beginPath(); ctx.arc(-16, 0, 7, 0, Math.PI * 2); ctx.fill(); }   // backblast behind the rails while firing
  ctx.restore();
}

// The Bulwark (v5.74, the Legion's): a long six-wheeled armoured carrier - sloped nose, white hull with blue side panels,
// a rear ramp door, vision blocks along the sides, a row of roof hatches that light up green for each soldier aboard, and a
// small turret with a light machine gun that turns to aim
function drawBulwark(e) {
  const c = TEAMS[e.team], moving = tankPrep(e, 0.12), L = 19, Wd = 11;
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-L + 3, -Wd + 4, L * 2, Wd * 2);
  const spin = moving ? (performance.now() / 50) % 3 : 0;                                    // six big wheels
  for (const wx of [-13, -1, 11]) for (const sy of [-Wd - 1, Wd - 4]) tyre(wx, sy + 2.5, 9, 5, spin);
  ctx.fillStyle = c.light; ctx.strokeStyle = c.dark; ctx.lineWidth = 1.3;                    // hull with a sloped nose
  ctx.beginPath(); ctx.moveTo(-L, -Wd + 2); ctx.lineTo(L - 7, -Wd + 2); ctx.lineTo(L, -4); ctx.lineTo(L, 4); ctx.lineTo(L - 7, Wd - 2); ctx.lineTo(-L, Wd - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 18, 0, 0, 0.8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(L - 7, -Wd + 2); ctx.lineTo(L - 9, -3); ctx.lineTo(L - 9, 3); ctx.lineTo(L - 7, Wd - 2); ctx.stroke();   // where the nose slopes
  ctx.fillStyle = c.color; ctx.fillRect(-L + 2, -Wd + 2, L * 2 - 9, 3); ctx.fillRect(-L + 2, Wd - 5, L * 2 - 9, 3);   // side panels
  ctx.fillStyle = 'rgba(120,180,230,0.8)'; for (const vx of [-10, -3, 4]) { ctx.fillRect(vx, -Wd + 2.5, 3, 1.5); ctx.fillRect(vx, Wd - 4, 3, 1.5); }   // vision blocks
  ctx.fillStyle = c.dark; ctx.fillRect(-L, -6, 3, 12);                                     // rear ramp door
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.8; for (let k = -5; k <= 5; k += 2.5) { ctx.beginPath(); ctx.moveTo(-L, k); ctx.lineTo(-L + 3, k); ctx.stroke(); }
  const n = (e.cargo || []).length;                                                        // roof hatches: green for each soldier aboard
  for (let k = 0; k < BULWARK_CAP; k++) { const hx = -14 + k * 4.6; ctx.fillStyle = k < n ? '#5ee07a' : '#8a929e'; ctx.beginPath(); ctx.arc(hx, 0, 1.7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.6; ctx.stroke(); }
  ctx.restore();
  ctx.translate(Math.cos(e.facing) * 8, Math.sin(e.facing) * 8);                          // the gun turret, up front
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  gunTube(2, 14, 0, 2, '#33363d', e.turret);                                                // light machine gun
  ctx.fillStyle = c.light; ctx.strokeStyle = c.dark; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.turret, 4.2); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill();
  if (e.cooldown > STATS.bulwark.cooldown - 0.06) { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(16, 0, 2.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// The Veil (v5.75, the Ashen's): a low truck under a camouflage net - mottled green and brown patches over the whole body
// with the net's cords across it, a pair of fat anti-tank rocket tubes on the back (empty after firing until it reloads),
// a red rag on the aerial. Drawn faded for you while the enemy can't see it.
function drawVeil(e) {
  const c = TEAMS[e.team], s = STATS.veil;
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.3;
  e.lx = e.x; e.ly = e.y;
  if (moving && Math.random() < 0.3) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 14, y: e.y - Math.sin(e.facing) * 14, t: 0 });
  const hidden = e.team === 0 && hiddenFrom(e, 1);
  ctx.save(); if (hidden) ctx.globalAlpha = 0.5;
  ctx.translate(e.x, e.y); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-14, -9, 32, 22);
  { const spin = moving ? (performance.now() / 30) % 1.6 : 0; for (const [wx, wy] of [[-13, -11], [5, -11], [-13, 7], [5, 7]]) tyre(wx + 4.5, wy + 2.25, 9, 4.5, spin); }   // wheels
  ctx.fillStyle = '#3c4a2c'; ctx.beginPath(); ctx.roundRect(-15, -9, 31, 18, 5); ctx.fill();          // the netted shape
  for (const [px, py, r, col] of [[-9, -4, 4, '#556b34'], [-2, 3, 4.5, '#5a4a30'], [6, -3, 3.5, '#4a5e2c'], [10, 4, 3, '#2f3b22'], [-11, 4, 3, '#5a4a30'], [1, -5, 3, '#2f3b22']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); }   // mottled patches
  ctx.strokeStyle = 'rgba(20,20,12,0.55)'; ctx.lineWidth = 0.7;                                        // the net's cords
  for (let k = -14; k <= 15; k += 4) { ctx.beginPath(); ctx.moveTo(k, -9); ctx.lineTo(k + 4, 9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k + 4, -9); ctx.lineTo(k, 9); ctx.stroke(); }
  ctx.fillStyle = '#22281a'; ctx.fillRect(9, -6, 6, 12);                                               // the cab under the net
  glass(14, -4.5, 1.3, 9, 0.4);                                                                        // a slit of windscreen
  const loaded = e.cooldown <= 0.3 || e.cooldown > s.cooldown;
  for (const sy of [-4, 4]) {                                                                          // two fat rocket tubes on the back
    gunTube(-13, 3, sy, 5.2, '#2c2c2c', e.facing);
    ctx.fillStyle = '#0d0d0d'; ctx.beginPath(); ctx.arc(3, sy, 2.1, 0, Math.PI * 2); ctx.fill();
    if (loaded) { ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(3, sy, 1.5, 0, Math.PI * 2); ctx.fill(); }   // the warhead's red nose
  }
  const wave = Math.sin(performance.now() / 160 + e.id) * 1.4;                                         // red rag on the aerial
  ctx.strokeStyle = '#888'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(10, 6); ctx.lineTo(4, 12); ctx.stroke();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(4, 12); ctx.lineTo(-1, 13 + wave); ctx.lineTo(3, 15 + wave * 0.5); ctx.fill();
  ctx.restore();
}

// Rocket Bike (v5.74, the Ashen's): a lean dirt bike seen from above, nose along +x - knobbly tyres, a black tank and frame,
// the rider hunched over the bars in a black helmet with a red stripe and a red scarf flapping behind, and a short rocket pod
// either side of the rear wheel (red noses while loaded, empty right after firing). Kicks up dust when it moves.
function drawBike(e) {
  const c = TEAMS[e.team], s = STATS.bike, t = performance.now() / 1000;
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (moving && Math.random() < 0.45) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 14, y: e.y - Math.sin(e.facing) * 14, t: 0 });
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.facing); ctx.scale(1.35, 1.35);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(2, 2.5, 15, 6.5, 0, 0, Math.PI * 2); ctx.fill();   // shadow
  // rocket pods either side of the back wheel
  const loaded = e.cooldown <= 0.3 || e.cooldown > s.cooldown;
  for (const sy of [-6.5, 6.5]) {
    gunTube(-12, 0, sy, 4.4, '#77756d', e.facing);                               // pod casing, lighter so it reads
    ctx.fillStyle = c.color; ctx.fillRect(-8, sy - 2.2, 2, 4.4);                  // a band in the faction colour
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, sy, 1.7, 0, Math.PI * 2); ctx.fill();   // the tube's mouth
    if (loaded) { ctx.fillStyle = '#f2efe6'; ctx.fillRect(-1, sy - 1.4, 4, 2.8); ctx.fillStyle = '#d63a2a'; ctx.beginPath(); ctx.moveTo(3, sy - 1.4); ctx.lineTo(6, sy); ctx.lineTo(3, sy + 1.4); ctx.fill(); }   // a rocket, nose out
  }
  // wheels: knobbly tyres, spinning tread when it moves
  for (const wx of [-10, 10]) tyre(wx, 0, 10, 4.4, moving ? (t * 30) % 1.6 : 0);
  // frame and fuel tank, the faction colour stripe
  ctx.fillStyle = '#1d1d1c'; ctx.fillRect(-9, -1.6, 18, 3.2);
  ctx.fillStyle = '#1c1c1c'; ctx.beginPath(); ctx.ellipse(2.5, 0, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(1, -0.8, 4.5, 1.6);
  ctx.fillStyle = volume(e.facing, 4, 2.5, 0, 1.3); ctx.beginPath(); ctx.ellipse(2.5, 0, 5, 3, 0, 0, Math.PI * 2); ctx.fill();   // the tank's gloss
  // handlebars
  ctx.strokeStyle = '#888'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(7, -4.5); ctx.lineTo(8, 0); ctx.lineTo(7, 4.5); ctx.stroke();
  // the rider: shoulders, arms to the bars, black helmet with a red stripe, scarf flapping behind
  const wave = Math.sin(t * (moving ? 18 : 4)) * 1.5;
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(-3, -1); ctx.lineTo(-12, -1.5 + wave); ctx.lineTo(-11, 1 + wave); ctx.lineTo(-3, 1); ctx.fill();   // scarf
  ctx.fillStyle = '#2b2b29'; ctx.beginPath(); ctx.ellipse(-1, 0, 3.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();               // shoulders and back
  ctx.strokeStyle = '#2b2b29'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(6.5, -4.2); ctx.moveTo(0, 3.5); ctx.lineTo(6.5, 4.2); ctx.stroke();   // arms
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(1.5, 0, 2.9, 0, Math.PI * 2); ctx.fill();                            // helmet
  ctx.fillStyle = volume(e.facing, 2.9, 1.5, 0, 1.3); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(-1, -0.6, 5, 1.2);
  ctx.fillStyle = 'rgba(160,210,255,0.7)'; ctx.fillRect(3.4, -1.6, 1.1, 3.2);                                          // visor
  ctx.restore();
}

// Flame Tank (v5.69): its own shape, not a gun tank's. A low, wide, wedge-nosed hull with angled armour plates, a big
// steel fuel cylinder lying lengthways along the back with hazard bands, and a squat armoured cupola up front carrying
// twin stubby flame projectors that glow, flaring when they fire. Sooty and scorched all over.
function drawFlameTank(e) {
  const c = TEAMS[e.team], s = STATS.flametank;
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (e.turret === undefined) e.turret = e.facing;
  if (!e.order || (e.order.type !== 'attack' && e.order.type !== 'burn')) { let d = e.facing - e.turret; d = Math.atan2(Math.sin(d), Math.cos(d)); e.turret += d * 0.08; }
  if (moving && Math.random() < 0.35) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * e.r, y: e.y - Math.sin(e.facing) * e.r, t: 0 });
  const L = 17, Wd = 14;
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(-L + 3, -Wd + 4); ctx.lineTo(L + 9, 4); ctx.lineTo(-L + 3, Wd + 4); ctx.closePath(); ctx.fill();
  // wide tracks
  { const off = moving ? (performance.now() / 40) % 2.5 : 0; for (const y0 of [-Wd, Wd - 6.5]) realTrack(-L, L - 2, y0, 6.5, off, '#191917', '#33332e'); }
  // wedge hull: a long sloping nose to a point, angled side plates
  ctx.fillStyle = c.color; ctx.strokeStyle = c.dark; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-L + 1, -Wd + 4); ctx.lineTo(L - 6, -Wd + 4); ctx.lineTo(L + 6, 0); ctx.lineTo(L - 6, Wd - 4); ctx.lineTo(-L + 1, Wd - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 18, 0, 0, 0.8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(L - 6, -Wd + 4); ctx.lineTo(L - 9, 0); ctx.lineTo(L - 6, Wd - 4); ctx.stroke();   // the nose's ridge lines
  ctx.fillStyle = 'rgba(25,20,15,0.42)'; ctx.beginPath(); ctx.moveTo(-L + 1, -Wd + 4); ctx.lineTo(L - 6, -Wd + 4); ctx.lineTo(L + 6, 0); ctx.lineTo(L - 6, Wd - 4); ctx.lineTo(-L + 1, Wd - 4); ctx.closePath(); ctx.fill();   // scorched all over
  ctx.fillStyle = 'rgba(10,8,6,0.5)'; for (const [sx, sy, r] of [[L + 1, -1, 3], [L - 3, 4, 2.4], [L - 4, -5, 2]]) { ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); }   // soot round the nose
  // the fuel cylinder, lying lengthways along the back
  const cx0 = -L - 1, cl = 22, cw = 14;   // (it overhangs the back of the hull a little)
  const g = ctx.createLinearGradient(0, -cw / 2, 0, cw / 2); g.addColorStop(0, '#c9ccd0'); g.addColorStop(0.4, '#9a9ea3'); g.addColorStop(1, '#55595e');
  ctx.fillStyle = g; ctx.strokeStyle = '#33363a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx0 + cw / 2, -cw / 2); ctx.lineTo(cx0 + cl - cw / 2, -cw / 2); ctx.arc(cx0 + cl - cw / 2, 0, cw / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(cx0 + cw / 2, cw / 2); ctx.arc(cx0 + cw / 2, 0, cw / 2, Math.PI / 2, -Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const bx of [cx0 + 5, cx0 + 14]) for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? '#1e1e1e' : '#f2c94c'; ctx.fillRect(bx + k * 1.4, -cw / 2 + 0.5, 1.4, cw - 1); }   // hazard bands
  ctx.fillStyle = '#b5332a'; ctx.beginPath(); ctx.arc(cx0 + cl - 3, 0, 1.8, 0, Math.PI * 2); ctx.fill();   // filler cap
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(cx0 + cw / 2, -cw / 2 + 1.5, cl - cw, 1.6);   // shine along the top
  ctx.restore();
  // the cupola and its twin flame projectors (they turn to aim)
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const fire = e.cooldown > s.cooldown - 0.2, glow = 0.55 + 0.45 * Math.sin(performance.now() / 70 + e.id);
  for (const ny of [-3, 3]) { gunTube(8, 17, ny, 3.4, '#3a372f', e.turret); ctx.fillStyle = '#55524b'; ctx.fillRect(11, ny - 1.9, 0.8, 3.8); ctx.fillRect(14, ny - 1.9, 0.8, 3.8); }   // the projectors, with their clamps
  ctx.fillStyle = '#2c2925'; for (const ny of [-3, 3]) { ctx.beginPath(); ctx.moveTo(16, ny - 2); ctx.lineTo(20, ny - 3); ctx.lineTo(20, ny + 3); ctx.lineTo(16, ny + 2); ctx.closePath(); ctx.fill(); }
  for (const ny of [-3, 3]) {
    const r = fire ? 7 : 4.5, gg = ctx.createRadialGradient(21, ny, 0, 21, ny, r);
    gg.addColorStop(0, 'rgba(255,240,170,0.95)'); gg.addColorStop(0.45, `rgba(255,140,40,${0.5 + 0.4 * glow})`); gg.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(21, ny, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.moveTo(1, -6); ctx.lineTo(9, -5); ctx.lineTo(11, 0); ctx.lineTo(9, 5); ctx.lineTo(1, 6); ctx.lineTo(-1, 0); ctx.closePath(); ctx.fill();   // angular cupola
  ctx.fillStyle = volume(e.turret, 6, 5); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(2, -4.2); ctx.lineTo(8, -3.6); ctx.lineTo(9.3, 0); ctx.lineTo(8, 3.6); ctx.lineTo(2, 4.2); ctx.lineTo(0.6, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,210,255,0.6)'; ctx.fillRect(6.5, -2, 1.5, 4);   // vision slit
  ctx.restore();
}

function drawTank(e) {
  const c = TEAMS[e.team], heavy = e.type === 'heavy';
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (e.turret === undefined) e.turret = e.facing;
  if (!e.order || e.order.type !== 'attack') {   // turret drifts back to the front when not fighting
    let d = e.facing - e.turret; d = Math.atan2(Math.sin(d), Math.cos(d)); e.turret += d * 0.08;
  }
  if (moving && Math.random() < 0.35) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * e.r, y: e.y - Math.sin(e.facing) * e.r, t: 0 });
  const L = heavy ? 21 : 17, Wd = heavy ? 15 : 12;   // half length / half width of the hull
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-L + 3, -Wd + 4, L * 2, Wd * 2);
  // tracks, with treads that scroll while driving
  tracks(L, Wd, 6, moving, '#191917', '#33332e');
  // hull: sloped front, team colour, darker edge plates
  ctx.fillStyle = c.color; ctx.strokeStyle = c.dark; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-L + 2, -Wd + 4); ctx.lineTo(L - 5, -Wd + 4); ctx.lineTo(L - 1, -Wd + 8); ctx.lineTo(L - 1, Wd - 8); ctx.lineTo(L - 5, Wd - 4); ctx.lineTo(-L + 2, Wd - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 16, 0, 0, 0.8); ctx.fill();
  ctx.fillStyle = c.dark; ctx.fillRect(-L + 2, -2, 5, 4);   // engine deck grille
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 3; k++) ctx.fillRect(-L + 3 + k * 2, -Wd + 6, 1, Wd * 2 - 12);
  if (heavy) { ctx.fillStyle = c.dark; ctx.fillRect(-L + 2, -Wd + 4, L * 2 - 6, 2); ctx.fillRect(-L + 2, Wd - 6, L * 2 - 6, 2); }   // extra side armour
  if (e.type === 'flametank') {   // (v5.69) a scorched, sooty hull and two big fuel drums across the rear deck with hazard bands
    ctx.fillStyle = 'rgba(25,20,15,0.38)'; ctx.fillRect(-L + 2, -Wd + 4, L * 2 - 3, Wd * 2 - 8);
    ctx.fillStyle = 'rgba(15,12,10,0.45)'; for (const [sx, sy, r] of [[L - 5, -3, 3], [L - 7, 4, 2.5], [2, -5, 2]]) { ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); }   // soot
    for (const dx of [-L + 3, -L + 9.5]) {
      ctx.fillStyle = '#8c8f92'; ctx.strokeStyle = '#3b3d40'; ctx.lineWidth = 1; ctx.fillRect(dx, -Wd + 3, 5.5, Wd * 2 - 6); ctx.strokeRect(dx, -Wd + 3, 5.5, Wd * 2 - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(dx + 0.8, -Wd + 3.5, 1.4, Wd * 2 - 7);
      for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#1e1e1e' : '#f2c94c'; ctx.fillRect(dx, -3 + k * 1.5, 5.5, 1.5); }   // hazard band
    }
  }
  ctx.restore();
  // turret and gun(s), which turn on their own
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const tr = heavy ? 8.5 : 6.5, recoil = e.cooldown > STATS[e.type].cooldown - 0.15 ? -3 : 0;
  ctx.strokeStyle = '#26261f'; ctx.lineWidth = heavy ? 3.2 : 3;
  ctx.beginPath();
  const flame = e.type === 'flametank';
  if (heavy) { ctx.moveTo(4, -2.4); ctx.lineTo(L + 9 + recoil, -2.4); ctx.moveTo(4, 2.4); ctx.lineTo(L + 9 + recoil, 2.4); }   // twin barrels
  else if (flame) { ctx.lineWidth = 5.5; ctx.moveTo(3, 0); ctx.lineTo(L + 1, 0); }   // a short, fat flame projector
  else { ctx.moveTo(3, 0); ctx.lineTo(L + 7 + recoil, 0); }
  ctx.stroke();
  if (flame) {   // a wide flared nozzle glowing hot, and a feed pipe back to the drums
    ctx.fillStyle = '#2c2925'; ctx.beginPath(); ctx.moveTo(L, -3.2); ctx.lineTo(L + 6, -5); ctx.lineTo(L + 6, 5); ctx.lineTo(L, 3.2); ctx.closePath(); ctx.fill();
    const glow = 0.55 + 0.45 * Math.sin(performance.now() / 70 + e.id), fire = e.cooldown > STATS.flametank.cooldown - 0.2;
    const g = ctx.createRadialGradient(L + 7, 0, 0, L + 7, 0, fire ? 9 : 6); g.addColorStop(0, `rgba(255,240,170,${0.95})`); g.addColorStop(0.45, `rgba(255,140,40,${0.5 + 0.4 * glow})`); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L + 7, 0, fire ? 9 : 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#55524b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-7, 2.5); ctx.quadraticCurveTo(-11, 6, -L + 8, 5); ctx.stroke();   // feed pipe
  }
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(-1, 0, tr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(-1.5, -0.5, tr - 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = volume(e.turret, tr, -1); ctx.beginPath(); ctx.arc(-1, 0, tr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(-3, 0, heavy ? 3 : 2.3, 0, Math.PI * 2); ctx.fill();   // hatch
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(-3.5, -2.5, 1.6, 0, Math.PI * 2); ctx.fill();
  if (recoil && !flame) { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(L + 10, 0, heavy ? 5 : 4, 0, Math.PI * 2); ctx.fill(); }   // muzzle flash
  ctx.restore();
}

// Tech Centre: research lab with a radar dish and a glowing dome
function drawTech(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h, t = performance.now() / 1000;
  groundPad(x0 - 3, y0 - 3, e.size + 6, e.size + 6, '#8f8a7e');
  // main lab: flat roof with skylights, front wall with a door and lit windows
  block(x0 + 4, y0 + 20, e.size - 8, e.size - 24, '#86826f', '#4e4b42', 12);
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 4, y0 + 20, e.size - 8, 3);
  for (let k = 0; k < 3; k++) pane(x0 + 10 + k * 12, y0 + 30, 8, 5);   // skylights
  ctx.fillStyle = `rgba(150,220,255,${0.7 + 0.3 * Math.sin(t * 2)})`;
  for (const wx of [x0 + 9, x0 + 18, x0 + e.size - 25, x0 + e.size - 16]) ctx.fillRect(wx, y0 + e.size - 13, 5, 4);
  ctx.fillStyle = '#2a2824'; ctx.fillRect(e.x - 5, y0 + e.size - 14, 10, 10);
  // glass dome (right) with a pulsing core
  const dx = x0 + e.size - 18, dy = y0 + 36;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(dx + 2, dy + 2, 9, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(dx - 3, dy - 3, 1, dx, dy, 9);
  g.addColorStop(0, '#e9fbff'); g.addColorStop(1, '#5aa7c9');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(120,255,200,${0.5 + 0.4 * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI * 2); ctx.fill();
  // radar mast and a slowly turning dish (left, at the back)
  const mx = x0 + 16, my = y0 + 13;
  ctx.strokeStyle = '#5c5a52'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, y0 + 24); ctx.stroke();
  ctx.save(); ctx.translate(mx, my); ctx.rotate(t * 0.8);
  ctx.fillStyle = '#d8d4c8'; ctx.strokeStyle = '#8c887c'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6c6a62'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(7, 0); ctx.stroke();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(7, 0, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // antenna with a blinking light
  const ax = x0 + e.size - 12, ay = y0 + 6;
  ctx.strokeStyle = '#5c5a52'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax, y0 + 22); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.fillStyle = (t * 2 + e.id) % 2 < 1 ? '#ff5a4a' : '#5a2a24'; ctx.beginPath(); ctx.arc(ax, ay, 2, 0, Math.PI * 2); ctx.fill();
  emblemPlate(e.x - 4, y0 + 44, 6, e.team);
}

function drawBuggy(e) {
  const c = TEAMS[e.team];
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.3;
  e.lx = e.x; e.ly = e.y;
  if (moving && Math.random() < 0.5) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 14, y: e.y - Math.sin(e.facing) * 14, t: 0 });
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-12, -8, 28, 20);
  // big off-road wheels
  const spin = moving ? (performance.now() / 30) % 1.6 : 0;
  for (const [wx, wy] of [[-12, -12], [6, -12], [-12, 7], [6, 7]]) tyre(wx + 4.5, wy + 2.5, 9, 5, spin);
  // body
  ctx.fillStyle = c.color; ctx.strokeStyle = c.dark; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-13, -7); ctx.lineTo(9, -7); ctx.lineTo(15, -3); ctx.lineTo(15, 3); ctx.lineTo(9, 7); ctx.lineTo(-13, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 12); ctx.fill();
  glass(8.5, -5, 1.8, 10, 0.5);
  // roll cage
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2;
  ctx.strokeRect(-9, -6, 11, 12);
  ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(2, 6); ctx.moveTo(2, -6); ctx.lineTo(-9, 6); ctx.stroke();
  // mounted machine gun
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(-3, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  gunTube(-3, 13, 0, 2.5, '#26262a', e.facing);
  if (e.cooldown > STATS.buggy.cooldown - 0.06) { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(16, 0, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}


// ---------- Faction vehicles (v5.74, your call: the Light Tank and the Buggy look different for each side) ----------
// shared bits: track the turret toward its target (or drift back to the front), dust, and the scrolling tracks
function tankPrep(e, turnRate) {
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.2;
  e.lx = e.x; e.ly = e.y;
  if (e.turret === undefined) e.turret = e.facing;
  if (!e.order || e.order.type !== 'attack') { let d = e.facing - e.turret; d = Math.atan2(Math.sin(d), Math.cos(d)); e.turret += d * turnRate; }
  if (moving && Math.random() < 0.35) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * e.r, y: e.y - Math.sin(e.facing) * e.r, t: 0 });
  return moving;
}
function tracks(L, Wd, w, moving, col, tread) {   // a pair of tracks down the sides of a hull L long either way, 2*Wd wide
  const off = moving ? (performance.now() / 40) % 2.5 : 0;
  for (const y0 of [-Wd, Wd - w]) realTrack(-L, L, y0, w, off, col, tread);
}
// A steel track as seen from above (v6.17 graphics experiment): rounded at the ends over the sprocket and idler, a run of
// link plates with a raised grouser bar across each and the guide horns down the middle, rubbed bright on the edges,
// lit on the side towards the sun; the links scroll while it drives
const trackTiles = new Map();
function trackTile(w, col, tread) {   // one link of track, w wide, drawn 8 pixels to the unit, kept as a repeating pattern
  const key = w + col + tread; let t = trackTiles.get(key);
  if (t) return t;
  const S = 8, p = 2.5, c = document.createElement('canvas'); c.width = p * S; c.height = Math.ceil(w * S); const g = c.getContext('2d'); g.scale(S, S);
  g.fillStyle = col; g.fillRect(0, 0, p, w);
  g.fillStyle = tread; g.fillRect(0.25, 0.35, p - 0.7, w - 0.7);                   // the link plate
  g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(0.25, 0.35, 0.55, w - 0.7);    // its grouser bar, catching the light
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(p - 0.6, 0.35, 0.3, w - 0.7);       // the gap to the next
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0.9, w / 2 - 0.55, 0.9, 1.1);         // guide horn
  const gr = g.createLinearGradient(0, 0, 0, w);   // rounded over: bright along the top edge, dark under the bottom
  gr.addColorStop(0, 'rgba(255,250,230,0.28)'); gr.addColorStop(0.25, 'rgba(255,250,230,0.04)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = gr; g.fillRect(0, 0, p, w);
  t = ctx.createPattern(c, 'repeat'); trackTiles.set(key, t); return t;
}
function realTrack(x0, x1, y0, w, off, col, tread) {
  const r = Math.min(w / 2, 2.5), t = trackTile(w, col, tread);
  t.setTransform(new DOMMatrix([1 / 8, 0, 0, 1 / 8, x0 + off, y0]));
  ctx.fillStyle = t; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, w, r); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, w, r); ctx.roundRect(x0 + 1.4, y0 - 1, x1 - x0 - 2.8, w + 2, 0); ctx.fill('evenodd');   // shaded round the sprocket and idler
}
// Light and shade on a curved or angled part drawn turned by rot (v6.17): bright on the side towards the sun (north-west on
// the map whichever way the part points), dark on the far side; fill the part's path again with it
function sunSide(rot) { const a = -3 * Math.PI / 4 - rot; return [Math.cos(a), Math.sin(a)]; }
const volGrads = new Map();
function volume(rot, rad, cx = 0, cy = 0, k = 1) {   // (kept, for each of 64 headings)
  const q = ((Math.round(rot / (Math.PI / 32)) % 64) + 64) % 64, key = `${q}|${rad}|${cx}|${cy}|${k}`;
  let g = volGrads.get(key); if (g) return g;
  const [ux, uy] = sunSide(q * Math.PI / 32); g = ctx.createLinearGradient(cx + ux * rad, cy + uy * rad, cx - ux * rad, cy - uy * rad);
  g.addColorStop(0, `rgba(255,250,230,${0.34 * k})`); g.addColorStop(0.45, 'rgba(255,250,230,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.36 * k})`);
  volGrads.set(key, g); return g;
}
// A gun barrel from x0 to x1 along +x, w thick, drawn turned by rot: a round steel tube, with a bright line along the side
// towards the sun and dark under the other (v6.17)
// A tyre seen from above, len long and w wide, centred on (cx, cy) (v6.17): black rubber with staggered tread blocks that
// roll while it drives, dark where it curves away at the front and back, a soft sheen across the top
const tyreTiles = new Map(), tyreGrads = new Map();
function tyre(cx, cy, len, w, spin = 0) {
  let t = tyreTiles.get(w);
  if (!t) {
    const S = 8, p = 1.6, c = document.createElement('canvas'); c.width = p * S; c.height = Math.ceil(w * S); const g = c.getContext('2d'); g.scale(S, S);
    g.fillStyle = '#1a1a19'; g.fillRect(0, 0, p, w);
    g.fillStyle = '#34332f'; g.fillRect(0.15, 0.3, 0.7, w / 2 - 0.55); g.fillRect(0.95, w / 2 + 0.25, 0.7, w / 2 - 0.55);   // tread blocks
    g.fillStyle = '#0e0e0d'; g.fillRect(0, w / 2 - 0.2, p, 0.4);                                                                    // the groove round the middle
    tyreTiles.set(w, t = ctx.createPattern(c, 'repeat'));
  }
  const r = Math.min(w / 2, len / 2, 2.2);
  t.setTransform(new DOMMatrix([1 / 8, 0, 0, 1 / 8, cx - len / 2 + spin, cy - w / 2]));
  ctx.fillStyle = t; ctx.beginPath(); ctx.roundRect(cx - len / 2, cy - w / 2, len, w, r); ctx.fill();
  const key = len + '|' + w; let g = tyreGrads.get(key);
  if (!g) { g = ctx.createLinearGradient(-len / 2, 0, len / 2, 0); g.addColorStop(0, 'rgba(0,0,0,0.65)'); g.addColorStop(0.28, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(255,250,230,0.12)'); g.addColorStop(0.72, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.65)'); tyreGrads.set(key, g); }
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-len / 2, -w / 2, len, w, r); ctx.fill(); ctx.restore();
}
// A rotor (v6.17): n tapered blades from (cx, cy), radius rad; when flying, a soft grey disc where they blur, the blades faint
const rotorGrads = new Map();
function rotor(cx, cy, rad, n, spin, flying, w = 2.2) {
  if (flying) {
    let g = rotorGrads.get(rad);
    if (!g) { g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad); g.addColorStop(0, 'rgba(25,25,25,0.05)'); g.addColorStop(0.85, 'rgba(25,25,25,0.2)'); g.addColorStop(0.97, 'rgba(40,40,40,0.28)'); g.addColorStop(1, 'rgba(25,25,25,0)'); rotorGrads.set(rad, g); }
    ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  for (let k = 0; k < n; k++) {
    const a = spin + k * Math.PI * 2 / n;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = flying ? 'rgba(28,28,28,0.35)' : '#2a2a28';
    ctx.beginPath(); ctx.moveTo(1.5, -w / 2); ctx.lineTo(rad, -w * 0.32); ctx.lineTo(rad, w * 0.32); ctx.lineTo(1.5, w / 2); ctx.closePath(); ctx.fill();
    if (!flying) { ctx.fillStyle = 'rgba(255,250,230,0.16)'; ctx.fillRect(2, -w / 2 + 0.15, rad - 2, w * 0.25); ctx.fillStyle = '#c9b23a'; ctx.fillRect(rad - 1.4, -w * 0.32, 1.4, w * 0.64); }   // a lit leading edge; yellow tips
    ctx.restore();
  }
  ctx.fillStyle = '#1e1e1e'; ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(cx - 0.6, cy - 0.6, 0.8, 0, Math.PI * 2); ctx.fill();
}
function glassEllipse(x, y, rx, ry) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.clip(); glass(x - rx, y - ry, rx * 2, ry * 2); ctx.restore(); }
// Glass seen from above (v6.17): dark tinted, with a streak of sky reflected across it
const glassGrads = new Map();
function glass(x, y, w, h, r = 0) {
  const key = w + '|' + h; let g = glassGrads.get(key);
  if (!g) { g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#22333f'); g.addColorStop(0.4, '#3d5a6c'); g.addColorStop(0.47, '#b9d6e6'); g.addColorStop(0.55, '#4f6f82'); g.addColorStop(1, '#16222c'); glassGrads.set(key, g); }
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(0, 0, w, h, r); ctx.fill(); ctx.restore();
}
const tubeGrads = new Map();
function gunTube(x0, x1, y, w, col, rot) {
  ctx.fillStyle = col; ctx.fillRect(x0, y - w / 2, x1 - x0, w);
  const up = sunSide(rot)[1] < 0, key = `${up}|${y}|${w}`; let g = tubeGrads.get(key);
  if (!g) {
    g = ctx.createLinearGradient(0, y - w / 2, 0, y + w / 2);
    const hi = 'rgba(255,255,245,0.42)', lo = 'rgba(0,0,0,0.5)';
    g.addColorStop(0, up ? 'rgba(255,255,245,0.12)' : lo); g.addColorStop(up ? 0.28 : 0.72, hi); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, up ? lo : 'rgba(255,255,245,0.12)');
    tubeGrads.set(key, g);
  }
  ctx.fillStyle = g; ctx.fillRect(x0, y - w / 2, x1 - x0, w);
}

// The Legion's Light Tank: sleek and modern - a white wedge hull with blue side panels and a dark engine grille, an angular
// white turret with a blue stripe, a long gun with a muzzle brake, a commander's hatch and smoke dischargers
function drawLightLegion(e) {
  const c = TEAMS[e.team], moving = tankPrep(e, 0.08), L = 17, Wd = 12;
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-L + 3, -Wd + 4, L * 2, Wd * 2);
  tracks(L, Wd, 5, moving, '#23262b', '#454a52');
  ctx.fillStyle = '#e9edf3'; ctx.strokeStyle = '#8f98a6'; ctx.lineWidth = 1.2;           // the wedge hull
  ctx.beginPath(); ctx.moveTo(-L + 1, -Wd + 4); ctx.lineTo(L - 7, -Wd + 4); ctx.lineTo(L + 1, -3); ctx.lineTo(L + 1, 3); ctx.lineTo(L - 7, Wd - 4); ctx.lineTo(-L + 1, Wd - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 16, 0, 0, 0.7); ctx.fill();
  ctx.strokeStyle = 'rgba(70,80,95,0.45)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(L - 7, -Wd + 4); ctx.lineTo(L - 10, -2); ctx.lineTo(L - 10, 2); ctx.lineTo(L - 7, Wd - 4); ctx.moveTo(-L + 9, -Wd + 6.5); ctx.lineTo(-L + 9, Wd - 6.5); ctx.stroke();   // panel lines: the glacis, the engine deck
  ctx.fillStyle = c.color; ctx.fillRect(-L + 3, -Wd + 4, L * 2 - 11, 2.5); ctx.fillRect(-L + 3, Wd - 6.5, L * 2 - 11, 2.5);   // blue side panels
  ctx.fillStyle = '#4a515c'; ctx.fillRect(-L + 2, -3.5, 6, 7);                            // engine grille
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; for (let k = 0; k < 3; k++) ctx.fillRect(-L + 3, -2.5 + k * 2.2, 4, 0.8);
  ctx.restore();
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const recoil = e.cooldown > STATS.light.cooldown - 0.15 ? -3 : 0;
  gunTube(4 + recoil, 21 + recoil, 0, 2.8, '#3a3f47', e.turret);                            // long gun
  gunTube(10 + recoil, 13 + recoil, 0, 3.6, '#2e3239', e.turret);                             // its fume extractor
  gunTube(19 + recoil, 23 + recoil, 0, 4.6, '#262a30', e.turret);                             // muzzle brake
  ctx.fillStyle = '#111'; ctx.fillRect(20.3 + recoil, -2.3, 0.6, 4.6); ctx.fillRect(21.6 + recoil, -2.3, 0.6, 4.6);   // its ports
  ctx.fillStyle = '#f4f6fa'; ctx.strokeStyle = '#8f98a6'; ctx.lineWidth = 1.2;           // angular turret
  ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(3, -6); ctx.lineTo(7, -2.5); ctx.lineTo(7, 2.5); ctx.lineTo(3, 6); ctx.lineTo(-7, 6); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.turret, 8); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(-7, -1.2, 13, 2.4);                                // blue stripe
  ctx.fillStyle = '#c3cad4'; ctx.strokeStyle = '#7d8592'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(-3, -2.8, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = volume(e.turret, 2, -3, -2.8); ctx.fill();   // commander's hatch
  ctx.fillStyle = '#2a2e34'; ctx.fillRect(-3.5, -1.4 - 4, 1, 1.2); ctx.fillStyle = 'rgba(140,200,255,0.7)'; ctx.fillRect(2, 2.6, 1.6, 0.8);   // its handle; the gunner's sight
  ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-6, 3.5); ctx.lineTo(-13, 7); ctx.stroke();   // radio aerial
  ctx.fillStyle = '#4a515c'; for (const sy of [-5, 5]) ctx.fillRect(1, sy - 1, 3, 2);     // smoke dischargers
  if (recoil) { ctx.fillStyle = 'rgba(255,220,140,0.85)'; ctx.beginPath(); ctx.arc(25, 0, 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// The Ashen's Light Tank: improvised - a dark rusty hull covered in welded patch plates, slat cage armour along the sides,
// jerry cans and a spare tyre on the back deck, and a squat black turret with a red band, sandbags on its front, a short
// thick gun and a machine gun on top
function drawLightAshen(e) {
  const c = TEAMS[e.team], moving = tankPrep(e, 0.08), L = 17, Wd = 12;
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.save(); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-L + 3, -Wd + 4, L * 2, Wd * 2);
  tracks(L, Wd, 6, moving, '#1b1a18', '#3d3a34');
  ctx.strokeStyle = '#5a5650'; ctx.lineWidth = 1;                                          // slat cage armour along the sides
  for (const sy of [-Wd - 1.5, Wd + 1.5]) { ctx.beginPath(); ctx.moveTo(-L + 2, sy); ctx.lineTo(L - 2, sy); ctx.stroke(); for (let k = -L + 3; k < L - 2; k += 3.5) { ctx.beginPath(); ctx.moveTo(k, sy - 1.5); ctx.lineTo(k, sy + 1.5); ctx.stroke(); } }
  ctx.fillStyle = '#2d2a26'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2;              // the hull
  ctx.beginPath(); ctx.moveTo(-L + 2, -Wd + 5); ctx.lineTo(L - 4, -Wd + 5); ctx.lineTo(L, -Wd + 9); ctx.lineTo(L, Wd - 9); ctx.lineTo(L - 4, Wd - 5); ctx.lineTo(-L + 2, Wd - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(160,150,130,0.3)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-L + 2, -Wd + 5.4); ctx.lineTo(L - 4, -Wd + 5.4); ctx.stroke();   // a worn top edge
  for (const [x, y, w, hh, col] of [[3, -6.5, 7, 4.5, '#4a443b'], [8, 2, 6, 4, '#3c3830'], [-6, 2.5, 5, 3.5, '#544a3c']]) { ctx.fillStyle = col; ctx.fillRect(x, y, w, hh); ctx.fillStyle = '#9a9384'; for (const [px, py] of [[x + 0.8, y + 0.8], [x + w - 0.8, y + 0.8], [x + 0.8, y + hh - 0.8], [x + w - 0.8, y + hh - 0.8]]) ctx.fillRect(px - 0.4, py - 0.4, 0.8, 0.8); }   // welded patches with rivets
  ctx.fillStyle = 'rgba(150,70,25,0.6)'; ctx.beginPath(); ctx.arc(L - 6, -3, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(-L + 2, -Wd + 5, 2, Wd * 2 - 10);                 // red band across the back
  for (const sy of [-5, -1]) { ctx.fillStyle = '#4c5a2e'; ctx.fillRect(-L + 5, sy, 5, 3.5); ctx.fillStyle = '#2e3a1a'; ctx.fillRect(-L + 5, sy + 1.4, 5, 0.7); }   // jerry cans
  ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(-L + 8, 5, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#3a3630'; ctx.beginPath(); ctx.arc(-L + 8, 5, 1.4, 0, Math.PI * 2); ctx.fill();   // spare tyre
  ctx.restore();
  if (fin.hullOnly) { ctx.restore(); return; }   // (the finish is worked out from the hull alone: the turret turns too often)
  ctx.rotate(e.turret);
  const recoil = e.cooldown > STATS.light.cooldown - 0.15 ? -2.5 : 0;
  gunTube(4 + recoil, 15 + recoil, 0, 4.4, '#2a2723', e.turret);                            // short thick gun
  gunTube(14 + recoil, 17 + recoil, 0, 5.6, '#1d1b18', e.turret);
  ctx.fillStyle = '#0c0b0a'; ctx.beginPath(); ctx.arc(17 + recoil, 0, 1.4, 0, Math.PI * 2); ctx.fill();   // the bore
  ctx.fillStyle = '#1e1d1b'; ctx.beginPath(); ctx.ellipse(-1, 0, 7.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();   // squat cast turret
  ctx.fillStyle = volume(e.turret, 7.5, -1, 0, 1.2); ctx.fill();
  ctx.strokeStyle = c.color; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(-1, 0, 6, 5, 0, 0, Math.PI * 2); ctx.stroke();   // red band
  for (const sy of [-3.5, 0, 3.5]) { ctx.fillStyle = '#7b7253'; ctx.beginPath(); ctx.ellipse(5.5, sy, 1.8, 1.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = volume(e.turret, 1.8, 5.5, sy, 1.3); ctx.fill(); ctx.strokeStyle = 'rgba(60,52,36,0.6)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(4.2, sy); ctx.lineTo(6.8, sy); ctx.stroke(); }   // sandbags on the front, tied at the middle
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(3, -5.5); ctx.stroke();   // the machine gun on top
  if (recoil) { ctx.fillStyle = 'rgba(255,180,90,0.85)'; ctx.beginPath(); ctx.arc(19, 0, 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// The Legion's Buggy: a white fast-attack jeep with a blue bonnet, a windscreen, a roll bar, twin guns in the front bumper
// (no gun on top, your call) and a spare wheel on the back
function drawBuggyLegion(e) {
  const c = TEAMS[e.team];
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.3;
  e.lx = e.x; e.ly = e.y;
  if (moving && Math.random() < 0.5) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 14, y: e.y - Math.sin(e.facing) * 14, t: 0 });
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-12, -8, 28, 20);
  const spin = moving ? (performance.now() / 30) % 1.6 : 0;
  for (const [wx, wy] of [[-12, -11.5], [6, -11.5], [-12, 6.5], [6, 6.5]]) tyre(wx + 4.5, wy + 2.5, 9, 5, spin);   // wheels
  ctx.fillStyle = '#eef1f5'; ctx.strokeStyle = '#8f98a6'; ctx.lineWidth = 1.2;           // body
  ctx.beginPath(); ctx.roundRect(-13, -7, 27, 14, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = volume(e.facing, 13); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.roundRect(5, -6, 9, 12, 2); ctx.fill();    // blue bonnet
  ctx.fillStyle = volume(e.facing, 6, 9.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(7, -4.5, 5, 1.2);
  glass(3, -6, 2, 12, 0.6);                                                                // windscreen
  ctx.strokeStyle = '#59606b'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(-6, 7); ctx.stroke();   // roll bar
  ctx.fillStyle = '#1e2024'; ctx.beginPath(); ctx.arc(-14, 0, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#59606b'; ctx.beginPath(); ctx.arc(-14, 0, 1.4, 0, Math.PI * 2); ctx.fill();   // spare wheel
  // twin guns built into the front bumper (your call: nothing on top), firing forward
  ctx.fillStyle = '#59606b'; ctx.fillRect(13, -5.5, 2.5, 11);                                // bumper bar
  for (const sy of [-3.2, 3.2]) gunTube(13, 18, sy, 1.8, '#23262b', e.facing);              // the two short barrels
  if (e.cooldown > STATS.buggy.cooldown - 0.06) { ctx.fillStyle = '#ffe9a0'; for (const sy of [-3.2, 3.2]) { ctx.beginPath(); ctx.arc(19.5, sy, 2.2, 0, Math.PI * 2); ctx.fill(); } }
  ctx.fillStyle = '#c9ced6'; ctx.fillRect(-5, -4.5, 6, 3.5); ctx.fillRect(-5, 1, 6, 3.5);   // two seats behind the windscreen
  ctx.restore();
}

// The Ashen's Buggy: a black open dune buggy - a rusty tube frame, a red seat, a big engine at the back with two exhaust
// pipes smoking, a pintle machine gun, mismatched wheels and a ragged red flag on a whip pole
function drawBuggyAshen(e) {
  const c = TEAMS[e.team], t = performance.now() / 1000;
  const moving = e.lx !== undefined && Math.hypot(e.x - e.lx, e.y - e.ly) > 0.3;
  e.lx = e.x; e.ly = e.y;
  if (moving && Math.random() < 0.5) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 14, y: e.y - Math.sin(e.facing) * 14, t: 0 });
  if (moving && Math.random() < 0.15) game.effects.push({ kind: 'dust', x: e.x - Math.cos(e.facing) * 16 - Math.sin(e.facing) * 4, y: e.y - Math.sin(e.facing) * 16 + Math.cos(e.facing) * 4, t: 0.1 });   // exhaust
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.facing);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-12, -8, 28, 20);
  { const spin = moving ? (performance.now() / 30) % 1.6 : 0; for (const [wx, wy] of [[-13, -12], [7, -11], [-13, 7], [7, 6]]) { const big = wx < 0; tyre(wx + (big ? 5 : 4), wy + (big ? 3 : 2.5), big ? 10 : 8, big ? 6 : 5, spin); } }   // big rear, small front wheels
  ctx.fillStyle = '#1e1e1d'; ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(10, -4); ctx.lineTo(15, 0); ctx.lineTo(10, 4); ctx.lineTo(-11, 6); ctx.closePath(); ctx.fill();   // low black tub
  ctx.fillStyle = volume(e.facing, 12, 0, 0, 1.2); ctx.fill();
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 1.6;                                          // rusty tube frame
  ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(4, -5); ctx.lineTo(10, 0); ctx.lineTo(4, 5); ctx.lineTo(-9, 6); ctx.moveTo(-3, -6); ctx.lineTo(-3, 6); ctx.stroke();
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-13, -4.5, 6, 9);                                // engine
  ctx.fillStyle = '#555'; for (const sy of [-3, 3]) ctx.fillRect(-16, sy - 0.8, 4, 1.6);   // exhaust pipes
  ctx.fillStyle = c.color; ctx.fillRect(-2, -3, 4, 6);                                     // red seat
  gunTube(3, 14, 0, 2.4, '#2e2e2e', e.facing);   // pintle gun
  ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(3, 0, 2, 0, Math.PI * 2); ctx.fill();
  const wave = Math.sin(t * 7) * 1.4;                                                      // ragged flag on a whip
  ctx.strokeStyle = '#999'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-10, 5); ctx.lineTo(-18, 9); ctx.stroke();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(-18, 9); ctx.lineTo(-24, 9 + wave); ctx.lineTo(-21, 11 + wave); ctx.lineTo(-24, 13 + wave); ctx.lineTo(-17.5, 11); ctx.fill();
  if (e.cooldown > STATS.buggy.cooldown - 0.06) { ctx.fillStyle = '#ffd08a'; ctx.beginPath(); ctx.arc(17, 0, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function drawFactoryClassic(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h;
  groundPad(x0 - 3, y0 - 3, e.size + 6, e.size + 6, '#8a857a');
  // big workshop hall with saw-tooth roof
  block(x0 + 4, y0 + 6, e.size - 8, e.size - 12, '#7b766a', '#4c4840', 22);
  ctx.fillStyle = '#918b7d';
  for (let k = 0; k < 4; k++) {
    const yy = y0 + 10 + k * 14;
    ctx.beginPath(); ctx.moveTo(x0 + 8, yy + 12); ctx.lineTo(x0 + e.size - 8, yy + 12); ctx.lineTo(x0 + e.size - 8, yy); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 4, y0 + 6, e.size - 8, 5);
  // emblem: a little tank seen from the side
  const ex = x0 + e.size - 22, ey = y0 + 26;
  emblemPlate(ex, ey, 12, e.team);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(ex - 8, ey + 2); ctx.lineTo(ex + 8, ey + 2); ctx.lineTo(ex + 6, ey + 6); ctx.lineTo(ex - 6, ey + 6); ctx.closePath(); ctx.fill();   // tracks
  ctx.fillRect(ex - 6, ey - 2, 12, 4);                                   // hull
  ctx.beginPath(); ctx.arc(ex - 1, ey - 3, 3.5, Math.PI, 0); ctx.fill(); // turret
  ctx.fillRect(ex + 1, ey - 5, 8, 2);                                    // barrel
  ctx.fillStyle = TEAMS[e.team].dark;
  for (const wx of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(ex + wx, ey + 4, 1, 0, Math.PI * 2); ctx.fill(); }   // road wheels
  // large garage door in the front wall (rolls up while a vehicle is being made)
  const dw = 44, dh = 20, dy = y0 + e.size - 6 - dh;
  ctx.fillStyle = '#222'; ctx.fillRect(e.x - dw / 2, dy, dw, dh);
  const open = e.queue ? 0.35 + 0.65 * (e.trainT / (TRAIN_TIME[e.qTypes[0]] * slowOf(e))) : 0;
  ctx.fillStyle = '#9a958a';
  for (let k = 0; k < dh * (1 - open); k += 4) ctx.fillRect(e.x - dw / 2, dy + k, dw, 3);
  ctx.fillStyle = c.color; ctx.fillRect(e.x - dw / 2 - 3, dy - 3, dw + 6, 3);
  factoryRamp(e, dw);
  drawQueue(e);
}

function factoryRamp(e, dw, planks) {
  const y0 = e.y - e.size / 2;
  // vehicle ramp sloping down from the garage door: ribbed steel, hazard-striped edges, side rails
  const ry = y0 + e.size, rl = 18, topW = dw + 4, botW = dw + 16;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.moveTo(e.x - topW / 2 + 3, ry + 3); ctx.lineTo(e.x + topW / 2 + 3, ry + 3); ctx.lineTo(e.x + botW / 2 + 3, ry + rl + 3); ctx.lineTo(e.x - botW / 2 + 3, ry + rl + 3); ctx.closePath(); ctx.fill();
  const rg = ctx.createLinearGradient(0, ry, 0, ry + rl);
  if (planks) { rg.addColorStop(0, '#8a6a44'); rg.addColorStop(1, '#5a4228'); } else { rg.addColorStop(0, '#9c978b'); rg.addColorStop(1, '#6f6b61'); }   // lighter at the top: it slopes away from you (planks for the Ashen)
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.moveTo(e.x - topW / 2, ry); ctx.lineTo(e.x + topW / 2, ry); ctx.lineTo(e.x + botW / 2, ry + rl); ctx.lineTo(e.x - botW / 2, ry + rl); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let k = 3; k < rl; k += 3) {   // anti-slip ribs
    const w = topW + (botW - topW) * k / rl;
    ctx.beginPath(); ctx.moveTo(e.x - w / 2 + 5, ry + k); ctx.lineTo(e.x + w / 2 - 5, ry + k); ctx.stroke();
  }
  for (const side of [-1, 1]) {        // hazard-striped edges
    for (let k = 0; k < rl; k += 3) {
      const w = topW + (botW - topW) * k / rl;
      ctx.fillStyle = (k / 3) % 2 ? '#1e1e1e' : planks ? TEAMS[e.team].color : '#f2c230';
      ctx.fillRect(e.x + side * (w / 2) - (side > 0 ? 4 : 0), ry + k, 4, 3);
    }
    ctx.strokeStyle = '#4a4740'; ctx.lineWidth = 2;   // rails
    ctx.beginPath(); ctx.moveTo(e.x + side * (topW / 2 + 2), ry); ctx.lineTo(e.x + side * (botW / 2 + 2), ry + rl); ctx.stroke();
  }
}

// ---------- Faction buildings (v5.74, your call: each side has its own Barracks and War Factory) ----------
// A building keeps the look of the side that built it (e.style, set when it's placed), so one you capture still looks like theirs,
// in your colours. Neutral ruins (and test games with factions off) keep the classic look.
const styleOf = e => e.style || factionOf(e.team);
function drawBarracks(e) { const st = styleOf(e); return st === 'legion' ? drawBarracksLegion(e) : st === 'ashen' ? drawBarracksAshen(e) : drawBarracksClassic(e); }
function drawFactory(e) { const st = styleOf(e); return st === 'legion' ? drawFactoryLegion(e) : st === 'ashen' ? drawFactoryAshen(e) : drawFactoryClassic(e); }

// The Legion's Barracks: a clean white prefab block on a concrete pad, blue roof stripes, two rooftop units, a canopy over the
// entrance with the chevrons, white bollards along the front and the flag
function drawBarracksLegion(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], S = e.size, h = S / 2, x0 = e.x - h, y0 = e.y - h;
  groundPad(x0 - 3, y0 - 3, S + 6, S + 6, '#b8b5ac');                       // concrete pad
  block(x0 + 5, y0 + 5, S - 10, S - 16, '#eef1f5', '#c9ced6', 14);                             // the block: white roof, light grey front
  const roofH = S - 30;
  for (const yy of [y0 + 9, y0 + 5 + roofH - 6]) { ctx.fillStyle = c.color; ctx.fillRect(x0 + 5, yy, S - 10, 3); }   // blue roof stripes
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let k = x0 + 14; k < x0 + S - 10; k += 10) ctx.fillRect(k, y0 + 13, 1, roofH - 14);   // roof panel seams
  for (const ax of [x0 + 12, x0 + S - 26]) {                                                   // rooftop units with fans
    ctx.fillStyle = '#9aa1ab'; ctx.fillRect(ax, y0 + 15, 14, 11); ctx.fillStyle = '#6b727c'; ctx.beginPath(); ctx.arc(ax + 7, y0 + 20.5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d7dbe1'; ctx.lineWidth = 1; const r = performance.now() / 120; ctx.beginPath(); ctx.moveTo(ax + 7 + Math.cos(r) * 3.5, y0 + 20.5 + Math.sin(r) * 3.5); ctx.lineTo(ax + 7 - Math.cos(r) * 3.5, y0 + 20.5 - Math.sin(r) * 3.5); ctx.stroke();
  }
  const wy = y0 + 5 + roofH + 3;                                                               // a row of windows in the front wall
  for (let k = x0 + 10; k < x0 + S - 12; k += 9) if (Math.abs(k + 2.5 - e.x) > 12) pane(k, wy, 5, 4);
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 5, y0 + 5 + roofH + 10, S - 10, 3);               // blue band along the front
  // entrance canopy with the chevrons
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(e.x - 13, y0 + S - 22, 28, 14);
  ctx.fillStyle = '#f7f9fc'; ctx.fillRect(e.x - 14, y0 + S - 24, 28, 13);
  ctx.fillStyle = c.color; ctx.fillRect(e.x - 14, y0 + S - 13, 28, 2);
  ctx.strokeStyle = c.color; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
  for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(e.x - 6, y0 + S - 16 + k * 4); ctx.lineTo(e.x, y0 + S - 21 + k * 4); ctx.lineTo(e.x + 6, y0 + S - 16 + k * 4); ctx.stroke(); }
  frontApron(e, 26);
  door(e, 16, 8);
  ctx.fillStyle = '#f4f6f9'; ctx.strokeStyle = '#8d939c'; ctx.lineWidth = 1;                   // white bollards along the front, a gap for the door
  for (let k = x0 + 4; k < x0 + S; k += 10) { if (Math.abs(k - e.x) < 16) continue; ctx.beginPath(); ctx.arc(k, y0 + S + 3, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  flag(x0 + S - 4, y0 + 4, e.team);
  drawQueue(e);
}

// The Ashen's Barracks: a dirt camp inside a ring of sandbags - two rusty corrugated shacks, a black tarp with a red stripe
// stretched between them, a fire burning in an oil drum, crates, and a red banner on a pole
function drawBarracksAshen(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], S = e.size, h = S / 2, x0 = e.x - h, y0 = e.y - h, t = performance.now() / 1000;
  groundPad(x0 - 3, y0 - 3, S + 6, S + 6, '#6b5a42', 'dirt');                       // trampled dirt
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (const [dx, dy, r] of [[14, 50, 6], [52, 18, 5], [40, 58, 4], [62, 44, 5]]) { ctx.beginPath(); ctx.arc(x0 + dx, y0 + dy, r, 0, Math.PI * 2); ctx.fill(); }
  const shack = (x, y, w, hh) => {                                                             // a corrugated tin shack, rust patches
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 4, y + 4, w, hh);
    ctx.fillStyle = '#3b3b39'; ctx.fillRect(x, y, w, hh);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let k = x + 2; k < x + w; k += 4) ctx.fillRect(k, y, 1.5, hh);
    ctx.fillStyle = 'rgba(140,70,30,0.7)'; ctx.fillRect(x + w * 0.55, y + 2, w * 0.3, hh * 0.35); ctx.fillRect(x + 3, y + hh * 0.6, w * 0.25, hh * 0.3);
    ctx.fillStyle = '#222'; ctx.fillRect(x, y + hh - 4, w, 4);
  };
  shack(x0 + 4, y0 + 6, 26, 22); shack(x0 + S - 30, y0 + 6, 26, 22);
  // the tarp between them: black with a red stripe, sagging
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0 + 32, y0 + 14, 14, 26);
  ctx.fillStyle = '#161616'; ctx.beginPath(); ctx.moveTo(x0 + 28, y0 + 8); ctx.lineTo(x0 + S - 28, y0 + 8); ctx.lineTo(x0 + S - 30, y0 + 36); ctx.quadraticCurveTo(e.x, y0 + 42, x0 + 30, y0 + 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(e.x - 2, y0 + 8, 4, 32);
  // emblem on the tarp: a flame on a black disc
  emblemPlate(e.x, y0 + 22, 8, e.team);
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(e.x, y0 + 15); ctx.quadraticCurveTo(e.x + 6, y0 + 22, e.x + 2, y0 + 28); ctx.quadraticCurveTo(e.x, y0 + 25, e.x - 2, y0 + 28); ctx.quadraticCurveTo(e.x - 6, y0 + 22, e.x, y0 + 15); ctx.fill();
  // crates and the oil-drum fire
  for (const [dx, dy] of [[6, 36], [12, 42], [S - 16, 38]]) { ctx.fillStyle = '#6e5534'; ctx.fillRect(x0 + dx, y0 + dy, 9, 8); ctx.strokeStyle = '#3e2f1c'; ctx.lineWidth = 1; ctx.strokeRect(x0 + dx, y0 + dy, 9, 8); ctx.beginPath(); ctx.moveTo(x0 + dx, y0 + dy); ctx.lineTo(x0 + dx + 9, y0 + dy + 8); ctx.stroke(); }
  const fx = x0 + S - 12, fy = y0 + S - 22;
  ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
  for (let k = 0; k < 3; k++) { const f = Math.sin(t * 9 + k * 2) * 1.5; ctx.fillStyle = ['rgba(255,90,20,0.85)', 'rgba(255,170,40,0.85)', 'rgba(255,240,150,0.9)'][k]; ctx.beginPath(); ctx.arc(fx + f * 0.5, fy - 2 - k * 1.5, 4 - k * 1.1, 0, Math.PI * 2); ctx.fill(); }
  // the sandbag ring, a gap for the door
  ctx.fillStyle = '#7b7253'; ctx.strokeStyle = '#4a4430'; ctx.lineWidth = 1;
  const bag = (x, y) => { ctx.beginPath(); ctx.ellipse(x, y, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
  for (let k = x0; k <= x0 + S; k += 8.5) { bag(k, y0 - 1); if (Math.abs(k - e.x) > 14) bag(k, y0 + S + 3); }
  for (let k = y0 + 7; k < y0 + S; k += 8.5) { bag(x0 - 1, k); bag(x0 + S + 1, k); }
  frontApron(e, 22);
  door(e, 14, 7);
  // red banner on a pole (a ragged pennant)
  const bx = x0 + 6, by = y0 + 4, wave = Math.sin(t * 3 + bx) * 1.6;
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 22); ctx.stroke();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(bx, by - 22); ctx.lineTo(bx + 14, by - 20 + wave); ctx.lineTo(bx + 9, by - 16 + wave); ctx.lineTo(bx + 14, by - 12 + wave); ctx.lineTo(bx, by - 13); ctx.fill();
  ctx.fillStyle = '#111'; ctx.fillRect(bx + 2, by - 19, 5, 3);
  drawQueue(e);
}

// The Legion's War Factory: a white steel hangar with a curved, skylit roof edged in blue, crane rails across it, a blue and
// white chevron roll-up door, and the steel ramp
function drawFactoryLegion(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], S = e.size, h = S / 2, x0 = e.x - h, y0 = e.y - h;
  groundPad(x0 - 3, y0 - 3, S + 6, S + 6, '#b5b2a8');
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0 + 9, y0 + 10, S - 8, S - 12);
  const g = ctx.createLinearGradient(x0 + 4, 0, x0 + S - 4, 0);                               // curved roof: shaded at the sides
  g.addColorStop(0, '#b9c0c9'); g.addColorStop(0.3, '#f1f4f8'); g.addColorStop(0.7, '#f1f4f8'); g.addColorStop(1, '#a9b0ba');
  ctx.fillStyle = g; ctx.fillRect(x0 + 4, y0 + 4, S - 8, S - 30);
  ctx.fillStyle = 'rgba(0,0,0,0.07)'; for (let k = y0 + 10; k < y0 + S - 28; k += 7) ctx.fillRect(x0 + 4, k, S - 8, 1);   // roof ribs
  for (const sx of [e.x - 18, e.x + 12]) pane(sx, y0 + 10, 6, S - 42);   // skylights
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 4, y0 + 4, 4, S - 30); ctx.fillRect(x0 + S - 8, y0 + 4, 4, S - 30); ctx.fillRect(x0 + 4, y0 + 4, S - 8, 3);   // blue edges
  ctx.strokeStyle = 'rgba(60,70,85,0.55)'; ctx.lineWidth = 1.6;                                 // crane rails and a trolley
  for (const ry of [y0 + 16, y0 + S - 36]) { ctx.beginPath(); ctx.moveTo(x0 + 6, ry); ctx.lineTo(x0 + S - 6, ry); ctx.stroke(); }
  const tx = x0 + 20 + (Math.sin(performance.now() / 2500) * 0.5 + 0.5) * (S - 40);
  ctx.fillStyle = '#5c6675'; ctx.fillRect(tx - 3, y0 + 14, 6, S - 48);
  // the front wall: light steel with the emblem
  ctx.fillStyle = '#c7ccd3'; ctx.fillRect(x0 + 4, y0 + S - 26, S - 8, 20);
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 4, y0 + S - 26, S - 8, 2);
  const ex = x0 + 13, ey = y0 + S - 16;
  emblemPlate(ex, ey, 7, e.team);
  ctx.fillStyle = '#fff'; ctx.fillRect(ex - 5, ey - 1, 10, 3); ctx.beginPath(); ctx.arc(ex - 1, ey - 1.5, 2.5, Math.PI, 0); ctx.fill(); ctx.fillRect(ex, ey - 3, 6, 1.4);   // a little tank
  // roll-up door with chevrons, open while a vehicle is being made
  const dw = 44, dh = 20, dy = y0 + S - 6 - dh;
  ctx.fillStyle = '#1e2228'; ctx.fillRect(e.x - dw / 2, dy, dw, dh);
  const open = e.queue ? 0.35 + 0.65 * (e.trainT / (TRAIN_TIME[e.qTypes[0]] * slowOf(e))) : 0;
  ctx.save(); ctx.beginPath(); ctx.rect(e.x - dw / 2, dy, dw, dh * (1 - open)); ctx.clip();
  ctx.fillStyle = '#eef1f5'; ctx.fillRect(e.x - dw / 2, dy, dw, dh);
  ctx.strokeStyle = c.color; ctx.lineWidth = 3; ctx.lineJoin = 'miter';
  for (let k = -1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(e.x - dw / 2, dy + 4 + k * 7 + 6); ctx.lineTo(e.x, dy + 4 + k * 7); ctx.lineTo(e.x + dw / 2, dy + 4 + k * 7 + 6); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = c.dark; ctx.fillRect(e.x - dw / 2 - 3, dy - 3, dw + 6, 3);
  factoryRamp(e, dw);
  drawQueue(e);
}

// The Ashen's War Factory: a patched-together workshop - a black corrugated roof with rust and mismatched panels, red hazard
// paint, a chimney puffing dark smoke, welding sparks at the open shutter, tyres and a scrap pile, and a plank ramp
function drawFactoryAshen(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], S = e.size, h = S / 2, x0 = e.x - h, y0 = e.y - h, t = performance.now() / 1000;
  groundPad(x0 - 3, y0 - 3, S + 6, S + 6, '#8a7a62', 'dirt');                       // a pale scrap yard, so the dark hall stands out
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x0 + 22, y0 + S - 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();   // an oil stain
  block(x0 + 4, y0 + 6, S - 8, S - 12, '#262624', '#151514', 22);
  const roofB = y0 + S - 28;                                                                   // the roof runs from y0+6 to here
  // corrugations and rust
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; for (let k = x0 + 6; k < x0 + S - 6; k += 4) ctx.fillRect(k, y0 + 6, 1.5, roofB - y0 - 6);
  ctx.fillStyle = 'rgba(150,70,25,0.6)'; for (const [dx, dy, r] of [[14, 44, 4], [S - 16, 16, 5]]) { ctx.beginPath(); ctx.arc(x0 + dx, y0 + dy, r, 0, Math.PI * 2); ctx.fill(); }
  // a big red flame painted across the roof
  const fx = e.x - 4, fy = y0 + 34;
  ctx.fillStyle = c.color; ctx.beginPath();
  ctx.moveTo(fx, fy - 24); ctx.quadraticCurveTo(fx + 20, fy - 6, fx + 12, fy + 14); ctx.quadraticCurveTo(fx + 6, fy + 4, fx + 2, fy + 12);
  ctx.quadraticCurveTo(fx - 2, fy + 2, fx - 8, fy + 14); ctx.quadraticCurveTo(fx - 18, fy - 2, fx - 6, fy - 12); ctx.quadraticCurveTo(fx - 4, fy - 4, fx - 1, fy - 6); ctx.quadraticCurveTo(fx - 4, fy - 14, fx, fy - 24); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(fx + 1, fy - 4); ctx.quadraticCurveTo(fx + 8, fy + 4, fx + 4, fy + 11); ctx.quadraticCurveTo(fx + 1, fy + 6, fx - 3, fy + 11); ctx.quadraticCurveTo(fx - 7, fy + 4, fx + 1, fy - 4); ctx.fill();
  // glowing furnace vents along the roof, pulsing (brighter while it builds)
  const glow = 0.55 + 0.25 * Math.sin(t * 4) + (e.queue ? 0.2 : 0);
  for (const vx of [x0 + 10, x0 + S - 24]) for (let k = 0; k < 3; k++) {
    const vy = y0 + 14 + k * 10;
    ctx.fillStyle = '#0d0d0d'; ctx.fillRect(vx, vy, 14, 5);
    ctx.fillStyle = `rgba(255,${120 + k * 30},30,${glow})`; ctx.fillRect(vx + 1, vy + 1, 12, 3);
  }
  // red and black hazard stripes round the roof edge
  for (let k = 0; k < S - 8; k += 6) { ctx.fillStyle = (k / 6) % 2 ? '#111' : c.color; ctx.fillRect(x0 + 4 + k, y0 + 6, 6, 3); ctx.fillRect(x0 + 4 + k, roofB - 3, 6, 3); }
  for (let k = 0; k < roofB - y0 - 6; k += 6) { ctx.fillStyle = (k / 6) % 2 ? '#111' : c.color; ctx.fillRect(x0 + 4, y0 + 6 + k, 3, 6); ctx.fillRect(x0 + S - 7, y0 + 6 + k, 3, 6); }
  // a tall flare stack at the back corner, burning at the top
  const sx = x0 + S - 12, sy = y0 + 2;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sx + 3, sy + 3, 6, 18);
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(sx, sy - 6, 6, 24); ctx.fillStyle = c.color; ctx.fillRect(sx, sy + 2, 6, 2); ctx.fillRect(sx, sy + 8, 6, 2);
  for (let k = 0; k < 3; k++) { const f = Math.sin(t * 11 + k * 1.7) * 1.4; ctx.fillStyle = ['rgba(255,80,20,0.85)', 'rgba(255,160,40,0.9)', 'rgba(255,240,170,0.95)'][k]; ctx.beginPath(); ctx.ellipse(sx + 3 + f * 0.4, sy - 9 - k * 2.2, 4.5 - k * 1.2, 6 - k * 1.5, 0, 0, Math.PI * 2); ctx.fill(); }
  for (let k = 0; k < 2; k++) { const ph = (t * 0.5 + k / 2) % 1; ctx.fillStyle = `rgba(25,25,25,${0.45 * (1 - ph)})`; ctx.beginPath(); ctx.arc(sx + 3 + ph * 12, sy - 16 - ph * 22, 3 + ph * 6, 0, Math.PI * 2); ctx.fill(); }
  // emblem: a red wrench crossed with a flame, on black
  const ex = x0 + 13, ey = y0 + S - 15;
  emblemPlate(ex, ey, 8, e.team);
  ctx.strokeStyle = c.color; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ex - 4, ey + 4); ctx.lineTo(ex + 3, ey - 3); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ex + 4, ey - 4, 2.2, 0.8, 5.5); ctx.stroke();
  // the open shutter (hazard-striped frame), sparks from welding inside while it's making something
  const dw = 44, dh = 20, dy = y0 + S - 6 - dh;
  ctx.fillStyle = '#121212'; ctx.fillRect(e.x - dw / 2, dy, dw, dh);
  const open = e.queue ? 0.35 + 0.65 * (e.trainT / (TRAIN_TIME[e.qTypes[0]] * slowOf(e))) : 0;
  ctx.fillStyle = '#4b4741'; for (let k = 0; k < dh * (1 - open); k += 4) ctx.fillRect(e.x - dw / 2, dy + k, dw, 3);
  for (let k = 0; k < dw + 6; k += 6) { ctx.fillStyle = (k / 6) % 2 ? '#111' : c.color; ctx.fillRect(e.x - dw / 2 - 3 + k, dy - 4, 6, 3); }
  if (e.queue && Math.random() < 0.6) for (let k = 0; k < 3; k++) game.effects.push({ kind: 'spark', weld: true, x: e.x + (Math.random() - 0.5) * dw * 0.6, y: dy + dh * (1 - open) + 2, t: 0 });
  // tyres and a scrap pile by the door
  for (const [dx, dy] of [[S - 12, S - 14], [S - 6, S - 20], [S - 16, S - 22]]) { ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(x0 + dx, y0 + dy, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#5f5141'; ctx.beginPath(); ctx.arc(x0 + dx, y0 + dy, 1.8, 0, Math.PI * 2); ctx.fill(); }
  factoryRamp(e, dw, true);
  drawQueue(e);
}

function drawConstruction(e) {
  const c = TEAMS[e.team], h = e.size / 2, k = e.progress;
  ctx.fillStyle = 'rgba(120,95,60,0.85)'; ctx.fillRect(e.x - h, e.y - h, e.size, e.size);
  ctx.setLineDash([6, 5]); ctx.strokeStyle = c.light; ctx.lineWidth = 2;
  ctx.strokeRect(e.x - h, e.y - h, e.size, e.size); ctx.setLineDash([]);
  ctx.fillStyle = c.dark; ctx.fillRect(e.x - h + 6, e.y + h - 6 - (e.size - 12) * k, e.size - 12, (e.size - 12) * k);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(Math.floor(k * 100) + '%', e.x, e.y + 5);
}

function drawQueue(e) {
  if (!e.queue) return;
  const h = e.size / 2, k = e.trainT / (TRAIN_TIME[e.qTypes[0]] * slowOf(e));
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - h + 4, e.y - h + 4, e.size - 8, 7);
  ctx.fillStyle = '#ffd86b'; ctx.fillRect(e.x - h + 4, e.y - h + 4, (e.size - 8) * k, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(e.x - h + 4, e.y - h + 12, 26, 15);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('×' + e.queue, e.x - h + 8, e.y - h + 24);
}

// shared helpers for buildings (slight 3D: lit roof, darker front wall)
// Ground and roof textures under and on the buildings (v6.17): kept as repeating patterns, 4 pixels to the unit, laid from
// each pad's own corner so the joints line up with it. Concrete: slabs that differ a little in shade, joints, cracks, oil
// stains and wear; dirt: patches, tyre ruts and pebbles; gravel: packed stones; roof: fine bitumen grit and patched sheets.
const texTiles = {};
function texTile(kind) {
  if (texTiles[kind]) return texTiles[kind];
  const N = kind === 'roof' ? 128 : 256, t = document.createElement('canvas'); t.width = t.height = N; const g = t.getContext('2d');
  let seed = { concrete: 11, dirt: 23, gravel: 31, roof: 47 }[kind]; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wrap = (f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.save(); g.translate(ox, oy); f(); g.restore(); } };
  const blob = (x, y, r, c, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); wrap(() => { g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); };
  const pebble = (x, y, r) => {
    wrap(() => {
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(x + r * 0.35, y + r * 0.4, r, r * 0.8, 0, 0, 7); g.fill();
      g.fillStyle = `rgba(${150 + rnd() * 60 | 0},${140 + rnd() * 55 | 0},${120 + rnd() * 50 | 0},0.75)`; g.beginPath(); g.ellipse(x, y, r, r * 0.8, rnd() * 3, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,252,235,0.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.35, 0, 0, 7); g.fill();
    });
  };
  if (kind === 'concrete') {
    const S = 64;
    for (let i = 0; i < N; i += S) for (let j = 0; j < N; j += S) { const v = rnd(); g.fillStyle = v < 0.5 ? `rgba(0,0,0,${0.02 + v * 0.08})` : `rgba(255,250,235,${(v - 0.5) * 0.12})`; g.fillRect(i, j, S, S); }   // each slab a shade of its own
    for (let i = 0; i < 14; i++) blob(rnd() * N, rnd() * N, 8 + rnd() * 26, rnd() < 0.5 ? '40,36,30' : '90,80,60', 0.05 + rnd() * 0.07);   // weathering
    for (let i = 0; i < 5; i++) { const x = rnd() * N, y = rnd() * N, r = 4 + rnd() * 9; blob(x, y, r, '16,14,12', 0.32); blob(x + r * 0.6, y + 2, r * 0.6, '16,14,12', 0.2); }   // oil stains
    g.lineWidth = 0.9;
    for (let i = 0; i < 9; i++) {   // hairline cracks
      let x = rnd() * N, y = rnd() * N, a = rnd() * 6.3; g.strokeStyle = 'rgba(20,18,14,0.35)';
      wrap(() => { let px = x, py = y, pa = a, s = seed; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 7; k++) { pa += (((s = (s * 16807) % 2147483647) / 2147483647) - 0.5) * 1.2; px += Math.cos(pa) * 5; py += Math.sin(pa) * 5; g.lineTo(px, py); } g.stroke(); });
      rnd();
    }
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() < 0.55 ? `rgba(0,0,0,${0.04 + rnd() * 0.08})` : `rgba(255,252,240,${0.04 + rnd() * 0.08})`; g.fillRect(rnd() * N, rnd() * N, 0.8 + rnd(), 0.8 + rnd()); }   // aggregate
    for (let i = 0; i < N; i += S) {   // joints: a dark groove, its far lip catching the sun
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(i, 0, 1.4, N); g.fillRect(0, i, N, 1.4);
      g.fillStyle = 'rgba(255,252,235,0.22)'; g.fillRect(i + 1.4, 0, 1, N); g.fillRect(0, i + 1.4, N, 1);
    }
  } else if (kind === 'dirt' || kind === 'gravel') {
    const dirt = kind === 'dirt';
    for (let i = 0; i < 22; i++) blob(rnd() * N, rnd() * N, 10 + rnd() * 30, rnd() < 0.55 ? '30,24,16' : '200,180,140', 0.06 + rnd() * 0.08);
    if (dirt) {   // tyre ruts and boot-trodden patches
      for (const y of [70, 84, 180, 194]) { g.fillStyle = 'rgba(25,20,12,0.16)'; g.fillRect(0, y, N, 5); g.fillStyle = 'rgba(255,240,210,0.08)'; g.fillRect(0, y + 5, N, 1.2); }
      for (let i = 0; i < 1800; i++) { g.fillStyle = rnd() < 0.6 ? `rgba(20,14,6,${0.05 + rnd() * 0.12})` : `rgba(240,220,180,${0.04 + rnd() * 0.08})`; g.fillRect(rnd() * N, rnd() * N, 1 + rnd() * 1.5, 1 + rnd() * 1.5); }
    }
    const n = dirt ? 70 : 900;
    for (let i = 0; i < n; i++) pebble(rnd() * N, rnd() * N, dirt ? 1.2 + rnd() * 2.4 : 1 + rnd() * 1.8);
  } else {   // roof
    for (let i = 0; i < 6; i++) { const x = rnd() * N | 0, y = rnd() * N | 0, w = 20 + rnd() * 40 | 0, h = 14 + rnd() * 30 | 0; wrap(() => { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,250,235,0.05)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y + h, w, 0.8); g.fillRect(x + w, y, 0.8, h); }); }   // patched sheets
    for (let i = 0; i < 8; i++) blob(rnd() * N, rnd() * N, 6 + rnd() * 16, '50,44,34', 0.06 + rnd() * 0.06);   // water stains
    for (let i = 0; i < 2200; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${0.05 + rnd() * 0.08})` : `rgba(255,252,240,${0.05 + rnd() * 0.07})`; g.fillRect(rnd() * N, rnd() * N, 0.7 + rnd() * 0.6, 0.7 + rnd() * 0.6); }   // grit
  }
  return (texTiles[kind] = t);
}
const texPats = {};
function texFill(kind, x, y, w, h) {
  let p = texPats[kind]; if (!p) p = texPats[kind] = ctx.createPattern(texTile(kind), 'repeat');
  p.setTransform(new DOMMatrix([0.25, 0, 0, 0.25, x, y]));
  ctx.fillStyle = p; ctx.fillRect(x, y, w, h);
}
// A building's ground: its colour, the texture, a lit kerb on the sunny sides and dirt washed against the others
function groundPad(x, y, w, h, col, kind = 'concrete') {
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  texFill(kind, x, y, w, h);
  if (kind !== 'concrete') return;
  ctx.fillStyle = 'rgba(255,252,235,0.25)'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = 'rgba(40,34,24,0.28)'; ctx.fillRect(x, y + h - 1.5, w, 1.5); ctx.fillRect(x + w - 1.5, y, 1.5, h);
}
// A window or skylight: glass with sky in it, in a thin dark frame
function pane(x, y, w, h) { ctx.fillStyle = 'rgba(20,24,28,0.7)'; ctx.fillRect(x - 0.6, y - 0.6, w + 1.2, h + 1.2); glass(x, y, w, h); }
const blockGrads = new Map();
function block(x, y, w, h, roof, wall, wallH) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 5, y + 6, w, h);
  ctx.fillStyle = wall; ctx.fillRect(x, y + h - wallH, w, wallH);
  // (v6.17) the wall in shade, darker towards the ground, with a lit top edge where it meets the roof
  let g = blockGrads.get(wallH); if (!g) { g = ctx.createLinearGradient(0, 0, 0, wallH); g.addColorStop(0, 'rgba(255,250,230,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); blockGrads.set(wallH, g); }
  ctx.save(); ctx.translate(x, y + h - wallH); ctx.fillStyle = g; ctx.fillRect(0, 0, w, wallH); ctx.restore();
  ctx.fillStyle = roof; ctx.fillRect(x, y, w, h - wallH);
  texFill('roof', x, y, w, h - wallH);
  parapet(x, y, w, h - wallH);
}
// A flat roof's parapet (v6.17): a low wall round the edge, its top catching the sun on the north and west, and the shade it
// casts across the roof just inside them; the far edges show its dark inner face
function parapet(x, y, w, h, t = 1.6) {
  ctx.fillStyle = 'rgba(255,252,235,0.35)'; ctx.fillRect(x, y, w, t * 0.6); ctx.fillRect(x, y, t * 0.6, h);                   // top of the wall, in the sun
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x + t, y + t, w - t, t * 1.4); ctx.fillRect(x + t, y + t, t * 1.4, h - t);   // its shade on the roof
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + w - t, y + t, t, h - t); ctx.fillRect(x + t, y + h - t, w - t, t);      // the far sides' inner faces
}
function emblemPlate(x, y, r, team) {
  ctx.fillStyle = TEAMS[team].dark; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = TEAMS[team].light; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = volume(0, r, x, y, 0.8); ctx.fill();   // (a domed plate, v6.17)
}
function flag(x, y, team) {
  ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 22); ctx.stroke();
  const wave = Math.sin(performance.now() / 300 + x) * 1.5, f = factionOf(team);
  if (f) {   // a banner with the faction's crest (v5.74)
    ctx.fillStyle = TEAMS[team].dark; ctx.beginPath(); ctx.moveTo(x, y - 23); ctx.lineTo(x + 15, y - 22 + wave * 0.6); ctx.lineTo(x + 15, y - 9 + wave); ctx.lineTo(x, y - 10); ctx.closePath(); ctx.fill();
    drawCrest(f, x + 7.6, y - 16 + wave * 0.5, 11);
    return;
  }
  ctx.fillStyle = TEAMS[team].color;
  ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x + 15, y - 19 + wave); ctx.lineTo(x, y - 13); ctx.fill();
}
function star(x, y, r, col) {
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.fill();
}

// concrete apron in front of the door so you can see where units come and go
function frontApron(e, w) {
  const y = e.y + e.size / 2;
  ctx.fillStyle = '#a39e92'; ctx.fillRect(e.x - w / 2, y, w, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(e.x - w / 2, y + 10, w, 2);
}
function door(e, w, hgt) {
  const y = e.y + e.size / 2 - hgt;
  ctx.fillStyle = '#2a2824'; ctx.fillRect(e.x - w / 2, y, w, hgt);
  ctx.fillStyle = TEAMS[e.team].color; ctx.fillRect(e.x - w / 2 - 2, y - 2, w + 4, 2);
}

// Headquarters: the command centre, drawn in a 140 x 140 box and scaled to the HQ's real size.
// A helicopter takes off from its pad every so often and circles the building; the radar sweeps, lights chase and blink.
// Deploying (v5.59): over HQ_UNFOLD seconds the truck swings round to face south and rolls forward to the front, its folded module splits
// and the halves slide out as the HQ's walls, the building opening out behind them, then the cab drives in through the doorway and is gone,
// and the HQ settles in a puff of dust.
const HQ_UNFOLD = 3.2;
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
function drawHQ(real) {
  const k = real.size / 140, u = real.unfold === undefined ? 1 : real.unfold;
  const x0 = real.x - real.size / 2, y0 = real.y - real.size / 2, X = lx => x0 + lx * k, Y = ly => y0 + ly * k;
  const art = () => { ctx.save(); ctx.translate(x0, y0); ctx.scale(k, k); drawHQArt(real); ctx.restore(); };
  if (u >= 1) { art(); return; }
  // the truck, or part of it, at a spot on the HQ's own 140 x 140 layout; clip = [left, top, right, bottom] in that layout
  const truckAt = (lx, ly, f, clip, dx = 0) => {
    ctx.save();
    if (clip) { ctx.beginPath(); ctx.rect(X(clip[0] + dx), Y(clip[1]), (clip[2] - clip[0]) * k, (clip[3] - clip[1]) * k); ctx.clip(); }   // (the window moves with the part)
    ctx.translate(X(lx + dx), Y(ly)); ctx.scale(k, k); drawTruck(real.team, f); ctx.restore();
  };
  const S = Math.PI / 2;   // facing south
  if (u < 0.15) {   // 1: the truck swings round to face south, where the HQ's front will be
    let d = S - real.unfoldFrom; d = Math.atan2(Math.sin(d), Math.cos(d));
    truckAt(70, 70, real.unfoldFrom + d * ease(u / 0.15)); return;
  }
  if (u < 0.3) { truckAt(70, 70 + 34 * ease((u - 0.15) / 0.15), S); return; }   // 2: it rolls forward to the front
  // 3: its folded module splits down the middle and the halves slide apart as the HQ's walls, the building opening out behind them
  const open = ease((u - 0.3) / 0.42), settle = ease((u - 0.82) / 0.18), bump = 1 + 0.025 * Math.sin(settle * Math.PI);
  const L = 54 + (-4 - 54) * open, T = 78 + (-4 - 78) * open, Rr = 86 + (144 - 86) * open, B = 131 + (144 - 131) * open;
  ctx.save(); ctx.translate(real.x, real.y); ctx.scale(bump, bump); ctx.translate(-real.x, -real.y);
  ctx.beginPath(); ctx.rect(X(L), Y(T), (Rr - L) * k, (B - T) * k); ctx.clip(); art();
  ctx.restore();
  const halves = 1 - ease((u - 0.42) / 0.34);   // the halves fade gently into the walls as they slide out
  if (halves > 0) {
    ctx.save(); ctx.globalAlpha *= halves;
    truckAt(70, 104, S, [40, 70, 70, 112], -(54 - L) * 0.5);   // west half of the module (the truck's back part only)
    truckAt(70, 104, S, [70, 70, 100, 112], (Rr - 86) * 0.5);  // east half
    ctx.restore();
  }
  if (open < 1) {   // the walls' edges as they slide out
    ctx.strokeStyle = 'rgba(40,40,36,0.85)'; ctx.lineWidth = 3; ctx.strokeRect(X(L), Y(T), (Rr - L) * k, (B - T) * k);
    ctx.strokeStyle = TEAMS[real.team].color; ctx.lineWidth = 1.5; ctx.strokeRect(X(L) + 2, Y(T) + 2, (Rr - L) * k - 4, (B - T) * k - 4);
  }
  // 4: the cab rolls forward into the doorway, fading away as it goes (no hard cut-off)
  const inside = ease((u - 0.5) / 0.36);
  if (inside < 1) { ctx.save(); ctx.globalAlpha *= 1 - inside; truckAt(70, 104 - 16 * inside, S, [50, 108, 90, 140]); ctx.restore(); }
  if (u > 0.7) {   // 5: dust puffs at the corners as it settles
    const dk = (u - 0.7) / 0.3, hs = real.size / 2;
    ctx.fillStyle = `rgba(170,150,110,${0.45 * (1 - dk)})`;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let j = 0; j < 3; j++) {
      ctx.beginPath(); ctx.arc(real.x + sx * (hs + 6 + dk * 18 + j * 6), real.y + sy * (hs + 4 + dk * 14 - j * 5), 6 + dk * 10 - j * 2, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function hqHeli(x, y, ang, alt, t) {   // a small team helicopter seen from above; alt 0 = parked
  const s = 1 + alt * 0.25;
  ctx.fillStyle = 'rgba(0,0,0,' + (0.35 - alt * 0.15) + ')';
  ctx.beginPath(); ctx.ellipse(x + 3 + alt * 14, y + 4 + alt * 18, 9, 4.5, ang, 0, Math.PI * 2); ctx.fill();   // shadow drifts off as it climbs
  ctx.save(); ctx.translate(x, y - alt * 6); ctx.rotate(ang); ctx.scale(s, s);
  ctx.fillStyle = '#4c5a3c'; ctx.fillRect(-15, -1.5, 11, 3);                // tail boom
  ctx.fillRect(-16, -4, 2.5, 8);                                             // tail fin
  ctx.fillStyle = '#5f7049'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.8, 0, 0, Math.PI * 2); ctx.fill();   // body
  ctx.fillStyle = '#9fd6ff'; ctx.beginPath(); ctx.ellipse(4.5, 0, 3, 3, 0, 0, Math.PI * 2); ctx.fill();   // cockpit glass
  ctx.strokeStyle = 'rgba(30,30,30,0.85)'; ctx.lineWidth = 1.6;
  const spin = t * (alt > 0 ? 40 : 6);
  for (let k = 0; k < 2; k++) { const a = spin + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 13, -Math.sin(a) * 13); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.stroke(); }
  if (alt > 0) { ctx.fillStyle = 'rgba(40,40,40,0.18)'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); }   // rotor blur
  ctx.restore();
}
const HELI_LIFT = 16;   // how far up a flying helicopter is drawn above its shadow
// Attack helicopter, seen from above: shadow on the ground, body lifted by its height; missiles on the stub wings show what it has left
function drawHeli(e) {
  const c = TEAMS[e.team], t = performance.now() / 1000, alt = e.alt || 0, lift = alt * HELI_LIFT;
  ctx.fillStyle = `rgba(0,0,0,${0.38 - alt * 0.14})`;
  ctx.save(); ctx.translate(e.x + 2 + alt * 8, e.y + 3 + alt * 4); ctx.rotate(e.facing);
  ctx.beginPath(); ctx.ellipse(-2, 0, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-26, -1.5, 14, 3);
  ctx.restore();
  ctx.save(); ctx.translate(e.x, e.y - lift); ctx.rotate(e.facing);
  const sc = 1 + alt * 0.08; ctx.scale(sc, sc);
  // tail boom, fin and tail rotor
  gunTube(-27, -9, 0, 4, '#46543a', e.facing);
  ctx.fillStyle = c.dark; ctx.fillRect(-29, -6, 4, 12); ctx.fillStyle = volume(e.facing, 6, -27); ctx.fillRect(-29, -6, 4, 12);
  ctx.strokeStyle = 'rgba(20,20,20,0.8)'; ctx.lineWidth = 1.2;
  const ts = t * (alt > 0.1 ? 50 : 4); ctx.beginPath(); ctx.moveTo(-27, -6 * Math.cos(ts)); ctx.lineTo(-27, 6 * Math.cos(ts)); ctx.stroke();
  // stub wings with missile pods (4 a side)
  ctx.fillStyle = '#34402c'; ctx.fillRect(-4, -13, 6, 26); ctx.fillStyle = volume(e.facing, 13, -1); ctx.fillRect(-4, -13, 6, 26);
  for (let i = 0; i < STATS.heli.ammo; i++) {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2), y = side * (7.5 + k * 1.9);
    if (i < e.ammo) gunTube(-3, 6, y, 1.8, '#e8e4d8', e.facing); else { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-3, y - 0.9, 9, 1.8); }
    if (i < e.ammo) { ctx.fillStyle = '#d33'; ctx.fillRect(5, y - 0.9, 1.6, 1.8); }
  }
  // fuselage
  ctx.fillStyle = '#4c5a3c'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = c.color; ctx.fillRect(-9, -5, 5, 10); ctx.restore();   // team band
  ctx.fillStyle = volume(e.facing, 9, 0, 0, 1.2); ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-6, -5.2); ctx.lineTo(-6, 5.2); ctx.moveTo(9, -3.6); ctx.lineTo(9, 3.6); ctx.stroke();   // panel seams
  ctx.fillStyle = '#26301f'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(18, -1.5); ctx.lineTo(18, 1.5); ctx.closePath(); ctx.fill();   // nose gun
  glassEllipse(6, 0, 4.2, 3); glassEllipse(0.5, 0, 3.4, 2.6);   // the two cockpits, front and rear
  ctx.strokeStyle = '#26301f'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(3.2, -2.6); ctx.lineTo(3.2, 2.6); ctx.stroke();   // the frame between
  // main rotor: four blades, a blur when it's flying
  const spin = t * (alt > 0.1 ? 34 : e.ammo < STATS.heli.ammo || e.hp < e.maxHp ? 3 : 0.6);
  rotor(0, 0, 20, 4, spin, alt > 0.1);
  ctx.restore();
}
// The Skylift (v5.76): a long twin-rotor transport seen from above, nose along +x: rotors at both ends, a stripe in its
// side's colour, a row of windows (lit green for each soldier aboard) and the rear loading ramp, open while it's down
function drawAirlift(e) {
  const c = TEAMS[e.team], t = performance.now() / 1000, alt = e.alt || 0, lift = alt * HELI_LIFT, flying = alt > 0.1;
  ctx.fillStyle = `rgba(0,0,0,${0.38 - alt * 0.14})`;
  ctx.save(); ctx.translate(e.x + 2 + alt * 9, e.y + 3 + alt * 5); ctx.rotate(e.facing); ctx.scale(1.2, 1.2);
  ctx.beginPath(); ctx.roundRect(-24, -6.5, 48, 13, 6); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(e.x, e.y - lift); ctx.rotate(e.facing);
  const sc = 1.2 * (1 + alt * 0.08); ctx.scale(sc, sc);
  const ramp = e.landed && alt < 0.1 ? 1 : 0;
  if (ramp) { ctx.fillStyle = '#3a4430'; ctx.beginPath(); ctx.moveTo(-23, -5); ctx.lineTo(-31, -5.5); ctx.lineTo(-31, 5.5); ctx.lineTo(-23, 5); ctx.fill();   // the rear ramp, down
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.8; for (let x = -30; x < -23; x += 2) { ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x, 5); ctx.stroke(); } }
  for (const sg of [-1, 1]) gunTube(-14, 2, sg * 7.5, 5, '#323b2a', e.facing);   // side fuel sponsons
  ctx.fillStyle = '#4c5a3c'; ctx.beginPath(); ctx.roundRect(-24, -6, 48, 12, 5.5); ctx.fill();                                   // fuselage
  ctx.fillStyle = volume(e.facing, 12, 0, 0, 1.1); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.4; for (const sx of [-16, -4, 8]) { ctx.beginPath(); ctx.moveTo(sx, -5.6); ctx.lineTo(sx, 5.6); ctx.stroke(); }   // panel seams
  ctx.fillStyle = c.color; ctx.fillRect(-22, 3, 40, 2.2); ctx.fillStyle = c.dark; ctx.fillRect(-22, -5.2, 40, 1.4);              // its side's stripe
  ctx.fillStyle = '#3b4630'; ctx.beginPath(); ctx.roundRect(-26, -4, 10, 8, 2); ctx.fill();                                        // rear rotor pylon
  ctx.fillStyle = '#3b4630'; ctx.beginPath(); ctx.roundRect(11, -4.5, 9, 9, 2); ctx.fill();                                        // front rotor head
  const n = (e.cargo || []).length;
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < n ? '#8fe08f' : '#1f2a1a'; ctx.fillRect(-13 + i * 4.6, -2, 2.6, 2.6); }          // windows: green for each aboard
  ctx.save(); ctx.beginPath(); ctx.moveTo(19, -4.5); ctx.lineTo(25, -2.5); ctx.lineTo(25, 2.5); ctx.lineTo(19, 4.5); ctx.closePath(); ctx.clip(); glass(19, -4.5, 6, 9); ctx.restore();   // cockpit
  ctx.strokeStyle = '#2e3826'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(21.5, -3.8); ctx.lineTo(21.5, 3.8); ctx.moveTo(19, 0); ctx.lineTo(25, 0); ctx.stroke();   // its frames
  const spin = t * (flying ? 30 : e.order ? 6 : 0.5);   // two big rotors, turning opposite ways
  for (const [rx, dir] of [[15, 1], [-21, -1]]) {
    rotor(rx, 0, 19, 3, dir * spin + (dir < 0 ? 0.5 : 0), flying, 2.4);
  }
  ctx.restore();
}
// Helipad: a concrete pad with the big H, landing lights in your colour and a small control hut
function drawHelipad(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, t = animT(e);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(e.x - h + 5, e.y - h + 6, e.size, e.size);
  ctx.fillStyle = '#8d8f8a'; ctx.fillRect(e.x - h, e.y - h, e.size, e.size);
  ctx.strokeStyle = '#5f615c'; ctx.lineWidth = 1;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(e.x - h + k * e.size / 4, e.y - h); ctx.lineTo(e.x - h + k * e.size / 4, e.y + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(e.x - h, e.y - h + k * e.size / 4); ctx.lineTo(e.x + h, e.y - h + k * e.size / 4); ctx.stroke(); }
  ctx.strokeStyle = '#4b4d48'; ctx.lineWidth = 3; ctx.strokeRect(e.x - h + 1.5, e.y - h + 1.5, e.size - 3, e.size - 3);
  ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, h - 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f4f1e8'; const hw = 4, hh = 13, hs = 8;
  ctx.fillRect(e.x - hs - hw / 2, e.y - hh, hw, hh * 2); ctx.fillRect(e.x + hs - hw / 2, e.y - hh, hw, hh * 2); ctx.fillRect(e.x - hs, e.y - hw / 2, hs * 2, hw);
  // landing lights round the edge, chasing in your colour
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2, on = Math.floor(t * 4) % 8 === k;
    ctx.fillStyle = on ? c.light : c.dark; ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * (h - 4), e.y + Math.sin(a) * (h - 4), on ? 2.6 : 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // control hut and wind sock in the corner
  ctx.fillStyle = '#5b5e57'; ctx.fillRect(e.x + h - 15, e.y - h - 6, 16, 12);
  ctx.fillStyle = c.color; ctx.fillRect(e.x + h - 15, e.y - h - 6, 16, 4);
  ctx.fillStyle = '#9fd6ff'; ctx.fillRect(e.x + h - 12, e.y - h - 1, 10, 3);
  ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(e.x - h + 4, e.y - h + 4); ctx.lineTo(e.x - h + 4, e.y - h - 10); ctx.stroke();
  const flap = Math.sin(t * 3) * 0.25;
  ctx.save(); ctx.translate(e.x - h + 4, e.y - h - 9); ctx.rotate(flap); ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(10, -1); ctx.lineTo(10, 1); ctx.lineTo(0, 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(4, -1.5, 2, 3); ctx.restore();
}
// SAM site: a concrete ring with a turning launcher of four missiles that points at its target

function drawHQArt(e) {
  const c = TEAMS[e.team], t = performance.now() / 1000 + (e.id || 0) * 3.7;
  const R = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
  // pad
  R(6, 8, 140, 140, 'rgba(0,0,0,0.3)');
  R(-4, -4, 148, 148, '#7f7a6f'); groundPad(0, 0, 140, 140, '#a29d91');
  ctx.save(); ctx.beginPath(); ctx.rect(0, 133, 140, 7); ctx.clip();
  R(0, 133, 140, 7, '#e2b33a'); ctx.fillStyle = '#26231f';
  for (let k = -10; k < 150; k += 12) { ctx.beginPath(); ctx.moveTo(k, 140); ctx.lineTo(k + 6, 140); ctx.lineTo(k + 13, 133); ctx.lineTo(k + 7, 133); ctx.fill(); }
  ctx.restore();
  // helipad with landing lights chasing round it
  circ(22, 118, 15, '#5d5a54'); ctx.strokeStyle = '#f2efe6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(22, 118, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f2efe6'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('H', 22, 119);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, on = Math.floor(t * 8) % 8 === k; circ(22 + Math.cos(a) * 15, 118 + Math.sin(a) * 15, on ? 2 : 1.2, on ? '#ffe36b' : '#8a7d4a'); }
  // main building: angled corners
  poly([[22, 14], [130, 14], [134, 18], [134, 116], [14, 116], [14, 22]], 'rgba(0,0,0,0.35)');
  poly([[10, 92], [130, 92], [130, 110], [10, 110]], '#4f4b43');
  poly([[18, 8], [122, 8], [130, 16], [130, 94], [10, 94], [10, 16]], '#6f6a5f');
  poly([[20, 11], [120, 11], [127, 18], [127, 91], [13, 91], [13, 18]], '#837d71');
  ctx.save(); ctx.clip(); texFill('roof', 13, 11, 114, 80); ctx.restore();   // (the roof's grit, v6.17)
  poly([[18, 8], [122, 8], [126, 12], [14, 12]], c.color);
  poly([[10, 16], [18, 8], [18, 14], [16, 16], [16, 94], [10, 94]], c.dark); poly([[130, 16], [122, 8], [122, 14], [124, 16], [124, 94], [130, 94]], c.dark);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 10; i++) {
    const wx = 15 + i * 11 + (i >= 5 ? 14 : 0); if (wx > 122) continue;
    const flick = Math.sin(t * 0.7 + i * 2.3 + row * 5) > 0.75;
    if (flick) R(wx, 95 + row * 7, 7, 4, '#fff6c8'); else pane(wx, 95 + row * 7, 7, 4);
  }
  // entrance
  R(56, 110, 28, 8, '#b8b3a7'); R(58, 116, 24, 5, '#cbc6ba');
  R(60, 96, 20, 14, '#1f2a33'); R(62, 98, 7, 12, '#5f8fae'); R(71, 98, 7, 12, '#5f8fae');
  R(56, 92, 28, 4, c.color); R(56, 96, 28, 1.5, 'rgba(0,0,0,0.4)');
  // roof machinery: fans and steam vents
  for (const [ax, ay] of [[20, 20], [20, 44]]) {
    R(ax + 2, ay + 3, 22, 18, 'rgba(0,0,0,0.3)'); R(ax, ay, 22, 18, '#b4b0a6'); R(ax, ay + 15, 22, 3, '#8d897f');
    circ(ax + 11, ay + 8, 6.5, '#55524c');
    ctx.save(); ctx.translate(ax + 11, ay + 8); ctx.rotate(t * 6); ctx.strokeStyle = '#d6d2c8'; ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5.5, 0); ctx.stroke(); }
    ctx.restore();
  }
  R(20, 68, 22, 18, '#5b7f98'); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(20 + k * 5.5, 68); ctx.lineTo(20 + k * 5.5, 86); ctx.stroke(); }
  // command tower: two tiers, the upper one set back, with a control-room band that glows
  R(54, 22, 46, 54, 'rgba(0,0,0,0.4)');
  R(48, 62, 44, 10, '#58544b'); R(48, 16, 44, 48, '#948e82'); R(48, 16, 44, 4, c.light);
  const glow = 0.6 + 0.4 * Math.sin(t * 2);
  for (let i = 0; i < 6; i++) R(50 + i * 7, 64, 5, 6, `rgba(127,208,255,${0.55 + 0.45 * glow})`);
  R(58, 26, 30, 32, 'rgba(0,0,0,0.35)'); R(55, 50, 30, 6, '#6c675d'); R(55, 22, 30, 30, '#aaa498');
  if (styleOf(e)) drawCrest(styleOf(e), 70, 37, 34); else { emblemPlate(70, 37, 14, e.team); star(70, 37, 10, '#fff'); }   // (its faction's crest, v5.74)
  // steam puffs from a vent on the tower roof
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.6 + k / 3) % 1;
    ctx.fillStyle = `rgba(235,235,235,${0.45 * (1 - ph)})`; ctx.beginPath(); ctx.arc(88 + ph * 6, 20 - ph * 16, 2.5 + ph * 5, 0, Math.PI * 2); ctx.fill();
  }
  R(85, 19, 6, 5, '#5a564e');
  // radar with a green scan sweep
  const ra = t * 1.4;
  ctx.save(); ctx.translate(110, 30);
  const sweep = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
  sweep.addColorStop(0, 'rgba(120,255,140,0.35)'); sweep.addColorStop(1, 'rgba(120,255,140,0)');
  ctx.fillStyle = sweep; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 26, ra - 0.7, ra); ctx.closePath(); ctx.fill();
  circ(0, 0, 5, '#555'); ctx.rotate(ra);
  ctx.strokeStyle = '#ececec'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 0, 13, -0.95, 0.95); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, 0); ctx.stroke(); ctx.restore();
  // satellite dish that slowly tracks back and forth
  ctx.save(); ctx.translate(110, 66); ctx.rotate(-0.6 + 0.35 * Math.sin(t * 0.4));
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(3, 3, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4e7ea'; ctx.strokeStyle = '#8c9399'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8c9399'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9); ctx.stroke(); circ(0, -9, 1.8, c.color);
  ctx.restore();
  ctx.strokeStyle = '#cfcfcf'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(122, 86); ctx.lineTo(122, 50); ctx.stroke();
  ctx.lineWidth = 1; for (let k = 54; k < 86; k += 8) { ctx.beginPath(); ctx.moveTo(119, k); ctx.lineTo(125, k + 4); ctx.stroke(); }
  if (Math.floor(t * 2) % 2) circ(122, 49, 2.6, '#ff5a5a');
  // floodlight beams sweeping across the front
  for (const [fx, dir] of [[6, 1], [134, -1]]) {
    const a = -Math.PI / 2 + dir * (1.9 + 0.35 * Math.sin(t * 0.8 + fx));
    const beam = ctx.createRadialGradient(fx, 124, 2, fx, 124, 46);
    beam.addColorStop(0, 'rgba(255,246,200,0.38)'); beam.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(fx, 124); ctx.arc(fx, 124, 46, a - 0.22, a + 0.22); ctx.closePath(); ctx.fill();
    circ(fx, 124, 3, '#3a3833'); circ(fx, 124, 1.8, '#fff6c8');
  }
  ctx.fillStyle = '#b8a77a';
  for (const sx of [40, 88]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(sx + k * 6, 121, 3.5, 2.3, 0, 0, Math.PI * 2); ctx.fill(); }
  flag(4, 6, e.team);
  // the helicopter: parked, takes off, circles the HQ, lands (a 30 second loop)
  const cyc = t % 30, pad = [22, 118];
  if (cyc < 12) hqHeli(pad[0], pad[1], -0.4, 0, t);
  else if (cyc < 14) { const k = (cyc - 12) / 2; hqHeli(pad[0], pad[1], -0.4 - k * 1.2, k, t); }
  else if (cyc < 26) {
    const k = (cyc - 14) / 12, a = 2.2 - k * Math.PI * 2, rr = 70 + 18 * Math.sin(k * Math.PI);
    const hx = 70 + Math.cos(a) * rr, hy = 70 + Math.sin(a) * rr;
    const sx = 70 + Math.cos(2.2) * 70, sy = 70 + Math.sin(2.2) * 70, blend = Math.min(1, k * 6, (1 - k) * 6);
    hqHeli(pad[0] + (hx - pad[0]) * blend, pad[1] + (hy - pad[1]) * blend, a - Math.PI / 2, 1, t);
  } else if (cyc < 28) { const k = (cyc - 26) / 2; hqHeli(pad[0], pad[1], -0.4, 1 - k, t); }
  else hqHeli(pad[0], pad[1], -0.4, 0, t);
}

// an old ruined building: dusty and faded, cracked, scorched, with rubble round it and the jungle creeping over it
function drawRuin(e) {
  const h = e.size / 2, round = e.type === 'radar';
  let seed = e.id * 7919 % 2147483647 || 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.save();
  ctx.beginPath(); if (round) ctx.arc(e.x, e.y, h + 3, 0, Math.PI * 2); else ctx.rect(e.x - h - 3, e.y - h - 3, e.size + 6, e.size + 6); ctx.clip();
  ctx.fillStyle = 'rgba(70,64,52,0.45)'; ctx.fillRect(e.x - h - 4, e.y - h - 4, e.size + 8, e.size + 8);   // faded and grimy
  for (let i = 0; i < 2; i++) {   // scorch marks
    const sx = e.x + (rnd() - 0.5) * e.size * 0.7, sy = e.y + (rnd() - 0.5) * e.size * 0.7, sr = 9 + rnd() * 9;
    const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr); g.addColorStop(0, 'rgba(20,16,12,0.75)'); g.addColorStop(1, 'rgba(20,16,12,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(25,22,18,0.8)'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
  for (let i = 0; i < 4; i++) {   // cracks
    let x = e.x + (rnd() - 0.5) * e.size * 0.8, y = e.y + (rnd() - 0.5) * e.size * 0.8, a = rnd() * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) { a += (rnd() - 0.5) * 1.4; x += Math.cos(a) * (5 + rnd() * 6); y += Math.sin(a) * (5 + rnd() * 6); ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 9; i++) {   // rubble round the edges
    const a = rnd() * Math.PI * 2, d = h * (0.85 + rnd() * 0.35), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d, s = 2.5 + rnd() * 4;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - s / 2 + 1.5, y - s / 2 + 1.5, s, s);
    ctx.fillStyle = rnd() < 0.5 ? '#8a8476' : '#6d685d'; ctx.fillRect(x - s / 2, y - s / 2, s, s * 0.8);
  }
  for (let i = 0; i < 4; i++) {   // vines and leaves creeping in from the edges
    const a = rnd() * Math.PI * 2;
    let x = e.x + Math.cos(a) * h * 1.05, y = e.y + Math.sin(a) * h * 1.05, dir = a + Math.PI + (rnd() - 0.5);
    ctx.strokeStyle = '#2f5a22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y);
    const leaves = [];
    for (let k = 0; k < 5; k++) { dir += (rnd() - 0.5) * 1.2; x += Math.cos(dir) * 5; y += Math.sin(dir) * 5; ctx.lineTo(x, y); leaves.push([x, y]); }
    ctx.stroke();
    for (const [lx, ly] of leaves) { ctx.fillStyle = rnd() < 0.5 ? '#3f7a2c' : '#2c5e20'; ctx.beginPath(); ctx.arc(lx + (rnd() - 0.5) * 4, ly + (rnd() - 0.5) * 4, 2.2 + rnd() * 1.6, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawBarracksClassic(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h;
  groundPad(x0 - 3, y0 - 3, e.size + 6, e.size + 6, '#8f8a74', 'gravel');   // gravel yard
  // two curved-roof huts
  for (let i = 0; i < 2; i++) {
    const hy = y0 + 6 + i * 30, hw = e.size - 12, hh = 24;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0 + 10, hy + 5, hw, hh);
    const g = ctx.createLinearGradient(0, hy, 0, hy + hh);
    g.addColorStop(0, '#8c9a5b'); g.addColorStop(0.45, '#6d7a43'); g.addColorStop(1, '#3f4826');
    ctx.fillStyle = g; ctx.fillRect(x0 + 6, hy, hw, hh);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    for (let k = x0 + 14; k < x0 + 6 + hw; k += 8) { ctx.beginPath(); ctx.moveTo(k, hy); ctx.lineTo(k, hy + hh); ctx.stroke(); }
    ctx.fillStyle = c.color; ctx.fillRect(x0 + 6, hy, 5, hh); ctx.fillRect(x0 + 1 + hw, hy, 5, hh);   // team-coloured ends
  }
  // emblem: sergeant chevrons
  emblemPlate(e.x, e.y + 3, 12, e.team);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(e.x - 7, e.y + 1 + k * 5); ctx.lineTo(e.x, e.y - 4 + k * 5); ctx.lineTo(e.x + 7, e.y + 1 + k * 5); ctx.stroke(); }
  // front door + sandbags either side of it
  frontApron(e, 26);
  door(e, 16, 10);
  const sy = y0 + e.size + 3;
  ctx.fillStyle = '#c2ad7c'; ctx.strokeStyle = '#7d6c45'; ctx.lineWidth = 1;
  for (let k = x0; k < x0 + e.size; k += 9) {
    if (Math.abs(k + 4 - e.x) < 15) continue;   // gap for the door
    ctx.beginPath(); ctx.ellipse(k + 4, sy, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  flag(x0 + e.size - 4, y0 + 2, e.team);
  drawQueue(e);
}

function drawRefinery(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h, t = performance.now() / 1000;
  groundPad(x0 - 3, y0 - 3, e.size + 6, e.size + 6, '#8a857a');   // concrete
  // processing hall (right)
  block(x0 + 40, y0 + 6, e.size - 46, 40, '#857f70', '#55504a', 10);
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 40, y0 + 6, e.size - 46, 5);
  // chimney with smoke
  ctx.fillStyle = '#444'; ctx.fillRect(x0 + e.size - 16, y0 + 2, 8, 14);
  for (let k = 0; k < 3; k++) {
    const p = (t * 0.6 + k / 3) % 1;
    ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(x0 + e.size - 12 + p * 8, y0 - p * 22, 3 + p * 6, 0, Math.PI * 2); ctx.fill();
  }
  // two storage tanks (left)
  for (const [tx, ty] of [[x0 + 17, y0 + 16], [x0 + 17, y0 + 42]]) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(tx + 4, ty + 5, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8b3a6'; ctx.beginPath(); ctx.arc(tx, ty, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tx, ty, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(tx - 4, ty - 4, 3, 0, Math.PI * 2); ctx.fill();
  }
  // pipe from tanks to the hall
  ctx.strokeStyle = '#6a665d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0 + 29, y0 + 29); ctx.lineTo(x0 + 42, y0 + 29); ctx.stroke();
  // emblem: ore crystal
  emblemPlate(x0 + 59, y0 + 24, 11, e.team);
  ctx.fillStyle = '#f5dc72';
  ctx.beginPath(); ctx.moveTo(x0 + 59, y0 + 16); ctx.lineTo(x0 + 64, y0 + 24); ctx.lineTo(x0 + 59, y0 + 31); ctx.lineTo(x0 + 54, y0 + 24); ctx.fill();
  // unloading pad with hazard stripes
  const py = y0 + e.size - 26;
  ctx.fillStyle = '#5a564c'; ctx.fillRect(x0 + 4, py, e.size - 8, 22);
  ctx.save(); ctx.beginPath(); ctx.rect(x0 + 4, py, e.size - 8, 22); ctx.clip();
  ctx.strokeStyle = '#e6c34a'; ctx.lineWidth = 3;
  for (let k = -30; k < e.size; k += 10) { ctx.beginPath(); ctx.moveTo(x0 + k, py + 22); ctx.lineTo(x0 + k + 22, py); ctx.stroke(); }
  ctx.restore();
  // the bay itself: open at the front so trucks can drive in
  ctx.fillStyle = '#3d3a33'; ctx.fillRect(e.x - 20, py + 2, 40, 24);
  ctx.fillStyle = '#a39e92'; ctx.fillRect(e.x - 22, y0 + e.size, 44, 14);           // apron outside the bay
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(e.x - 22, y0 + e.size + 12, 44, 2);
  // arrows pointing into the bay (they light up while someone is unloading)
  const busy = e.dockedBy && byId(e.dockedBy);
  ctx.strokeStyle = busy ? '#ffd86b' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    const ay = y0 + e.size + 9 - k * 6;
    ctx.beginPath(); ctx.moveTo(e.x - 6, ay); ctx.lineTo(e.x, ay - 4); ctx.lineTo(e.x + 6, ay); ctx.stroke();
  }
  // little piles of ore beside the bay
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.moveTo(x0 + 8, py + 18); ctx.lineTo(x0 + 14, py + 9); ctx.lineTo(x0 + 20, py + 18); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0 + e.size - 20, py + 18); ctx.lineTo(x0 + e.size - 14, py + 9); ctx.lineTo(x0 + e.size - 8, py + 18); ctx.fill();
  drawQueue(e);
}





// ---------- Turret art (v5.64): Machine Gun, Cannon, Missile tower (stepped tiers with an antenna), Laser (spinning legs), and the SAM Site that hides underground ----------
// Each draws at the origin, about 44 across; the caller moves to the turret first.
const TURRET_ART = (() => {
  const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
  const ngon = (n, r, rot = 0) => Array.from({ length: n }, (_, i) => [Math.cos(rot + i / n * Math.PI * 2) * r, Math.sin(rot + i / n * Math.PI * 2) * r]);
  const shadow = (r, sq) => { ctx.fillStyle = 'rgba(0,0,0,0.33)'; if (sq) ctx.fillRect(-r + 4, -r + 5, r * 2, r * 2); else { ctx.beginPath(); ctx.arc(4, 5, r, 0, Math.PI * 2); ctx.fill(); } };
  const sandbags = (r, n) => { ctx.fillStyle = '#c2ad7c'; ctx.strokeStyle = '#7d6c45'; ctx.lineWidth = 1; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 5.5, 3.8, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } };
  const flash = (x, r) => { circ(x, 0, r, '#ffe9a0'); circ(x, 0, r * 0.5, '#fff'); };
  function mgA(c, a, fire) {   // sandbagged ring, twin-barrel gun on a round mount with a shield
    shadow(22); circ(0, 0, 21, '#6b5b3e'); sandbags(17, 12); circ(0, 0, 12, '#5d5a52');
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = '#262626'; ctx.fillRect(4, -4.5, 19, 2.6); ctx.fillRect(4, 1.9, 19, 2.6);   // twin barrels
    if (fire) { flash(25, 4); }
    ctx.fillStyle = '#3d3d3d'; ctx.fillRect(-4, -6, 11, 12);   // gun body
    poly([[6, -9], [9, -9], [9, 9], [6, 9]], '#4a4a44');        // gun shield
    circ(-3, 0, 6.5, c.dark); circ(-3, 0, 4.8, c.color); circ(-4.5, -1.5, 1.8, 'rgba(255,255,255,0.35)');
    ctx.restore();
  }
  function cnA(c, a, fire) {   // octagon concrete base, boxy armoured turret, long barrel
    shadow(23); poly(ngon(8, 23, Math.PI / 8), '#857f72'); poly(ngon(8, 19.5, Math.PI / 8), '#9f998b');
    for (let k = 0; k < 8; k++) { const [x, y] = ngon(8, 16, k / 8 * Math.PI * 2)[0]; circ(x, y, 1.3, '#6d675b'); }   // bolts
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(8, -3.2, 26, 6.4); ctx.fillStyle = '#1b1b1b'; ctx.fillRect(30, -4.4, 5, 8.8);   // barrel + muzzle brake
    if (fire) flash(37, 6.5);
    poly([[-12, -11], [9, -9], [12, 0], [9, 9], [-12, 11]], c.dark); poly([[-9, -8], [7, -6.5], [9, 0], [7, 6.5], [-9, 8]], c.color);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-7, -6, 6, 3); ctx.fillStyle = c.dark; ctx.fillRect(-5, -2, 6, 4);   // hatch
    ctx.restore();
  }
  function msHead(c, a, fire) {
    ctx.save(); ctx.rotate(a);
    for (const sd of [-1, 1]) {
      ctx.fillStyle = '#3a3c36'; ctx.fillRect(-8, sd * 7 - 5, 20, 10);
      for (let k = 0; k < 3; k++) { const yy = sd * 7 - 3.3 + k * 3.3; circ(12, yy, 1.5, fire && sd < 0 && k === 0 ? '#111' : '#c62828'); }
      ctx.fillStyle = c.color; ctx.fillRect(-8, sd * 7 - 5, 4, 10);
    }
    circ(0, 0, 7.5, c.dark); circ(1, 0, 5, c.color); ctx.fillStyle = '#cfe8ff'; ctx.fillRect(3, -2, 4, 4);
    ctx.restore();
  }
  function antenna(c, mx, my, sweep, blink, lean = 12) {
    ctx.strokeStyle = '#3a3c36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - lean / 2, my - lean); ctx.stroke();
    const tx = mx - lean / 2, ty = my - lean;
    ctx.strokeStyle = '#d9d9d2'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(tx - Math.cos(sweep) * 8, ty - Math.sin(sweep) * 8 * 0.6); ctx.lineTo(tx + Math.cos(sweep) * 8, ty + Math.sin(sweep) * 8 * 0.6); ctx.stroke();
    circ(tx, ty, 2, c.color); if (blink) { circ(tx, ty, 5, 'rgba(255,80,60,0.35)'); circ(tx, ty, 2, '#ff5040'); }
  }
  function tall2(c, a, fire, sweep, alert) {   // (alert 0..1: an enemy in sight - its lights glow red)
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(11, 10, 23, 18, 0.6, 0, Math.PI * 2); ctx.fill();
    const tiers = [[0, 22, '#77756d', '#8f8d84'], [-5, 16, '#6e6c65', '#86847b'], [-10, 11, '#66645d', '#7c7a72']];
    tiers.forEach(([dy, r, edge, top], i) => {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(1.5, dy + 2.5, r, 0, Math.PI * 2); ctx.fill();   // each tier casts onto the one below
      circ(0, dy, r, edge); circ(0, dy - 1.2, r - 2.2, top);
      if (i === 0) for (let k = 0; k < 12; k++) { const q = k / 12 * Math.PI * 2; if (alert) { circ(Math.cos(q) * 20, Math.sin(q) * 20, 3.2, `rgba(255,60,40,${0.3 * alert})`); circ(Math.cos(q) * 20, Math.sin(q) * 20, 1.5, '#ff4030'); } else circ(Math.cos(q) * 20, Math.sin(q) * 20, 1.1, '#5f5d56'); }
      if (i === 1) for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2; ctx.fillStyle = k % 2 ? '#f2c94c' : '#2a2a2a'; ctx.beginPath(); ctx.arc(0, dy - 1.2, r - 2.2, q, q + Math.PI / 8); ctx.arc(0, dy - 1.2, r - 4.2, q + Math.PI / 8, q, true); ctx.fill(); }
    });
    ctx.save(); ctx.translate(0, -12); ctx.scale(1.1, 1.1); msHead(c, a, fire); ctx.restore();
    antenna(c, -13, 13, alert ? sweep * 2.5 : sweep, !!alert, 18);
  }
  function lzE2(c, a, charge, spin, beam) {
    const glow = 0.25 + 0.75 * charge;
    circ(4, 5, 13, 'rgba(0,0,0,0.3)');
    for (let k = 0; k < 3; k++) { const q = spin + k * Math.PI * 2 / 3;
      ctx.save(); ctx.translate(4, 5); ctx.rotate(q); poly([[4, -5], [24, -3], [27, 0], [24, 3], [4, 5]], 'rgba(0,0,0,0.22)'); ctx.restore();   // leg shadow, offset like every other shadow
      ctx.save(); ctx.rotate(q);
      poly([[4, -5], [24, -3], [24, 3], [4, 5]], '#6a6e78'); ctx.fillStyle = '#80858f'; ctx.fillRect(6, -1, 16, 2);
      circ(23, 0, 4, '#555963'); circ(23, 0, 1.8, c.color);
      ctx.restore(); }
    if (charge > 0.3) {   // motion blur ring once the legs are spinning fast
      ctx.strokeStyle = `rgba(200,210,225,${0.5 * (charge - 0.3)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke(); }
    circ(0, 0, 11, '#4a4e57');
    ctx.save(); ctx.rotate(a);
    ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(120,230,255,${0.6 * glow})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    poly([[11, -4], [21, -2], [21, 2], [11, 4]], c.dark);
    const g = ctx.createRadialGradient(22, 0, 0, 22, 0, 3 + 6 * charge + 4 * beam); g.addColorStop(0, `rgba(235,255,255,${Math.min(1, glow + beam)})`); g.addColorStop(1, 'rgba(120,230,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(22, 0, 3 + 6 * charge + 4 * beam, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 8); g2.addColorStop(0, `rgba(240,255,255,${glow})`); g2.addColorStop(0.6, `rgba(120,230,255,${0.7 * glow})`); g2.addColorStop(1, 'rgba(60,140,200,0.4)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  }
  function samPop(c, a, e, fire) {
    const h = 22;
    circ(3, 4, h, 'rgba(0,0,0,0.25)');
    circ(0, 0, h, '#8f8f88');   // concrete collar, low and flat
    for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2 + Math.PI / 8; ctx.fillStyle = k % 2 ? '#f2c94c' : '#2a2a2a'; ctx.beginPath(); ctx.arc(0, 0, h - 1, q, q + Math.PI / 8); ctx.arc(0, 0, h - 4, q + Math.PI / 8, q, true); ctx.fill(); }
    circ(0, 0, h - 5, '#1b1c19');   // the shaft
    // two hatch doors sliding apart
    const open = Math.min(1, e * 1.6), r = h - 5;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
    for (const sd of [-1, 1]) { ctx.fillStyle = '#6f706a'; ctx.fillRect(sd < 0 ? -r - open * r : open * r, -r, r, r * 2); ctx.fillStyle = '#5c5d57'; ctx.fillRect(sd < 0 ? -2 - open * r : open * r, -r, 2, r * 2);
      ctx.fillStyle = c.color; ctx.fillRect(sd < 0 ? -r * 0.55 - open * r : r * 0.35 + open * r, -3, r * 0.2, 6); }
    ctx.restore();
    if (e > 0.35) {   // launcher rises out of the shaft (drawn bigger as it comes up)
      const up = (e - 0.35) / 0.65, k = 0.6 + 0.4 * up;
      ctx.save(); ctx.rotate(a); ctx.scale(k, k);
      circ(3 * up, 4 * up, 12, `rgba(0,0,0,${0.3 * up})`);
      ctx.fillStyle = c.dark; ctx.fillRect(-8, -10, 14, 20); ctx.fillStyle = c.color; ctx.fillRect(-6, -8, 4, 16);
      for (let m = 0; m < 4; m++) { const y = -7.5 + m * 5; if (fire && m === 0) continue;
        ctx.fillStyle = '#ecebe4'; ctx.fillRect(-3, y - 1.6, 17, 3.2); poly([[14, y - 1.6], [18, y], [14, y + 1.6]], '#c62828'); }
      ctx.restore();
    }
    circ(-h + 7, h - 7, 2.6, '#ddd');   // its radar keeps watch above ground
    ctx.strokeStyle = '#7dff7d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-h + 7, h - 7); ctx.lineTo(-h + 11, h - 9); ctx.stroke();
    if (fire) { ctx.strokeStyle = 'rgba(220,220,220,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 16 + Math.sin(a) * 7.5, Math.sin(a) * 16 - Math.cos(a) * 7.5); ctx.lineTo(Math.cos(a) * 32 + Math.sin(a) * 7.5, Math.sin(a) * 32 - Math.cos(a) * 7.5); ctx.stroke(); }
  }
  return { mg: mgA, cannon: cnA, missile: tall2, laser: lzE2, sam: samPop };
})();
function drawDefence(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], s = STATS[e.type], now = performance.now() / 1000;
  const a = e.aim !== undefined ? e.aim : (e.team === 0 ? -Math.PI / 2 : Math.PI / 2);
  const justFired = e.fired !== undefined && game.time - e.fired < 0.3;
  ctx.save(); ctx.translate(e.x, e.y);
  if (e.type === 'mg') TURRET_ART.mg(c, a, e.cooldown > s.cooldown - 0.07);
  else if (e.type === 'cannon') TURRET_ART.cannon(c, a, e.cooldown > s.cooldown - 0.1);
  else if (e.type === 'missile') {
    TURRET_ART.missile(c, a, justFired, now * 2.2 + e.id, e.spotted ? 0.65 + 0.35 * Math.sin(now * 9) : 0);
    const h = s.size / 2;   // the motion sensor (v5.76): a short mast on the front corner with a blinking green eye and a small spinning vane
    ctx.fillStyle = '#3a3f44'; ctx.fillRect(h - 9, -h + 4, 3, 7);
    ctx.fillStyle = (now * 2 + e.id) % 1 < 0.5 ? '#7dff7d' : '#2f6f3a'; ctx.beginPath(); ctx.arc(h - 7.5, -h + 4, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9ced3'; ctx.lineWidth = 1.2; const va = now * 5 + e.id; ctx.beginPath(); ctx.moveTo(h - 7.5 - Math.cos(va) * 4, -h + 4 - Math.sin(va) * 1.5); ctx.lineTo(h - 7.5 + Math.cos(va) * 4, -h + 4 + Math.sin(va) * 1.5); ctx.stroke();
    if (e.pulse !== undefined && game.time - e.pulse < 1.2) { const k = (game.time - e.pulse) / 1.2; ctx.strokeStyle = `rgba(125,255,125,${0.6 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 20 + k * (s.range - 20), 0, Math.PI * 2); ctx.stroke(); }
  }   // (red lights only while it has an enemy in sight, v5.65)
  else if (e.type === 'laser') TURRET_ART.laser(c, a, e.spotted ? Math.max(0, Math.min(1, 1 - e.cooldown / s.cooldown)) : 0, e.spin || 0, justFired ? 1 - (game.time - e.fired) / 0.3 : 0);
  else if (e.type === 'sam') TURRET_ART.sam(c, a, e.up || 0, e.fired !== undefined && game.time - e.fired < 0.25);
  ctx.restore();
}

// wall pieces join up with neighbouring walls/gates of the same side
// Walls and gates (v6.17): poured-concrete barriers. Each piece is a short slab with its face showing on the side away from
// the viewer, a gritty top lit along its sunny edge and shaded along the other, and joints between the castings; the posts
// stand a little taller, with a team-coloured lamp cap. Their sun shadows follow these shapes (wallLinks, drawCastShadows).
function wallLinks(e) {   // the directions this wall piece joins its neighbours in (walls or gates of its side)
  const c0 = Math.floor(e.x / TC), r0 = Math.floor(e.y / TC), out = [];
  const linked = (dc, dr) => {
    const c = c0 + dc, r = r0 + dr;
    if (c < 0 || r < 0 || c >= TCOLS || r >= TROWS) return false;
    const i = r * TCOLS + c; return wallKind[i] && wallTeam[i] === e.team;
  };
  for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]]) {
    if (!linked(dc, dr)) continue;
    if (dc && dr && (linked(dc, 0) || linked(0, dr))) continue;   // diagonal only when there's no straight link
    out.push([dc, dr]);
  }
  return out;
}
const WALL_T = 6, WALL_FACE = 4, POST_H = 8;   // half the wall's thickness, how much of its face shows, half the post
// one concrete slab, drawn in a frame turned by a (its long side along x), from x0 to x1, half as thick as t
function wallSlab(x0, x1, t, a, top) {
  const len = x1 - x0;
  ctx.fillStyle = top; ctx.fillRect(x0, -t, len, 2 * t);
  texFill('roof', x0, -t, len, 2 * t);
  // which long side faces the sun (it's in the north-west): the -y side's outward normal is (sin a, -cos a)
  const lit = (Math.cos(a) - Math.sin(a)) * Math.SQRT1_2;   // >0: the -y side is lit
  const sl = lit > 0 ? -t : t - 1.6, sd = lit > 0 ? t - 1.6 : -t, w = Math.abs(lit);
  ctx.fillStyle = `rgba(255,252,235,${0.18 + 0.32 * w})`; ctx.fillRect(x0, sl, len, 1.6);
  ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.3 * w})`; ctx.fillRect(x0, sd, len, 1.6);
  for (let k = x0 + 7; k < x1 - 1; k += 7.5) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(k, -t, 0.9, 2 * t); ctx.fillStyle = 'rgba(255,252,235,0.2)'; ctx.fillRect(k + 0.9, -t, 0.6, 2 * t); }   // joints between castings
}
function drawWall(e) {
  const links = wallLinks(e), segs = links.map(([dc, dr]) => [Math.atan2(dr, dc), Math.hypot(dc, dr) * (TC / 2 + 1)]);   // (a pixel past halfway, so the halves meet)
  // the faces first (the parts of the walls you see below their tops), then the tops
  ctx.fillStyle = '#5f5b53';
  for (const [a, len] of segs) { ctx.save(); ctx.translate(e.x, e.y + WALL_FACE); ctx.rotate(a); ctx.fillRect(0, -WALL_T, len, 2 * WALL_T); ctx.restore(); }
  ctx.fillRect(e.x - POST_H, e.y - POST_H + WALL_FACE + 1.5, POST_H * 2, POST_H * 2);
  let fg = wallGrads.face; if (!fg) { fg = wallGrads.face = ctx.createLinearGradient(0, 0, 0, WALL_FACE + 1.5); fg.addColorStop(0, 'rgba(255,250,230,0.08)'); fg.addColorStop(1, 'rgba(0,0,0,0.35)'); }
  ctx.save(); ctx.translate(e.x - POST_H, e.y + POST_H); ctx.fillStyle = fg; ctx.fillRect(0, 0, POST_H * 2, WALL_FACE + 1.5); ctx.restore();
  for (const [a, len] of segs) { ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a); wallSlab(POST_H - 1, len, WALL_T, a, '#a8a397'); ctx.restore(); }
  // the post: a taller block with a bevelled top and the lamp cap
  const P = POST_H, x = e.x - P, y = e.y - P;
  ctx.fillStyle = '#b4afa3'; ctx.fillRect(x, y, 2 * P, 2 * P); texFill('roof', x, y, 2 * P, 2 * P);
  ctx.fillStyle = 'rgba(255,252,235,0.45)'; ctx.fillRect(x, y, 2 * P, 1.6); ctx.fillRect(x, y, 1.6, 2 * P);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y + 2 * P - 1.6, 2 * P, 1.6); ctx.fillRect(x + 2 * P - 1.6, y, 1.6, 2 * P);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(e.x - 3.2, e.y - 2.4, 6.4, 6.4);   // the cap's own little shadow
  ctx.fillStyle = TEAMS[e.team].dark; ctx.fillRect(e.x - 3.5, e.y - 3.5, 7, 7);
  ctx.fillStyle = TEAMS[e.team].color; ctx.fillRect(e.x - 2.6, e.y - 2.6, 5.2, 5.2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(e.x - 2.6, e.y - 2.6, 5.2, 1.2); ctx.fillRect(e.x - 2.6, e.y - 2.6, 1.2, 5.2);
}
const wallGrads = {};

function drawGate(e) {
  const c = TEAMS[e.team];
  // opens only while one of its own units is on the move right by it (going through), not for guards standing next to it
  const near = game.ents.some(u => u.team === e.team && isUnit(u) && game.time - (u.movedAt || -9) < 0.3 &&
    Math.abs(u.x - e.x) < (e.vertical ? 40 : GATE_HALF + 20) && Math.abs(u.y - e.y) < (e.vertical ? GATE_HALF + 20 : 40));
  e.openK = Math.max(0, Math.min(1, (e.openK || 0) + (near ? 0.08 : -0.05)));
  const k = e.openK, L = GATE_HALF, T = TC / 2, V = e.vertical;   // half-length along the wall, half-thickness
  // in the gate's own frame (turned a quarter for a vertical gate) the sun and "down the screen" point different ways
  const fx = V ? WALL_FACE : 0, fy = V ? 0 : WALL_FACE;            // where a face shows (south, on the screen)
  const bevel = (x, y, w, h, b = 1.5) => {                          // light on the sunny edges, shade on the others
    const lx = -1, ly = V ? 1 : -1;   // (the sunny sides in this frame: the sun is north-west on the screen)
    ctx.fillStyle = 'rgba(255,252,235,0.42)'; ctx.fillRect(lx < 0 ? x : x + w - b, y, b, h); ctx.fillRect(x, ly < 0 ? y : y + h - b, w, b);
    ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(lx < 0 ? x + w - b : x, y, b, h); ctx.fillRect(x, ly < 0 ? y + h - b : y, w, b);
  };
  ctx.save(); ctx.translate(e.x, e.y); if (V) ctx.rotate(Math.PI / 2);
  // the sill: a concrete threshold with the steel track the doors run in
  ctx.fillStyle = '#868175'; ctx.fillRect(-L, -6, L * 2, 12); texFill('concrete', -L, -6, L * 2, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-L, -6, L * 2, 1.2); ctx.fillRect(-L, 4.8, L * 2, 1.2);
  ctx.fillStyle = '#2f2d29'; ctx.fillRect(-L, -1.2, L * 2, 2.4); ctx.fillStyle = 'rgba(220,220,210,0.5)'; ctx.fillRect(-L, -1.2, L * 2, 0.6);   // rail, polished on top
  // two sliding doors of ribbed steel, cross-braced, hazard stripes where they meet; they slide into the posts
  const P = 7, span = L - P;
  ctx.save(); ctx.beginPath(); ctx.rect(-L + P, -T - 6, (L - P) * 2, T * 2 + 12); ctx.clip();
  for (const side of [-1, 1]) {
    const left = side < 0 ? -span - span * k : span * k;
    ctx.fillStyle = 'rgba(10,16,6,0.3)'; ctx.fillRect(left + fx * 0.8, -6 + fy * 0.8, span, 12);   // the door's shadow on the sill
    ctx.fillStyle = '#4c4943'; ctx.fillRect(left + fx * 0.5, -6 + fy * 0.5, span, 12);               // its edge, seen below it
    ctx.fillStyle = '#8f8a7e'; ctx.fillRect(left, -6, span, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; for (let r = left + 3; r < left + span - 1; r += 3) ctx.fillRect(r, -6, 1, 12);   // ribs
    ctx.fillStyle = 'rgba(255,255,245,0.12)'; for (let r = left + 4; r < left + span - 1; r += 3) ctx.fillRect(r, -6, 0.7, 12);
    ctx.strokeStyle = '#55524a'; ctx.lineWidth = 1.4; ctx.strokeRect(left + 0.7, -5.3, span - 1.4, 10.6);
    ctx.beginPath(); ctx.moveTo(left + 2, -4); ctx.lineTo(left + span - 2, 4); ctx.moveTo(left + 2, 4); ctx.lineTo(left + span - 2, -4); ctx.stroke();   // cross bracing
    ctx.fillStyle = c.dark; ctx.fillRect(left + 2, -1.6, span - 4, 3.2); ctx.fillStyle = c.color; ctx.fillRect(left + 2, -1.2, span - 4, 2.2);   // team stripe
    const edge = side < 0 ? left + span - 4 : left;
    for (let j = 0; j < 4; j++) { ctx.fillStyle = j % 2 ? '#1e1e1e' : '#f2c230'; ctx.fillRect(edge, -6 + j * 3, 4, 3); }
    texFill('roof', left, -6, span, 12);   // (wear)
    bevel(left, -6, span, 12, 1.1);
  }
  ctx.restore();
  // heavy concrete posts with a steel cap and a signal lamp (red = shut, green = opening)
  for (const side of [-1, 1]) {
    const px = side < 0 ? -L : L - P, PH = 9;
    ctx.fillStyle = '#5f5b53'; ctx.fillRect(px + fx * 1.4, -PH + fy * 1.4, P, PH * 2);   // its face
    ctx.fillStyle = '#b4afa3'; ctx.fillRect(px, -PH, P, PH * 2); texFill('roof', px, -PH, P, PH * 2);
    bevel(px, -PH, P, PH * 2);
    ctx.fillStyle = c.dark; ctx.fillRect(px + 1, -PH + 1, P - 2, 3.2); ctx.fillStyle = c.color; ctx.fillRect(px + 1, -PH + 1, P - 2, 2.2);
    const on = k > 0.05, ly = PH - 5;
    ctx.fillStyle = '#26241f'; ctx.beginPath(); ctx.arc(px + P / 2, ly, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = on ? '#5dff7a' : '#ff5a5a'; ctx.beginPath(); ctx.arc(px + P / 2, ly, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(px + P / 2 - 0.9, ly - 1, 0.8, 0.8);
    ctx.fillStyle = on ? 'rgba(93,255,122,0.22)' : 'rgba(255,90,90,0.22)'; ctx.beginPath(); ctx.arc(px + P / 2, ly, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Radar: everything round. A circular concrete pad, a round control building with a band in the team colour,
// and on top a pedestal carrying a wide dish that sweeps slowly round
function drawRadar(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], R = e.size / 2, t = animT(e), x = e.x, y = e.y;
  // round pad with a darker kerb and spokes in the concrete
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(x + 4, y + 5, R + 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d786c'; ctx.beginPath(); ctx.arc(x, y, R + 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#958f82'; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62); ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.stroke(); }
  // round control building: a short drum, its wall showing at the front, a team-coloured band, small lit windows
  const B = R * 0.62;
  ctx.fillStyle = '#4c4840'; ctx.beginPath(); ctx.ellipse(x, y + 5, B, B, 0, 0, Math.PI); ctx.fill();               // front wall
  for (const a of [0.55, 1.25, 1.95, 2.6]) pane(x + Math.cos(a) * B * 0.86 - 2, y + 4 + Math.sin(a) * B * 0.86, 4, 3);
  ctx.fillStyle = '#7b766a'; ctx.beginPath(); ctx.arc(x, y, B, 0, Math.PI * 2); ctx.fill();                          // roof
  ctx.strokeStyle = c.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, B - 1.5, 0, Math.PI * 2); ctx.stroke(); // team band
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(x - B * 0.3, y - B * 0.3, B * 0.45, 0, Math.PI * 2); ctx.fill();
  // pedestal
  ctx.fillStyle = '#5c5a55'; ctx.beginPath(); ctx.arc(x, y, B * 0.38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6f6c66'; ctx.beginPath(); ctx.arc(x, y - 1, B * 0.28, 0, Math.PI * 2); ctx.fill();
  // the dish: a wide round reflector seen at a tilt, with ribs and a feed on struts, sweeping round
  ctx.save(); ctx.translate(x, y - 3); ctx.rotate(t * 0.9);
  const D = R * 0.78;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(4, 6, D, D * 0.62, 0, 0, Math.PI * 2); ctx.fill();   // its shadow
  const gr = ctx.createRadialGradient(-D * 0.25, -D * 0.2, 2, 0, 0, D);
  gr.addColorStop(0, '#f4f6f7'); gr.addColorStop(0.7, '#cfd5d9'); gr.addColorStop(1, '#a9b1b7');
  ctx.fillStyle = gr; ctx.strokeStyle = '#7f878d'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 0, D, D * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(110,120,128,0.55)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 0, D * 0.62, D * 0.38, 0, 0, Math.PI * 2); ctx.stroke();                            // inner ring
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * D, Math.sin(a) * D * 0.62); ctx.stroke(); }   // ribs
  ctx.strokeStyle = '#6c7378'; ctx.lineWidth = 1.2;
  for (const a of [0.5, 2.6, 4.7]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * D * 0.8, Math.sin(a) * D * 0.5); ctx.lineTo(D * 0.15, -D * 0.25); ctx.stroke(); }   // feed struts
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(D * 0.15, -D * 0.25, 3, 0, Math.PI * 2); ctx.fill();               // feed horn
  ctx.restore();
  if (Math.floor(t * 1.5) % 2) { ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(x + R * 0.72, y - R * 0.72, 2.4, 0, Math.PI * 2); ctx.fill(); }   // beacon
  flag(x - R * 0.72, y - R * 0.62, e.team);
}

// Nuclear Reactor (v5.67): a big round containment dome beside a tall cooling tower letting off steam, on a fenced pad;
// the core glows through a window in the dome, pulsing, with warning stripes and the team colour round the dome.
function drawReactor(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h, t = animT(e), S = e.size;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0 + 2, y0 + 5, S + 4, S + 2);
  groundPad(x0 - 3, y0 - 3, S + 6, S + 6, '#8d887c');   // pad
  // hazard stripes along the front edge
  for (let k = 0; k < S + 6; k += 10) { ctx.fillStyle = (k / 10) % 2 ? '#2a2a2a' : '#f2c94c'; ctx.fillRect(x0 - 3 + k, y0 + S - 2, 10, 5); }
  // turbine hall along the bottom, with lit windows
  block(x0 + 4, y0 + S - 26, S - 8, 22, '#7b766a', '#4c4840', 8);
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 4, y0 + S - 26, S - 8, 3);
  ctx.fillStyle = `rgba(255,214,110,${0.75 + 0.25 * Math.sin(t * 3)})`; for (let k = 0; k < 5; k++) ctx.fillRect(x0 + 10 + k * 14, y0 + S - 9, 6, 3);
  // cooling tower (right): a tall waisted tower seen from above, steam pouring out
  const tx = x0 + S - 22, ty = y0 + 22;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(tx + 5, ty + 6, 19, 0, Math.PI * 2); ctx.fill();
  let g = ctx.createRadialGradient(tx - 6, ty - 6, 3, tx, ty, 19); g.addColorStop(0, '#ece8de'); g.addColorStop(1, '#a29d91');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = c.color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tx, ty, 15.5, 0, Math.PI * 2); ctx.stroke();
  g = ctx.createRadialGradient(tx, ty, 1, tx, ty, 12); g.addColorStop(0, '#26241f'); g.addColorStop(1, '#5d594f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 12, 0, Math.PI * 2); ctx.fill();
  for (let k = 0; k < 4; k++) {   // steam
    const p = (t * 0.4 + k / 4 + e.id * 0.17) % 1;
    ctx.fillStyle = `rgba(245,245,245,${0.6 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(tx + Math.sin(p * 3 + k) * 4 + p * 8, ty - 4 - p * 34, 6 + p * 12, 0, Math.PI * 2); ctx.fill();
  }
  // containment dome (left): a big shaded dome with a ring of team colour and a glowing window onto the core
  const dx = x0 + 28, dy = y0 + 30, R = 23;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(dx + 5, dy + 6, R + 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d5a52'; ctx.beginPath(); ctx.arc(dx, dy, R + 2, 0, Math.PI * 2); ctx.fill();
  g = ctx.createRadialGradient(dx - 8, dy - 9, 3, dx, dy, R); g.addColorStop(0, '#f1efe8'); g.addColorStop(0.6, '#c9c5ba'); g.addColorStop(1, '#8f8a7e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = c.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dx, dy, R - 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(dx, dy, R * 0.55, 0, Math.PI * 2); ctx.stroke();
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.6);
  g = ctx.createRadialGradient(dx + 6, dy + 8, 0, dx + 6, dy + 8, 11); g.addColorStop(0, `rgba(190,255,230,${0.95})`); g.addColorStop(0.5, `rgba(80,240,190,${0.6 + 0.3 * pulse})`); g.addColorStop(1, 'rgba(40,200,160,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx + 6, dy + 8, 11, 0, Math.PI * 2); ctx.fill();
  // the radiation trefoil on the dome
  emblemPlate(dx - 6, dy - 6, 8, e.team);
  ctx.fillStyle = '#f2c94c';
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 3; ctx.beginPath(); ctx.moveTo(dx - 6, dy - 6); ctx.arc(dx - 6, dy - 6, 6, a - 0.5, a + 0.5); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = TEAMS[e.team].dark; ctx.beginPath(); ctx.arc(dx - 6, dy - 6, 1.8, 0, Math.PI * 2); ctx.fill();
  // pipe from the dome to the tower
  ctx.strokeStyle = '#6a665d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(dx + R - 2, dy - 4); ctx.lineTo(tx - 17, ty + 2); ctx.stroke();
  flag(x0 + 6, y0 + 8, e.team);
}

// Satellite Radar (v5.67): a raised octagonal platform ringed with antenna masts whose lights chase round it, a great
// gold-rimmed dish on a turntable that slowly tracks the sky with a glowing core, energy rings pulsing up out of it, and a
// small satellite with solar wings circling high above, linked to the dish by a flickering beam.
function drawSatellite(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, S = e.size, x = e.x, y = e.y, t = animT(e);
  const oct = (r, dy = 0) => { ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; ctx.lineTo(x + Math.cos(a) * r, y + dy + Math.sin(a) * r); } ctx.closePath(); };
  // shadow, then a two-step octagonal platform with a team-coloured trim
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; oct(h + 4, 6); ctx.fill();
  ctx.fillStyle = '#6f6b63'; oct(h + 3, 3); ctx.fill();               // the platform's side
  ctx.fillStyle = '#9a958a'; oct(h + 2); ctx.fill();                  // top
  ctx.strokeStyle = c.color; ctx.lineWidth = 2.5; oct(h - 2); ctx.stroke();
  ctx.fillStyle = '#7e796f'; oct(h - 8); ctx.fill();
  // glowing floor lines spiralling into the middle
  ctx.strokeStyle = `rgba(120,220,255,${0.25 + 0.15 * Math.sin(t * 2)})`; ctx.lineWidth = 1.2;
  for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (h - 9), y + Math.sin(a) * (h - 9)); ctx.lineTo(x + Math.cos(a + 0.5) * 14, y + Math.sin(a + 0.5) * 14); ctx.stroke(); }
  // eight antenna masts round the edge, their lights chasing round
  for (let k = 0; k < 8; k++) {
    const a = Math.PI / 8 + k * Math.PI / 4, mx = x + Math.cos(a) * (h - 3), my = y + Math.sin(a) * (h - 3);
    ctx.strokeStyle = '#4e4c47'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, my - 11); ctx.stroke();
    ctx.strokeStyle = '#8a8f94'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx - 3, my - 8); ctx.lineTo(mx + 3, my - 8); ctx.stroke();
    const on = Math.max(0, Math.cos(a - t * 3)) ** 6;   // a light that runs round the ring
    ctx.fillStyle = `rgba(255,${120 + 100 * on},${80 + 60 * on},${0.35 + 0.65 * on})`; ctx.beginPath(); ctx.arc(mx, my - 12, 1.8 + 1.6 * on, 0, Math.PI * 2); ctx.fill();
    if (on > 0.3) { ctx.fillStyle = `rgba(255,190,120,${0.25 * on})`; ctx.beginPath(); ctx.arc(mx, my - 12, 6 * on, 0, Math.PI * 2); ctx.fill(); }
  }
  // turntable and yoke
  ctx.fillStyle = '#4b4945'; ctx.beginPath(); ctx.arc(x, y + 2, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a54a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 2, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5d5b56'; ctx.fillRect(x - 4, y - 14, 8, 16);
  // the great dish: tilted to the sky, slowly tracking, gold rim, glowing core
  const look = t * 0.35, tilt = Math.sin(t * 0.5) * 0.18, D = S * 0.43;
  ctx.save(); ctx.translate(x, y - 14); ctx.rotate(Math.sin(look) * 0.6);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(7, 18, D, D * 0.45, 0, 0, Math.PI * 2); ctx.fill();   // its shadow on the platform
  const sq = 0.62 + tilt;
  const g = ctx.createRadialGradient(-D * 0.35, -D * 0.3 * sq, 2, 0, 0, D);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#dfe5ea'); g.addColorStop(1, '#9ea8b0');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, D, D * sq, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(100,112,122,0.45)'; ctx.lineWidth = 1;
  for (const k of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.ellipse(0, 0, D * k, D * sq * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * D * 0.18, Math.sin(a) * D * sq * 0.18); ctx.lineTo(Math.cos(a) * D, Math.sin(a) * D * sq); ctx.stroke(); }
  // a glint sweeping across the dish
  const gl = ((t * 0.4) % 1.6) - 0.3;
  if (gl > -0.2 && gl < 1.2) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, D, D * sq, 0, 0, Math.PI * 2); ctx.clip();
    const lg = ctx.createLinearGradient(-D + gl * 2 * D - 12, 0, -D + gl * 2 * D + 12, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.7)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg; ctx.fillRect(-D, -D, 2 * D, 2 * D); ctx.restore(); }
  ctx.strokeStyle = '#d8b04a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, 0, D, D * sq, 0, 0, Math.PI * 2); ctx.stroke();      // gold rim
  ctx.strokeStyle = c.color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, D - 3.5, D * sq - 3.5, 0, 0, Math.PI * 2); ctx.stroke();
  // feed arms up to a glowing emitter
  const fx = 0, fy = -D * 0.42;
  ctx.strokeStyle = '#6c7378'; ctx.lineWidth = 1.6;
  for (const a of [0.5, 2.64, 4.71]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * D * 0.9, Math.sin(a) * D * sq * 0.9); ctx.lineTo(fx, fy); ctx.stroke(); }
  const pulse = 0.6 + 0.4 * Math.sin(t * 5);
  const eg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 9 + 3 * pulse); eg.addColorStop(0, '#ffffff'); eg.addColorStop(0.35, `rgba(140,235,255,${0.9})`); eg.addColorStop(1, 'rgba(60,170,255,0)');
  ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(fx, fy, 9 + 3 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // energy rings rising from the emitter
  const ex = x + Math.sin(Math.sin(look) * 0.6) * D * 0.42, ey = y - 14 - D * 0.42;
  for (let k = 0; k < 3; k++) {
    const p = (t * 0.6 + k / 3) % 1;
    ctx.strokeStyle = `rgba(140,230,255,${0.6 * (1 - p)})`; ctx.lineWidth = 2 - p;
    ctx.beginPath(); ctx.ellipse(ex, ey - p * 46, 5 + p * 18, 2 + p * 7, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // the satellite: circling high above, solar wings catching the light, linked to the dish by a flickering beam
  const oa = t * 0.45 + e.id, sx = x + Math.cos(oa) * 34, sy = y - 78 + Math.sin(oa) * 12;
  ctx.strokeStyle = `rgba(140,230,255,${0.18 + 0.22 * Math.abs(Math.sin(t * 7))})`; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.lineDashOffset = -t * 30;
  ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(sx, sy); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(sx + 30, sy + 92, 10, 4, 0, 0, Math.PI * 2); ctx.fill();   // its far-off shadow
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 0.8) * 0.25);
  for (const side of [-1, 1]) {   // solar wings
    ctx.fillStyle = '#23407a'; ctx.fillRect(side > 0 ? 6 : -20, -4, 14, 8);
    ctx.strokeStyle = '#7fa6e8'; ctx.lineWidth = 0.6; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo((side > 0 ? 6 : -20) + k * 3.5, -4); ctx.lineTo((side > 0 ? 6 : -20) + k * 3.5, 4); ctx.stroke(); }
    ctx.fillStyle = `rgba(255,255,255,${0.35 * Math.max(0, Math.sin(t * 2 + side))})`; ctx.fillRect(side > 0 ? 6 : -20, -4, 14, 3);
  }
  ctx.fillStyle = '#d6d0c2'; ctx.fillRect(-5, -5, 10, 10);
  ctx.fillStyle = '#c9a54a'; ctx.fillRect(-5, -5, 10, 2.5);
  ctx.fillStyle = c.color; ctx.fillRect(-2, -2, 4, 4);
  ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, 9); ctx.stroke();
  if (Math.floor(t * 2) % 2) { ctx.fillStyle = '#ff6a5a'; ctx.beginPath(); ctx.arc(0, -7, 1.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  flag(x + h - 12, y + h, e.team);
}

// Medbay: a round landing pad with a big cross. It glows green, on and off, while it is healing someone.
function drawMedbay(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], R = e.size / 2, x = e.x, y = e.y, t = performance.now() / 1000;
  const circ = (rr, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); };
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(x + 3, y + 4, R + 2, 0, Math.PI * 2); ctx.fill();
  circ(R + 2, '#6f6b62');                       // kerb
  circ(R, '#a7a296');                           // concrete ring
  ctx.strokeStyle = c.color; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, R - 5, 0, Math.PI * 2); ctx.stroke();   // team ring
  circ(R - 9, '#d9e6df');                       // the pad itself
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (R - 22), y + Math.sin(a) * (R - 22)); ctx.lineTo(x + Math.cos(a) * (R - 9), y + Math.sin(a) * (R - 9)); ctx.stroke(); }
  const on = e.healing > 0, pulse = on ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
  // big cross in the middle, brighter while it heals
  const cw = 9, cl = 24;
  ctx.fillStyle = on ? `rgb(${60 + 60 * pulse},${200 + 55 * pulse},${90 + 60 * pulse})` : '#3f9a5a';
  ctx.beginPath();
  for (const [px, py] of [[-cw, -cl], [cw, -cl], [cw, -cw], [cl, -cw], [cl, cw], [cw, cw], [cw, cl], [-cw, cl], [-cw, cw], [-cl, cw], [-cl, -cw], [-cw, -cw]]) ctx.lineTo(x + px, y + py);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
  // lamps round the rim: dim when idle, green and pulsing while healing
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8, lx = x + Math.cos(a) * (R - 1.5), ly = y + Math.sin(a) * (R - 1.5);
    ctx.fillStyle = on ? `rgba(120,255,150,${0.55 + 0.45 * pulse})` : '#5c6f60'; ctx.beginPath(); ctx.arc(lx, ly, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  if (on) {   // the green glow, on and off
    const g = ctx.createRadialGradient(x, y, R * 0.2, x, y, R + 14);
    g.addColorStop(0, `rgba(110,255,140,${0.10 + 0.30 * pulse})`); g.addColorStop(0.75, `rgba(110,255,140,${0.08 + 0.22 * pulse})`); g.addColorStop(1, 'rgba(110,255,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R + 14, 0, Math.PI * 2); ctx.fill();
  }
  flag(x - R * 0.72, y - R * 0.6, e.team);
}

function drawPower(e) {
  if (!e.built) return drawConstruction(e);
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h, t = animT(e);
  // concrete pad with panel lines
  groundPad(x0 - 3, y0 - 3, e.size + 6, e.size + 6, '#8f8a7e');
  // generator hall: lit roof with vents, darker front wall with glowing windows and a door
  block(x0 + 3, y0 + 28, e.size - 6, e.size - 31, '#7b766a', '#4c4840', 9);
  ctx.fillStyle = c.color; ctx.fillRect(x0 + 3, y0 + 28, e.size - 6, 3);
  ctx.fillStyle = '#5b574e';
  for (let k = 0; k < 3; k++) ctx.fillRect(x0 + 8 + k * 8, y0 + 34, 5, 3);       // roof vents
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(x0 + 4, y0 + 40); ctx.lineTo(x0 + e.size - 4, y0 + 40); ctx.stroke();
  const glow = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255,214,110,${glow})`;
  for (const wx of [x0 + 7, x0 + 15, x0 + e.size - 20]) ctx.fillRect(wx, y0 + e.size - 9, 5, 3);
  ctx.fillStyle = '#2a2824'; ctx.fillRect(e.x - 4, y0 + e.size - 10, 8, 7);
  // transformer yard (right): box, insulators and the odd spark
  const tx = x0 + e.size - 17, ty = y0 + 33;
  ctx.fillStyle = '#4f5a52'; ctx.fillRect(tx, ty, 12, 10);
  ctx.fillStyle = '#e8e2d0'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(tx + 2 + k * 4, ty - 1, 1.4, 0, Math.PI * 2); ctx.fill(); }
  if ((t * 7 + e.id) % 6 < 0.5) {
    ctx.strokeStyle = '#bfe9ff'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(tx + 2, ty - 2); ctx.lineTo(tx + 4, ty - 6); ctx.lineTo(tx + 6, ty - 3); ctx.lineTo(tx + 10, ty - 7); ctx.stroke();
  }
  // pipes from the towers down into the hall
  for (const px of [x0 + 16, x0 + e.size - 16]) { ctx.save(); ctx.translate(px, y0 + 22); ctx.rotate(Math.PI / 2); gunTube(0, 8, 0, 4, '#767166', Math.PI / 2); ctx.restore(); }
  ctx.fillStyle = '#4a4740'; ctx.fillRect(x0 + 13, y0 + 25, 6, 2); ctx.fillRect(x0 + e.size - 19, y0 + 25, 6, 2);   // pipe joints
  // two cooling towers: shaded rim, dark throat, team band, rising steam
  for (const cx of [x0 + 16, x0 + e.size - 16]) {
    const cy = y0 + 13;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(cx + 3, cy + 3, 12.5, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 13);
    g.addColorStop(0, '#e6e1d6'); g.addColorStop(1, '#a9a498');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 10.5, 0, Math.PI * 2); ctx.stroke();
    const throat = ctx.createRadialGradient(cx, cy, 1, cx, cy, 7.5);
    throat.addColorStop(0, '#2c2a26'); throat.addColorStop(1, '#5f5b52');
    ctx.fillStyle = throat; ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 3; k++) {
      const p = (t * 0.45 + k / 3 + cx * 0.013) % 1;
      ctx.fillStyle = `rgba(240,240,240,${0.55 * (1 - p)})`;
      ctx.beginPath(); ctx.arc(cx + Math.sin(p * 3 + k) * 3 + p * 5, cy - 2 - p * 24, 4 + p * 8, 0, Math.PI * 2); ctx.fill();
    }
  }
  // emblem: pulsing lightning bolt on the hall roof
  const ex = x0 + 33, ey = y0 + 44;
  emblemPlate(ex, ey, 8, e.team);
  ctx.fillStyle = `rgba(255,222,90,${0.7 + 0.3 * Math.sin(t * 6)})`;
  ctx.beginPath(); ctx.moveTo(ex + 2, ey - 6); ctx.lineTo(ex - 3, ey + 1); ctx.lineTo(ex, ey + 1); ctx.lineTo(ex - 2, ey + 6); ctx.lineTo(ex + 3, ey - 1); ctx.lineTo(ex, ey - 1); ctx.closePath(); ctx.fill();
}

// Oil Derrick: a nodding-donkey pump on a dirt pad with a storage tank. It only pumps once someone owns it.
function drawDerrick(e) {
  const c = TEAMS[e.team], h = e.size / 2, x0 = e.x - h, y0 = e.y - h, t = performance.now() / 1000, owned = e.team !== NEUTRAL;
  // packed-dirt pad with oil stains
  ctx.fillStyle = '#857a62'; ctx.fillRect(x0 - 6, y0 - 4, e.size + 12, e.size + 8);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x0 - 6, y0 + e.size + 1, e.size + 12, 3);
  ctx.fillStyle = 'rgba(20,16,10,0.55)';
  ctx.beginPath(); ctx.ellipse(e.x + 12, e.y + 12, 14, 6, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x0 + 10, y0 + e.size - 6, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
  // storage tank (back left) with a band in the owner's colour
  const tx = x0 + 10, ty = y0 + 6;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(tx + 4, ty + 12, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9d988c'; ctx.fillRect(tx - 8, ty, 16, 10);
  ctx.beginPath(); ctx.ellipse(tx, ty + 10, 8, 3, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = c.color; ctx.fillRect(tx - 8, ty + 4, 16, 3);
  ctx.fillStyle = '#d6d2c7'; ctx.beginPath(); ctx.ellipse(tx, ty, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7d786c'; ctx.lineWidth = 1; ctx.stroke();
  // pipe from the wellhead to the tank
  ctx.strokeStyle = '#4a4740'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(e.x + 24, e.y + 14); ctx.lineTo(e.x + 24, y0 + 20); ctx.lineTo(tx + 8, y0 + 20); ctx.lineTo(tx + 8, ty + 8); ctx.stroke();
  // skid the pump stands on
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(e.x - 14, e.y + 15, 44, 7);
  ctx.fillStyle = '#5b574f'; ctx.fillRect(e.x - 16, e.y + 11, 44, 7);
  ctx.fillStyle = c.color; ctx.fillRect(e.x - 16, e.y + 11, 44, 2);
  // wellhead
  ctx.fillStyle = '#3d3a34'; ctx.fillRect(e.x + 21, e.y + 6, 7, 9);
  // crank and counterweight at the back end (turns while pumping)
  const spin = owned ? t * 2.2 : 0.6;
  const cx = e.x - 8, cy = e.y + 4;
  ctx.fillStyle = '#4a4740'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
  ctx.fillStyle = '#6b665c'; ctx.fillRect(-2, -2, 13, 4);
  ctx.fillStyle = '#3f3c36'; ctx.beginPath(); ctx.arc(10, 0, 6, -1.2, 1.2); ctx.lineTo(10, 0); ctx.fill();
  ctx.restore();
  // samson post: an A-frame up to the pivot
  const px = e.x + 8, py = e.y - 12;
  ctx.strokeStyle = '#6b665c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(px - 8, e.y + 12); ctx.lineTo(px, py); ctx.lineTo(px + 8, e.y + 12); ctx.stroke();
  // walking beam with the horse's head over the well, nodding up and down
  const nod = owned ? Math.sin(spin) * 0.28 : 0.12;
  ctx.save(); ctx.translate(px, py); ctx.rotate(nod);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-19, 3, 40, 5);
  ctx.fillStyle = '#d9a520'; ctx.fillRect(-20, -3, 38, 6);
  ctx.fillStyle = '#f0c548'; ctx.fillRect(-20, -3, 38, 2);
  ctx.fillStyle = '#d9a520';   // horse's head
  ctx.beginPath(); ctx.moveTo(16, -6); ctx.quadraticCurveTo(26, -4, 25, 10); ctx.lineTo(19, 10); ctx.quadraticCurveTo(19, 0, 14, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a4740'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // the rod down into the well, hanging from the horse's head
  const hx = px + Math.cos(nod) * 22 - Math.sin(nod) * 10, hy = py + Math.sin(nod) * 22 + Math.cos(nod) * 10;
  ctx.strokeStyle = '#2b2924'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(e.x + 24, e.y + 6); ctx.stroke();
  flag(x0 + e.size + 2, y0 + 4, e.team);
}

// village house: walls, a pitched tiled roof with a chimney, a door and windows. Three looks so a village isn't all the same.
const HOUSE_LOOKS = [
  { roof: '#a2513f', roofDark: '#7e3b2d', wall: '#dccfb2', wallDark: '#b9ab8d' },
  { roof: '#7b5a3c', roofDark: '#5c422b', wall: '#e3dccb', wallDark: '#c2b9a4' },
  { roof: '#5f6f78', roofDark: '#46535a', wall: '#d6c7a6', wallDark: '#b3a383' },
];
function drawHouse(e) {
  const L = HOUSE_LOOKS[e.look || 0], s = e.size, x0 = e.x - s / 2, y0 = e.y - s / 2;
  // little dirt yard
  ctx.fillStyle = 'rgba(120,100,65,0.55)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + 4, s * 0.72, s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  // shadow, then the front wall
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0 + 5, y0 + 6, s, s - 2);
  const wallH = 14;
  ctx.fillStyle = L.wall; ctx.fillRect(x0 + 2, y0 + s - wallH, s - 4, wallH);
  ctx.fillStyle = L.wallDark; ctx.fillRect(x0 + 2, y0 + s - 3, s - 4, 3);
  // door and two windows
  ctx.fillStyle = '#5a3d24'; ctx.fillRect(e.x - 4, y0 + s - 11, 8, 11);
  ctx.fillStyle = '#c9a03c'; ctx.fillRect(e.x + 2, y0 + s - 6, 1.5, 1.5);
  ctx.fillStyle = '#9cc9e8'; ctx.fillRect(x0 + 7, y0 + s - 10, 6, 5); ctx.fillRect(x0 + s - 13, y0 + s - 10, 6, 5);
  ctx.strokeStyle = L.wallDark; ctx.lineWidth = 1; ctx.strokeRect(x0 + 7, y0 + s - 10, 6, 5); ctx.strokeRect(x0 + s - 13, y0 + s - 10, 6, 5);
  // pitched roof: the far slope catches the light, the near slope is darker, a ridge along the top
  const rh = s - wallH;
  ctx.fillStyle = L.roof; ctx.fillRect(x0, y0, s, rh / 2);
  ctx.fillStyle = L.roofDark; ctx.fillRect(x0, y0 + rh / 2, s, rh / 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;   // rows of tiles
  for (let y = y0 + 4; y < y0 + rh; y += 4) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + s, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x0, y0 + rh / 2 - 1.5, s, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0, y0 + rh - 2, s, 2);   // eaves
  // chimney
  ctx.fillStyle = '#8a7f72'; ctx.fillRect(x0 + s - 12, y0 + 2, 6, 9);
  ctx.fillStyle = '#5e564c'; ctx.fillRect(x0 + s - 12, y0 + 2, 6, 2);
}

function drawRange(x, y, r) {
  ctx.strokeStyle = 'rgba(255,233,160,0.55)'; ctx.fillStyle = 'rgba(255,233,160,0.06)';
  ctx.setLineDash([8, 6]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
}

// name tag under a selected building
function drawRally(b) {   // a dashed line from the door to a little flag (v6.13)
  const d = frontDoor(b), r = b.rally;
  ctx.strokeStyle = 'rgba(125,255,125,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(r.x, r.y); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y - 26); ctx.stroke();
  ctx.fillStyle = '#7dff7d'; ctx.beginPath(); ctx.moveTo(r.x, r.y - 26); ctx.lineTo(r.x + 15, r.y - 21); ctx.lineTo(r.x, r.y - 16); ctx.closePath(); ctx.fill();
}
function drawNameTag(e) {
  const txt = (e.ruin && !ruinWorks(e) ? 'Ruined ' : '') + NAMES[e.type];
  ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
  const w = ctx.measureText(txt).width + 12, y = e.y - halfY(e) - 32;   // above the health bar, clear of the door
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(e.x - w / 2, y, w, 17);
  ctx.fillStyle = '#fff'; ctx.fillText(txt, e.x, y + 13);
}

// ---------- Input: drag to scroll, pinch to zoom, tap to select / command ----------
const input = { pointers: new Map(), mode: null, sx: 0, sy: 0, camX: 0, camY: 0, pinch: null, box: null, boxMode: false };

const inMinimap = (x, y) => minimapOn() && x >= MM.x && x <= MM.x + MM.w && y >= MM.y && y <= MM.y + MM.h;
function minimapJump(x, y) {
  cam.x = (x - MM.x) / MM.w * W; cam.y = (y - MM.y) / MM.h * HT; clampCam();
}

canvas.addEventListener('pointerdown', ev => {
  if (game.over) return;
  canvas.setPointerCapture(ev.pointerId);
  input.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (input.pointers.size === 1) {
    input.sx = ev.clientX; input.sy = ev.clientY; input.camX = cam.x; input.camY = cam.y;
    if (inMinimap(ev.clientX, ev.clientY)) { input.mode = 'minimap'; minimapJump(ev.clientX, ev.clientY); }
    else input.mode = 'pending';
  } else if (input.pointers.size === 2) {
    const [a, b] = [...input.pointers.values()];
    input.mode = 'pinch'; input.box = null;
    input.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: cam.zoom, world: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2) };
  }
});

canvas.addEventListener('pointermove', ev => {
  if (game.placing && ev.pointerType === 'mouse' && input.pointers.size === 0) {
    const w = toWorld(ev.clientX, ev.clientY);
    if (game.placing.type === 'wall') { if (game.placing.anchor) game.placing.end = snapWall(w.x, w.y); }
    else game.placing.ghost = game.placing.type === 'gate' ? fitGate(w.x, w.y, 0, game.placing.manual ? !!game.placing.vertical : undefined) : w;
  }
  if (!input.pointers.has(ev.pointerId)) return;
  input.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

  if (input.mode === 'minimap') { minimapJump(ev.clientX, ev.clientY); return; }
  if (input.mode === 'pending' && Math.hypot(ev.clientX - input.sx, ev.clientY - input.sy) > 10) {
    input.mode = input.boxMode ? 'box' : 'pan';
  }
  if (input.mode === 'pan') {
    const s = scale();
    cam.x = input.camX - (ev.clientX - input.sx) / s;
    cam.y = input.camY - (ev.clientY - input.sy) / s;
    clampCam();
  } else if (input.mode === 'box') {
    const a = toWorld(input.sx, input.sy), p = toWorld(ev.clientX, ev.clientY);
    input.box = { x1: Math.min(a.x, p.x), y1: Math.min(a.y, p.y), x2: Math.max(a.x, p.x), y2: Math.max(a.y, p.y) };
  } else if (input.mode === 'pinch' && input.pointers.size >= 2) {
    const [a, b] = [...input.pointers.values()];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    setZoom(input.pinch.zoom * Math.hypot(a.x - b.x, a.y - b.y) / input.pinch.d);
    const s = scale();
    cam.x = input.pinch.world.x - (mid.x - scr.w / 2) / s;
    cam.y = input.pinch.world.y - (mid.y - scr.h / 2) / s;
    clampCam();
  }
});

function endPointer(ev, cancelled) {
  if (!input.pointers.has(ev.pointerId)) return;
  input.pointers.delete(ev.pointerId);
  if (!cancelled && input.mode === 'pending' && input.pointers.size === 0) {
    const p = toWorld(ev.clientX, ev.clientY);
    handleTap(p.x, p.y);
  }
  if (input.mode === 'box' && input.box) {
    const b = input.box;
    const inside = game.ents.filter(e => e.team === 0 && isUnit(e) && e.x >= b.x1 && e.x <= b.x2 && e.y >= b.y1 && e.y <= b.y2);
    if (inside.length) { game.selected = new Set(inside.map(e => e.id)); sfxUI('select'); }
    input.boxMode = false;
  }
  input.box = null;
  if (input.pointers.size === 0) input.mode = null;
  else if (input.mode === 'pinch') input.mode = 'after-pinch';
}
canvas.addEventListener('pointerup', ev => endPointer(ev, false));
canvas.addEventListener('pointercancel', ev => endPointer(ev, true));

canvas.addEventListener('wheel', ev => {
  ev.preventDefault();
  const before = toWorld(ev.clientX, ev.clientY);
  setZoom(cam.zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12));
  const s = scale();
  cam.x = before.x - (ev.clientX - scr.w / 2) / s;
  cam.y = before.y - (ev.clientY - scr.h / 2) / s;
  clampCam();
}, { passive: false });

// (v6.11, your calls) laptop keys: the arrow keys look around the map; B turns box select on and off; A selects your army
let lastUnitTap = { id: null, t: 0 };   // for the double-tap that picks every unit of a type on screen
const arrowsHeld = new Set();
const typingIn = ev => ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
document.addEventListener('keydown', ev => {
  if (typingIn(ev) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key.startsWith('Arrow')) { arrowsHeld.add(ev.key); ev.preventDefault(); }
  else if ((ev.key === 'b' || ev.key === 'B') && !ev.repeat && !game.over) input.boxMode = !input.boxMode;
  else if ((ev.key === 'a' || ev.key === 'A') && !ev.repeat && !game.over && !game.spectate) ui.all.click();   // A = the Army button
});
document.addEventListener('keyup', ev => arrowsHeld.delete(ev.key));
window.addEventListener('blur', () => arrowsHeld.clear());
function keyPan(dt) {
  if (!arrowsHeld.size) return;
  const step = 900 * dt / scale();   // about 900 screen pixels a second, whatever the zoom
  const dx = (arrowsHeld.has('ArrowRight') ? 1 : 0) - (arrowsHeld.has('ArrowLeft') ? 1 : 0);
  const dy = (arrowsHeld.has('ArrowDown') ? 1 : 0) - (arrowsHeld.has('ArrowUp') ? 1 : 0);
  cam.x += dx * step; cam.y += dy * step; clampCam();
}

function hitTest(x, y) {
  const slop = 14 / scale();
  let best = null, bestScore = Infinity;
  for (const e of game.ents) {
    if (!canSee(e) || e.boarded || e.landing) continue;
    const d = e.air ? Math.max(0, Math.hypot(x - e.x, y - (e.y - e.alt * HELI_LIFT)) - e.r) : edgeDist(x, y, e);
    if (d <= (isBuilding(e) ? 0.01 : slop)) {
      const score = (isUnit(e) ? 0 : 1000) + d;   // prefer units over buildings
      if (score < bestScore) { bestScore = score; best = e; }
    }
  }
  return best;
}

function oreAt(x, y) {
  const slop = 22 / scale();
  let best = null, bestD = slop + 16;
  for (const o of game.ore) {
    if (!exploredAt(o.x, o.y)) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// walls: 1st tap = start, 2nd tap = preview a straight run, tap the end again = build it (and keep going from there)
function wallTap(x, y) {
  const p = game.placing, t = snapWall(x, y);
  const same = (a, b) => a && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
  if (!p.anchor) { p.anchor = t; p.end = null; return; }
  if (!p.end && same(p.anchor, t)) { confirmWall(); return; }   // single piece
  if (p.end && same(p.end, t)) { confirmWall(); return; }
  p.end = t;
}
function confirmWall() {
  const p = game.placing;
  if (!p || p.type !== 'wall' || !p.anchor) return;
  const line = p.end ? wallLine(p.anchor, p.end) : [p.anchor];
  const tiles = line.filter(t => canPlaceWallPiece(0, 'wall', t.x, t.y) && !wallQueued(t.x, t.y));
  if (tiles.length && queueWallWork(tiles.map(t => ({ kind: 'wall', x: t.x, y: t.y })))) { p.anchor = line[line.length - 1]; p.end = null; }
  else flash = { text: "Can't build a wall there", t: performance.now() };
}
// (v6.09, your call) Walls and Gates are an Engineer's job: the nearest selected one walks to each piece in turn and puts it up, paying as he goes
const wallQueued = (x, y) => game.ents.some(en => en.team === 0 && en.wallQ && en.wallQ.some(q => Math.abs(q.x - x) < 1 && Math.abs(q.y - y) < 1));
function queueWallWork(items) {
  const at = items[0];
  const en = selectedOfType('engineer').sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0];
  if (!en) { game.placing = null; return false; }
  if (!en.order || en.order.type !== 'buildWall') { en.wallQ = []; en.order = { type: 'buildWall' }; }
  en.wallQ.push(...items);
  for (const q of items) game.effects.push({ kind: 'marker', x: q.x, y: q.y, t: 0, color: '#7dff7d' });
  return true;
}

function tryPlace() {
  const p = game.placing;
  if (p && p.type === 'wall') return confirmWall();
  if (p && p.strike) {   // the Napalm Strike: called on the marked spot
    if (!p.ghost) return;
    if (callNapalm(0, p.ghost.x, p.ghost.y)) { game.placing = null; if (strikeKind(0) !== 'barrage') game.effects.push({ kind: 'marker', x: p.ghost.x, y: p.ghost.y, t: 0, color: '#ff8a50' }); }
    else flash = { text: napalmReady(0) ? "You can't see there" : (strikeKind(0) === 'barrage' ? 'Orbital Barrage' : 'Napalm Strike') + ' not ready', t: performance.now() };
    return;
  }
  if (p && p.turret) {
    if (!p.ghost) return;
    const why = turretSiteProblem(0, p.type, p.ghost.x, p.ghost.y);
    if (why) { flash = { text: why, t: performance.now() }; return; }
    const en = selectedOfType('engineer').sort((a, b) => Math.hypot(a.x - p.ghost.x, a.y - p.ghost.y) - Math.hypot(b.x - p.ghost.x, b.y - p.ghost.y))[0];
    if (!en) { game.placing = null; return; }
    en.order = { type: 'buildTurret', kind: p.type, x: p.ghost.x, y: p.ghost.y };
    game.effects.push({ kind: 'marker', x: p.ghost.x, y: p.ghost.y, t: 0, color: '#7dff7d' });
    game.placing = null;
    return;
  }
  if (p && p.type === 'gate') {
    if (!p.ghost) return;
    const g = snapGate(p.ghost.x, p.ghost.y, !!p.ghost.vertical);
    if (!canPlaceWallPiece(0, 'gate', g.x, g.y, g.vertical)) { flash = { text: "Can't build a Gate there", t: performance.now() }; return; }
    if (queueWallWork([{ kind: 'gate', x: g.x, y: g.y, vertical: g.vertical }])) game.placing = null;
    return;
  }
  if (p && p.ghost && placeBuilding(0, p.type, p.ghost.x, p.ghost.y, p.ghost.vertical)) game.placing = null;
}

function handleTap(x, y) {   // (v5.99: with a sound for a new selection, a move order or an attack order)
  const before = [...game.selected], orders = new Map(before.map(id => byId(id)).filter(Boolean).map(u => [u.id, u.order])), fx = game.effects.length;
  handleTapIn(x, y);
  if (game.spectate || game.paused) return;
  const red = game.effects.slice(fx).some(f => f.kind === 'marker' && f.color === '#ff6b6b');
  const ordered = [...orders].some(([id, o]) => { const u = byId(id); return u && u.order !== o; });
  const now = [...game.selected], changed = now.length !== before.length || now.some(id => !before.includes(id));
  if (red) sfx('attack'); else if (ordered) sfx('order'); else if (changed && now.length) sfx('select');
}
function handleTapIn(x, y) {
  if (game.spectate) return;   // (spectating: just watching, v5.77)
  if (game.paused) return;

  if (game.placing && game.placing.rally) {   // setting a rally point (v6.13)
    const hit = hitTest(x, y), bs = game.placing.ids.map(byId).filter(b => b && b.hp > 0);
    if (hit && game.placing.ids.includes(hit.id)) { for (const b of bs) b.rally = null; flash = { text: 'Rally point cleared', t: performance.now() }; }
    else { for (const b of bs) b.rally = { x, y }; game.effects.push({ kind: 'marker', x, y, t: 0, color: '#7dff7d' }); }
    game.placing = null;
    return;
  }
  if (game.placing && game.placing.type === 'wall') { wallTap(x, y); return; }
  if (game.placing && game.placing.strike) {   // aiming the Napalm Strike: the first tap marks the spot, a tap on the mark calls it
    const g = game.placing.ghost;
    if (g && Math.hypot(x - g.x, y - g.y) < 40) tryPlace(); else game.placing.ghost = { x, y };
    return;
  }
  if (game.placing) {
    const pt = game.placing.type === 'gate' ? fitGate(x, y, 0, game.placing.manual ? !!game.placing.vertical : undefined) : { x, y };
    const g = game.placing.ghost;
    const hx = game.placing.type === 'gate' ? gateHalf(g && g.vertical).hx : STATS[game.placing.type].size / 2;
    const hy = game.placing.type === 'gate' ? gateHalf(g && g.vertical).hy : STATS[game.placing.type].size / 2;
    if (g && Math.abs(x - g.x) < hx + 6 && Math.abs(y - g.y) < hy + 6) tryPlace();
    else game.placing.ghost = pt;
    return;
  }

  const hit = hitTest(x, y);
  const myUnits = [...game.selected].map(byId).filter(e => e && e.team === 0 && isUnit(e));

  const engineers = myUnits.filter(e => e.type === 'engineer');
  const helis = myUnits.filter(e => e.air && e.type !== 'airlift');
  if (hit && hit.team === 0 && hit.type === 'helipad' && helis.length) {   // helicopters selected + your Helipad tapped = fly home to land
    for (const h of helis) { const own = byId(h.pad); if (!padOk(own, 0) && hit.built && !padHeli(hit)) h.pad = hit.id; h.order = { type: 'return' }; }
    game.effects.push({ kind: 'marker', x: hit.x, y: hit.y, t: 0, color: '#7dff7d' });
    if (myUnits.length === helis.length) return;
  }
  if (hit && hit.team === 0) {
    // engineers selected + one of your damaged buildings tapped = repair it
    if (engineers.length && isBuilding(hit) && !isWallType(hit.type) && hit.hp < hit.maxHp) {
      for (const en of engineers) en.order = { type: 'repair', target: hit.id };
      game.effects.push({ kind: 'marker', x: hit.x, y: hit.y, t: 0, color: '#7dff7d' });
      return;
    }
    // infantry selected + your Bulwark tapped = climb in (v5.74)
    const riders = myUnits.filter(u => isInfantry(u));
    if ((hit.type === 'bulwark' || (hit.type === 'airlift' && !hit.auto)) && riders.length) {
      const room = BULWARK_CAP - (hit.cargo || []).length;
      riders.slice(0, Math.max(0, room)).forEach(u => { u.order = { type: 'move', x: hit.x, y: hit.y, board: hit.id, given: game.time }; });
      if (room <= 0) flash = { text: `That ${NAMES[hit.type]} is full (5)`, t: performance.now() };
      game.effects.push({ kind: 'marker', x: hit.x, y: hit.y, t: 0, color: '#7dff7d' });
      return;
    }
    // units selected + your Medbay tapped = go and stand on it to heal
    if (hit.type === 'medbay' && hit.built && myUnits.some(u => !u.air)) {
      medbaySend(myUnits.filter(u => !u.air), hit);
      game.effects.push({ kind: 'marker', x: hit.x, y: hit.y, t: 0, color: '#7dff7d' });
      return;
    }
    // (v6.11, your call) double-tap / double-click one of your units = every unit of that type on screen
    const dbl = isUnit(hit) && lastUnitTap.id === hit.id && performance.now() - lastUnitTap.t < 400;
    lastUnitTap = { id: hit.id, t: dbl ? 0 : performance.now() };
    if (dbl) {
      const a = toWorld(0, 0), b = toWorld(scr.w, scr.h);
      const same = game.ents.filter(e => e.team === 0 && e.type === hit.type && isUnit(e) && !e.boarded && e.x >= a.x && e.x <= b.x && e.y >= a.y && e.y <= b.y);
      game.selected = new Set([hit.id, ...same.map(e => e.id)]);
      return;
    }
    game.selected = new Set([hit.id]);
    return;
  }

  if (hit && hit.team === 1) {
    const soldiers = myUnits.filter(u => isCombat(u) && canHit(u, hit));   // (only Rocket Soldiers can go after an aircraft)
    for (const s of soldiers) s.order = { type: 'attack', target: hit.id };
    if (engineers.length && canCapture(hit)) {
      // send the nearest engineer in to capture it; any others follow along as backups
      engineers.sort((a, b) => Math.hypot(a.x - hit.x, a.y - hit.y) - Math.hypot(b.x - hit.x, b.y - hit.y));
      for (const en of engineers) en.order = { type: 'capture', target: hit.id };
    }
    if (soldiers.length || engineers.length) game.effects.push({ kind: 'marker', x: hit.x, y: hit.y, t: 0, color: '#ff6b6b' });
    return;
  }

  if (hit && hit.team === NEUTRAL) {
    if (engineers.length && canCapture(hit)) {   // engineers go in to capture it; anyone else selected goes along to guard it
      engineers.sort((a, b) => Math.hypot(a.x - hit.x, a.y - hit.y) - Math.hypot(b.x - hit.x, b.y - hit.y));
      for (const en of engineers) en.order = { type: 'capture', target: hit.id };
      const others = myUnits.filter(e => e.type !== 'engineer');
      if (others.length) groupMove(others, hit.x, hit.y + hit.size / 2 + 40);
      game.effects.push({ kind: 'marker', x: hit.x, y: hit.y, t: 0, color: '#7dff7d' });
      return;
    }
    if (!myUnits.length) { game.selected = new Set([hit.id]); return; }   // nothing selected: show what it is
  }

  const ore = oreAt(x, y);
  const extractors = myUnits.filter(e => e.type === 'extractor');
  if (ore && extractors.length) {
    for (const e of extractors) startHarvest(e, ore);
    game.effects.push({ kind: 'marker', x: ore.x, y: ore.y, t: 0, color: '#ffd86b' });
    const others = myUnits.filter(e => e.type !== 'extractor');
    if (!others.length) return;
    groupMove(others, x, y);
    return;
  }

  // flame units + a tap on trees: they go and set them alight (v5.69); anyone else selected just moves there
  const flamers = myUnits.filter(e => STATS[e.type].flame);
  if (flamers.length && terrainAt(x, y) === T.FOREST && exploredAt(x, y)) {
    for (const e of flamers) e.order = { type: 'burn', x, y };
    game.effects.push({ kind: 'marker', x, y, t: 0, color: '#ff8a50' });
    const others = myUnits.filter(e => !STATS[e.type].flame);
    if (others.length) groupMove(others, x, y);
    return;
  }
  if (myUnits.length) groupMove(myUnits, x, y);
  else game.selected.clear();
}

// Group moves use a Command & Conquer style formation: infantry gather in stacks of up to 5 per square
// (one in the middle, four round it), vehicles get a square each. Vehicles take the front rows, infantry behind,
// and the whole block faces the way the group is travelling.
function groupMove(units, x, y) {
  const cx = units.reduce((a, u) => a + u.x, 0) / units.length, cy = units.reduce((a, u) => a + u.y, 0) / units.length;
  let fx = x - cx, fy = y - cy; const fl = Math.hypot(fx, fy) || 1; fx /= fl; fy /= fl;   // forward
  const sx = -fy, sy = fx;                                                                   // sideways
  const vehicles = units.filter(u => !isInfantry(u) && u.type !== 'artillery'), infantry = units.filter(isInfantry), guns = units.filter(u => u.type === 'artillery');
  const side = u => (u.x - cx) * sx + (u.y - cy) * sy;   // keep left-hand units on the left so paths don't cross
  vehicles.sort((a, b) => side(a) - side(b)); infantry.sort((a, b) => side(a) - side(b)); guns.sort((a, b) => side(a) - side(b));
  // vehicles fill the front row(s), infantry squares the rows behind — never mixed in the same row
  const stacks = []; for (let i = 0; i < infantry.length; i += 5) stacks.push(infantry.slice(i, i + 5));
  const cols = Math.max(1, Math.ceil(Math.sqrt((vehicles.length + stacks.length + guns.length) * 1.6)));
  const rowsOf = list => { const r = []; for (let i = 0; i < list.length; i += cols) r.push(list.slice(i, i + cols)); return r; };
  const rows = [...rowsOf(vehicles.map(v => [v])), ...rowsOf(stacks), ...rowsOf(guns.map(v => [v]))];   // artillery right at the back
  const CELL = vehicles.some(v => v.type === 'heavy') ? 64 : 58, face = Math.atan2(fy, fx);
  const SPOTS = [[0, 0], [-15, -15], [15, -15], [-15, 15], [15, 15]];   // the five places in an infantry square
  rows.forEach((row, ri) => {
    const back = (ri - (rows.length - 1) / 2) * CELL;
    row.forEach((cell, ci) => {
      const lat = (ci - (row.length - 1) / 2) * CELL;
      const px = x + sx * lat - fx * back, py = y + sy * lat - fy * back;
      cell.forEach((u, k) => {
        const [a, b] = cell.length === 1 ? [0, 0] : SPOTS[k];
        u.order = { type: 'move', x: px + sx * a - fx * b, y: py + sy * a - fy * b, given: game.time, slot: isCombat(u) || u.type === 'engineer', face };
        if (u.type === 'extractor') u.outOfOre = false;
      });
    });
  });
  game.effects.push({ kind: 'marker', x, y, t: 0 });
}

const selectedOfType = type => [...game.selected].map(byId).filter(e => e && e.team === 0 && e.type === type);

// ---------- HUD ----------
const $ = id => document.getElementById(id);
const ui = {
  credits: $('credits'), clock: $('clock'), info: $('info'), powerChip: $('powerChip'), sell: $('btnSell'),
  deploy: $('btnDeploy'), radar: $('btnRadar'), medbay: $('btnMedbay'), barracks: $('btnBarracks'), refinery: $('btnRefinery'), power: $('btnPower'), factory: $('btnFactory'), tech: $('btnTech'), wall: $('btnWall'), gate: $('btnGate'), rotate: $('btnRotate'), 
  harvest: $('btnHarvest'), unload: $('btnUnload'), mg: $('btnMg'), cannon: $('btnCannon'), missile: $('btnMissile'), laser: $('btnLaser'), helipad: $('btnHelipad'), sam: $('btnSam'), reactor: $('btnReactor'), satellite: $('btnSatellite'), napalm: $('btnNapalm'), heliHome: $('btnReturn'), rally: $('btnRally'), place: $('btnPlace'), cancel: $('btnCancel'), deselect: $('btnDeselect'),
  box: $('btnBox'), all: $('btnAll'), pause: $('btnPause'), map: $('btnMap'),
  overlay: $('overlay'), ovTitle: $('ovTitle'), ovText: $('ovText'), ovBtn: $('ovBtn'),
};
const show = (el, on) => { el.style.display = on ? '' : 'none'; };
const TURRET_INFO = { mg: 'fast machine gun: strong against infantry, weak against vehicles, can\'t hit aircraft',
  cannon: 'heavy cannon: strong against vehicles, weak against infantry, can\'t hit aircraft',
  missile: 'long-range missile salvos: hits anything, aircraft hardest',
  laser: 'one huge beam every few seconds: hits anything, but slow to charge' };
let flash = null;   // temporary message in the info box

function startPlacing(type) {
  const hq = hqOf(0);
  if (!hq) return;
  game.placing = { type, ghost: null, anchor: null, end: null };
  cam.x = hq.x; cam.y = hq.y; clampCam();
}

ui.deploy.addEventListener('click', () => {
  const st = selectedOfType('settler')[0];
  if (st && !deploy(st)) flash = { text: 'No room here — move the settler first', t: performance.now() };
});
ui.barracks.addEventListener('click', () => startPlacing('barracks'));
ui.refinery.addEventListener('click', () => startPlacing('refinery'));
// Turrets (v5.64): pick one with an Engineer selected, then tap where it goes; the nearest selected Engineer walks there and builds it
function startTurretPlacing(kind) {
  if (!selectedOfType('engineer').length) return;
  game.placing = { type: kind, turret: true, ghost: null, anchor: null, end: null };
}
for (const k of TURRET_TYPES) ui[k].addEventListener('click', () => startTurretPlacing(k));
ui.power.addEventListener('click', () => startPlacing('power'));
ui.radar.addEventListener('click', () => startPlacing('radar'));
ui.medbay.addEventListener('click', () => startPlacing('medbay'));
ui.helipad.addEventListener('click', () => startPlacing('helipad'));
ui.sam.addEventListener('click', () => startPlacing('sam'));
ui.reactor.addEventListener('click', () => startPlacing('reactor'));
ui.satellite.addEventListener('click', () => startPlacing('satellite'));
ui.napalm.addEventListener('click', () => { if (napalmReady(0)) { game.placing = { type: 'napalm', strike: true, ghost: null }; flash = { text: (strikeKind(0) === 'barrage' ? 'Orbital Barrage' : 'Napalm Strike') + ': tap ground you can see, then tap again to call it in', t: performance.now() }; } });
ui.heliHome.addEventListener('click', () => { for (const h of selectedOfType('heli')) h.order = padOf(h) ? { type: 'return' } : h.order; });
ui.factory.addEventListener('click', () => startPlacing('factory'));
ui.tech.addEventListener('click', () => startPlacing('tech'));
function startWallPlacing(type) {   // (v6.09) Walls and Gates: an Engineer walks out and builds them
  if (!selectedOfType('engineer').length) return;
  game.placing = { type, eng: true, ghost: null, anchor: null, end: null };
}
// Rally points (v6.13, your call): select a Barracks or War Factory, tap Rally point, then tap the map: units made there walk
// to that spot (Extractors excepted). Tap the building itself instead to clear it (back to stopping at the door).
const RALLY_FROM = ['barracks', 'factory'];
const rallyBuildings = () => [...game.selected].map(byId).filter(b => b && b.team === 0 && RALLY_FROM.includes(b.type) && b.hp > 0);
ui.rally.addEventListener('click', () => { const ids = rallyBuildings().map(b => b.id); if (ids.length) game.placing = { type: 'rally', rally: true, ids }; });
ui.wall.addEventListener('click', () => startWallPlacing('wall'));
ui.gate.addEventListener('click', () => startWallPlacing('gate'));
ui.rotate.addEventListener('click', () => {
  const p = game.placing;
  if (!p || p.type !== 'gate') return;
  p.manual = true; p.vertical = !(p.ghost ? p.ghost.vertical : p.vertical);
  if (p.ghost) p.ghost = snapGate(p.ghost.x, p.ghost.y, p.vertical);
});
ui.place.addEventListener('click', tryPlace);
ui.cancel.addEventListener('click', () => { game.placing = null; });
// one button per unit the selected building can make (built when you select a different kind of building)
const produceBox = document.getElementById('produceBtns');
let produceFor = null;
function syncProduceButtons(type) {
  if (type === produceFor) return;
  produceFor = type;
  produceBox.innerHTML = type ? '<button data-remove="1" class="ghost" style="display:none">Remove</button>' + PRODUCES[type].map(u => `<button data-unit="${u}">${SHORT[u] || NAMES[u]} $${COST[u]}</button>`).join('') : '';   // (Remove, first so it's always in reach: takes out the last one queued, v6.03)
}
produceBox.addEventListener('click', ev => {
  if (ev.target.closest('button[data-remove]')) { for (const b of [...game.selected].map(byId)) if (b && b.team === 0 && PRODUCES[b.type]) unqueue(b); return; }
  const btn = ev.target.closest('button[data-unit]');
  if (!btn) return;
  for (const b of [...game.selected].map(byId)) if (b && b.team === 0 && PRODUCES[b.type] && PRODUCES[b.type].includes(btn.dataset.unit)) produce(b, btn.dataset.unit);
});
ui.unload.addEventListener('click', () => { for (const c of [...game.selected].map(byId)) if (c && c.team === 0) { if (c.type === 'bulwark') unloadCarrier(c); else if (c.type === 'airlift' && (c.cargo || []).length) airliftUnloadOrder(c); } });
ui.harvest.addEventListener('click', () => {
  let any = false;
  for (const e of selectedOfType('extractor')) any = autoHarvest(e) || any;
  if (!any) flash = { text: 'No known ore — explore to find more', t: performance.now() };
});
ui.deselect.addEventListener('click', () => { game.selected.clear(); game.placing = null; });
// Selling: tap Sell, then tap again to confirm. You get half the building's price back (plus anything still queued in it).
const canSell = b => b && isBuilding(b) && COST[b.type] > 0 && !b.ruin && b.type !== 'hq';
const sellable = b => canSell(b) && b.team === 0;   // captured ruins can't be sold (turrets can, since v5.64)
const sellValue = b => Math.floor((b.payFor && !b.built ? b.payFor * b.progress : COST[b.type]) / 2) + Math.floor(b.qPaid || 0);   // (v5.86: only what's been paid comes back)
let sellArmed = null;
// guard against selling by accident (clicking on after placing a building lands on Sell, which sits where the build buttons were):
// Sell ignores clicks for a second after it appears for a building, and the confirming tap must come at least half a second after the first
const SELL_SETTLE = 1000, SELL_CONFIRM_GAP = 500;
let sellFor = null, sellShownAt = 0, sellArmedAt = 0;
function sellBuilding(b) {
  if (!canSell(b)) return false;
  const value = sellValue(b);
  earn(b.team, value);
  if (b.team === 0) sfxUI('sell');
  if (b.team === 0 || game.spectate || visibleAt(b.x, b.y, 0)) game.effects.push({ kind: 'text', x: b.x, y: b.y - 20, text: 'Sold +$' + value, t: 0, color: '#ffd86b' });
  game.effects.push({ kind: 'dust', x: b.x, y: b.y, t: 0 });
  b.hp = 0; b.deployed = true; b.sold = true;   // removed this frame, without an explosion
  game.selected.delete(b.id);
  return true;
}
ui.sell.addEventListener('click', () => {
  const sel = [...game.selected].map(byId).filter(Boolean), b = sel.length === 1 && sel[0];
  if (!sellable(b) || game.paused || game.over) return;   // never from behind the pause menu or the results screen
  const now = performance.now();
  if (now - sellShownAt < SELL_SETTLE) return;   // it only just appeared: this click was meant for whatever was here before
  if (sellArmed !== b.id) { sellArmed = b.id; sellArmedAt = now; return; }
  if (now - sellArmedAt < SELL_CONFIRM_GAP) return;   // a double-click doesn't sell: the second tap has to be deliberate
  sellBuilding(b); sellArmed = null;
});
// build buttons show the real price from COST, so labels can never drift from what you're charged
for (const [btn, type, label] of [[ui.barracks, 'barracks', 'Barracks'], [ui.refinery, 'refinery', 'Refinery'], [ui.factory, 'factory', 'War Factory'],
  [ui.power, 'power', 'Power Plant'], [ui.mg, 'mg', 'Machine Gun'], [ui.cannon, 'cannon', 'Cannon'], [ui.missile, 'missile', 'Missile'], [ui.laser, 'laser', 'Laser'], [ui.wall, 'wall', 'Wall'], [ui.gate, 'gate', 'Gate']]) btn.textContent = `${label} $${COST[type]}`;
ui.box.addEventListener('click', () => { input.boxMode = !input.boxMode; });
// minimap: tap Map to hide it (so it doesn't cover the corner of the battlefield) and again to bring it back
try { MM.hidden = localStorage.getItem('mini-rts-minimap') === 'hidden'; } catch (err) {}
ui.map.addEventListener('click', () => {
  MM.hidden = !MM.hidden;
  try { localStorage.setItem('mini-rts-minimap', MM.hidden ? 'hidden' : 'shown'); } catch (err) {}
});
ui.all.addEventListener('click', () => {
  game.placing = null;
  const soldiers = game.ents.filter(e => e.team === 0 && isCombat(e));
  game.selected = new Set(soldiers.map(e => e.id));
});
// ---------- Pause menu ----------
const pm = { menu: $('pauseMenu'), resume: $('pmResume'), restart: $('pmRestart'), toMenu: $('pmMenu'), notes: $('pmNotes'), report: $('pmReport') };
// (Sound, button size, animations and the Skirmish speed button are in Settings since v6.02: src/ui/settings.js)
pm.report.addEventListener('click', () => saveReport());
$('ovReport').addEventListener('click', () => saveReport());
let restartArmed = false, menuArmed = false;
function setPaused(on) {
  game.paused = on;
  ui.pause.textContent = on ? '▶' : '❚❚';
  pm.menu.style.display = on ? 'flex' : 'none';
  restartArmed = false; pm.restart.textContent = 'Restart'; pm.restart.classList.remove('danger');
  menuArmed = false; pm.toMenu.textContent = 'Exit Game'; pm.toMenu.classList.remove('danger');
}
ui.pause.addEventListener('click', () => { if (!game.over) setPaused(!game.paused); });
pm.resume.addEventListener('click', () => setPaused(false));
pm.restart.addEventListener('click', () => {
  if (!restartArmed) {   // ask once more so a stray tap doesn't wipe your game
    restartArmed = true; pm.restart.textContent = 'Tap again to restart'; pm.restart.classList.add('danger');
    return;
  }
  spectateNext = !!game.spectate; const wasSpec = game.spectate; newGame(); if (wasSpec) ui.ovBtn.click(); else { setPaused(false); game.started = true; }   // (a spectated game restarts as one)
});
pm.toMenu.addEventListener('click', () => {
  if (!menuArmed) {   // ask once more: leaving ends this game
    menuArmed = true; pm.toMenu.textContent = 'Tap again to exit'; pm.toMenu.classList.add('danger');
    return;
  }
  saveGameNow(); setPaused(false); showMenu();   // (saved first: Continue on the menu picks it up, v5.96)
});
pm.notes.addEventListener('click', () => { $('notes').style.display = 'flex'; });
// ---------- Patch notes ----------
const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
$('version').textContent = 'Version ' + PATCH_NOTES[0].version;
$('notesBody').innerHTML = PATCH_NOTES.map(n =>
  `<h3>v${esc(n.version)} — ${esc(n.title)}<small>${esc(n.date)}</small></h3><ul>${n.changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`).join('');
$('ovNotes').addEventListener('click', () => { $('notes').style.display = 'flex'; });
$('notesClose').addEventListener('click', () => { $('notes').style.display = 'none'; });
$('notes').addEventListener('click', ev => { if (ev.target.id === 'notes') $('notes').style.display = 'none'; });

// ---------- Map picker (changing it reloads the page, since the whole world is built for one map size) ----------
for (const b of document.querySelectorAll('#mapRow button')) {
  b.classList.toggle('on', b.dataset.m === mapChoice);
  b.addEventListener('click', () => {
    if (b.dataset.m === mapChoice) return;
    try { localStorage.setItem('mini-rts-map', b.dataset.m); } catch (err) {}
    reloadToSkirmish(); location.reload();
  });
}
// a Random map: its size, its number (play it again, or send it to a friend), and a button to roll a new one
$('randRow').style.display = mapChoice === 'random' ? '' : 'none';
for (const b of document.querySelectorAll('#randRow button[data-s]')) {
  b.classList.toggle('on', b.dataset.s === randomSize);
  b.addEventListener('click', () => { if (b.dataset.s === randomSize) return; try { localStorage.setItem('mini-rts-rsize', b.dataset.s); } catch (err) {} reloadToSkirmish(); location.reload(); });
}
$('randNew').addEventListener('click', () => { try { localStorage.setItem('mini-rts-seed', newMapNumber()); } catch (err) {} reloadToSkirmish(); location.reload(); });
$('randNum').addEventListener('click', () => {
  const v = parseInt(prompt('Map number to play (1 to 999999):', mapNumber), 10);
  if (v >= 1 && v <= 999999 && v !== mapNumber) { try { localStorage.setItem('mini-rts-seed', v); } catch (err) {} reloadToSkirmish(); location.reload(); }
});
$('randNum').textContent = 'Map #' + mapNumber;
$('mapInfo').textContent = {
  classic: 'Classic: the smaller map. A village with an Oil Derrick, high ground by the bridges and a small ruined base hidden in the jungle. Quicker games.',
  large: 'Large: a smaller Huge. Extra ore fields, high ground with river lookouts, one bridge each side, a village with an Oil Derrick and an old ruined base deep in the jungle. Longer games.',
  huge: 'Huge: lots of open ground between the bases, more ore fields, high ground and an old ruined base deep in the jungle. The longest games.',
  random: `Random (${MAPS[randomSize].label} size): a new layout each time, with the river and gold island in the middle and your base corner as usual. Tap the map number to play one again or share it.`,
}[mapChoice];

// ---------- Difficulty picker ----------
function showDifficulty() {
  for (const b of document.querySelectorAll('#diffRow button')) b.classList.toggle('on', b.dataset.d === difficulty);
  $('diffInfo').textContent = {
    easy: 'Easy: the enemy builds slowly, earns less and waits about 5 minutes before attacking.',
    normal: 'Normal: the enemy is a fair match and gives you about 3 minutes before attacking.',
    hard: 'Hard: the enemy builds at full speed and attacks as soon as it can.',
  }[difficulty];
}
for (const b of document.querySelectorAll('#diffRow button')) {
  b.addEventListener('click', () => {
    difficulty = b.dataset.d;
    try { localStorage.setItem('mini-rts-difficulty', difficulty); } catch (err) {}
    showDifficulty();
  });
}
showDifficulty();
function showFaction() {
  for (const b of document.querySelectorAll('#factionRow button')) if (!b.dataset.done) { b.dataset.done = 1; if (CRESTS[b.dataset.f]) b.innerHTML = crestSVG(b.dataset.f, 26) + ' ' + b.textContent; }
  for (const b of document.querySelectorAll('#factionRow button')) b.classList.toggle('on', b.dataset.f === factionPick);
  $('factionInfo').textContent = {
    legion: 'The Legion: armour and air. Heavy Tanks, helicopters, Bulwarks, Grenadiers, Snipers, Rocket Launchers, the Orbital Barrage, Machine Gun and Missile Turrets. You face The Ashen.',
    ashen: 'The Ashen: guerrillas and fire. Flamethrowers, Flame Tanks, Rocket Bikes, Stalkers, the stealthy Veil, Napalm, Cannon and Laser Turrets, SAM Sites. You face The Legion.',
    random: 'Random: you get The Legion or The Ashen; the enemy is the other.',
  }[factionPick];
}
for (const b of document.querySelectorAll('#factionRow button')) b.addEventListener('click', () => { factionPick = b.dataset.f; try { localStorage.setItem('mini-rts-faction', factionPick); } catch (err) {} showFaction(); });
showFaction();
function showSandbox() {
  $('sandboxBtn').classList.toggle('on', sandbox);
  $('sandboxBtn').textContent = 'Sandbox: ' + (sandbox ? 'on' : 'off');
  $('sandboxInfo').textContent = sandbox ? 'Sandbox: unlimited money and the whole map in view. The enemy plays as usual.' : '';
}
$('sandboxBtn').addEventListener('click', () => { sandbox = !sandbox; try { localStorage.setItem('mini-rts-sandbox', sandbox ? 'on' : 'off'); } catch (err) {} showSandbox(); });
showSandbox();

ui.ovBtn.addEventListener('click', () => {
  if (game.over) { if (game.spectate) spectateNext = true; newGame(); }   // (v5.96, your call: Watch again after a spectated game starts another spectated one, not one you play)
  game.sandbox = sandbox && !spectateNext;   // (the switch as it is when you press Start, v5.72)
  game.spectate = spectateNext; spectateNext = false;   // (Spectate, v5.77)
  if (game.spectate && game.time < 1) {
    game.ai0 = { timer: 0.5, attacking: false, known: new Map(), scout: null, exploreTarget: null };
    const s0 = game.ents.find(e => e.team === 0 && e.type === 'settler'); if (s0) { s0.boarded = false; s0.landing = false; s0.x = START[0].x; s0.y = START[0].y; }
    game.landing = null; game.aiDeployAt = 0; game.selected = new Set();
  }
  $('panel').style.display = game.spectate ? 'none' : ''; specSpeed = 1; showSpeedButton();
  if (game.time < 1) { game.factions = rollFactions(); applyFactionColours(); }   // (the faction picker as it is when you press Start, v5.74)
  if (!sandbox && game.time < 1) game.credits[0] = Math.min(game.credits[0], START_CREDITS);
  updateFog();
  $('ovReport').style.display = 'none';
  game.paused = false; ui.overlay.style.display = 'none'; ui.pause.textContent = '❚❚';
  game.started = true;   // (from now on it's saved for Continue, v5.96)
  showObjectives();
});

function extractorStatus(e) {
  const o = e.order, cap = STATS.extractor.capacity, load = `${Math.floor(e.cargo)}/${cap}`;
  if (!o) return e.outOfOre ? 'Extractor: ore ran out — Auto-harvest or tap ore' : 'Extractor: idle — tap some ore';
  if (o.type === 'move') return 'Extractor: moving';
  if (o.phase === 'toNode') return `Extractor: heading to ore (${load})`;
  if (o.phase === 'mining') return `Extractor: collecting ${load}`;
  if (o.phase === 'toBase') return !nearestRefinery(e) ? 'Extractor: needs a refinery!' : o.waiting ? 'Extractor: waiting for the unloading bay' : `Extractor: returning (${load})`;
  if (o.phase === 'docking') return 'Extractor: driving into the bay';
  if (o.phase === 'undocking') return 'Extractor: leaving the bay';
  return 'Extractor: unloading';
}

// "New construction options" (v5.67): whenever something you couldn't build or train before becomes available (a new
// building finished unlocks it), the words flicker in the middle of the screen for about 2 seconds. Checked twice a second.
var optsKnown = null, optsCheckAt = 0;   // (var: newGame resets them, and it can run before this line)
function checkNewOptions() {
  if (!game || game.over || game.spectate || game.time < optsCheckAt) return;
  optsCheckAt = game.time + 0.5;
  const now = new Set(Object.keys(REQUIRES).filter(t => (COST[t] !== undefined || PRODUCES_ANY(t)) && unlocked(0, t)));
  if (optsKnown && hqOf(0) && [...now].some(t => !optsKnown.has(t))) {
    const el = $('newOpts'); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); placeBanner(el, 2200);   // (restart the flicker)
  }
  optsKnown = now;
}
// "Reinforcements have arrived" (v5.76, your call): flickers when a reinforcement boat lowers its ramp or a mission's Skylift
// lets its troops out (yours only; not when you unload a Skylift yourself)
function reinforcementsArrived() {
  if (game.spectate) return;   // (not while spectating)
  game.reinfShown = (game.reinfShown || 0) + 1;
  sfx('reinf');
  const el = typeof document !== 'undefined' && document.getElementById('reinf'); if (!el) return;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); placeBanner(el, 2600);
}
// Banners stack (v5.79, your call): one that comes up while another still shows goes just below it instead of on top of it.
// It starts from its usual place; only banners still showing that it would cover push it down.
const bannerUntil = {};
function placeBanner(el, ms) {
  el.style.top = '';
  if (el.id === 'radio') { const ob = document.getElementById('objectives'); el.style.top = ob && ob.style.display !== 'none' ? (ob.offsetTop + ob.offsetHeight + 8) + 'px' : ''; }
  const now = performance.now(), r = el.getBoundingClientRect();
  let top = r.top;
  for (const id of ['radio', 'newOpts', 'reinf']) {
    if (id === el.id || !(bannerUntil[id] > now)) continue;
    const o = document.getElementById(id).getBoundingClientRect();
    if (o.right > r.left && o.left < r.right && o.bottom + 8 > top) top = o.bottom + 8;   // (side by side with it, and in the way)
  }
  el.style.top = top + 'px';
  bannerUntil[el.id] = now + ms;
}
const PRODUCES_ANY = t => Object.values(PRODUCES).some(l => l.includes(t));
function updateHUD() {
  checkNewOptions();
  const cash = game.spectate ? game.factions.map((f, t) => (f ? FACTIONS[f].name.slice(4) : 'Side ' + (t + 1)) + ' $' + Math.floor(game.credits[t])).join(' · ') : game.sandbox ? '$∞' : '$' + Math.floor(game.credits[0]);
  if (ui.credits.textContent !== cash) ui.credits.textContent = cash;
  { const hide = !!(game.mission && game.credits[0] < 1 && !hqOf(0)); if (ui.credits.style.display !== (hide ? 'none' : '')) ui.credits.style.display = hide ? 'none' : ''; }   // (nothing to buy in a mission with no HQ and no money: no money counter)
  const secs = Math.floor(game.time), hh = Math.floor(secs / 3600), mm = Math.floor(secs / 60) % 60, ss = secs % 60;
  const clock = (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0');
  if (ui.clock.textContent !== clock) ui.clock.textContent = clock;
  ui.box.classList.toggle('on', input.boxMode);
  ui.map.classList.toggle('on', !MM.hidden);
  const mmNow = hasMinimap(); show(ui.map, mmNow);   // (needs a Radar, v5.71)
  if (mmNow !== mmHad) { if (mmHad !== null) flash = { text: mmNow ? 'Minimap online (Radar)' : 'Radar lost: no minimap', t: performance.now() }; mmHad = mmNow; }

  const sel = [...game.selected].map(byId).filter(Boolean);
  const one = t => sel.find(e => e.type === t);
  const settler = one('settler'), hq = one('hq'), producer = sel.find(e => PRODUCES[e.type] && e.team === 0 && ruinWorks(e)), ruinSel = sel.length === 1 && sel[0].ruin && !ruinWorks(sel[0]) ? sel[0] : null;
  const extractors = sel.filter(e => e.type === 'extractor'), soldiers = sel.filter(e => e.type === 'soldier'), buggies = sel.filter(e => e.type === 'buggy');
  const placing = game.placing;

  show(ui.deploy, !!settler && !placing);
  show(ui.barracks, !!hq && !placing);
  show(ui.refinery, !!hq && !placing);
  show(ui.factory, !!hq && !placing && unlocked(0, 'factory'));   // hidden until you have what it needs (v5.53)
  show(ui.tech, !!hq && !placing && unlocked(0, 'tech'));   // hidden until you have what it needs (v5.53)
  show(ui.power, !!hq && !placing);
  show(ui.radar, !!hq && !placing && unlocked(0, 'radar'));   // hidden until you have what it needs (v5.53)
  show(ui.medbay, !!hq && !placing && unlocked(0, 'medbay'));   // hidden until you have what it needs (v5.53)
  show(ui.helipad, !!hq && !placing && unlocked(0, 'helipad'));   // hidden until you have what it needs (v5.53)
  show(ui.sam, !!hq && !placing && unlocked(0, 'sam'));   // hidden until you have what it needs (v5.53)
  show(ui.reactor, !!hq && !placing && unlocked(0, 'reactor'));   // (v5.67, needs a Tech Centre)
  show(ui.satellite, !!hq && !placing && unlocked(0, 'satellite'));   // (v5.67, needs a Nuclear Reactor)
  show(ui.napalm, hasNapalm(0) && !placing);
  if (hasNapalm(0)) { const w = Math.ceil(napalmWait(0)), bar = strikeKind(0) === 'barrage', lbl = w > 0 ? `${bar ? 'Barrage' : 'Napalm'} ${Math.floor(w / 60)}:${String(w % 60).padStart(2, '0')}` : bar ? 'Orbital Barrage' : 'Napalm Strike'; if (ui.napalm.textContent !== lbl) ui.napalm.textContent = lbl; ui.napalm.disabled = w > 0; }
  show(ui.heliHome, sel.some(e => e.air && e.type !== 'airlift' && e.team === 0 && !e.landed) && !placing);
  syncProduceButtons(producer && !placing ? producer.type : null);
  show(ui.harvest, extractors.length > 0 && !placing);
  show(ui.rally, !placing && rallyBuildings().some(b => b.built));
  const carriers = sel.filter(e => (e.type === 'bulwark' || e.type === 'airlift') && e.team === 0), riding = carriers.reduce((n, c) => n + (c.cargo || []).length, 0);
  show(ui.unload, riding > 0 && !placing); if (riding) { const lbl = `Unload (${riding})`; if (ui.unload.textContent !== lbl) ui.unload.textContent = lbl; }
  const engSel = sel.some(e => e.type === 'engineer' && e.team === 0);
  for (const k of TURRET_TYPES) { show(ui[k], engSel && !placing && unlocked(0, k)); ui[k].disabled = false; }
  show(ui.wall, engSel && !placing && allowed(0, 'wall'));   // (an Engineer's since v6.09, your call: was the HQ's) (not in a mission that leaves it out, v5.79)
  show(ui.gate, engSel && !placing && unlocked(0, 'gate'));   // (needs a Power Plant, v5.69)   // an Engineer's turret buttons, each hidden until you have what it needs
  show(ui.place, !!(placing && (placing.ghost || (placing.type === 'wall' && placing.anchor))));
  show(ui.cancel, !!placing);
  show(ui.rotate, !!(placing && placing.type === 'gate'));
  show(ui.deselect, sel.length > 0 && !placing);
  const toSell = sel.length === 1 && sellable(sel[0]) && !placing && !game.paused && !game.over ? sel[0] : null;
  if ((toSell ? toSell.id : null) !== sellFor) { sellFor = toSell ? toSell.id : null; sellShownAt = performance.now(); }
  show(ui.sell, !!toSell);
  if (!toSell || sellArmed !== toSell.id) sellArmed = null;
  if (toSell) {
    const label = sellArmed ? 'Tap again to sell for $' + sellValue(toSell) : 'Sell $' + sellValue(toSell);
    if (ui.sell.textContent !== label) ui.sell.textContent = label;
    ui.sell.classList.toggle('danger', !!sellArmed);
  }

  ui.barracks.disabled = ui.refinery.disabled = ui.power.disabled = false;   // (no money needed to start a building since v5.86: it's paid as it goes up)
  const boost = powerBoost(0);
  ui.powerChip.style.display = boost > 1 && !game.spectate ? '' : 'none';
  ui.box.style.display = ui.all.style.display = game.spectate ? 'none' : '';
  ui.powerChip.textContent = `⚡ +${Math.round((boost - 1) * 100)}%`;
  // locked buildings are hidden above until you have what they need (v5.53: finding them is part of the fun; they used to say what they needed)
  for (const [btn, type] of [[ui.factory, 'factory'], [ui.tech, 'tech'], [ui.radar, 'radar'], [ui.medbay, 'medbay'], [ui.helipad, 'helipad'], [ui.sam, 'sam'], [ui.reactor, 'reactor'], [ui.satellite, 'satellite']]) {
    const miss = missingFor(0, type);
    btn.textContent = `${NAMES[type]} $${COST[type]}`;
    btn.disabled = miss.length > 0;   // (no money needed to start, v5.86)
  }
  // one building at a time (v5.70): while one is going up the base buildings grey out and show how far along it is
  const up = canStartBuilding(0) ? null : goingUp(0).reduce((a, b) => b.progress > a.progress ? b : a);
  for (const [btn, type] of [[ui.barracks, 'barracks'], [ui.refinery, 'refinery'], [ui.power, 'power'], [ui.factory, 'factory'], [ui.tech, 'tech'], [ui.radar, 'radar'], [ui.medbay, 'medbay'], [ui.helipad, 'helipad'], [ui.sam, 'sam'], [ui.reactor, 'reactor'], [ui.satellite, 'satellite']]) {
    const lbl = up ? `${NAMES[type]} · wait ${Math.floor(up.progress * 100)}%` : `${NAMES[type]} $${COST[type]}`;
    if (btn.textContent !== lbl) btn.textContent = lbl;
    if (up) btn.disabled = true;
  }
  ui.wall.disabled = game.credits[0] < COST.wall;
  ui.gate.disabled = game.credits[0] < COST.gate;
  const wallMode = placing && placing.type === 'wall';
  ui.cancel.textContent = wallMode ? 'Done' : 'Cancel';
  ui.place.textContent = placing && (placing.turret || placing.eng) ? 'Send Engineer' : placing && placing.strike ? 'Call strike' : 'Place here';
  if (placing && placing.ghost && placing.type === 'gate') ui.place.disabled = !canPlaceWallPiece(0, 'gate', placing.ghost.x, placing.ghost.y, placing.ghost.vertical) || game.credits[0] < COST.gate;
  else if (placing && placing.strike) ui.place.disabled = !placing.ghost || !visibleAt(placing.ghost.x, placing.ghost.y, 0);
  else if (placing && placing.ghost && placing.turret) ui.place.disabled = !turretSiteOk(0, placing.type, placing.ghost.x, placing.ghost.y);
  else if (placing && placing.ghost) ui.place.disabled = !canPlace(0, placing.type, placing.ghost.x, placing.ghost.y) || (countsAsConstruction(placing.type) && !canStartBuilding(0));
  else if (placing) ui.place.disabled = false;
  if (producer) {
    for (const btn of produceBox.children) {
      if (btn.dataset.remove) { const v = producer.queue > 0 ? '' : 'none'; if (btn.style.display !== v) btn.style.display = v; continue; }
      const unit = btn.dataset.unit;
      const miss = unlockedAt(producer, unit) && makesHere(producer, unit) ? [] : ['locked'];   // (a captured Barracks, War Factory or Helipad adds the other faction's units, v6.06)   // (the other faction's units too, v5.74; Stalkers only at a captured ruined Barracks, v5.84)
      const docked = unit === 'heli' && padHeli(producer);
      const vis = miss.length ? 'none' : '';   // locked units stay hidden too (v5.53)
      if (btn.style.display !== vis) btn.style.display = vis;
      const nq = producer.qTypes.filter(q => q === unit).length;   // (how many of it are queued, v6.03)
      const label = docked ? 'Helicopter: this pad has one' : `${SHORT[unit] || NAMES[unit]} $${COST[unit]}${nq ? ' ×' + nq : ''}`;
      if (btn.textContent !== label) btn.textContent = label;
      btn.disabled = miss.length > 0 || !!docked || !producer.built || producer.queue >= maxQueueOf(producer);   // (v5.86: paid as it trains)
    }
  }

  let text;
  if (flash && performance.now() - flash.t < 2500) text = flash.text;
  else if (game.paused) text = 'Paused';
  else if (placing && placing.type === 'wall') text = !placing.anchor ? 'Tap where the wall starts' : placing.end ? 'Tap the end again to build (or Build wall)' : 'Tap where the wall ends (or tap the start again for one piece)';
  else if (placing && placing.rally) text = 'Tap where new units should go (tap the building to clear it)';
  else if (placing && placing.strike) text = strikeKind(0) === 'barrage' ? (placing.ghost ? 'Tap the circle again (or Call strike) to fire the Barrage' : 'Orbital Barrage: tap ground you can see') : placing.ghost ? 'Tap the strip again (or Call strike) to send the plane' : 'Napalm Strike: tap ground you can see';
  else if (placing) text = placing.ghost ? 'Tap the square again (or Place here) to build' : `Tap inside the green area to place your ${NAMES[placing.type].toLowerCase()}`;
  else if (settler) text = 'Settler — move somewhere open, then Deploy';
  else if (hq) text = extraHqs(0) ? `Headquarters — ${extraHqs(0) + 1} HQs: +${Math.round(HQ_BONUS * extraHqs(0) * 100)}% build speed` : 'Headquarters';
  else if (ruinSel) text = ruinSel.team === NEUTRAL
    ? `Ruined ${NAMES[ruinSel.type]} — neutral. Send an Engineer to capture it, then repair it to half to bring it back into use` + (ruinSel.type === 'barracks' && factionOf(0) === 'ashen' ? '. The only place to train Stalkers' : '')
    : ruinSel.team === 0 ? `Ruined ${NAMES[ruinSel.type]}: ${Math.floor(ruinSel.hp / ruinSel.maxHp * 100)}% — repair it to ${RUIN_WORKS * 100}% with Engineers to bring it back into use` : `Ruined ${NAMES[ruinSel.type]} (enemy)`;
  else if (sel.length === 1 && sel[0].type === 'gate') text = 'Gate — opens for your units, enemies must destroy it';
  else if (sel.length === 1 && sel[0].type === 'wall') text = 'Wall';
  else if (sel.length === 1 && sel[0].type === 'power') text = sel[0].built
    ? `Power Plant — you build ${Math.round((powerBoost(0) - 1) * 100)}% faster${plantBoost(0) >= POWER_MAX ? ' (Power Plants maxed)' : ''}`
    : `Power Plant: ${Math.floor(sel[0].progress * 100)}% built`;
  else if (sel.length === 1 && sel[0].type === 'derrick') text = sel[0].team === 0
    ? 'Oil Derrick — pays $' + STATS.derrick.pay + ' every ' + STATS.derrick.payEvery + 's, $1 at a time'
    : 'Oil Derrick — neutral. Send an Engineer to capture it: $' + STATS.derrick.pay + ' every ' + STATS.derrick.payEvery + 's';
  else if (sel.length === 1 && sel[0].type === 'house') text = 'Village house';
  else if (sel.length === 1 && sel[0].type === 'medbay') text = sel[0].built ? 'Medbay — heals up to 5 infantry or 1 vehicle standing on it' + (sel[0].healing ? ' (healing ' + sel[0].healing + ')' : '') + '. Select units, then tap it' : 'Medbay: building…';
  else if (sel.length === 1 && sel[0].type === 'reactor') text = sel[0].built ? `Nuclear Reactor — power worth ${REACTOR_PLANTS} Power Plants (you build ${Math.round((powerBoost(0) - 1) * 100)}% faster). Unlocks the Heavy Tank, the Laser Turret and the Satellite Radar` : `Nuclear Reactor: ${Math.floor(sel[0].progress * 100)}% built`;
  else if (sel.length === 1 && sel[0].type === 'satellite') text = sel[0].built ? 'Satellite Radar — you see everything on ground you have explored (not hidden infantry in forests). Unlocks the Napalm Strike' + (sel[0].team === 0 ? (napalmWait(0) > 0 ? ` (next strike in ${Math.ceil(napalmWait(0))} s)` : ' (Napalm Strike ready)') : '') : `Satellite Radar: ${Math.floor(sel[0].progress * 100)}% built`;
  else if (sel.length === 1 && sel[0].type === 'radar') text = sel[0].built ? 'Radar — reveals everything within ' + STATS.radar.sight + ', over rocks and cliffs (not hidden infantry in forests)' : 'Radar: ' + Math.floor(sel[0].progress * 100) + '% built';
  else if (sel.length === 1 && sel[0].type === 'bulwark') text = `Bulwark: ${(sel[0].cargo || []).length}/${BULWARK_CAP} aboard` + ((sel[0].cargo || []).length ? ' — Unload to let them out' : ' — select infantry and tap it to load them');
  else if (sel.length === 1 && sel[0].type === 'refinery') text = sel[0].built ? 'Refinery — buy Extractors at the War Factory' : `Refinery: ${Math.floor(sel[0].progress * 100)}% built`;
  else if (sel.length === 1 && isTurretType(sel[0].type)) text = !sel[0].built ? `${NAMES[sel[0].type]}: ${Math.floor(sel[0].progress * 100)}% built` : NAMES[sel[0].type] + ' — ' + TURRET_INFO[sel[0].type];
  else if (sel.length === 1 && sel[0].type === 'sam') text = sel[0].built ? 'SAM Site — waits underground and comes up to shoot down enemy aircraft in range (nothing else)' : `SAM Site: ${Math.floor(sel[0].progress * 100)}% built`;
  else if (sel.length === 1 && sel[0].type === 'helipad' && sel[0].built && padHeli(sel[0])) { const h = padHeli(sel[0]); text = `Helipad — its helicopter is ${h.landed ? 'docked here (' + h.ammo + '/' + STATS.heli.ammo + ' missiles)' : 'out flying'}`; }
  else if (sel.length === 1 && sel[0].type === 'airlift') { const a = sel[0], n = (a.cargo || []).length, o = a.order; text = `Skylift: ${n}/${BULWARK_CAP} aboard — ` + (o && o.unload ? 'landing to let them out' : o ? 'flying' : a.landed ? (n ? 'landed. Unload to let them out, or tap ground to fly there' : 'landed. Select infantry and tap it to load them') : 'landing'); }
  else if (sel.length === 1 && sel[0].air) {
    const h = sel[0], o = h.order;
    text = `Attack Helicopter: ${h.ammo}/${STATS.heli.ammo} missiles — ` + (h.landed && !padOf(h) ? 'landed: no Helipad to go home to, build one to reload' : h.landed ? (h.ammo < STATS.heli.ammo ? 'reloading on its pad' : 'docked. Tap an enemy to attack, or ground to fly there')
      : o && o.type === 'return' ? 'flying home' : !padOf(h) ? 'no Helipad to land on: build one to reload' : o && o.type === 'attack' ? 'attacking' : o && o.arrived ? 'on watch: goes home if nothing turns up' : 'flying there');
  }
  else if (producer) text = producer.built ? `${NAMES[producer.type]}${producer.queue ? ' — making ×' + producer.queue : ''}` : `${NAMES[producer.type]}: ${Math.floor(producer.progress * 100)}% built`;
  else if (extractors.length === 1 && sel.length === 1) text = extractorStatus(extractors[0]);
  else if (sel.length === 1 && sel[0].type === 'engineer') {
    const o = sel[0].order;
    text = o && o.type === 'repair' ? 'Engineer: repairing' : o && o.type === 'capture' ? 'Engineer: going in to capture' : o && o.type === 'buildTurret' ? `Engineer: on the way to build a ${NAMES[o.kind]}` : o && o.type === 'buildWall' ? `Engineer: building walls (${(sel[0].wallQ || []).length} to go)` : 'Engineer — tap your damaged building to repair, an enemy building or Oil Derrick to capture, or pick a turret, Wall or Gate below and tap where it goes';
  } else if (sel.length) {
    const counts = {};
    for (const e of sel) counts[e.type] = (counts[e.type] || 0) + 1;
    const plural = { soldier: 'soldiers', buggy: 'buggies', extractor: 'extractors', grenadier: 'grenadiers', rocket: 'rocket soldiers', sniper: 'snipers', light: 'light tanks', heavy: 'heavy tanks', artillery: 'artillery', flamer: 'flamethrowers', flametank: 'flame tanks', mrl: 'rocket launchers', engineer: 'engineers', settler: 'settlers', civilian: 'civilians', heli: 'helicopters', bike: 'rocket bikes', bulwark: 'bulwarks', stalker: 'stalkers', veil: 'veils', airlift: 'skylifts' };
    const parts = Object.entries(counts).map(([t, n]) => `${n} ${n > 1 ? plural[t] || t + 's' : (SHORT[t] || NAMES[t]).toLowerCase()}`);
    text = parts.join(', ') + (sel.some(e => e.team === 0 && STATS[e.type] && STATS[e.type].flame) ? ' — tap to move, or tap trees to burn them' : ' — tap to move');
  } else text = hqOf(0) || (game.mission && !game.ents.some(e => e.team === 0 && e.type === 'settler')) ? 'Drag to scroll, pinch to zoom' : game.landing && game.landing.phase !== 'leave' ? 'Your Settler is coming ashore…' : 'Tap your settler to begin';
  // (v5.86) something of yours waiting for money: say so
  const waitSel = sel.length === 1 && sel[0].team === 0 ? sel[0] : null;
  if (waitSel && game.credits[0] < 1 && !game.sandbox && ((waitSel.payFor && !waitSel.built) || (waitSel.built && waitSel.queue > 0 && PRODUCES[waitSel.type]))) text += ' — waiting for money';
  ui.info.textContent = text;
}

function endGame(won) {
  game.over = won ? 'win' : 'lose';
  sfxUI(won ? 'win' : 'lose');
  clearSave();   // (a finished game can't be continued)
  game.selected.clear(); game.placing = null;
  ui.ovTitle.textContent = won ? 'You win!' : 'You Lose';
  if (game.spectate) { const w = factionOf(won ? 0 : 1); ui.ovTitle.textContent = (w ? FACTIONS[w].name : (won ? 'Side 1' : 'Side 2')) + ' wins!'; }
  const how = game.hqCaptured ? 'captured' : 'destroyed';
  ui.ovText.textContent = won ? 'You ' + how + ' the enemy Headquarters.' : 'Your Headquarters was ' + how + '.';
  showResults();
  ui.ovBtn.textContent = game.spectate ? 'Watch again' : 'Play again';
  showScreen('over');   // results, Play again, Save game report, Main menu
  ui.overlay.style.display = 'flex';
}
// ---------- Game report: a file you can save or share, with the whole game's numbers ----------
function reportSnapshot() {   // where both sides stand right now
  const side = team => {
    const mine = game.ents.filter(e => e.team === team && e.hp > 0), army = {};
    for (const u of mine) if (isCombat(u) || u.type === 'engineer') army[u.type] = (army[u.type] || 0) + 1;
    const st = game.stats[team];
    return { money: Math.round(game.credits[team]), earned: Math.round(st.earned), spent: Math.round(st.spent),
      army: Object.values(army).reduce((a, b) => a + b, 0), armyByType: army,
      buildings: mine.filter(e => isBuilding(e) && !isWallType(e.type)).length, walls: mine.filter(e => isWallType(e.type)).length,
      extractors: mine.filter(e => e.type === 'extractor').length, derricks: mine.filter(e => e.type === 'derrick').length,
      ruinsWorking: mine.filter(e => e.ruin && ruinWorks(e)).length, ruinsBroken: mine.filter(e => e.ruin && !ruinWorks(e)).length,
      turrets: mine.filter(e => isTurretType(e.type)).length };
  };
  return { t: Math.round(game.time), you: side(0), enemy: side(1), enemyWavesSent: game.ai.wavesSent || 0 };
}
function reportHits(team) {
  const out = {};
  for (const [type, k] of Object.entries(game.track.hits[team])) out[type] = { kills: k.kills, killValue: Math.round(k.killValue), damageValue: Math.round(k.damageValue) };
  return out;
}
function buildReport() {   // (a spectated game, v5.78: 'blue' and 'red' instead of 'you' and 'enemy', and who won)
  const r = buildReportRaw();
  if (!game.spectate) return r;
  const swap = v => Array.isArray(v) ? v.map(swap) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k === 'you' ? 'blue' : k === 'enemy' ? 'red' : k, swap(x)])) : v;
  const out = swap(r);
  out.spectated = true;
  out.result = !game.over ? 'in progress' : (FACTIONS[factionOf(game.over === 'win' ? 0 : 1)] || { name: game.over === 'win' ? 'Blue' : 'Red' }).name + ' won (' + (game.over === 'win' ? 'blue' : 'red') + ')';
  return out;
}
function buildReportRaw() {
  return {
    game: 'Mini RTS', version: (typeof PATCH_NOTES !== 'undefined' && PATCH_NOTES[0].version) || '?', saved: new Date().toISOString(),
    map: mapChoice === 'random' ? `random-${randomSize} #${mapNumber}` : mapChoice, mission: campaignId || undefined, difficulty: difficulty,   /* (mission: which campaign mission, v5.80; Legion 2 is played on Legion 1's map) */ factions: { you: factionOf(0), enemy: factionOf(1) }, sandbox: !!game.sandbox, secondsPlayed: Math.round(game.time), result: game.over || 'in progress',
    stats: { you: game.stats[0], enemy: game.stats[1] },
    made: { you: game.track.made[0], enemy: game.track.made[1] }, built: game.track.built ? { you: game.track.built[0], enemy: game.track.built[1] } : undefined, lost:   /* (built: buildings, walls and gates by type, v5.83) */ { you: game.track.lost[0], enemy: game.track.lost[1] },
    byUnit: { you: reportHits(0), enemy: reportHits(1) },
    whoKilled: { you: game.track.whoKilled[0], enemy: game.track.whoKilled[1] },   // killer type -> { victim type: count }, for each side's killers   // per unit type: kills, value of what it killed, value of the damage it did ($, from prices)
    now: reportSnapshot(),
    enemyAI: { wavesSent: game.ai.wavesSent || 0, pulledFromPosts: game.ai.peckPulled || 0, nextWaveSize: game.ai.waveSize || 0, turretsBuilt: game.ai.turretsBuilt || 0 },
    timeline: game.track.timeline,
  };
}
async function saveReport() {
  const r = buildReport(), name = 'mini-rts-report-' + (r.mission || r.map) + '-' + r.difficulty + '-' + r.saved.slice(0, 16).replace(/[:T]/g, '-') + '.json';
  const file = new File([JSON.stringify(r, null, 1)], name, { type: 'application/json' });
  try {   // on phones: the share sheet (save it to Files, or send it straight on)
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Mini RTS game report' }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;   // otherwise: download it
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// the results table: you and the enemy side by side
function showResults() {
  const box = document.getElementById('results'); if (!box) return;
  const s = game.stats, t = Math.floor(game.time), mins = Math.floor(t / 60), secs = String(t % 60).padStart(2, '0');
  const n = v => Math.round(v).toLocaleString('en-GB'), money = v => '$' + n(v);
  const rows = [
    ['Troops made', s[0].units, s[1].units, n], ['Buildings made', s[0].buildings, s[1].buildings, n], ['Walls and gates built', s[0].walls, s[1].walls, n],
    ['Enemy troops killed', s[0].kills, s[1].kills, n], ['Enemy buildings destroyed', s[0].destroyed, s[1].destroyed, n],
    ['Troops lost', s[0].unitsLost, s[1].unitsLost, n], ['Buildings lost', s[0].buildingsLost, s[1].buildingsLost, n],
    ['Buildings captured', s[0].captured, s[1].captured, n], ['Money earned', s[0].earned, s[1].earned, money], ['Money spent', s[0].spent, s[1].spent, money],
  ];
  box.innerHTML = '<div class="resTime">Time played <b>' + mins + ':' + secs + '</b></div><table><tr><th></th><th class="you">' + crestSVG(factionOf(0), 34) + (game.spectate ? '<br>Blue' : '<br>You') + (factionOf(0) ? '<br><small>' + FACTIONS[factionOf(0)].name + '</small>' : '') + '</th><th class="foe">' + crestSVG(factionOf(1), 34) + (game.spectate ? '<br>Red' : '<br>Enemy') + (factionOf(1) ? '<br><small>' + FACTIONS[factionOf(1)].name + '</small>' : '') + '</th></tr>' +
    rows.map(([label, a, b, f]) => '<tr><td>' + label + '</td><td>' + f(a) + '</td><td>' + f(b) + '</td></tr>').join('') + '</table>';
  box.style.display = 'block';
}

// ---------- Campaign (v5.76) ----------
// A mission sets up its own start, gives you a list of objectives that tick off as you go, sends short radio messages,
// and decides for itself when you've won or lost. Missions run on Easy. Only Legion 1 so far; the list shows what's next.
const MISSIONS = {
  legion1: {
    side: 'The Legion', num: 1, title: 'Beachhead',
    briefing: 'The Ashen have a small base tucked behind the mountains. Five landing craft will put you ashore with ' +
      '15 Soldiers and 2 Scout Buggies, and two Engineers follow a minute later. There is no Headquarters for you on this one: find a way through the mountains and capture the Ashen Headquarters with an Engineer. It must be captured: if it is destroyed, the mission fails. Keep at least one Engineer alive. They also have 3 SAM Sites: destroy them so our Skylift can fly in.' +
      '<br><small>Missions are new: more to come.</small>',
  },
  legion2: {
    side: 'The Legion', num: 2, title: 'Holdout',
    briefing: 'The Ashen Headquarters is ours, and the Ashen want it back. With their SAM Sites gone, a Skylift is bringing in 5 Soldiers, and you have ' +
      '$1,000: you can build Power Plants, Barracks (Soldiers only) and a Refinery for the ore beside the base. We know this ground, so the whole map is in view. ' +
      'Their boats will land on the beach where we came ashore, and they will come in waves. Hold the Headquarters and beat every attack.',
  },
  legion4: {
    side: 'The Legion', num: 4, title: 'River Crossing',
    briefing: 'The Ashen hold the far bank. Their base is up on a plateau in the south-east corner, with one ramp closed by a gate, and they will build up ' +
      'and come for you across the only bridge. A Sniper and 5 Soldiers go in first, at the top left, and you have $1,500. ' +
      'Ashen Soldiers are already where you want your base: clear them out, and your Settler and 2 Light Tanks will follow. Then set up. You can build Power Plants, Refineries, Barracks ' +
      '(Soldiers, Grenadiers, Snipers and Engineers), a War Factory (Scout Buggies, Light Tanks and Artillery), a Radar, a Medbay, Walls, Gates and Machine Gun Turrets. Your base sits on a plateau, and with all these hills and plateaus Snipers will be useful: high ground lets units see and shoot further. There is an Ashen SAM Site to the north-east: take it out and we can fly in Rocket Soldiers. Destroy every Ashen unit and building.',
  },
  legion3: {
    side: 'The Legion', num: 3, title: 'Into the Hills',
    briefing: 'The Ashen have dug in behind a wall at the far end of the old road, in the hills to the north-east. Your Settler is ' +
      'coming in at the bottom right with 5 Soldiers and 5 Grenadiers, and $1,500. Set up a base and mine the ore along the road: you can build Power Plants, ' +
      'Refineries, Barracks (Soldiers, Grenadiers and Engineers) and a War Factory (Scout Buggies). ' +
      'Watch the forests by the road: Rocket Soldiers hide in them. The Ashen will replace what they lose. Destroy every Ashen unit and building.',
  },
};
const MISSION_LIST = [   // the campaign screen (locked ones are coming later)
  { id: 'legion1', side: 'legion', label: 'Legion 1: Beachhead' }, { id: 'legion2', side: 'legion', label: 'Legion 2: Holdout' }, { id: 'legion3', side: 'legion', label: 'Legion 3: Into the Hills' }, { id: 'legion4', side: 'legion', label: 'Legion 4: River Crossing' }, { side: 'ashen', label: 'Ashen 1: coming soon' },
];
// Legion 1 (your design): five boats come in at the bottom right, where your drawing's arrows are: two with a Scout Buggy
// each, then 4 s later three with 5 Soldiers each. No HQ for you. The Ashen base: HQ, 2 Power Plants, a Barracks and a
// Refinery; they can't build anything more, only train Soldiers, and start with 2 Buggies.
const L1_BOATS = [
  { at: 1, units: ['buggy'], dx: -130 }, { at: 1, units: ['buggy'], dx: 50 },
  ...[-230, -40, 140].map(dx => ({ at: 5, units: ['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], dx })),
  { at: 60, units: ['engineer', 'engineer'], dx: -40, engineers: true },   // a minute in: 2 Engineers to capture the Ashen HQ (your call)
];
// Ashen Soldiers already posted when it starts (your red dots): two at the top of the right-hand passage, two each side of
// the corridor between the mountains, and three on the beach to the west, who go for your landing almost at once
const L1_POSTS = [[1630, 175], [1630, 306], [1590, 240], [351, 1366], [177, 1407], [265, 1400], [1515, 1432], [1671, 1551], [1610, 1500]];   // (one more in each pair since v5.78, your call)
const L1_RAIDERS = [[474, 2019], [501, 2119], [400, 2138], [440, 2080]];   // (and a fourth on the beach)
const L1_CANNONS = [[347, 409], [480, 1852]];
const L1_SAMS = [[200, 1018], [1202, 1211], [561, 1788]];   // (v5.87, your squares: 3 Ashen SAM Sites to destroy, so our Skylift can fly in for Legion 2)
// Ashen Buggies (your call): one beside the beach Cannon, one with the pair on the right of the corridor, one kept at home
const L1_BUGGIES = [[410, 1800, true], [1595, 1490, true], [1150, 790, false]];   // Cannon Turrets (your turquoise marks): outside the cup's western way in, and at the gap out of the landing
const L1_TRAIN_EVERY = 30;   // Legion 1: seconds between the Ashen Barracks' Soldiers
const L1_ASHEN = { hq: [1150, 660], buildings: [['power', 1330, 560], ['power', 1330, 720], ['barracks', 930, 640], ['refinery', 1080, 880]], army: 8 };
function missionSpot(x, y, size) {   // the nearest place a building of this size could stand
  if (siteIsFree(x, y, size)) return { x, y };
  for (let r = 20; r < 500; r += 20) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (siteIsFree(px, py, size)) return { x: px, y: py }; }
  return { x, y };
}

// Legion 2 "Holdout" (v5.79, your design): Legion 1's map. You hold the Headquarters you took from the Ashen (the only
// building); a Skylift flies in 5 Soldiers; $1,000; you can build only Power Plants, Barracks (Soldiers only) and a
// Refinery; the whole map is in view. The Ashen try to take it back: 2 Rocket Bikes storm in through the cup's western
// opening at once, then boats land on the beach where you came ashore in Legion 1. Beat every attack to win.
const L2_HQ = [1150, 660];
const L2_ONLY = ['power', 'barracks', 'refinery', 'soldier', 'extractor'];
const L2_BIKES_FROM = [[40, 640], [40, 760], [40, 700]];
const L2_FOOT_FROM = [[170, 680], [170, 710], [170, 740]];   // the opening wave's Soldiers, a little way in from the western edge   // the cup's western opening, at the map's left edge
const L2_WAVES = [   // at: seconds; boats: what each landing craft carries (5 infantry or 1 vehicle); bikes: Rocket Bikes from the west (your timings; every one 20 s later since v6.04, your call: 0:55, 2:20, 4:20)
  { at: 0, bikes: 2, bikesAfter: 26 },   // the opening: 2 Rocket Bikes from the west, setting off at 0:26 (0:06 until v6.04: your call, 20 s later; 5 s later before that since your play test), at the base at about 0:35
  { at: 55, boats: [['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], ['soldier', 'soldier', 'soldier', 'soldier', 'soldier']], later: { after: 7, boats: [['buggy'], ['buggy']] } },   // (one wave since v5.82, your call: the Buggies' boats still put out 7 s behind, at 0:42, being faster, and the wave waits for them before it marches)
  { at: 140, boats: [['bike'], ['bike'], ['bike'], ['buggy'], ['buggy'], ['buggy']] },   // (3 bikes and 3 Buggies since your first play test, the bikes by boat too)
  { at: 260, boats: [['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], ['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], ['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], ['light'], ['light']], last: true },   // (the last wave: 2 Light Tanks and 15 Soldiers; the 2nd tank since your game, v5.80)
];
const L2_DX = [-230, -40, 140, -130, 50, 230];
const L2_RALLY = [520, 2080];   // where a landed wave gathers before it sets off: the beach's western end, by the way up off it (v5.80)
// Legion 3 "Into the Hills" (v5.87, your design): your drawing turned on its side. Your Settler drives in at the bottom-right
// corner with 5 Soldiers and 5 Grenadiers, $1,500, everything the Legion can build. The Ashen hold a walled base in the top
// right (the road goes in through a gap); a fixed garrison (defaults: about 10 Soldiers, 4 Rocket Soldiers, 2 Light Tanks,
// 2 Rocket Bikes, 2 Cannon Turrets at the gap, 4 Stalkers in the forests by the road) that trains replacements for its
// losses (your call: a mix) but doesn't come after you. Win: every Ashen unit and building destroyed (walls aside).
// v5.89 (your calls 1 Dec): the campaign brings in buildings and units a few at a time, so here you can build only Power Plants,
// Refineries, Barracks (Soldiers, Grenadiers, Engineers) and a War Factory (Scout Buggies only: no extra Extractors). The Ashen
// keep to their side of that list: Soldiers, Rocket Soldiers, Engineers, Buggies and Rocket Bikes (their Light Tanks became
// Buggies and their forest Stalkers Rocket Soldiers); they keep their 2 Cannon Turrets at the gap.
const L3_ONLY = ['power', 'refinery', 'barracks', 'factory', 'soldier', 'grenadier', 'engineer', 'buggy'];
const L3_ASHEN = { hq: [2808, 323], buildings: [['barracks', 2520, 250], ['factory', 2600, 610], ['refinery', 2380, 720], ['power', 2900, 620], ['power', 2900, 800]] };
const L3_WALL = { x: 2138, pieces: [[0, 259], [556, 880]] };   // the wall line, with the gap for the road between them
const L3_CANNONS = [[2215, 330], [2215, 500],
  [1208, 626], [628, 1603], [215, 1677]];   // (v5.91, your blue dots: one by the mountain's tip, two by the Derrick)
const L3_SAMS = [[2263, 106], [2664, 853], [1185, 895], [896, 1586]];   // (v5.91, your yellow dots: by the wall, in the base, in the middle, by the Derrick)
const L3_DERRICK = [472, 1822];   // (v5.91, your black circle: an Oil Derrick the Ashen already hold; capture it with an Engineer)
const L3_ROAD_GUARDS = [['buggy', 470, 1555], ['soldier', 430, 1530], ['soldier', 450, 1575], ['soldier', 505, 1550]];   // (your call: on the road just above the Derrick; not replaced)
const L3_TIP_GUARDS = [['bike', 916, 455], ['bike', 1090, 402], ['soldier', 981, 416], ['soldier', 916, 537], ['soldier', 1000, 470], ['rocket', 964, 511], ['rocket', 1055, 514]];   // (v5.91, your red dots: in the wood at the mountain's tip; not replaced)
const L3_GARRISON = [   // [type, x, y]: their posts (and where a replacement goes)
  ...[[2260, 380], [2290, 430], [2260, 480], [2330, 400], [2330, 460], [2600, 420], [2650, 470], [2700, 420], [2480, 520], [2530, 560]].map(([x, y]) => ['soldier', x, y]),
  ...[[2380, 360], [2380, 520], [2750, 520], [2470, 380]].map(([x, y]) => ['rocket', x, y]),
  ['buggy', 2340, 600], ['buggy', 2420, 300], ['bike', 2560, 760], ['bike', 2700, 700],   // (Light Tanks until v5.89)
];
const L3_STALKERS = [[880, 430], [1150, 560], [1050, 1150], [1380, 1050]];   // in the forests along the road (not replaced): Rocket Soldiers since v5.89 (Stalkers before)
// The opening ambush (v5.90, your calls): at the east edge of the big wood west of your start (about 1,290 away), 3 Soldiers and
// 3 Rocket Soldiers set off (at L3_AMBUSH_AT) and 2 Buggies 10 s later, so they arrive together (measured: Buggies 11-12 s on the way,
// infantry 21-25 s). Since your call they set off at 0:35 (Buggies 0:45), arriving about 0:51-0:54. Once all 8 are gone, 2 Buggies and a Light Tank drive in from the bottom-right corner as your reinforcements.
const L3_WARN_AT = 15;   // (v5.98, your call after a friend lost all 10 starting troops to the ambush: a radio warning about 37 s before it lands)
const L3_AMBUSH_AT = 35;   // (15 at first; pushed back 20 s, your call, so you can deploy and get going before it lands)
const L3_AMBUSH = [['soldier', 1410, 1700], ['soldier', 1405, 1640], ['soldier', 1400, 1760], ['rocket', 1420, 1580], ['rocket', 1380, 1670], ['rocket', 1375, 1730],   // in among the trees
  ['buggy', 1475, 1700, 10], ['buggy', 1475, 1760, 10]];   // at the wood's edge (Buggies can't hide), setting off 10 s after the infantry
const L3_REINF = ['buggy', 'buggy', 'light'];
const L3_BASE_BOTTOM = 1000;   // (the walled base lies above this, north of the mountain: only a hit up there calls out the garrison, not one on the ambush in the woods by your start)
const L3_REPLACE_EVERY = 1, L3_INCOME = 3;   // the Ashen earn $3 a second to pay for replacements (no ore of their own inside the wall)
// Counter-attacks (v6.12, your call after Gabriel's game: the Ashen sat on $7,052 they never spent). From 6:00, with their posts
// filled and $1,500 in the bank, they train a raid at their Barracks and War Factory, gather by the Barracks, then all set off
// together for your Headquarters (attack-move: fighting whatever they meet). At least 2.5 minutes between one setting off and the next.
const L3_RAID = ['soldier', 'soldier', 'soldier', 'soldier', 'rocket', 'rocket', 'flamer', 'bike'];   // $1,400
// A lone raider every 2 minutes (v6.12, your call): from 2:00 they train one unit at a time (Soldier, Rocket Soldier, Rocket Bike,
// Soldier, Flamethrower, round again) and send it at your Headquarters on its own. No radio for these. Posts come first.
const L3_HARASS = ['soldier', 'rocket', 'bike', 'soldier', 'flamer'], L3_HARASS_FROM = 120, L3_HARASS_EVERY = 120;
const L3_KNOWN_ORE = 1500;   // (v6.12) the Ashen know the ore within this far of their Refinery by road: their Extractor used to know only the field by your start (seen from their ambush) and drove 4,000 to it
const L3_RAID_FROM = 360, L3_RAID_BANK = 1500, L3_RAID_GAP = 150, L3_RAID_WAIT = 120;   // (it goes with what it has after 2 minutes, if a maker is lost)
// (they earn about $10 a second here, with their Oil Derrick: with $3,000 or more in the bank a raid is twice the size, 16 units, so the money gets used)
function deepForestNear(x, y) {   // the nearest spot with forest all round it (to hide infantry in)
  const deep = (px, py) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (terrainAt(px + dx * TC, py + dy * TC) !== T.FOREST) return false; return true; };
  for (let r = 0; r <= 300; r += 12) for (let a = 0; a < 6.28; a += 0.4) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (deep(px, py)) return [px, py]; }
  return [x, y];
}
function legion3Setup(M) {
  M.attackers = []; M.only = L3_ONLY;
  game.credits[0] = 1500; game.credits[1] = 1500;
  const mk = (type, x, y) => { const p = missionSpot(x, y, STATS[type].size); const b = spawn(type, 1, p.x, p.y); b.built = true; b.progress = 1; b.hp = b.maxHp; return b; };
  const hq = mk('hq', ...L3_ASHEN.hq); hq.unfold = 1;
  for (const [type, x, y] of L3_ASHEN.buildings) mk(type, x, y);
  for (const [x, y] of L3_CANNONS) mk('cannon', x, y);
  for (const [x, y] of L3_SAMS) mk('sam', x, y);
  { const p = missionSpot(L3_DERRICK[0], L3_DERRICK[1], STATS.derrick.size); const d = spawn('derrick', 1, p.x, p.y); d.villageOut = true; }   // (no village here: no Civilians come out when it's taken)
  M.road = L3_ROAD_GUARDS.map(([type, x, y]) => { const u = spawn(type, 1, x, y); u.mission = true; u.role = 'mission'; u.facing = Math.PI / 2; return u.id; });
  M.tip = L3_TIP_GUARDS.map(([type, x, y]) => { const [gx, gy] = type === 'bike' ? [x, y] : deepForestNear(x, y); const u = spawn(type, 1, gx, gy); u.mission = true; u.role = 'mission'; u.facing = Math.PI / 2; return u.id; });
  for (const [y0, y1] of L3_WALL.pieces) for (let y = y0 + TC / 2; y < y1; y += TC) {
    const wx = Math.floor(L3_WALL.x / TC) * TC + TC / 2, wy = Math.floor(y / TC) * TC + TC / 2;
    if (terrainAt(wx, wy) !== T.GRASS) break;   // the wall stops where the mountain starts (your report: it ran into the rock)
    const w = spawn('wall', 1, wx, wy); w.built = true;
  }
  bldDirty = true;
  const ref = game.ents.find(e => e.team === 1 && e.type === 'refinery'); if (ref) { const x = releaseUnit(ref, 'extractor'); x.order = null; }
  if (ref) { const d = roadFromRefinery(ref); for (const o of game.ore) if (roadTo(d, o.x, o.y) <= L3_KNOWN_ORE) fog[1].exp[cellIndex(o.x, o.y)] = 1; }   // (they know the ore near home, v6.12)
  M.posts = L3_GARRISON.map(([type, x, y], i) => { const u = spawn(type, 1, x, y); u.mission = true; u.role = 'mission'; u.post = i; u.facing = Math.PI; return { type, x, y, id: u.id }; });
  for (const [x, y] of L3_STALKERS) {   // in among the trees: the nearest spot with forest all round it
    const at = deepForestNear(x, y);
    const u = spawn('rocket', 1, at[0], at[1]); u.mission = true; u.role = 'mission';
  }
  // you: the Settler and 10 infantry drive in from the bottom-right corner
  const settler = spawn('settler', 0, W - 60, H - 40); settler.order = { type: 'move', x: START[0].x, y: START[0].y };
  const inf = ['soldier', 'soldier', 'soldier', 'soldier', 'soldier', 'grenadier', 'grenadier', 'grenadier', 'grenadier', 'grenadier'];
  inf.forEach((t, i) => { const u = spawn(t, 0, W - 40 - (i % 5) * 26, H - 20 - Math.floor(i / 5) * 26 + 40 * 0); u.order = { type: 'move', x: START[0].x - 90 + (i % 5) * 30, y: START[0].y + 70 + Math.floor(i / 5) * 30 }; });
  M.ambush = L3_AMBUSH.map(([type, x, y, wait]) => { if (type !== 'buggy') [x, y] = deepForestNear(x, y); const u = spawn(type, 1, x, y); u.ambushWait = wait || 0; u.mission = true; u.role = 'mission'; u.facing = Math.atan2(START[0].y - y, START[0].x - x); return u.id; });
  M.hq = hq.id;
  cam.x = START[0].x - 150; cam.y = START[0].y; clampCam();
  setObjectives([{ id: 'set', text: 'Set up your base (deploy the Settler)' }, { id: 'all', text: 'Destroy every Ashen unit and building', at: { x: hq.x, y: hq.y } }]);
  missionRadio('Command: The Ashen are walled in at the end of this road, in the hills to the north-east. Set up camp and build up.', 2);
  missionRadio('Command: Scouts report Ashen troops massing in the big wood to your west. They\'ll hit you within the minute. Get ready!', L3_WARN_AT);
  missionRadio('Command: Careful in the forests by the road. Rocket Soldiers are hiding in the trees.', 60);
}
function legion3Harass(M, bar, fac) {   // (once a second)
  const H = M.harass || (M.harass = { next: L3_HARASS_FROM, k: 0, type: null, at: 0 });
  if (H.type) {   // waiting for it to come out
    const u = game.ents.find(e => e.team === 1 && isUnit(e) && e.hp > 0 && !e.mission && e.type === H.type);
    if (u) {
      u.mission = true; u.role = 'mission';
      const hq = game.ents.find(e => e.team === 0 && e.type === 'hq' && e.hp > 0) || game.ents.find(e => e.team === 0 && isBuilding(e) && !isWallType(e.type) && e.hp > 0);
      if (hq) u.order = { type: 'attackmove', x: hq.x, y: hq.y };
      H.type = null; H.next = M.t + L3_HARASS_EVERY;
    } else if (M.t - H.at > 60) { H.type = null; H.next = M.t + L3_HARASS_EVERY; }   // (its maker was lost, or something else took it)
    return;
  }
  if (M.t < H.next || M.posts.some(p => p.waiting || !(byId(p.id) && byId(p.id).hp > 0))) return;
  const t = L3_HARASS[H.k % L3_HARASS.length], maker = t === 'bike' ? fac : bar;
  if (!maker) { H.k++; return; }
  if (maker.queue < 2 && produce(maker, t)) { H.type = t; H.at = M.t; H.k++; }
}
function legion3Raid(M, bar, fac) {   // (once a second)
  const R = M.raid;
  if (!R) {
    const postsWaiting = M.posts.some(p => p.waiting || !(byId(p.id) && byId(p.id).hp > 0));
    if (M.t < L3_RAID_FROM || postsWaiting || game.credits[1] < L3_RAID_BANK || M.t < (M.raidNext || 0) || (!bar && !fac)) return;
    M.raid = { want: game.credits[1] >= L3_RAID_BANK * 2 ? [...L3_RAID, ...L3_RAID] : L3_RAID.slice(), queued: [], ids: [], since: M.t };
    return;
  }
  // queue the next units (a couple at a time per building, like the posts)
  for (let i = 0; i < R.want.length; i++) {
    const t = R.want[i], maker = t === 'bike' ? fac : bar;
    if (!maker || maker.queue >= 2 || !produce(maker, t)) continue;
    R.queued.push(t); R.want.splice(i, 1); i--;
  }
  // new units out that no post is waiting for join the raid and gather by the Barracks
  const at = bar || fac;
  for (const e of game.ents) if (e.team === 1 && isUnit(e) && e.hp > 0 && !e.mission && isCombat(e)) {
    const k = R.queued.indexOf(e.type);
    if (k < 0) continue;
    R.queued.splice(k, 1); R.ids.push(e.id); e.mission = true; e.role = 'mission';
    if (at) e.order = { type: 'move', x: at.x - 60 + (R.ids.length % 4) * 30, y: at.y + at.size / 2 + 50 + Math.floor(R.ids.length / 4) * 30 };
  }
  const live = R.ids.map(byId).filter(u => u && u.hp > 0);
  const ready = !R.want.length && !R.queued.length;
  if (!ready && M.t - R.since < L3_RAID_WAIT) return;
  // off they go: to your Headquarters, or whatever building of yours is left
  const hq = game.ents.find(e => e.team === 0 && e.type === 'hq' && e.hp > 0) || game.ents.find(e => e.team === 0 && isBuilding(e) && !isWallType(e.type) && e.hp > 0);
  if (live.length && hq) {
    for (const u of live) u.order = { type: 'attackmove', x: hq.x, y: hq.y };
    M.raids = (M.raids || 0) + 1;
    missionRadio(M.raids === 1 ? 'Command: An Ashen raiding party is coming down the road from their base. Get ready!' : 'Command: Another Ashen raid on the way!');
  }
  M.raid = null; M.raidNext = M.t + L3_RAID_GAP;
}
function legion3Update(M) {
  const dt = M.t - (M.lastT || 0); M.lastT = M.t;
  game.credits[1] += L3_INCOME * dt;
  if (game.ents.some(e => e.team === 0 && e.type === 'hq')) objDone('set');
  // the opening ambush: out of the woods at 0:15, after whatever of yours is nearest; when all 8 are gone, your reinforcements drive in
  if (M.ambush && M.t >= L3_AMBUSH_AT) {
    const live = M.ambush.map(byId).filter(u => u && u.hp > 0 && u.team === 1);
    if (!M.ambushGone && !M.ambushOut) { M.ambushOut = true; missionRadio('Command: Movement in the woods! Ashen troops coming your way!'); }
    for (const u of live) if (M.t >= L3_AMBUSH_AT + u.ambushWait) if (!u.order || u.order.type === 'move' || (u.order.type === 'attack' && !(byId(u.order.target) && byId(u.order.target).hp > 0))) {
      const mine = game.ents.filter(e => e.team === 0 && e.hp > 0 && (isUnit(e) || isBuilding(e)) && !isWallType(e.type));
      const t = mine.reduce((b, e) => !b || Math.hypot(e.x - u.x, e.y - u.y) < Math.hypot(b.x - u.x, b.y - u.y) ? e : b, null);
      if (t) u.order = { type: 'attack', target: t.id };
    }
    if (!live.length && !M.ambushGone) {
      M.ambushGone = true;
      missionRadio('Command: Good work. Reinforcements are on their way: 2 Scout Buggies and a Light Tank.');
      L3_REINF.forEach((type, i) => { const u = spawn(type, 0, W - 50 - i * 45, H - 30); u.order = { type: 'move', x: START[0].x + 40 - i * 45, y: START[0].y + 110 }; });
      reinforcementsArrived();
    }
  }
  // replacements: an empty post gets a new unit from the Barracks or War Factory, which walks to it
  if ((M.repT = (M.repT || 0) - dt) <= 0) {
    M.repT = L3_REPLACE_EVERY;
    const bar = game.ents.find(e => e.team === 1 && e.type === 'barracks' && e.built && e.hp > 0), fac = game.ents.find(e => e.team === 1 && e.type === 'factory' && e.built && e.hp > 0);
    const queued = (b, t) => b ? b.qTypes.filter(q => q === t).length : 0;
    for (const post of M.posts) {
      const u = byId(post.id);
      if (u && u.hp > 0) continue;
      const maker = ['buggy', 'bike', 'light'].includes(post.type) ? fac : bar;
      if (!maker || post.waiting) continue;
      if (maker.queue < 2 && produce(maker, post.type)) post.waiting = true;
    }
    // a new unit out of a Barracks or War Factory takes the first empty post of its type
    for (const e of game.ents) if (e.team === 1 && isUnit(e) && e.hp > 0 && !e.mission && isCombat(e)) {
      const post = M.posts.find(p => p.waiting && p.type === e.type && !(byId(p.id) && byId(p.id).hp > 0));
      if (!post) continue;
      post.id = e.id; post.waiting = false; e.mission = true; e.role = 'mission'; e.order = { type: 'move', x: post.x, y: post.y };
    }
    for (const x of game.ents) if (x.team === 1 && x.type === 'extractor' && !x.order) autoHarvest(x);
    legion3Raid(M, bar, fac);
    legion3Harass(M, bar, fac);
  }
  // the base fights back: when something of theirs inside the wall is hit, the garrison goes for the attacker
  const hit = game.ents.find(e => e.team === 1 && e.hp > 0 && e.x > L3_WALL.x - 60 && e.y < L3_BASE_BOTTOM && !(M.ambush || []).includes(e.id) && e.hitAt && game.time - e.hitAt < 2 && byId(e.hitBy) && byId(e.hitBy).team === 0);
  if (hit) { const foe = byId(hit.hitBy); for (const p of M.posts) { const u = byId(p.id); if (u && u.hp > 0 && (!u.order || u.order.type !== 'attack')) u.order = { type: 'attack', target: foe.id }; } }
  else for (const p of M.posts) { const u = byId(p.id); if (u && u.hp > 0 && !u.order && Math.hypot(u.x - p.x, u.y - p.y) > 60) u.order = { type: 'move', x: p.x, y: p.y }; }   // back to their posts
  if (!M.saw && game.ents.some(e => e.team === 1 && isBuilding(e) && !isWallType(e.type) && visibleAt(e.x, e.y, 0))) { M.saw = true; missionRadio('Command: Ashen base in sight. That wall has one way in.'); }
  const theirs = game.ents.filter(e => e.team === 1 && e.hp > 0 && !isWallType(e.type) && (isUnit(e) || isBuilding(e)));
  const left = theirs.length;
  const o = M.obj.find(o => o.id === 'all'), txt = 'Destroy every Ashen unit and building (' + left + ' left)';
  if (o && o.text !== txt) { o.text = txt; showObjectives(); }
  if (M.t > 5 && !left) { objDone('all'); return missionOver(true, 'Every Ashen unit and building is gone. The hills are ours.'); }
  const mine = game.ents.some(e => e.team === 0 && (e.type === 'hq' || e.type === 'settler') && e.hp > 0);
  if (M.t > 5 && !mine) return missionOver(false, 'Your Headquarters and Settler are gone.');
}
// Legion 4: River Crossing (v6.08, your design and drawing). A real base fight: the Ashen computer plays on Normal from the
// start (mines, builds, trains and attacks), from a walled base in the bottom-right corner with one Gate and 4 Cannons
// (your purple dots: two by the bridge, two outside the Gate). You come in at the top left: Settler, 2 Light Tanks, a
// Sniper and 5 Soldiers, with 10 Ashen Soldiers already there to clear out first.
const L4_ONLY = ['power', 'refinery', 'barracks', 'factory', 'radar', 'medbay', 'wall', 'gate', 'mg', 'soldier', 'grenadier', 'sniper', 'engineer', 'buggy', 'light', 'artillery', 'extractor'];   // (Radar, Medbay, Walls, Gates, Machine Gun Turrets and Snipers added 7 Dec, your call)   // (Extractors, no cap, v6.15: your call, players rarely build more than 5)   // (+ Rocket Soldiers once the SAM Site is down)
// the SAM Site in the north-east (your red line), guarded by 4 Flamethrowers and a Buggy (your dots). Destroy it and a Skylift
// flies in 5 Rocket Soldiers, and you can train them from then on (your calls, v6.08).
const L4_SAM = [1744, 412];
// the wood below your base (your idea, v6.08): 2 Stalkers hide in it. Kill both and 4 Flamethrowers come in from the west edge,
// light the wood in 8 places, west to east (2 each), then head for your base.
const L4_STALKERS = [[330, 1010], [560, 1160]];
const L4_BURN_FROM = [[-20, 930], [-20, 1010], [-20, 1100], [-20, 1190]];
const L4_BURN_SPOTS = [[[110, 950], [300, 900]], [[110, 1050], [480, 960]], [[120, 1150], [480, 1180]], [[300, 1230], [660, 1060]]];
const L4_SAM_GUARDS = [['flamer', 1612, 249], ['flamer', 1931, 292], ['buggy', 1642, 547], ['flamer', 1935, 474], ['flamer', 1939, 576]];
// what the Ashen computer may NOT have here (your call: too much otherwise): no Tech Centre, so no Flame Tank, Veil, Reactor, Laser
// Turret, Satellite Radar or Napalm Strike. Its Barracks keep their whole list; its War Factory makes Buggies, Rocket Bikes, Light Tanks and Artillery.
const L4_AI_NO = ['tech', 'reactor', 'satellite', 'laser', 'flametank', 'veil', 'napalm', 'settler'];
const L4_ASHEN = { hq: [1900, 2630], buildings: [['barracks', 1560, 2040], ['refinery', 1600, 2440], ['power', 2000, 2090], ['power', 2000, 2260], ['factory', 1760, 2310]] };   // (all moved 160 north with their plateau, 7 Dec)
const L4_WALL = { x: 1360, gateY: 2325 };   // your red lines: since their base went up on a plateau (7 Dec) the cliff does the wall's job, and a short wall with the Gate closes the ramp
const L4_CANNONS = [[1450, 1680], [1842, 1715], [1233, 2147], [1247, 2514]];
const L4_FOES = [[230, 160], [330, 110], [520, 140], [610, 260], [700, 160], [260, 330], [430, 380], [520, 360], [140, 250], [660, 250]];   // the 10 Ashen Soldiers in your corner, scattered
// the Ashen use their cliffs (7 Dec, your call): Rocket Soldiers and Artillery they train are posted along the edge of
// their plateau, over the bridge and either side of the ramp, looking down on the way in (high ground: further range, and half damage from below)
// over the bridge (v6.14, your call; 2 Rocket Soldiers and an Artillery further back since 7 Dec): 5 Rocket Soldiers on the edge tiles nearest
// the bridge's end (about 160-180 from it: they reach the road off it, not the bridge, at 156 up high), 3 Artillery a tile behind them, about 250
// from the bridge's middle (they reach 300 up high: the bridge itself), the Rocket Soldiers spotting for them
const L4_BRIDGE_ROCKETS = [[1787.5, 1662.5], [1762.5, 1687.5], [1812.5, 1637.5], [1837.5, 1612.5], [1787.5, 1687.5]], L4_BRIDGE_ARTILLERY = [[1812.5, 1662.5], [1837.5, 1637.5], [1862.5, 1612.5]];
const L4_CLIFF_POSTS = [...L4_BRIDGE_ROCKETS.map(p => ['rocket', null, null, p]), ...L4_BRIDGE_ARTILLERY.map(p => ['artillery', null, null, p]),
  ['rocket', Math.PI - 0.35, 0.86], ['rocket', Math.PI + 0.35, 0.86], ['artillery', Math.PI + 0.5, 0.7]];   // either side of the ramp
function l4CliffSpot(a, k) {   // a spot on the Ashen plateau's top at angle a, fraction k of the way out to its edge (moved inwards off any cliff)
  const pl = MAP.plateaus[2];
  for (let f = k; f > 0.3; f -= 0.03) { const x = pl.x + Math.cos(a) * pl.rx * f, y = pl.y + Math.sin(a) * pl.ry * f; if (elevAt(x, y) && terrainAt(x, y) === T.GRASS) return { x, y }; }
  return { x: pl.x + Math.cos(a) * pl.rx * 0.3, y: pl.y + Math.sin(a) * pl.ry * 0.3 };
}
function l4HighNear(tx, ty) {   // the open high-ground tile nearest a point (a post looking down on it)
  let best = null, bd = Infinity;
  for (let y = ty - 400; y <= ty + 400; y += TC) for (let x = tx - 400; x <= tx + 400; x += TC) {
    if (!elevAt(x, y) || terrainAt(x, y) !== T.GRASS || terrainAt(x, y + TC) === T.CLIFF && terrainAt(x, y - TC) === T.CLIFF) continue;
    const d = Math.hypot(x - tx, y - ty); if (d < bd) { bd = d; best = { x: Math.floor(x / TC) * TC + TC / 2, y: Math.floor(y / TC) * TC + TC / 2 }; }
  }
  return best;
}
function legion4Cliffs(M) {
  M.cliff = M.cliff || L4_CLIFF_POSTS.map(() => null);
  L4_CLIFF_POSTS.forEach(([type, a, k, near], i) => {
    let u = byId(M.cliff[i]);
    if (!u || u.hp <= 0 || u.team !== 1) {   // an empty post takes the next one of that type the computer has at home
      u = game.ents.find(e => e.team === 1 && e.type === type && e.hp > 0 && !e.mission && (!e.role || e.role === 'guard') && !e.boarded && hqOf(1) && Math.hypot(e.x - hqOf(1).x, e.y - hqOf(1).y) < 900);
      if (!u) {   // none spare: the Barracks (Rocket Soldiers) or War Factory (Artillery) trains one for the post
        M.cliff[i] = null;
        const at = type === 'rocket' ? 'barracks' : 'factory', b = game.ents.find(e => e.team === 1 && e.type === at && e.built && e.hp > 0);
        if (b && !b.qTypes.includes(type) && unlocked(1, type) && game.time > (M.cliffQ || 0)) { if (produce(b, type)) M.cliffQ = game.time + 20; }
        return;
      }
      u.mission = true; u.role = 'mission'; M.cliff[i] = u.id;
    }
    const p = u.cliffAt = u.cliffAt || (near && l4HighNear(...near)) || l4CliffSpot(a == null ? -2.2 : a, k || 0.9);
    if (!u.order && Math.hypot(u.x - p.x, u.y - p.y) > 30) u.order = { type: 'move', x: p.x, y: p.y };   // back to its post after a fight
  });
}
const L4_KNOWN_ORE = 2500;   // (v6.14, your report) the Ashen know the ore within this far of their Refinery by road: the field west of their base (about 2,100 by road, behind the ridge) as well as the one by their Gate. At 1,500 they knew only that one, and once it ran out their Extractors crossed the bridge (3,700+ by road)
function legion4Setup(M) {
  M.only = L4_ONLY; M.aiNo = L4_AI_NO; M.aiOn = true;
  game.credits[0] = 1500; game.credits[1] = 1500;
  const mk = (type, x, y) => { const p = missionSpot(x, y, STATS[type].size); const b = spawn(type, 1, p.x, p.y); b.built = true; b.progress = 1; b.hp = b.maxHp; return b; };
  const hq = mk('hq', ...L4_ASHEN.hq); hq.unfold = 1;
  START[1] = { x: hq.x, y: hq.y }; game.startDeployed = [false, true];
  for (const [type, x, y] of L4_ASHEN.buildings) mk(type, x, y);
  for (const [x, y] of L4_CANNONS) mk('cannon', x, y);
  const sam = mk('sam', ...L4_SAM); sam.mission = true; M.sam = sam.id;
  M.stalkers = L4_STALKERS.map(([x, y]) => { const at = deepForestNear(x, y); const u = spawn('stalker', 1, at[0], at[1]); u.mission = true; u.role = 'mission'; u.facing = -Math.PI / 2; return u.id; });
  for (const [type, x, y] of L4_SAM_GUARDS) { const u = spawn(type, 1, x, y); u.mission = true; u.role = 'mission'; u.facing = Math.PI * 0.8; }
  // the wall across the ramp up to their plateau, tile by tile, with a 3-tile Gate in the middle (the Ashen go through it; you have to break it)
  // (it goes where the ramp is narrowest: the column with the shortest run of open ground between the cliffs either side)
  const gy0 = Math.floor(L4_WALL.gateY / TC) * TC + TC / 2;
  let wx = Math.floor(L4_WALL.x / TC) * TC + TC / 2, best = Infinity, top = gy0, bot = gy0;
  for (let x = wx - TC * 4; x <= wx + TC * 8; x += TC) {
    let a = gy0, b = gy0; while (a > gy0 - TC * 16 && terrainAt(x, a - TC) === T.GRASS) a -= TC; while (b < gy0 + TC * 16 && terrainAt(x, b + TC) === T.GRASS) b += TC;
    if (terrainAt(x, a - TC) === T.CLIFF && terrainAt(x, b + TC) === T.CLIFF && b - a < best) { best = b - a; wx = x; top = a; bot = b; }
  }
  const gy = Math.round((top + bot) / 2 / TC - 0.5) * TC + TC / 2;
  const g = spawn('gate', 1, wx, gy); g.vertical = true; g.built = true; g.progress = 1; g.hp = g.maxHp;
  for (let y = top; y <= bot; y += TC) {
    if (Math.abs(y - gy) <= TC * 1.5 || terrainAt(wx, y) !== T.GRASS) continue;   // (the Gate's 3 tiles)
    const w = spawn('wall', 1, wx, y); w.built = true;
  }
  bldDirty = true;
  for (const o of game.ore) if (Math.hypot(o.x - 1094, o.y - 2800) < 200) fog[1].exp[cellIndex(o.x, o.y)] = 1;   // (the Ashen know their own ore field outside the Gate; from up on their plateau they no longer see it, and their Extractors drove off across the map: 7 Dec)
  const ref = game.ents.find(e => e.team === 1 && e.type === 'refinery'); if (ref) { const x = releaseUnit(ref, 'extractor'); x.order = null; }
  if (ref) { const d = roadFromRefinery(ref); for (const o of game.ore) if (roadTo(d, o.x, o.y) <= L4_KNOWN_ORE) fog[1].exp[cellIndex(o.x, o.y)] = 1; }   // (they know the ore near home, v6.12; v6.14: out to the west field)
  // you: in from the top-left corner, the infantry first (the Settler and the tanks wait until the corner is clear: legion4Arrive, your call)
  const mine = [['sniper', 30, 90], ['soldier', 160, 30], ['soldier', 190, 70], ['soldier', 100, 110], ['soldier', 20, 170], ['soldier', 150, 140]];
  for (const [type, x, y] of mine) { const u = spawn(type, 0, x, y); u.facing = 0.8; u.order = { type: 'move', x: x + 120, y: y + 110 }; }
  M.foes = L4_FOES.map(([x, y]) => { const u = spawn('soldier', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = Math.PI + 0.6; return u.id; });
  M.hq = hq.id;
  cam.x = 400; cam.y = 300; clampCam();
  setObjectives([{ id: 'clear', text: 'Clear the Ashen Soldiers out of your corner (10 left)' }, { id: 'set', text: 'Set up your base (deploy the Settler)' },
    { id: 'all', text: 'Destroy every Ashen unit and building', at: { x: hq.x, y: hq.y } }]);
  missionRadio('Command: Ashen Soldiers are dug in right where we want our base. Clear them out, and the Settler and tanks will follow.', 2);
  missionRadio('Command: The Ashen base is across the river, in the far corner. The bridge on the right is the only way over.', 50);
  missionRadio("Command: Something's moving in the woods south of camp.", 90);
}
function legion4Update(M) {
  // the Soldiers in your corner go for whatever of yours comes within 250 (was 420: with only your 6 infantry at the start, all 10 charging at once won 4 games in 5)
  const foes = (M.foes || []).map(byId).filter(u => u && u.hp > 0 && u.team === 1);
  if (M.t > 1) for (const u of foes) if (!u.order) {
    let best = null, bd = 250; for (const e of game.ents) if (e.team === 0 && e.hp > 0 && isUnit(e)) { const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < bd) { bd = d; best = e; } }
    if (best) u.order = { type: 'attackmove', x: best.x, y: best.y };
  }
  const co = M.obj.find(o => o.id === 'clear'), ctxt = 'Clear the Ashen Soldiers out of your corner (' + foes.length + ' left)';
  if (co && !co.done && co.text !== ctxt) { co.text = ctxt; showObjectives(); }
  if (co && !co.done && !foes.length) { objDone('clear'); legion4Arrive(M); missionRadio('Command: Corner clear. Your Settler and 2 Light Tanks are rolling in. Get that Headquarters up.'); }
  if (game.ents.some(e => e.team === 0 && e.type === 'hq')) objDone('set');
  if (Math.floor(M.t * 2) !== Math.floor((M.t - 0.05) * 2)) legion4Cliffs(M);   // (twice a second)
  // the Ashen know where your base is (it's up on a plateau, out of sight from below, so their scouts never spotted it and their attacks wandered: v6.08)
  if (game.ai && game.ai.known) for (const e of game.ents) if (e.team === 0 && isBuilding(e) && !isWallType(e.type) && e.hp > 0) game.ai.known.set(e.id, { x: e.x, y: e.y, type: e.type });
  // the Stalkers in the wood below your base: both dead, and Ashen Flamethrowers come in from the west to burn it down
  if (!M.burnOut && (M.stalkers || []).every(id => { const u = byId(id); return !u || u.hp <= 0; })) {
    M.burnOut = true;
    M.burners = L4_BURN_FROM.map(([x, y], i) => { const u = spawn('flamer', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = 0; return { id: u.id, spots: L4_BURN_SPOTS[i].slice() }; });
    missionRadio("Command: Ashen Flamethrowers coming in from the west! They're torching the woods. Get clear!");
  }
  for (const b of M.burners || []) {   // each lights its spots in turn (skipping any already alight or burnt out), then goes for your base
    const u = byId(b.id); if (!u || u.hp <= 0 || u.order) continue;
    while (b.spots.length && (terrainAt(b.spots[0][0], b.spots[0][1]) !== T.FOREST || game.fires[Math.floor(b.spots[0][1] / TC) * TCOLS + Math.floor(b.spots[0][0] / TC)])) b.spots.shift();
    if (b.spots.length) { const [x, y] = b.spots.shift(); u.order = { type: 'burn', x, y }; }
    else { const hq = hqOf(0) || START[0]; u.order = { type: 'attackmove', x: hq.x, y: hq.y }; b.done = true; }
  }
  // the SAM Site down: a Skylift brings 5 Rocket Soldiers to where it stood, and the Barracks can train them from now on
  const sam = byId(M.sam);
  if (!M.samDown && (!sam || sam.hp <= 0 || sam.team !== 1)) {
    M.samDown = true; M.only = [...M.only, 'rocket'];
    const to = { x: L4_SAM[0], y: L4_SAM[1] };   // (in from the right edge, landing where the SAM Site stood, and back out the same way: your call)
    airlift(0, ['rocket', 'rocket', 'rocket', 'rocket', 'rocket'], { x: W + 60, y: to.y }, to, { auto: true });
    for (const dy of [-30, 30]) { const b = spawn('buggy', 0, W - 15, to.y + 60 + dy); b.facing = Math.PI; b.order = { type: 'move', x: to.x + 60, y: to.y + 70 + dy }; }   // (2 Scout Buggies drive in from the right edge alongside it: your call)
    missionRadio('Command: SAM Site down! A Skylift is bringing you 5 Rocket Soldiers, with 2 Buggies driving in, and your Barracks can train Rocket Soldiers now.');
  }
  if (!M.saw && game.ents.some(e => e.team === 1 && isBuilding(e) && !isWallType(e.type) && e.type !== 'cannon' && e.type !== 'sam' && visibleAt(e.x, e.y, 0))) { M.saw = true; missionRadio('Command: Ashen base in sight. That wall has one gate.'); }
  const theirs = game.ents.filter(e => e.team === 1 && e.hp > 0 && !isWallType(e.type) && (isUnit(e) || isBuilding(e)));
  const o = M.obj.find(o => o.id === 'all'), txt = 'Destroy every Ashen unit and building (' + theirs.length + ' left)';
  if (o && o.text !== txt) { o.text = txt; showObjectives(); }
  if (M.t > 5 && !theirs.length) { objDone('all'); return missionOver(true, 'Every Ashen unit and building is gone. The river is ours.'); }
  if (!M.arrived) { if (M.t > 5 && !game.ents.some(e => e.team === 0 && e.hp > 0 && isUnit(e))) return missionOver(false, 'Your troops never cleared the corner.'); return; }
  const ours = game.ents.some(e => e.team === 0 && (e.type === 'hq' || e.type === 'settler') && e.hp > 0);
  if (M.t > 5 && !ours) return missionOver(false, 'Your Headquarters and Settler are gone.');
}
function legion4Arrive(M) {   // the corner is clear: the Settler and 2 Light Tanks drive in from the top-left corner
  M.arrived = true;
  const settler = spawn('settler', 0, 40, 40); settler.order = { type: 'move', x: START[0].x - 160, y: START[0].y - 120 };
  for (const [x, y] of [[120, 60], [60, 130]]) { const u = spawn('light', 0, x - 60, y - 60); u.facing = 0.8; u.order = { type: 'move', x: x + 120, y: y + 110 }; }
  reinforcementsArrived();
}
function legion2Setup(M) {
  M.only = L2_ONLY; M.reveal = true; M.wave = 0; M.attackers = [];
  game.credits[0] = 1000;
  const p = missionSpot(L2_HQ[0], L2_HQ[1], STATS.hq.size), hq = spawn('hq', 0, p.x, p.y); hq.built = true; hq.progress = 1; hq.hp = hq.maxHp; hq.unfold = 1;
  game.startDeployed = [true, false];
  M.hq = hq.id;
  airlift(0, ['soldier', 'soldier', 'soldier', 'soldier', 'soldier'], { x: W + 40, y: hq.y + 140 }, { x: hq.x + 40, y: hq.y + hq.size / 2 + 90 }, { auto: true });
  cam.x = hq.x; cam.y = hq.y + 120; clampCam();
  setObjectives([{ id: 'hold', text: 'Keep the Headquarters standing', at: { x: hq.x, y: hq.y } }, { id: 'waves', text: 'Beat every Ashen attack (0 of ' + L2_WAVES.length + ')' }]);
  missionRadio('Command: Soldiers are on their way by Skylift.', 1);
  missionRadio('Command: Ashen bikes coming in from the west! Get ready.', 20);   // (0:20, just before they set off at 0:26: v6.04, your call; it was one message at 0:01)
}
function legion2Update(M) {
  const hq = byId(M.hq);
  if (!hq || hq.hp <= 0 || hq.team !== 0) return missionOver(false, 'The Ashen took back their Headquarters.');
  for (const l of (M.later || []).filter(l => M.t >= l.at)) {   // (the opening bikes, a few seconds behind their Soldiers)
    M.later = M.later.filter(x => x !== l);
    for (let i = 0; i < l.bikes; i++) { const [x, y] = L2_BIKES_FROM[i % L2_BIKES_FROM.length]; const u = spawn('bike', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = 0; M.attackers.push(u.id); }
  }
  while (M.wave < L2_WAVES.length && M.t >= L2_WAVES[M.wave].at) {
    const w = L2_WAVES[M.wave++];
    for (let i = 0; i < (w.foot || 0); i++) { const [x, y] = L2_FOOT_FROM[i % L2_FOOT_FROM.length]; const u = spawn('soldier', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = 0; M.attackers.push(u.id); }
    if (w.bikesAfter) { (M.later = M.later || []).push({ at: M.t + w.bikesAfter, bikes: w.bikes }); continue; }   // (the bikes follow on)
    for (let i = 0; i < (w.bikes || 0); i++) { const [x, y] = L2_BIKES_FROM[i % L2_BIKES_FROM.length]; const u = spawn('bike', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = 0; M.attackers.push(u.id); }
    game.reinf = game.reinf || [];
    const boats = (w.boats || []).map(units => ({ units, at: game.time })).concat(w.later ? w.later.boats.map(units => ({ units, at: game.time + w.later.after })) : []);
    boats.forEach((b, i) => { game.reinf.push({ team: 1, at: b.at, units: b.units, dx: L2_DX[i % L2_DX.length], boat: true, group: M.wave - 1 }); });
    if (M.wave === 2) missionRadio('Command: Ashen boats on the beach! Soldiers and Buggies coming your way.');
    if (M.wave === 3) missionRadio('Command: Bikes and Buggies landing on the beach!');
    if (w.last) missionRadio('Command: This is their last push: fifteen men and two tanks. Hold on!');
  }
  // the Refinery's free Extractor waits for orders: a hint once it's out (your call)
  if (!M.oreTip && game.ents.some(e => e.team === 0 && e.type === 'extractor' && e.hp > 0 && !e.order)) {
    M.oreTip = true;
    const bikes = game.ents.some(e => e.team === 1 && e.type === 'bike' && e.hp > 0) || (M.later || []).length;   // (bikes go for vehicles first, and you can't replace the Extractor here: your call, a warning, v5.80)
    missionRadio(bikes ? 'Command: Your Refinery is up. Keep the Extractor back until those bikes are dealt with: they go for vehicles, and we can\'t replace it. Then select it and tap the ore.' : 'Command: Your Refinery is up. Select the Extractor and tap the ore to start mining.');
  }
  // every Ashen unit goes for your base: the Headquarters, or whatever of yours is nearest on the way
  for (const u of game.ents) {
    if (u.team !== 1 || !isUnit(u) || u.hp <= 0 || u.onBoat || u.landing || u.boarded) continue;
    if (!M.attackers.includes(u.id)) { M.attackers.push(u.id); u.mission = true; u.role = 'mission'; }
    if (u.group !== undefined && !(M.released || {})[u.group]) continue;   // (waiting on the beach for the rest of its wave)
    if (u.marchSpeed && Math.hypot(u.x - hq.x, u.y - hq.y) < 600) u.marchSpeed = 0;   // (close to your base: every man at his own speed)
    if (!u.order) u.order = { type: 'attackmove', x: hq.x, y: hq.y };
  }
  // a wave by boat waits on the beach until all of it is ashore, then sets off together at the pace of its slowest, so it all
  // arrives at once (v5.80, your call: they came in one after another)
  M.released = M.released || {};
  for (let g = 0; g < M.wave; g++) {
    if (M.released[g]) continue;
    const mates = game.ents.filter(u => u.team === 1 && u.group === g && u.hp > 0);
    const afloat = mates.some(u => u.onBoat || u.landing || u.boarded) || (game.reinf || []).some(r => r.team === 1 && r.group === g);
    if (afloat || !mates.length) { if (!mates.length && !afloat && L2_WAVES[g] && L2_WAVES[g].boats) M.released[g] = true; continue; }
    M.gather = M.gather || {};
    if (!M.gather[g]) {   // all ashore: gather at the beach's western end
      M.gather[g] = { since: M.t };
      mates.forEach((u, i) => { u.order = { type: 'move', x: L2_RALLY[0] + (i % 5) * 22 - 44, y: L2_RALLY[1] + Math.floor(i / 5) * 22 - 22 }; });
      continue;
    }
    const ready = mates.every(u => Math.hypot(u.x - L2_RALLY[0], u.y - L2_RALLY[1]) < 150) || M.t - M.gather[g].since > 40;
    if (!ready) { for (const u of mates) if (!u.order) u.order = { type: 'move', x: L2_RALLY[0], y: L2_RALLY[1] }; continue; }
    M.released[g] = true;   // then off together, at the pace of the slowest
    const pace = Math.min(...mates.map(u => STATS[u.type].speed));
    for (const u of mates) { u.marchSpeed = pace; u.order = { type: 'attackmove', x: hq.x, y: hq.y }; }
  }
  const beaten = L2_WAVES.filter(w => M.t >= w.at).length - ((M.later || []).length || game.ents.some(u => u.team === 1 && isUnit(u) && u.hp > 0) || (game.reinf || []).some(r => r.team === 1) || (game.boats || []).some(B => B.cargo.some(id => { const u = byId(id); return u && u.team === 1 && u.hp > 0; })) ? 1 : 0);
  const o = M.obj.find(o => o.id === 'waves'), txt = 'Beat every Ashen attack (' + Math.max(0, beaten) + ' of ' + L2_WAVES.length + ')';
  if (o && o.text !== txt) { o.text = txt; showObjectives(); }
  if (M.wave >= L2_WAVES.length && beaten >= L2_WAVES.length) { objDone('waves'); objDone('hold'); return missionOver(true, 'Every Ashen attack was beaten. The base is ours to keep.'); }
}
function missionSetup() {
  const M = game.mission = { id: campaignId, phase: 'go', obj: [], radio: [], aiOn: false, t: 0 };
  // nobody gets a Settler: you come by boat, the Ashen are already built
  game.ents = game.ents.filter(e => e.type !== 'settler'); game.landing = null; game.aiDeployAt = 0;
  game.credits[0] = 0; game.credits[1] = 1000;
  if (M.id === 'legion2') return legion2Setup(M);
  if (M.id === 'legion3') return legion3Setup(M);
  if (M.id === 'legion4') return legion4Setup(M);
  const mk = (type, x, y) => { const p = missionSpot(x, y, STATS[type].size); const b = spawn(type, 1, p.x, p.y); b.built = true; b.progress = 1; b.hp = b.maxHp; return b; };
  const hq = mk('hq', ...L1_ASHEN.hq); hq.unfold = 1;
  for (const [type, x, y] of L1_ASHEN.buildings) mk(type, x, y);
  const ref = game.ents.find(e => e.team === 1 && e.type === 'refinery'); if (ref) { const x = releaseUnit(ref, 'extractor'); x.order = null; }
  if (ref) { const d = roadFromRefinery(ref); for (const o of game.ore) if (roadTo(d, o.x, o.y) <= L3_KNOWN_ORE) fog[1].exp[cellIndex(o.x, o.y)] = 1; }   // (they know the ore near home, v6.12)
  for (const [x, y, posted] of L1_BUGGIES) { const u = spawn('buggy', 1, x, y); u.facing = Math.PI / 2; if (posted) { u.mission = true; u.role = 'mission'; } }
  for (const [x, y] of L1_CANNONS) { const c = mk('cannon', x, y); c.mission = true; }
  M.sams = L1_SAMS.map(([x, y]) => { const sm = mk('sam', x, y); sm.mission = true; return sm.id; });
  M.raiders = [];
  for (const [x, y] of L1_POSTS) { const u = spawn('soldier', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = Math.PI / 2; }
  for (const [x, y] of L1_RAIDERS) { const u = spawn('soldier', 1, x, y); u.mission = true; u.role = 'mission'; u.facing = 0; M.raiders.push(u.id); }
  M.hq = hq.id;   // it must be captured, not destroyed: destroying it fails the mission (your call, v5.78)
  game.reinf = L1_BOATS.map(b => ({ team: 0, at: b.at, units: b.units, dx: b.dx }));
  cam.x = START[0].x; cam.y = H - 160; clampCam();
  setObjectives([{ id: 'hq', text: 'Capture the Ashen Headquarters with an Engineer (don\'t destroy it)', at: { x: hq.x, y: hq.y } }, { id: 'sams', text: 'Destroy the 3 SAM Sites so our Skylift can fly in (0 of 3)' }]);
  missionRadio('Command: The Ashen base is behind those mountains to the north. Find a way round and take it.', 2);
}
function setObjectives(list) { game.mission.obj.push(...list.map(o => ({ ...o, done: false }))); showObjectives(); }
function objDone(id) { const o = game.mission.obj.find(o => o.id === id); if (o && !o.done) { o.done = true; showObjectives(); } }
function missionRadio(text, delay = 0) { game.mission.radio.push({ text, at: game.mission.t + delay }); }
function missionAshen() {   // the Ashen base: no building, only Soldiers from the Barracks (up to its limit), the Extractor kept busy
  const mine = game.ents.filter(e => e.team === 1 && e.hp > 0);
  const army = mine.filter(e => isCombat(e) && !e.mission).length + mine.filter(e => e.type === 'barracks').reduce((n, b) => n + b.queue, 0);   // (the posted Soldiers don't count)
  const bar = mine.find(e => e.type === 'barracks' && e.built);
  // (v5.97, your call: it was 'shitting out units' while a new player found their feet) one Soldier every 30 s, not one every 4 s
  if (bar && army < L1_ASHEN.army && !bar.queue && game.time - (game.mission.lastTrain ?? -L1_TRAIN_EVERY) >= L1_TRAIN_EVERY && produce(bar, 'soldier')) game.mission.lastTrain = game.time;
  for (const x of mine) if (x.type === 'extractor' && !x.order) autoHarvest(x);
}
function missionUpdate(dt) {
  const M = game.mission; M.t += dt;
  for (const r of M.radio) if (!r.shown && M.t >= r.at) { r.shown = true; showRadio(r.text); }
  if (M.id === 'legion2') return legion2Update(M);
  if (M.id === 'legion3') return legion3Update(M);
  if (M.id === 'legion4') return legion4Update(M);
  if ((M.ashenT = (M.ashenT || 0) - dt) <= 0) { M.ashenT = 1; missionAshen(); }
  if (!M.raided && M.t >= 3) { M.raided = true; for (const id of M.raiders) { const u = byId(id); if (u && u.hp > 0) u.order = { type: 'attackmove', x: START[0].x, y: START[0].y }; } }   // the beach three go for your landing
  if (!M.engRadio && game.time >= 58) { M.engRadio = true; missionRadio('Command: Two Engineers are coming ashore. Get them to the Ashen Headquarters and capture it.'); }
  const mine = game.ents.filter(e => e.team === 0 && e.hp > 0);
  if (!M.saw && game.ents.some(e => e.team === 1 && isBuilding(e) && visibleAt(e.x, e.y, 0))) { M.saw = true; missionRadio('Command: Ashen base in sight. Hit it hard.'); }
  const theirHq = byId(M.hq);
  // the SAM Sites (v5.87, your call): all 3 must go, as well as the Headquarters being taken, in either order
  const samsLeft = (M.sams || []).filter(id => { const sm = byId(id); return sm && sm.hp > 0 && sm.team === 1; }).length;
  const so = M.obj.find(o => o.id === 'sams'), stxt = 'Destroy the 3 SAM Sites so our Skylift can fly in (' + (3 - samsLeft) + ' of 3)';
  if (so && so.text !== stxt) { so.text = stxt; showObjectives(); }
  if (so && !samsLeft && !so.done) { objDone('sams'); missionRadio('Command: That\'s the last SAM Site. The sky is clear for our Skylift.'); }
  if (theirHq && theirHq.team === 0) {
    objDone('hq');
    if (!samsLeft) return missionOver(true, 'You captured the Ashen Headquarters and cleared the SAM Sites. The coast is ours.');
    if (!M.hqTaken) { M.hqTaken = true; missionRadio('Command: The Headquarters is ours. Now take out the SAM Sites so the Skylift can get in.'); }
  }
  if (!theirHq || theirHq.hp <= 0) return missionOver(false, M.hqTaken ? 'We lost the Headquarters we captured.' : 'The Ashen Headquarters was destroyed. It had to be captured.');
  const engineers = game.ents.some(e => e.team === 0 && e.type === 'engineer' && e.hp > 0) || (game.boats || []).some(B => B.cargo.some(id => { const u = byId(id); return u && u.type === 'engineer'; })) || (game.reinf || []).some(r => r.units.includes('engineer'));
  if (M.t > 12 && !engineers && !M.hqTaken) return missionOver(false, 'Both Engineers were lost, so the Ashen Headquarters can\'t be captured.');
  if (M.t > 12 && !mine.some(isUnit) && !(game.boats || []).length && !(game.reinf || []).length) return missionOver(false, 'Your whole force was wiped out.');
}
function missionOver(won, text) {
  if (game.over) return;
  if (won) { try { const d = JSON.parse(localStorage.getItem('mini-rts-campaign-done') || '[]'); if (!d.includes(game.mission.id)) d.push(game.mission.id); localStorage.setItem('mini-rts-campaign-done', JSON.stringify(d)); } catch (err) {} }
  endGame(won);
  ui.ovTitle.textContent = won ? 'Mission complete' : 'Mission failed';
  ui.ovText.textContent = text;
  ui.ovBtn.textContent = won ? 'Play again' : 'Try again';
}
function drawMissionMarks() {   // a pulsing ring on each objective that has a place
  const t = performance.now() / 1000;
  for (const o of game.mission.obj) {
    if (o.done || !o.at) continue;
    const r = 46 + Math.sin(t * 3) * 6;
    ctx.strokeStyle = 'rgba(255,214,90,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(o.at.x, o.at.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
}
// Tap the Objectives heading to fold the box down to one line with a count, and again to open it (v6.07, your ask).
// Kept on the phone for every mission.
var objMin = false; try { objMin = localStorage.getItem('mini-rts-obj-min') === '1'; } catch (err) {}
function showObjectives() {
  const el = document.getElementById('objectives'); if (!el) return;
  const M = game.mission; el.style.display = M ? '' : 'none'; if (!M) return;
  const done = M.obj.filter(o => o.done).length;
  el.classList.toggle('min', objMin);
  el.innerHTML = `<button type="button" id="objToggle" aria-expanded="${!objMin}" title="${objMin ? 'Show' : 'Hide'} objectives"><b>Objectives</b><span class="objCount">${done}/${M.obj.length}</span><span class="objArrow">${objMin ? '▸' : '▾'}</span></button>` +
    (objMin ? '' : M.obj.map(o => `<div class="${o.done ? 'done' : ''}">${o.done ? '✓' : '•'} ${esc(o.text)}</div>`).join(''));
}
document.addEventListener('click', ev => {
  if (!ev.target.closest || !ev.target.closest('#objToggle')) return;
  objMin = !objMin; try { localStorage.setItem('mini-rts-obj-min', objMin ? '1' : '0'); } catch (err) {}
  showObjectives(); sfxUI('select');
  const r = document.getElementById('radio'), ob = document.getElementById('objectives'); if (r && r.classList.contains('on')) r.style.top = (ob.offsetTop + ob.offsetHeight + 8) + 'px';   // (a radio message showing moves up or down with it)
});
function showRadio(text) {
  const el = document.getElementById('radio'); if (!el) return;
  el.textContent = text; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  sfxUI('radio');
  placeBanner(el, 7000);   // (just under the objectives box, so it never covers it, and below any other banner still showing, v5.79)
  if (game.mission) game.mission.lastRadio = text;
}
// ---------- Spectator mode (v5.77, your idea) ----------
// Two computers fight while you watch. The computer's brain is written for side 1, so for side 0's turn everything it
// looks at is swapped over (every unit's side, money, fog, its memory, the starts, the strikes and shots in flight),
// it thinks as side 1, and then everything is swapped back. You see the whole map but neither computer does.
function swapSides() {
  const sw = t => t === 0 ? 1 : t === 1 ? 0 : t;
  for (const e of game.ents) e.team = sw(e.team);
  for (const list of [game.strikes, game.grenades, game.rockets, game.reinf || []]) for (const x of list) if (x.team !== undefined) x.team = sw(x.team);
  for (const k of Object.keys(game.fires)) game.fires[k].team = sw(game.fires[k].team);
  const flip = a => { if (a) { const t = a[0]; a[0] = a[1]; a[1] = t; } };
  flip(game.credits); flip(game.factions); flip(fog); flip(game.lost); flip(game.napalmAt); flip(game.stats); flip(START); flip(game.startDeployed);
  if (game.track) for (const k of ['made', 'built', 'lost', 'hits', 'whoKilled']) flip(game.track[k]);
  const a = game.ai; game.ai = game.ai0; game.ai0 = a;
  bldDirty = true;
}
var keepRoutes = false;
function spectatorAI(dt) {
  const sig = () => { let n = 0, s = 0; for (const e of game.ents) if (isBuilding(e)) { n++; s += e.id; } return n + ':' + s; };
  const before = sig(), wasDirty = bldDirty;
  keepRoutes = true; swapSides();
  try { runAI(dt); } finally { swapSides(); keepRoutes = !wasDirty && sig() === before; rebuildBuildingGrid(); keepRoutes = false; }   // (rebuild now: the wall grid made while swapped had the sides the wrong way round, so walls flickered, v5.78)
}
var spectateNext = false, specSpeed = 1, spectatorFog = null;
// Game speed (v6.02, from Chin's PR #4, reworked): spectating can always run at 2x or 4x; a Skirmish too, but only once Settings
// turns its Speed button on (off unless you choose it: it's your call whether Skirmish should be sped up). Never in a mission.
var speedPref = (() => { try { return localStorage.getItem('mini-rts-speedbtn') === 'on'; } catch (err) { return false; } })();
function speedAllowed() { return !!game && !game.mission && (!!game.spectate || speedPref); }
function showSpeedButton() {
  const b = $('btnSpeed'); if (!b) return;
  const on = speedAllowed(); if (!on) specSpeed = 1;
  b.style.display = on ? '' : 'none'; b.textContent = 'Speed ' + specSpeed + '×';
}   // (spectatorFog: what you see while spectating, everything; swapped in only while drawing)
function withSpectatorView(fn) {
  if (!game.spectate) return fn();
  if (!spectatorFog || spectatorFog.vis.length !== fog[0].vis.length) spectatorFog = { vis: new Uint8Array(fog[0].vis.length).fill(1), exp: new Uint8Array(fog[0].exp.length).fill(1) };
  const real = fog[0]; fog[0] = spectatorFog;
  try { fn(); } finally { fog[0] = real; }
}

// ---------- The menu (v5.77, your design) ----------
// Opening the game shows the main menu: Campaign, Skirmish, Patch notes. Skirmish holds the old start screen (map, size,
// difficulty, faction, Sandbox); Campaign asks which side, then lists that side's missions. A mission shows its briefing.
const MENU_PARTS = ['mainMenu', 'campMenu', 'ovText', 'results', 'mapRow', 'randRow', 'mapInfo', 'diffRow', 'diffInfo', 'factionRow', 'factionInfo', 'sandboxRow', 'sandboxInfo', 'ovButtons', 'ovBtn', 'ovSpectate', 'ovBack', 'ovLeave', 'ovReport', 'ovMainMenu'];
const MENU_SCREENS = {
  main: ['mainMenu'],
  skirmish: ['ovText', 'mapRow', 'randRow', 'mapInfo', 'diffRow', 'diffInfo', 'factionRow', 'factionInfo', 'sandboxRow', 'sandboxInfo', 'ovButtons', 'ovBtn', 'ovSpectate', 'ovBack'],
  campaign: ['campMenu', 'ovButtons', 'ovBack'],
  briefing: ['ovText', 'ovButtons', 'ovBtn', 'ovLeave'],
  over: ['ovText', 'results', 'ovButtons', 'ovBtn', 'ovReport', 'ovMainMenu'],
};
var menuScreen = 'main';
function showScreen(name) {
  menuScreen = name;
  const on = new Set(MENU_SCREENS[name]);
  if (name === 'over' && campaignId) on.add('ovLeave');
  if (mapChoice !== 'random') on.delete('randRow');
  if (name === 'over' && !$('results').innerHTML) on.delete('results');
  for (const id of MENU_PARTS) { const el = $(id); if (el) el.style.display = on.has(id) ? '' : 'none'; }
  { const kids = [...ui.overlay.children].filter(el => el.style.display !== 'none' && getComputedStyle(el).display !== 'none'); for (const el of ui.overlay.children) el.style.marginBottom = ''; if (kids.length) kids[kids.length - 1].style.marginBottom = 'auto'; }   // (keep it centred: the last thing showing takes the space below, v5.77.1)
  if (name === 'main') { ui.ovTitle.textContent = 'Mini RTS'; }
  if (name === 'skirmish') {
    ui.ovTitle.textContent = 'Skirmish';
    ui.ovText.innerHTML = 'Deploy your settler, build a <b>Refinery</b> for ore and a <b>Barracks</b> for soldiers, and fight for the big ore field in the middle.<br>Drag to scroll · pinch to zoom · best in landscape.';
    ui.ovBtn.textContent = 'Start';
  }
  if (name === 'campaign') { ui.ovTitle.textContent = 'Campaign'; showCampaignSides(); }
  if (typeof showContinue === 'function') showContinue();
}
let campSide = null;
function showCampaignSides() {
  for (const b of document.querySelectorAll('#campSides button')) {
    if (!b.dataset.done) { b.dataset.done = 1; b.innerHTML = crestSVG(b.dataset.side, 28) + ' ' + b.textContent; b.addEventListener('click', () => { campSide = b.dataset.side; showCampaignSides(); }); }
    b.classList.toggle('on', b.dataset.side === campSide);
  }
  let done = []; try { done = JSON.parse(localStorage.getItem('mini-rts-campaign-done') || '[]'); } catch (err) {}
  const list = MISSION_LIST.filter(m => m.side === campSide);
  $('campMissions').innerHTML = !campSide ? '<div class="sub">Choose a side.</div>' : list.map(m => m.id ? `<button class="campMission" data-id="${m.id}">${esc(m.label)}${done.includes(m.id) ? ' ✓' : ''}</button>` : `<button class="ghost campMission" disabled>${esc(m.label)}</button>`).join('');
  for (const b of document.querySelectorAll('#campMissions button[data-id]')) b.addEventListener('click', () => { try { localStorage.setItem('mini-rts-campaign', b.dataset.id); } catch (err) {} location.reload(); });
}
// the start screen in a mission: its briefing, and a way back out
function campaignMenu() {
  const M = MISSIONS[campaignId];
  showScreen('briefing');
  ui.ovTitle.innerHTML = crestSVG('legion', 40) + ` ${esc(M.side)} — Mission ${M.num}: ${esc(M.title)}`;
  ui.ovText.innerHTML = M.briefing;
  ui.ovBtn.textContent = 'Start mission';
}
$('menuSkirmish').addEventListener('click', () => showScreen('skirmish'));
$('ovSpectate').addEventListener('click', () => { spectateNext = true; ui.ovBtn.click(); });   // watch two computers fight: your faction pick goes to the blue side, the difficulty to both
$('btnSpeed').addEventListener('click', () => { specSpeed = specSpeed === 1 ? 2 : specSpeed === 2 ? 4 : 1; $('btnSpeed').textContent = 'Speed ' + specSpeed + '×'; });
$('menuCampaign').addEventListener('click', () => showScreen('campaign'));
$('ovBack').addEventListener('click', () => showScreen('main'));
$('ovMainMenu').addEventListener('click', () => { if (campaignId) { try { localStorage.removeItem('mini-rts-campaign'); } catch (err) {} location.reload(); } else showMenu(); });
$('ovLeave').addEventListener('click', () => { try { localStorage.removeItem('mini-rts-campaign'); } catch (err) {} location.reload(); });
const reloadToSkirmish = () => { try { sessionStorage.setItem('mini-rts-screen', 'skirmish'); } catch (err) {} };   // (changing the map reloads the page: come back to the Skirmish screen)

// ---------- Main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  keyPan(dt);
  for (let k = 0; k < (speedAllowed() ? specSpeed : 1); k++) update(dt);   // (spectating, or a Skirmish with the Speed button on, can run at 2x or 4x)
  withSpectatorView(draw);
  updateHUD();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
// the start screen: a fresh game waits behind it (also where the pause menu's Exit Game goes)
function showMenu() {
  newGame();
  game.paused = true;
  let back = null; try { back = sessionStorage.getItem('mini-rts-screen'); sessionStorage.removeItem('mini-rts-screen'); } catch (err) {}
  if (campaignId) campaignMenu(); else showScreen(back === 'skirmish' ? 'skirmish' : 'main');
  showObjectives();
  ui.overlay.style.display = 'flex';
}
// ---------- Continue (v5.96, your call): the game in progress is saved on the phone, so you can pick it up after leaving or closing ----------
// Saved every 10 s while a game runs, when the page is hidden or closed, and when you exit to the menu; wiped when the game ends.
// Everything in `game` is plain data or ids, except a few Maps and Sets and an object or two held in two places (an attack target
// that's also in the computer's memory of what it has seen), so it's stored as JSON with those marked.
var SAVE_KEY = 'mini-rts-save';   // (var: showScreen can run before this line)
function encodeState(root) {
  const count = new Map();
  const scan = v => { if (v === null || typeof v !== 'object' || ArrayBuffer.isView(v)) return; const c = count.get(v) || 0; count.set(v, c + 1); if (c) return;
    if (v instanceof Map) { for (const [k, x] of v) { scan(k); scan(x); } } else if (v instanceof Set) { for (const x of v) scan(x); } else for (const k in v) scan(v[k]); };
  scan(root);
  const ids = new Map(); let n = 0;
  const enc = v => {
    if (typeof v === 'number') return isFinite(v) ? v : { __n: String(v) };
    if (typeof v === 'function') return undefined;
    if (v === null || typeof v !== 'object') return v;
    if (ids.has(v)) return { __r: ids.get(v) };
    const shared = count.get(v) > 1, id = shared ? n++ : -1; if (shared) ids.set(v, id);
    let out;
    if (v instanceof Map) out = { __map: [...v].map(([k, x]) => [enc(k), enc(x)]) };
    else if (v instanceof Set) out = { __set: [...v].map(enc) };
    else if (ArrayBuffer.isView(v)) out = { __ta: v.constructor.name, d: Array.from(v) };
    else if (Array.isArray(v)) out = v.map(x => { const y = enc(x); return y === undefined ? null : y; });
    else { out = {}; for (const k in v) { const x = enc(v[k]); if (x !== undefined) out[k] = x; } }
    return shared ? { __o: id, v: out } : out;
  };
  return enc(root);
}
function decodeState(data) {
  const refs = [];
  const fill = (v, into) => {
    if (Array.isArray(v)) { for (const x of v) into.push(dec(x)); return into; }
    if (v.__map) { for (const [k, x] of v.__map) into.set(dec(k), dec(x)); return into; }
    if (v.__set) { for (const x of v.__set) into.add(dec(x)); return into; }
    if (v.__ta) { const T = { Uint8Array, Int8Array, Uint16Array, Int16Array, Uint32Array, Int32Array, Float32Array, Float64Array }[v.__ta] || Float64Array; return T.from(v.d); }
    for (const k in v) into[k] = dec(v[k]); return into;
  };
  const blank = v => Array.isArray(v) ? [] : v.__map ? new Map() : v.__set ? new Set() : {};
  const dec = v => {
    if (v === null || typeof v !== 'object') return v;
    if ('__n' in v && Object.keys(v).length === 1) return Number(v.__n);
    if ('__r' in v && Object.keys(v).length === 1) return refs[v.__r];
    if ('__o' in v && 'v' in v && Object.keys(v).length === 2) { const o = blank(v.v); refs[v.__o] = o; const r = fill(v.v, o); refs[v.__o] = r; return r; }
    return fill(v, blank(v));
  };
  return dec(data);
}
const rle = a => { const out = []; let cur = 0, run = 0; for (let i = 0; i < a.length; i++) { const b = a[i] ? 1 : 0; if (b === cur) run++; else { out.push(run); cur = b; run = 1; } } out.push(run); return out; };
const unrle = (runs, a) => { let i = 0, cur = 0; for (const r of runs) { a.fill(cur, i, i + r); i += r; cur = 1 - cur; } };
const saveable = () => !!game && game.started && !game.over && game.time > 1;
function saveGameNow() {
  if (!saveable()) return;
  try {
    const keep = { ...game, effects: [], selected: new Set(), placing: null };
    const data = { version: PATCH_NOTES[0].version, savedAt: Date.now(), campaignId, mapChoice, randomSize, mapNumber, difficulty,
      specSpeed, cam: { x: cam.x, y: cam.y, zoom: cam.zoom }, burnt: burnt.map(b => b.i), fog: fog.map(f => rle(f.exp)), game: encodeState(keep) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (err) { console.warn('Unable to save game:', err); }
}
function loadSave() { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return d && d.game ? d : null; } catch (err) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (err) {} }
function saveLabel(d) {
  const t = Math.floor((d.game.time || 0) / 60) + ':' + String(Math.floor((d.game.time || 0) % 60)).padStart(2, '0');
  const what = d.campaignId && MISSIONS[d.campaignId] ? 'Mission ' + MISSIONS[d.campaignId].num + ': ' + MISSIONS[d.campaignId].title : (d.game.spectate ? 'Spectating, ' : '') + (d.mapChoice === 'random' ? 'Random ' + d.randomSize + ' #' + d.mapNumber : d.mapChoice[0].toUpperCase() + d.mapChoice.slice(1) + ' map');
  return what + ' · ' + t;
}
function restoreGame(d) {
  newGame();
  const g = decodeState(d.game);
  game = g; game.selected = new Set(); game.effects = []; game.placing = null; game.paused = false;
  if (!campaignId && DIFFICULTY[d.difficulty]) difficulty = d.difficulty;
  for (const i of d.burnt || []) if (terrain[i] === T.FOREST) { terrain[i] = T.GRASS; scorch((i % TCOLS) * TC + TC / 2, Math.floor(i / TCOLS) * TC + TC / 2, i); }
  (d.fog || []).forEach((runs, t) => { if (fog[t]) unrle(runs, fog[t].exp); });
  bldDirty = true; mmHad = null; optsKnown = null; optsCheckAt = 0;
  applyFactionColours();
  cam.x = d.cam.x; cam.y = d.cam.y; setZoom(d.cam.zoom); clampCam();
  $('panel').style.display = game.spectate ? 'none' : ''; specSpeed = [1, 2, 4].includes(d.specSpeed) ? d.specSpeed : 1; showSpeedButton();
  updateFog();
  $('ovReport').style.display = 'none';
  setPaused(false); ui.overlay.style.display = 'none';
  showObjectives();
}
function continueGame() {
  const d = loadSave(); if (!d) return;
  const here = (d.campaignId || null) === (campaignId || null) && (campaignId || (d.mapChoice === mapChoice && (mapChoice !== 'random' || (d.randomSize === randomSize && d.mapNumber === mapNumber))));
  if (here) { try { restoreGame(d); } catch (err) { console.error('Unable to restore saved game:', err); showMenu(); alert('Unable to restore this save. Your saved data has been retained.'); } return; }
  try {   // another map or mission: the page reloads with that one, then picks the game up
    if (d.campaignId) localStorage.setItem('mini-rts-campaign', d.campaignId); else localStorage.removeItem('mini-rts-campaign');
    if (!d.campaignId) { localStorage.setItem('mini-rts-map', d.mapChoice); localStorage.setItem('mini-rts-rsize', d.randomSize); localStorage.setItem('mini-rts-seed', d.mapNumber); }
    sessionStorage.setItem('mini-rts-resume', '1');
  } catch (err) {}
  location.reload();
}
function showContinue() {
  const d = loadSave(), on = !!d && (menuScreen === 'main' || (menuScreen === 'briefing' && d.campaignId === campaignId));
  for (const id of ['menuContinue', 'ovContinue']) { const el = $(id); if (el) el.style.display = 'none'; }
  const el = $(menuScreen === 'main' ? 'menuContinue' : 'ovContinue');
  if (on && el) { el.style.display = ''; el.innerHTML = 'Continue<br><small>' + esc(saveLabel(d)) + '</small>'; }
}
$('menuContinue').addEventListener('click', continueGame);
$('ovContinue').addEventListener('click', continueGame);
setInterval(saveGameNow, 10000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveGameNow(); });
window.addEventListener('pagehide', saveGameNow);

showMenu();
let resumeNow = false; try { resumeNow = sessionStorage.getItem('mini-rts-resume') === '1'; sessionStorage.removeItem('mini-rts-resume'); } catch (err) {}
if (resumeNow) continueGame();
requestAnimationFrame(frame);

window.gameLoaded = true;   // (index.html shows a map picker instead if loading ever fails)
