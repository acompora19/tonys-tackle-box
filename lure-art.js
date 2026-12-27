// lure-art.js: a clean drawing of every lure in tackle-core.js, so the boxes can be read at a glance.
// Pure functions that return SVG text. No photos, no network, no DOM. Outlines use currentColor, so they follow the page's ink
// in light and dark. Each lure is drawn in a 120 x 40 box with the line tie on the left and the hook on the right.
// A lure with no entry in ART is drawn from its type and its two colors (l.c), so a new lure always gets a picture.

const INK = 'stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
const SILVER = "#d5dbe0", GOLD = "#e3bd4a", BRASS = "#cf9f38", LEAD = "#8f989d", CLEAR = "rgba(255,255,255,.55)";
const FT = "#b7e000", FT2 = "#ff7a00", TIGER = "#24401a";

const shape = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${INK} ${more}/>`;
const flat = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, w = 1.1, more = "") => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const tint = (d, color, w = 1.4, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const ring = (x, y, r = 1.7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="1"/>`;
const dot = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const bead = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="currentColor" stroke-width=".9"/>`;
const eye = (x, y, r = 2.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="currentColor" stroke-width=".8"/><circle cx="${x + 0.3}" cy="${y}" r="${r * 0.5}" fill="#141414"/>`;
const n = (v) => Math.round(v * 100) / 100;

// A treble hook seen from the side, pointing right from (x, y). turn = degrees to rotate it (90 hangs it down).
function treble(x, y, s = 1, turn = 0) {
  const d = `M0,0h${6 * s}q${5 * s},0 ${5 * s},${4.6 * s}q0,${3.4 * s} ${-4 * s},${3 * s}M${6 * s},0q${5 * s},0 ${5 * s},${-4.6 * s}q0,${-3.4 * s} ${-4 * s},${-3 * s}M${6 * s},0h${5.5 * s}`;
  return `<g transform="translate(${x} ${y}) rotate(${turn})">${line(d, 1.2)}</g>`;
}
// A single hook, shank running right from (x, y), point curling back. up = which way the point faces.
function hook(x, y, len = 12, s = 1, up = true) {
  const k = up ? -1 : 1;
  return line(`M${x},${y}h${len}q${6 * s},0 ${6 * s},${6 * s * k}q0,${4 * s * k} ${-4.5 * s},${4.4 * s * k}`, 1.3);
}
// Bucktail or feather tuft from x0 to x1 around y.
function tuft(x0, x1, y, h, fill, strands = "currentColor") {
  const w = x1 - x0;
  const d = `M${x0},${y - h * 0.35}C${n(x0 + w * 0.15)},${y - h} ${n(x0 + w * 0.6)},${y - h * 1.05} ${x1 - 2},${y - h * 0.6}L${x1 - 7},${y - h * 0.2}L${x1},${y}L${x1 - 7},${y + h * 0.25}L${x1 - 3},${y + h * 0.65}C${n(x0 + w * 0.6)},${y + h * 1.05} ${n(x0 + w * 0.15)},${y + h} ${x0},${y + h * 0.35}Z`;
  const st = [-0.45, 0, 0.45].map((k) => `<path d="M${x0 + 3},${n(y + k * h * 0.5)}Q${n(x0 + w * 0.5)},${n(y + k * h * 1.2)} ${x1 - 9},${n(y + k * h * 0.7)}" fill="none" stroke="${strands}" stroke-width=".8" stroke-linecap="round" opacity=".4"/>`).join("");
  return shape(d, fill) + st;
}
const tiger = (xs, y0, y1) => xs.map((x) => tint(`M${x},${y0}l2,${y1 - y0}`, TIGER, 1.8, 'opacity=".85"')).join("");

/* ---------- spoons ---------- */
function spoon(s) {
  const x0 = 12, len = s.len || (s.hair ? 58 : s.long ? 86 : s.small ? 54 : 74), h = s.h || (s.long ? 7.5 : s.small ? 7 : 9.5), x1 = x0 + len, X = n(x0 + len * 0.94), y = 20;
  const top = `C${n(x0 + len * 0.22)},${n(y - h * 0.75)} ${n(x0 + len * 0.7)},${n(y - h * 1.05)} ${X},${n(y - h * 0.6)}`;
  const bot = `C${n(x0 + len * 0.7)},${n(y + h * 1.05)} ${n(x0 + len * 0.22)},${n(y + h * 0.75)} ${x0},${y}`;
  const body = `M${x0},${y}${top}Q${x1 + 2},${y} ${X},${n(y + h * 0.6)}${bot}Z`;
  const mx = n(x0 + len * 0.97 + 1), low = `M${x0},${y}L${mx},${y}Q${n((x1 + 2 + X) / 2)},${n(y + h * 0.3)} ${X},${n(y + h * 0.6)}${bot}Z`;
  let o = ring(x0 - 2.5, y), fill = s.a, inner = "";
  const dimples = (yy0, yy1) => { let d = ""; for (let i = 0; i < 9; i++) for (const yy of [yy0, yy1]) d += dot(n(x0 + len * (0.2 + i * 0.08) + (yy === yy0 ? 0 : len * 0.04)), yy, 1.25, "#fff", 'opacity=".55"'); return d; };
  if (s.v === "split") inner = flat(low, s.b) + (s.hammer ? dimples(y + h * 0.28, y + h * 0.58) : "");
  else if (s.v === "ft") inner = flat(low, s.b) + tiger([0.24, 0.36, 0.48, 0.6, 0.72].map((k) => n(x0 + len * k)), y - h * 0.62, y - h * 0.05);
  else if (s.v === "stripe") inner = flat(`M${n(x0 + len * 0.12)},${y}Q${n(x0 + len * 0.5)},${n(y - h * 0.42)} ${n(x0 + len * 0.92)},${y}Q${n(x0 + len * 0.5)},${n(y + h * 0.42)} ${n(x0 + len * 0.12)},${y}Z`, s.b);
  else if (s.v === "diamonds") { for (let i = 0; i < 5; i++) { const cx = n(x0 + len * (0.2 + i * 0.16)), r = 2.1 + i * 0.32; inner += flat(`M${n(cx - r)},${y}L${cx},${n(y - r * 1.15)}L${n(cx + r)},${y}L${cx},${n(y + r * 1.15)}Z`, s.b); } }
  else if (s.v === "hammer") inner = dimples(y - h * 0.3, y + h * 0.3);
  else if (s.v === "rainbow") inner = flat(low, SILVER) + tint(`M${n(x0 + len * 0.1)},${y}H${n(x0 + len * 0.95)}`, s.b, 2.6);
  o += shape(body, fill) + inner + shape(body, "none");
  o += `<path d="M${n(x0 + len * 0.22)},${n(y - h * 0.5)}Q${n(x0 + len * 0.55)},${n(y - h * 0.88)} ${n(x0 + len * 0.84)},${n(y - h * 0.5)}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>`;
  if (s.weedless) o += hook(x1 - 12, y, 16, 1, true) + line(`M${n(x0 + len * 0.3)},${n(y - h * 0.62)}Q${x1 - 8},${n(y - h - 7)} ${x1 + 5},${y - 10.6}`, 0.9);
  else if (s.hair) o += tuft(x1 - 2, x1 + 30, y, 8, s.hair) + flat(`M${x1 - 3},${y - 3}h4v6h-4z`, "#c8262b", INK) + treble(x1 + 24, y, 0.85);
  else o += ring(x1 + 3, y, 1.5) + treble(x1 + 4.5, y, s.small ? 0.8 : 1);
  return o;
}

/* ---------- inline spinners (Mepps) ---------- */
function blade(cx, cy, rx, ry, turn, kind, color) {
  const base = kind === "ft" ? FT : kind === "rw" ? "#fff" : color;
  let inner = "";
  if (kind === "ft") inner = flat(`M${-rx},0A${rx},${ry} 0 0 0 ${rx},0Z`, FT2) + tiger([-rx * 0.5, -rx * 0.1, rx * 0.3], -ry * 0.8, -ry * 0.05);
  if (kind === "rw") inner = flat(`M${-rx},0A${rx},${ry} 0 0 1 0,${-ry}L0,${ry}A${rx},${ry} 0 0 1 ${-rx},0Z`, "#d92b2b");
  return `<g transform="translate(${cx} ${cy}) rotate(${turn})"><ellipse rx="${rx}" ry="${ry}" fill="${base}" ${INK}/>${inner}<ellipse rx="${rx}" ry="${ry}" fill="none" ${INK}/><path d="M${-rx * 0.5},${-ry * 0.45}Q0,${-ry * 0.85} ${rx * 0.5},${-ry * 0.45}" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".65"/></g>`;
}
function inline(s) {
  const y = 22, big = s.big ? 1.18 : 1;
  let o = ring(5, y) + line(`M6.5,${y}H${s.tandem ? 62 : 46}`, 1);
  const bx = 24;
  o += line(`M${bx - 8},${y}l2,-4`, 0.9) + blade(bx + 3, y - 10, 12.5 * big, 6.4 * big, -16, s.blade, s.a);
  let x = 36;
  if (s.tandem) { o += line(`M${bx + 16},${y}l2,-4`, 0.9) + blade(bx + 27, y - 10, 11.5, 6, -16, s.blade, s.a); x = 60; }
  o += bead(x + 2, y, 2.3, s.bead || "#d92b2b");
  o += shape(`M${x + 5},${y - 2.6}L${x + 15},${y - 4}Q${x + 18.5},${y} ${x + 15},${y + 4}L${x + 5},${y + 2.6}Z`, BRASS);
  const hx = x + 17;
  if (s.soft) {
    o += shape(`M${hx},${y}C${hx + 6},${y - 7} ${hx + 24},${y - 7} ${hx + 38},${y - 2}L${hx + 42},${y - 6}Q${hx + 50},${y - 6} ${hx + 50},${y}Q${hx + 50},${y + 6} ${hx + 42},${y + 6}L${hx + 38},${y + 2}C${hx + 24},${y + 7} ${hx + 6},${y + 7} ${hx},${y}Z`, s.b) + eye(hx + 8, y - 1.5, 1.9) + hook(hx + 16, y - 5, 8, 0.8, true);
  } else {
    const end = Math.min(112, hx + (s.tandem ? 36 : 50));
    o += tuft(hx + 1, end, y, 9.5 * big, s.b, s.b === "#1c1c1c" ? "#fff" : "currentColor") + flat(`M${hx - 1},${y - 3.2}h5v6.4h-5z`, "#c8262b", INK) + treble(end - 9, y, 0.85);
  }
  return o;
}

/* ---------- spinnerbaits ---------- */
function willow(cx, cy, rx, ry, turn, color) {
  return `<g transform="translate(${cx} ${cy}) rotate(${turn})"><path d="M${-rx},0Q0,${-ry * 1.9} ${rx},0Q0,${ry * 1.9} ${-rx},0Z" fill="${color}" ${INK}/><path d="M${-rx * 0.6},${-ry * 0.25}Q0,${-ry} ${rx * 0.6},${-ry * 0.25}" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".65"/></g>`;
}
function spinnerbait(s) {
  const bl = s.blade || GOLD;
  let o = line("M14,21L56,6M14,21L38,30", 1.1) + ring(13, 21, 1.6);
  if (s.one) o += ring(58, 6, 1.4) + willow(77, 9, 18, 4.2, 9, bl);
  else o += line("M36,13l3,4", 0.9) + willow(47, 19.5, 8, 2.6, 22, bl) + ring(58, 6, 1.4) + willow(74, 9, 14.5, 3.6, 9, bl);
  o += line("M44,31H88q7,0 7,-7q0,-3.6 -4,-4.4", 1.3);
  o += tuft(45, 104, 31, 7.6, s.a, "currentColor");
  o += [-0.5, 0.1, 0.6].map((k) => tint(`M49,${n(31 + k * 4)}Q72,${n(31 + k * 9)} ${96 - Math.abs(k) * 6},${n(31 + k * 6.4)}`, s.b, 1.5)).join("");
  o += shape("M34,30Q38,25.5 45,28Q48,31 45,34Q38,36.5 34,32Z", s.head || s.a) + dot(39, 30.3, 1.2, "#141414");
  return o;
}

/* ---------- minnow baits ---------- */
function minnow(s) {
  const body = "M10,20C18,11 46,9 78,13L102,16.5Q105,19 102,21.5L80,25.5C50,30 20,29 10,20Z";
  const back = "M10,20C18,11 46,9 78,13L102,16.5L78,16C50,14 24,15 10,20Z";
  const belly = "M10,20C20,29 50,30 80,25.5L102,21.5L80,22.5C50,25 24,25 10,20Z";
  let o = "";
  o += s.deep ? shape("M13,22.5L1,31Q2,35.5 7,34.5L22,26Z", CLEAR) : shape("M12,22L5,30L10,30.5L19,25Z", CLEAR);
  o += shape(body, s.a) + flat(back, s.b);
  if (s.v === "ft") o += flat(belly, FT2) + tiger([28, 38, 48, 58, 68, 78], 12.5, 19.5);
  else if (s.v === "bars") o += flat(belly, s.belly || "#fff", 'opacity=".75"') + tiger([28, 38, 48, 58, 68, 78], 13, 21);
  else o += flat(belly, "#fff", 'opacity=".5"');
  if (s.head) o += flat("M10,20C13,15.5 18,12.6 25,11.4L25,27.6C18,26.4 13,24.4 10,20Z", s.head);
  o += shape(body, "none") + line("M27,13.5Q29.5,19.5 27,26", 0.8, 'opacity=".4"') + eye(19, 17.6);
  o += s.deep ? ring(8, 27, 1.4) : ring(8.4, 18.6, 1.4);
  o += treble(46, 28.6, 0.68, 90) + ring(105.5, 19, 1.3) + treble(106.5, 19, 0.8);
  return o;
}

/* ---------- crankbaits ---------- */
function crank(s) {
  if (s.v === "banana") {
    const body = "M12,27C26,6 72,2 102,13Q106,17 100,19C74,15 38,19 17,31Q10,31 12,27Z";
    return ring(10.4, 29.4, 1.5) + shape(body, s.b) + flat("M12,27C26,6 72,2 102,13L98,13.5C70,7 32,12 12,27Z", s.a) + shape(body, "none") + eye(21, 22.6, 1.9) + line("M56,17v4", 0.9) + treble(56, 21, 0.7, 90) + line("M34,23.5v3", 0.9) + treble(34, 26.5, 0.6, 90);
  }
  const body = "M16,19C20,8 48,4 70,12L90,16.5Q93,19.5 90,22.5L72,27C52,36 22,32 16,19Z";
  const back = "M16,19C20,8 48,4 70,12L90,16.5L70,15.5C50,10 28,11 16,19Z";
  let o = shape(s.deep ? "M18,22L2,31.5Q3,36.5 8.5,35.5L28,27.5Z" : "M18,22.5L7,31Q8,35 12.5,34L27,27.5Z", CLEAR);
  o += shape(body, s.a) + flat(back, s.b);
  if (s.belly) o += flat("M16,19C22,32 52,36 72,27L90,22.5L72,23.5C52,30 26,28 16,19Z", s.belly);
  if (s.v === "bars") o += tiger([30, 39, 48, 57, 66], 9.5, 20);
  if (s.v === "stripe") o += tint("M22,19.5Q52,15 88,19.5", s.stripe || s.b, 2.4);
  if (s.head) o += flat("M16,19C18,13 23,9.6 30,8L30,30.4C23,28.4 18,25 16,19Z", s.head);
  o += shape(body, "none");
  if (s.joint) o += `<path d="M64,9.6L61.5,31.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`;
  o += eye(25, 16.5, 2.6) + ring(14.6, 19.4, 1.4) + treble(44, 32, 0.6, 90) + ring(93.6, 19.5, 1.3) + treble(94.6, 19.5, 0.8);
  return o;
}
function lipless(s) {
  const body = "M12,21C18,7 44,4 62,10L92,18Q95,20.5 92,23L66,30C46,36 22,33 12,21Z";
  return shape(body, s.b) + flat("M12,21C18,7 44,4 62,10L92,18L64,16C44,12 26,13 12,21Z", s.a) + shape(body, "none") + line("M29,12Q32,20 29,29", 0.8, 'opacity=".4"') + eye(21, 18.5, 2.6) + ring(36, 6.4, 1.5) + treble(44, 33, 0.58, 90) + ring(95.6, 20.5, 1.3) + treble(96.6, 20.5, 0.8);
}

/* ---------- topwater ---------- */
function spook(s) {
  const body = "M8,20C14,12 40,10 70,12Q96,14 100,20Q96,26 70,28C40,30 14,28 8,20Z";
  return shape(body, s.a) + flat("M8,20C11,15.5 17,12.8 26,11.6L26,28.4C17,27.2 11,24.5 8,20Z", s.b) + shape(body, "none") + eye(17, 18, 2.4) + ring(7, 22.5, 1.4) + treble(44, 29.4, 0.62, 90) + ring(102.6, 20, 1.3) + treble(103.6, 20, 0.8);
}
function popper(s) {
  const body = "M16,10Q11,20 16,30C32,33 60,28 82,22.5Q86,20 82,17.5C60,12 32,7 16,10Z";
  return shape(body, s.a) + flat("M16,10C32,7 60,12 82,17.5L60,16C40,13 26,12 14.6,14Z", s.b) + shape(body, "none") + `<ellipse cx="15.6" cy="20" rx="2.6" ry="8.6" fill="#d92b2b" ${INK}/>` + eye(26, 17.5, 2.4) + ring(10.6, 20, 1.4) + treble(46, 30.4, 0.6, 90) + tuft(83, 106, 20, 6, "#fff") + treble(98, 20, 0.75);
}

/* ---------- jigs ---------- */
function jighead(cx, color) {
  const y = 23;
  return line(`M${cx - 1},${y - 6}v-4`, 1.2) + ring(cx - 1, y - 11.5, 1.6) + hook(cx + 5, y, 20, 1, true) + shape(`M${cx + 5},${y - 2.2}h7l1.5,2.2l-1.5,2.2h-7z`, color) + bead(cx, y, 6.6, color) + dot(cx - 2, y - 1, 1.7, "#fff") + dot(cx - 1.7, y - 1, 0.9, "#141414");
}
const jigs = (s) => jighead(24, s.a) + jighead(76, s.b);
function glider(s) {
  const body = "M18,20C26,12 60,11 84,16L84,24C60,29 26,28 18,20Z";
  return shape("M84,14.5L106,7L101,20L106,33L84,25.5Z", CLEAR) + line("M18,20h-5q-6,0 -6,-6q0,-3.4 3.4,-4", 1.3) + line("M84,20h14q6,0 6,-6", 1.2, 'opacity="0"') + shape(body, s.a) + flat("M18,20C28,28 60,29 84,24L84,21C60,24 34,24 18,20Z", s.b) + shape(body, "none") + eye(27, 18.6, 2.1) + line("M52,12.4v-3", 1.1) + ring(52, 7.8, 1.6) + treble(52, 27.6, 0.6, 90);
}

/* ---------- soft plastics ---------- */
function soft(s) {
  const ribs = (x0, x1) => { let d = ""; for (let x = x0; x <= x1; x += 5) d += line(`M${x},14.6Q${x + 1.4},20 ${x},25.4`, 0.8, 'opacity=".35"'); return d; };
  if (s.v === "grub" || s.v === "curly") {
    const e = s.v === "curly" ? 56 : 40;
    const body = `M12,20C14,14 26,13 ${e},15L${e},25C26,27 14,26 12,20Z`;
    const curl = `M${e},15C${e + 20},9 ${e + 40},13 ${e + 38},24C${e + 36},33 ${e + 20},33 ${e + 18},25.5C${e + 22},30 ${e + 31},28 ${e + 30},22.5C${e + 29},17 ${e + 14},19 ${e},25Z`;
    return shape(curl, s.a) + shape(body, s.a) + ribs(18, e - 4) + (s.b && s.b !== s.a ? dot(17, 18.4, 1, "#141414") : dot(17, 18.4, 1, "#141414"));
  }
  if (s.v === "rig") {
    const body = "M12,21C16,10 40,7 60,12L82,17L86,12Q96,10 96,20Q96,30 86,28L82,23L60,29C40,33 18,32 12,21Z";
    return line("M46,10C46,1 61,1 59,9.4", 1.3) + shape(body, s.a) + flat("M12,21C16,10 40,7 60,12L82,17L60,16.5C42,13 24,14 12,21Z", s.b) + shape(body, "none") + eye(21, 18.5, 2.5) + ring(16, 12.4, 1.5);
  }
  const slim = s.v === "shad";
  const body = slim ? "M8,20C12,14 30,12.6 52,14.6L84,18L88,14.6Q97,13 97,20Q97,27 88,25.4L84,22L52,25.4C30,27.4 12,26 8,20Z" : "M10,20C14,12.6 30,11.6 50,14L76,18L80,13.4Q91,11.6 91,20Q91,28.4 80,26.6L76,22L50,26C30,28.4 14,27.4 10,20Z";
  return shape(body, s.a) + (slim ? "" : ribs(22, 52)) + (s.b && s.b !== s.a ? flat(slim ? "M8,20C12,14 30,12.6 52,14.6L84,18L52,16.6C32,15.4 16,16 8,20Z" : "M10,20C14,12.6 30,11.6 50,14L76,18L50,16.4C32,14.8 18,15.6 10,20Z", s.b, 'opacity=".8"') : "") + shape(body, "none") + eye(slim ? 15 : 17, 18.6, 1.9);
}

/* ---------- weights, leaders, hooks, swivels ---------- */
function weight(s) {
  if (s.v === "snap") return shape("M22,13h26q3,0 3,3v8q0,3 -3,3h-26q-3,0 -3,-3v-8q0,-3 3,-3z", s.b) + line("M19,20h20", 1) + dot(44, 20, 1.6, "currentColor") + ring(55, 20, 2.2) + shape("M59,20C66,10 92,11 100,20C92,29 66,30 59,20Z", s.a) + `<path d="M68,16Q80,13 92,17" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>`;
  let o = "";
  [[22, 7], [46, 5.8], [66, 4.8], [83, 4], [97, 3.2]].forEach(([x, r]) => { o += bead(x, 20, r, s.a) + line(`M${x},${20 - r}v${r}`, 1) + dot(x - r * 0.35, 20 - r * 0.35, r * 0.22, "#fff", 'opacity=".6"'); });
  return o;
}
function swivel(x, y, k = 1, color = BRASS) {
  return ring(x, y, 2.4 * k) + shape(`M${x + 2.6 * k},${y - 2.4 * k}h${8 * k}q${1.6 * k},${2.4 * k} 0,${4.8 * k}h${-8 * k}q${-1.6 * k},${-2.4 * k} 0,${-4.8 * k}z`, color) + ring(x + 13.2 * k, y, 2.4 * k);
}
const snap = (x, y, k = 1) => line(`M${x},${y}l${9 * k},${-3.4 * k}q${7 * k},${-0.6 * k} ${7 * k},${3.4 * k}q0,${4 * k} ${-7 * k},${3.4 * k}l${-9 * k},${-3.4 * k}m${7 * k},${-4.6 * k}l${3 * k},${2.4 * k}`, 1.2);
function leader(s) {
  if (s.v === "hooks") return [8, 44, 80].map((x, i) => ring(x, 20, 1.8) + hook(x + 1.8, 20, 17, 1.05, i !== 1) + line(`M${x + 8},20l-2,${i !== 1 ? -2 : 2}M${x + 13},20l-2,${i !== 1 ? -2 : 2}`, 0.9)).join("");
  if (s.v === "swivels") return swivel(10, 13, 1.25, s.a === "#1c1c1c" ? "#2a2a2a" : s.a) + snap(31, 13, 1.25) + swivel(48, 29, 0.9, BRASS) + snap(63, 29, 0.9);
  const wire = s.v === "long" ? "M24,20C36,2 50,38 64,20S84,6 96,20" : "M24,20H96";
  return swivel(8, 20, 1, s.v === "long" ? BRASS : "#2a2a2a") + tint(wire, s.v === "long" ? "#8f989d" : "currentColor", s.v === "long" ? 1.5 : 1.9) + snap(96, 20, 1);
}

/* ---------- crawler rigs ---------- */
function harness(s) {
  const y = 22;
  let o = "", x = 30;
  o += s.wire ? swivel(4, y, 0.8, "#2a2a2a") + line(`M16,${y}H84`, 1.6) : tint(`M3,${y}H92`, "currentColor", 0.8, 'opacity=".7"');
  if (s.float) o += `<ellipse cx="24" cy="${y}" rx="9" ry="4.8" fill="${s.float}" ${INK}/>` + flat(`M15,${y}a9,4.8 0 0 0 18,0z`, "#fff", 'opacity=".45"');
  if (s.blade) o += line(`M22,${y}l2,-4`, 0.9) + `<g transform="translate(27 ${y - 10.5}) rotate(-14)"><ellipse rx="9.5" ry="7" fill="${s.blade}" ${INK}/><path d="M-4.5,-3Q0,-6 4.5,-3" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".65"/></g>`;
  x = 38;
  (s.beads || []).forEach((c, i) => { o += bead(x + i * 5.6, y, 2.7, c); });
  const hx = x + (s.beads || []).length * 5.6 + 3;
  if (s.wire) return o + treble(84, y, 0.9);
  if (s.bent) return o + line(`M${hx},${y}l9,-5l8,8q6,4 9,-2q1.4,-4.6 -3.4,-5.4`, 1.4) + hook(hx + 34, y, 8, 0.8, false);
  return o + hook(hx, y, 8, 0.9, false) + hook(hx + 22, y, 8, 0.9, false);
}

const DRAW = { spoon, inline, spinnerbait, minnow, crank, lipless, spook, popper, jigs, glider, soft, weight, leader, harness };
const TYPE_DRAW = { spoon: "spoon", inline: "inline", spinnerbait: "spinnerbait", minnow: "minnow", crank: "crank", lipless: "lipless", topwater: "spook", jig: "jigs", soft: "soft", weight: "weight", leader: "leader", harness: "harness" };

// How each lure is drawn. One or two pieces per lure. Colors come from the lure's own c[0], c[1] unless set here.
export const ART = {
  "rw-spoon": [{ v: "split" }],
  "ft-spoon": [{ v: "ft" }],
  "silver-spoons": [{ a: SILVER }],
  weedless: [{ a: "#22262a", weedless: 1, len: 66 }, { a: SILVER, weedless: 1, len: 66 }],
  "orange-spoon": [{ v: "split", b: SILVER, hammer: 1, long: 1 }],
  "hair-spoons": [{ v: "hammer", a: SILVER, hair: "#fff" }],
  "diamond-m": [{ v: "diamonds" }],
  "trout-spoon": [{ v: "rainbow", small: 1 }],
  "bw-spoon": [{ v: "stripe" }],
  "red-sb": [{ blade: "#e02a3a", head: "#e02a3a" }],
  "mepps-ft": [{ blade: "ft" }],
  "mepps-gold": [{ a: GOLD }],
  "mepps-silver": [{ a: SILVER }],
  squirrel: [{ blade: "rw" }],
  "big-silver-buck": [{ a: SILVER, big: 1, bead: "#c8f000" }],
  "wc-sb": [{ a: "#fff", b: "#b7e000", blade: GOLD }],
  "orange-sb": [{ a: "#ff6a1a", b: "#c8f000", blade: "#e4f7a8" }],
  "big-willow": [{ a: "#fff", b: "#c9ced2", blade: SILVER, one: 1 }],
  "minnow-nat": [{ a: "#cfe0d6", b: "#56705f" }],
  "minnow-bright": [{ a: "#ff5fa2", b: "#b7e000" }],
  "minnow-redhead": [{ a: "#fff", b: "#e8eaea", head: "#d92b2b" }],
  topwater: [{ k: "spook", a: "#fff", b: "#c8e600" }, { k: "popper", a: "#fff", b: "#c8e600" }],
  squeaky: [{ a: "#e02a2a", b: "#8a1414" }],
  magnum: [{ v: "ft", a: "#c8e600", b: "#3f7a1c" }],
  muskykiller: [{ blade: "ft", big: 1 }],
  tandem: [{ blade: "ft", tandem: 1 }],
  rw5: [{ blade: "rw", big: 1 }],
  "diamond-big": [{ v: "diamonds", long: 1, h: 9.5 }],
  flicker: [{ k: "minnow", deep: 1 }],
  "perch-crank": [{ v: "bars", belly: "#ff8a2a" }],
  "perch-minnow": [{ v: "bars", belly: "#ffb347" }],
  banana: [{ v: "banana" }],
  "pink-joint": [{ a: "#fff", b: "#ff5fa2", joint: 1 }],
  "redhead-crank": [{ a: SILVER, b: "#aab3b9", head: "#d92b2b" }],
  "other-cranks": [{ a: "#b5532a", b: "#5a2a14", belly: "#ff8a2a" }, { a: "#fff", b: "#e8eaea", v: "stripe", stripe: "#ff5fa2" }],
  jigs: [{ a: "#ff5fa2", b: "#fff" }],
  glider: [{ k: "glider" }],
  shadspin: [{ a: SILVER, b: "#c9d0d4", soft: 1 }],
  swimshad: [{ v: "rig" }],
  "white-shads": [{ v: "shad" }],
  "paddle-tails": [{ a: "#b7e000", b: "#b7e000" }, { a: "#ff7a5a", b: "#ff7a5a" }],
  "yellow-grubs": [{ v: "grub" }],
  "curly-tails": [{ v: "curly" }],
  splitshot: [{ a: LEAD }],
  hooks: [{ v: "hooks" }],
  harness: [{ blade: SILVER, beads: ["#ff5a3a", "#c8f000", "#ff5a3a", "#c8f000", "#ff5a3a"] }],
  quickdeath: [{ bent: 1, beads: ["#d92b2b", "#fff", "#d92b2b"] }],
  floatrig: [{ float: "#e2f000", beads: ["#ff5a3a", "#ff5a3a"] }],
  wirerig: [{ wire: 1, blade: SILVER, beads: ["#c0202a", "#c0202a", "#c0202a"] }],
  snapweights: [{ v: "snap", a: LEAD, b: "#ff5fa2" }],
  leaders: [{ v: "long" }],
  leaders12: [{ v: "short" }],
  swivels: [{ v: "swivels" }],
};

// The pieces a lure is drawn from, with its type and colors filled in.
export function artPieces(l) {
  const base = { k: TYPE_DRAW[l.t] || "spoon", a: l.c && l.c[0], b: l.c && l.c[1] };
  return (ART[l.id] || [{}]).map((p) => ({ ...base, ...p }));
}
// The drawing for one lure: an <svg> 160 wide and 64 tall. Bigger baits are drawn a little bigger.
export const ART_W = 160, ART_H = 64;
export function lureSvg(l) {
  const ps = artPieces(l).slice(0, 2);
  const one = ps.length === 1, s = one ? [1.15, 1.26, 1.33, 1.33][(l.sz || 2) - 1] || 1.26 : 0.8;
  const inner = ps.map((p, i) => {
    const x = n((ART_W - 120 * s) / 2), y = one ? n((ART_H - 40 * s) / 2) : n(i ? 32 : 0);
    return `<g transform="translate(${x} ${y}) scale(${s})">${(DRAW[p.k] || spoon)(p)}</g>`;
  }).join("");
  return `<svg class="art" viewBox="0 0 ${ART_W} ${ART_H}" aria-hidden="true" focusable="false">${inner}</svg>`;
}
