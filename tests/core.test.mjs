// Checks for tackle-core.js and the files the offline copy needs. Run with: node tests/core.test.mjs
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { BOXES, LURES, LAKES, PREP, PREP_GROUPS, RODS, ROD_WORD, rodFits, rodOf, rigFor, cleanStock, CLASSES, DEFAULT_SETUPS, classFits, cleanSetups, bestSetup, catchSummary, packBackup, readBackup, mergeCatches, cleanAt, lakeHistory, wayTo, distWords, compass8, plotSpots, hereInView, lineOut, LINE_ANGLE, SNAP_3OZ, cleanMarks, trollMph, speedMph, speedFit, brief, milesBetween, nearestSpot, parsePlace, coversTo, lureById, blocksFromPack, dayStarts, eyeBlock, activity, score, picks, spreadPicks, planLine, cleanTally, cleanLog, logEntry, cleanPrep, samplePack, localMidnight, trendOf } from "../tackle-core.js";
import { packForecast, HOUR } from "../weather-core.js";
import { HOT, PH } from "../photos.js";
import { ART, artPieces, lureSvg } from "../lure-art.js";
import { mockForecast } from "./mock-weather.mjs";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const root = new URL("../", import.meta.url);
const has = (p) => existsSync(new URL(p, root));

// the tackle list
const ids = new Set(LURES.map((l) => l.id)), boxIds = new Set(BOXES.map((b) => b.id));
ok(ids.size === LURES.length, "every lure id is used once");
for (const l of LURES) {
  ok(boxIds.has(l.box), l.id + " is in a real box");
  ok(l.n && l.does && l.when && l.how, l.id + " has all its text");
  ok(Array.isArray(l.c) && l.c.length === 2, l.id + " has two colors");
  if (!l.tool) ok(/^[pw]+$/.test(l.sp) && /^[tcj]+$/.test(l.m) && ["bright", "natural", "flash", "dark", "white", "any"].includes(l.col) && l.sz >= 1 && l.sz <= 4 && ["top", "shallow", "mid", "deep", "any"].includes(l.d), l.id + " has valid tags");
}
for (const b of BOXES) ok(LURES.some((l) => l.box === b.id), b.id + " box isn't empty");

// photos
for (const b of BOXES) for (const k of b.photos || []) { ok(has("boxes/" + k + ".jpg"), "photo for " + k); ok(Array.isArray(HOT[k]) && HOT[k].length > 0, "tap targets for " + k); }
for (const b of BOXES) if (b.lid) ok(has("boxes/" + b.id + "-lid.jpg"), "lid photo for " + b.id);
for (const [k, list] of Object.entries(HOT)) for (const [id, x0, y0, x1, y1] of list) { ok(!!lureById(id), k + " target " + id + " is a real lure"); ok(x1 > x0 && y1 > y0 && x0 >= 0 && y0 >= 0 && x1 <= 100 && y1 <= 100, k + " target " + id + " is inside the photo"); }
for (const id of PH) { ok(has("thumbs/" + id + ".jpg"), "close-up for " + id); ok(ids.has(id), "close-up " + id + " is a real lure"); }
for (const l of LURES) ok(PH.has(l.id), l.id + " has a close-up");

// the drawings
for (const id of Object.keys(ART)) ok(ids.has(id), "drawing " + id + " is a real lure");
for (const l of LURES) {
  const svg = lureSvg(l);
  ok(svg.startsWith("<svg") && svg.endsWith("</svg>") && svg.length > 300, l.id + " has a drawing");
  ok(!/undefined|NaN|null|Infinity/.test(svg), l.id + " drawing has no broken numbers");
  ok(!/<script|href=|url\(|<image|<foreignObject/i.test(svg), l.id + " drawing is plain shapes");
  ok(artPieces(l).length >= 1 && artPieces(l).length <= 2, l.id + " is one or two pieces");
  ok((svg.match(/<g /g) || []).length >= (svg.match(/<\/g>/g) || []).length - 0 && (svg.match(/<g /g) || []).length === (svg.match(/<\/g>/g) || []).length, l.id + " drawing groups are closed");
}
ok(lureSvg({ id: "new-one", t: "crank", c: ["#f00", "#00f"], sz: 2 }).includes("#f00"), "a lure with no entry is drawn from its type and colors");
ok(lureSvg({ id: "odd", t: "mystery", c: ["#f00", "#00f"] }).startsWith("<svg"), "an unknown type still draws");

// short winter days: no block of a few minutes, nothing overlaps
{
  const dec = packForecast(mockForecast({ start: "2026-12-16T00:00", days: 26, stormDay: "none" }), { lat: 50.1, lon: -91.92, tz: "America/Winnipeg" }, Date.UTC(2026, 11, 26, 18));
  const d0 = dayStarts(dec, Date.UTC(2026, 11, 26, 18), 7)[0], wb = blocksFromPack(dec, d0, 50.1, -91.92);
  ok(wb.length >= 3 && wb.length <= 5, "a December day far north still has blocks (" + wb.length + ")");
  ok(wb.every((b) => b.to - b.from >= HOUR), "no December block is shorter than an hour");
  ok(wb.every((b, i) => !i || b.from >= wb[i - 1].to), "December blocks don't overlap");
  ok(wb[0].name === "Dawn" && wb[wb.length - 1].name === "Evening", "December still starts at dawn and ends in the evening");
}

// two trolling lines that don't repeat each other
for (const time of ["dawn", "day"]) for (const sky of ["sunny", "mixed", "overcast", "rain"]) for (const wind of ["calm", "breezy"]) for (const trend of ["steady", "falling", "rising"]) for (const water of ["clear", "stained"]) for (const sp of ["p", "w"]) {
  const c = eyeBlock({ time, sky, wind, trend }), sp3 = spreadPicks(c, sp, 3, { water, cover: "edge" }), tag = [time, sky, wind, trend, water, sp].join(" ");
  ok(sp3.length === 3 && sp3[0].line === 1 && sp3[1].line === 2 && !sp3[2].line, "a spread has line 1, line 2 and one more: " + tag);
  ok(sp3[0].l.t !== sp3[1].l.t && sp3.every((p) => p.l.m.includes("t") && !p.l.tool), "the two lines are different kinds of trollable bait: " + tag);
  ok(new Set(sp3.map((p) => p.l.id)).size === 3, "no bait twice: " + tag);
  ok(sp3[0].l.id === picks(c, sp, 1, { water, cover: "edge", how: "troll" })[0].l.id, "line 1 is still the top pick: " + tag);
}

// the catch log teaches the picks what works when
{
  const c = eyeBlock({ time: "day", sky: "overcast", wind: "light", trend: "steady" }), o2 = { how: "troll", water: "stained", cover: "edge" };
  const e = logEntry("rw-spoon", 1000, c, "stained", "p", "Knife Lake");
  ok(e && e.light === c.light && e.water === "stained" && e.lake === "Knife Lake", "a catch is logged with its conditions");
  const plain = score(lureById("rw-spoon"), c, "p", { ...o2, tally: { "rw-spoon": 2 } }), taught = score(lureById("rw-spoon"), c, "p", { ...o2, tally: { "rw-spoon": 2 }, log: [e, { ...e, t: 2000 }] });
  ok(taught.s > plain.s && taught.why[0].includes("2 in conditions like these"), "catches in the same light and water count extra");
  const other = score(lureById("rw-spoon"), eyeBlock({ time: "day", sky: "sunny", wind: "light", trend: "steady" }), "p", { ...o2, water: "clear", tally: { "rw-spoon": 2 }, log: [e, { ...e, t: 2000 }] });
  ok(!other.why[0].includes("conditions like these"), "and don't claim to on a different kind of day");
  ok(cleanLog([e, { id: "nope", t: 1 }, { id: "jigs" }, null, { id: "jigs", t: 5, light: "weird", water: "mud" }]).length === 2 && cleanLog([{ id: "jigs", t: 5, light: "weird" }])[0].light === null && cleanLog("x").length === 0, "the log is cleaned when read back");
  ok(logEntry("jigs", 5, null, "clear", null, "").light === null, "a catch with no known weather still logs");
}

// lakes and the trip list
ok(LAKES.length === 3 && LAKES.every((k) => k.name && Math.abs(k.lat - 48.2) < 0.5 && Math.abs(k.lon + 84.7) < 0.7), "the lake spots are all around Wawa");
ok(new Set(PREP.map((p) => p.id)).size === PREP.length && PREP.every((p) => p.t && PREP_GROUPS.some(([g]) => g === p.g) && (!p.lure || ids.has(p.lure))), "trip list jobs are complete and point at real lures");
ok(PREP_GROUPS.every(([g]) => PREP.some((p) => p.g === g)), "every trip list group has jobs");
{
  const pr = cleanPrep({ done: { "buy-line": true, nope: true, "buy-rod": "yes", m7: true }, mine: [{ id: "m7", t: "  bug   spray " }, { id: "x", t: "bad id" }, { id: "m8", t: "" }] });
  ok(Object.keys(pr.done).join() === "buy-line,m7" && pr.mine.length === 1 && pr.mine[0].t === "bug spray", "trip list ticks and own items are cleaned");
  ok(cleanPrep(null).mine.length === 0 && cleanPrep("x").mine.length === 0, "an empty trip list is fine");
}

// pasted map pins, distances, and the nearest saved lake
{
  const yes = [["48.44, -84.21", 48.44, -84.21], ["48.4417° N, 84.2083° W", 48.4417, -84.2083], ["48.4417 N 84.2083 W", 48.4417, -84.2083], ["33.9° S, 151.2° E", -33.9, 151.2],
    ["https://maps.apple.com/?ll=48.006,-84.733&q=Dropped%20Pin", 48.006, -84.733], ["https://maps.apple.com/place?coordinate=48.006%2C-84.733&name=Dropped%20Pin", 48.006, -84.733],
    ["https://www.google.com/maps/@48.3434,-85.0469,12z", 48.3434, -85.0469], ["https://www.google.com/maps/place/48.3434,-85.0469", 48.3434, -85.0469], ["https://maps.google.com/?q=48.1,-84.6", 48.1, -84.6]];
  for (const [t, lat, lon] of yes) { const r = parsePlace(t); ok(r && Math.abs(r.lat - lat) < 1e-9 && Math.abs(r.lon - lon) < 1e-9, "reads a pasted place: " + t); }
  for (const t of ["https://maps.app.goo.gl/abc123", "Wawa", "95, 200", "0,0", "", null, "Knife Lake 2"]) ok(parsePlace(t) === null, "turns down what isn't a place: " + t);
  const wawa = LAKES[0], oba = LAKES[1];
  ok(Math.abs(milesBetween(wawa, oba) - 27.4) < 0.5 && milesBetween(wawa, wawa) === 0, "miles between two lakes");
  const n = nearestSpot(LAKES, { lat: 48.36, lon: -85.02 });
  ok(n.spot === oba && n.miles < 3 && nearestSpot([], wawa) === null, "the nearest saved lake to where you stand");
  const pk = packForecast(mockForecast());
  ok(coversTo(pk) === pk.start + (pk.n - 1) * HOUR, "how far ahead a saved forecast reaches");
}

// which rod, how to rig it, and what's left in the box
{
  const heavyOnly = LURES.filter((l) => rodOf(l) === "heavy").map((l) => l.id).sort().join();
  ok(heavyOnly === "big-silver-buck,diamond-big,magnum,muskykiller,rw5,squeaky,tandem", "the four heaviest baits and the three big-bladed bucktails are heavy-rod only (" + heavyOnly + ")");
  ok(rodOf(lureById("jigs")) === "light" && rodOf(lureById("white-shads")) === "light" && rodOf(lureById("harness")) === "either" && rodOf(lureById("mepps-ft")) === "either" && rodOf(lureById("leaders")) === null, "jigs are Fuego baits, a harness trolls on either, tools have no rod");
  for (const l of LURES) { const r = rigFor(l); ok(l.tool ? r === null : !!(r && r.rod.startsWith("Best on ") && r.leader && ROD_WORD[rodOf(l)]), l.id + " says what to rig it on"); }
  ok(rigFor(lureById("squeaky")).rod.includes("Abu 4600") && rigFor(lureById("squeaky")).leader.includes("coastlock") && rigFor(lureById("jigs")).rod.startsWith("Best on Fuego") && rigFor(lureById("jigs")).leader.includes("straight to the line") && rigFor(lureById("rw-spoon")).leader.includes("36-inch") && RODS.light.what.includes("Fuego"), "big baits go on the heavy setup with the strong snap, jigs on the Fuego tied direct, spoons get wire");
  ok(rigFor(lureById("squeaky"), [DEFAULT_SETUPS[0]]).rod.includes("None of your setups is heavy enough"), "with only the Fuego owned, a 9-inch bait has nowhere to go");
  const c = eyeBlock({ time: "day", sky: "overcast", wind: "breezy", trend: "falling" }), base = { water: "stained", cover: "edge" };
  for (const sp of ["p", "w"]) {
    ok(spreadPicks(c, sp, 3, { ...base, rod: "light" }).every((p) => p.l.sz <= 3), "Fuego only never picks one of the four heavy baits: " + sp);
    ok(spreadPicks(c, sp, 3, { ...base, rod: "heavy" }).length === 3 && spreadPicks(c, sp, 3, { ...base, rod: "heavy" }).every((p) => rodFits(p.l, "heavy")), "Heavy rod only still fills a trolling spread: " + sp);
  }
  ok(rodFits(lureById("mepps-ft"), "light", "troll") && rodFits(lureById("mepps-silver"), "light", "troll") && rodFits(lureById("harness"), "light", "troll") && rodFits(lureById("rw-spoon"), "light", "troll"), "the Fuego trolls a Mepps #3, a regular spoon and a harness");
  ok(!rodFits(lureById("muskykiller"), "light", "troll") && !rodFits(lureById("muskykiller"), "light", "cast") && !rodFits(lureById("rw5"), "light", "troll") && rodFits(lureById("minnow-nat"), "light", "troll") && rodFits(lureById("wc-sb"), "light", "cast"), "it leaves the big-bladed bucktails to the heavy rod, cast or trolled, and still fishes minnow baits and spinnerbaits");
  ok(spreadPicks(c, "p", 3, { ...base, rod: "light" }).every((p) => !(p.l.sz === 3 && p.l.loud === 2)), "so a Fuego-only trolling spread has no big-bladed bucktail in it");
  ok(picks(c, "w", 4, { ...base, how: "jig", rod: "heavy" }).length === 0 && picks(c, "w", 4, { ...base, how: "jig", rod: "light" }).length > 0, "jigging is a Fuego job");
  const top = picks(c, "p", 1, { ...base, how: "troll" })[0].l.id;
  ok(picks(c, "p", 3, { ...base, how: "troll", out: { [top]: true } }).every((p) => p.l.id !== top), "a bait marked all gone drops out of the picks");
  const st = cleanStock({ "rw-spoon": { s: "out", lost: 2 }, "ft-spoon": { s: "weird", lost: 0 }, jigs: { s: "low" }, nope: { s: "out" }, "mepps-ft": { lost: 1.5 }, harness: { s: "", lost: 3 } });
  ok(Object.keys(st).sort().join() === "harness,jigs,rw-spoon" && st["rw-spoon"].lost === 2 && st.jigs.lost === 0 && st.harness.s === "", "stock marks are cleaned when read back");
}

// setups: the rod and reel pairs in the boat
{
  ok(cleanSetups(null).map((x) => x.id).join() === "fuego,abu" && cleanSetups([{ id: "k1", name: "  KVD  + 7 ft ", cls: "mh" }, { id: "bad id", name: "x", cls: "mh" }, { id: "k2", name: "", cls: "mh" }, { id: "k3", name: "y", cls: "nope" }, { id: "k1", name: "dup", cls: "heavy" }]).map((x) => x.name).join() === "KVD + 7 ft", "setups are cleaned, and the two defaults come back when none are left");
  ok(Object.keys(CLASSES).every((k) => LURES.some((l) => !l.tool && classFits(l, k, "any"))), "every kind of rod can fish something");
  const F = DEFAULT_SETUPS[0], A = DEFAULT_SETUPS[1], K = { id: "k", name: "KVD + MH", cls: "mh" }, U = { id: "u", name: "Ultralight", cls: "light" };
  ok(bestSetup(lureById("squeaky"), [F, A], "troll") === A && bestSetup(lureById("squeaky"), [F], "troll") === null, "a 9-inch bait only goes on the heavy setup");
  ok(bestSetup(lureById("jigs"), [F, A], "jig") === F && bestSetup(lureById("mepps-ft"), [A, F], "troll") === F, "jigs and a small Mepps go on the Fuego, whichever order the setups are in");
  ok(bestSetup(lureById("muskykiller"), [F, A], "troll") === A && bestSetup(lureById("muskykiller"), [F, A], "cast") === A && bestSetup(lureById("muskykiller"), [F], "cast") === null && bestSetup(lureById("muskykiller"), [F, K], "troll") === K && bestSetup(lureById("big-silver-buck"), [F, A], "cast") === A, "a big-bladed bucktail is over the medium rod's half ounce, so it goes on a heavier setup");
  ok(classFits(lureById("mepps-ft"), "medium", "troll") && classFits(lureById("minnow-nat"), "medium", "troll") && classFits(lureById("topwater"), "medium", "cast") && classFits(lureById("orange-spoon"), "medium", "troll") && rigFor(lureById("muskykiller")).rod.includes("keep it off the Fuego") && RODS.light.what.includes("40 lb braid") && RODS.light.what.includes("1/8 to 1/2 oz"), "the medium rod still fishes the smaller spinners, minnow baits, topwaters and spoons, and the notes name the real rod");
  ok(!classFits(lureById("minnow-nat"), "light", "troll") && classFits(lureById("mepps-silver"), "light", "troll") && bestSetup(lureById("harness"), [A], "troll") === A && bestSetup(lureById("jigs"), [A], "jig") === null, "an ultralight stops at the smaller baits, and the heavy rod won't jig");
  const cc = eyeBlock({ time: "day", sky: "overcast", wind: "breezy", trend: "falling" });
  for (const sp of ["p", "w"]) ok(spreadPicks(cc, sp, 3, { water: "stained", cover: "edge", classes: ["light"] }).every((p) => p.l.sz <= 2) && spreadPicks(cc, sp, 3, { water: "stained", cover: "edge", classes: ["medium", "heavy"] }).length === 3, "picks keep to what the setups in the boat can fish: " + sp);
}

// the catch log, its summary and the backup file
{
  const c = eyeBlock({ time: "day", sky: "overcast", wind: "light", trend: "steady" });
  const L = cleanLog([{ ...logEntry("mepps-ft", 1000, c, "stained", "p", "Knife Lake"), len: 31.4, who: "  Tony ", note: "east point" }, logEntry("mepps-ft", 2000, c, "stained", "p", "Knife Lake"), { ...logEntry("harness", 3000, c, "clear", "w", "Wawa area"), len: 500 }, logEntry("rw-spoon", 4000, null, "clear", null, "")]);
  ok(L[0].len === 31.5 && L[0].who === "Tony" && L[0].note === "east point" && L[2].len === null, "a fish keeps its length to the quarter inch, who and a note; a silly length is dropped");
  const sm = catchSummary(L);
  ok(sm.total === 4 && sm.pike === 2 && sm.walleye === 1 && sm.baits[0].id === "mepps-ft" && sm.baits[0].n === 2 && sm.biggest.len === 31.5, "the summary counts fish, finds the top bait and the biggest");
  ok(sm.lakes[0].lake === "Knife Lake" && sm.lakes[0].n === 2 && sm.lakes[0].sky === "overcast" && sm.lakes.some((k) => k.lake === "No lake picked"), "and what worked at each lake");
  ok(catchSummary([]).total === 0 && catchSummary([]).biggest === null, "an empty log sums to nothing");
  const cur = { tally: { "mepps-ft": 1, jigs: 4 }, log: [L[0]], stock: cleanStock({ jigs: { s: "low" } }), prep: cleanPrep({ done: { "buy-line": true }, mine: [{ id: "m1", t: "Bug spray" }] }) };
  const file = JSON.stringify(packBackup({ tally: { "mepps-ft": 2, harness: 1 }, log: L, stock: { "rw-spoon": { s: "out", lost: 1 }, jigs: { s: "out" } }, prep: { done: { "buy-rod": true }, mine: [{ id: "m2", t: "bug spray" }, { id: "m3", t: "Net" }] }, setups: DEFAULT_SETUPS, spots: [{ name: "Knife Lake", lat: 48.3, lon: -85.1 }], lakeNotes: { "48.30,-85.10": "launch", bad: "x" }, lakeWater: { "48.30,-85.10": "stained" } }, 99));
  const bak = readBackup(file), m = mergeCatches(cur, bak);
  ok(bak && bak.made === 99 && bak.log.length === 4 && bak.lakeNotes["48.30,-85.10"] === "launch" && !("bad" in bak.lakeNotes), "a backup file reads back clean");
  ok(m.log.length === 4 && m.added === 3 && m.tally["mepps-ft"] === 2 && m.tally.jigs === 4 && m.tally.harness === 1 && m.tally["rw-spoon"] === 1, "merging adds the missing fish and never lowers a count");
  ok(m.stock.jigs.s === "low" && m.stock["rw-spoon"].s === "out" && m.prep.done["buy-line"] && m.prep.done["buy-rod"] && m.prep.mine.map((x) => x.t).join() === "Bug spray,Net", "this phone's marks win, and the backup fills the gaps");
  ok(mergeCatches({ ...cur, log: m.log, tally: m.tally }, bak).added === 0, "merging the same backup again adds nothing");
  ok(readBackup("not json") === null && readBackup('{"app":"other","v":1}') === null && readBackup('{"app":"tonys-tackle-box","v":2}') === null, "anything that isn't one of our backups is turned down");
}

// where a fish was caught, the dot picture, and the way back to a spot
{
  ok(cleanAt([47.9912345, -84.7712345]).join() === "47.99123,-84.77123" && cleanAt([91, 0]) === null && cleanAt([0, 181]) === null && cleanAt("47,-84") === null && cleanAt([1]) === null && cleanAt([NaN, 2]) === null, "a position is kept to five decimals and a bad one is dropped");
  const c = eyeBlock({ time: "day", sky: "overcast", wind: "light", trend: "steady" });
  const L = cleanLog([{ ...logEntry("mepps-ft", 1000, c, "stained", "p", "Knife Lake"), at: [48.3401234, -85.0512345], acc: 6.4 }, { ...logEntry("harness", 2000, c, "stained", "w", "Knife Lake"), at: [200, 5], acc: -3 }]);
  ok(L[0].at.join() === "48.34012,-85.05123" && L[0].acc === 6 && L[1].at === null && L[1].acc === null, "a fish keeps its spot and how sure the phone was; a bad spot is dropped");
  const bak = readBackup(JSON.stringify(packBackup({ tally: {}, log: L, stock: {}, prep: {}, setups: DEFAULT_SETUPS, spots: [], lakeNotes: {}, lakeWater: {} }, 5)));
  ok(bak.log[0].at.join() === "48.34012,-85.05123" && mergeCatches({ tally: {}, log: [], stock: cleanStock({}), prep: cleanPrep({}) }, bak).log[0].at.join() === "48.34012,-85.05123", "spots go into a backup and come back out");
  const n = wayTo([48, -85], [48.01, -85]), e = wayTo([48, -85], [48, -84.99]), sw = wayTo([48, -85], [47.99, -85.015]);
  ok(Math.abs(n.m - 1112) < 2 && n.deg === 0 && Math.abs(e.m - 744) < 3 && Math.abs(e.deg - 90) < 0.1 && compass8(sw.deg) === "southwest" && wayTo([48, -85], null) === null, "distance and heading between two spots");
  ok(distWords(3) === "right here" && distWords(60) === "200 ft" && distWords(200) === "220 yd" && distWords(900) === "0.6 mi" && distWords(30000) === "19 mi", "a distance reads as feet, then yards, then miles");
  ok(compass8(0) === "north" && compass8(44) === "northeast" && compass8(350) === "north" && compass8(-90) === "west" && compass8(202) === "south", "a heading reads as one of eight directions");
  const W = 320, H = 240, P3 = plotSpots([[47.99, -84.77], [47.992, -84.765], [47.9905, -84.772]], W, H);
  ok(P3.xy.every(([x, y]) => x >= 25 && x <= W - 25 && y >= 25 && y <= H - 25), "every spot lands inside the picture");
  ok(P3.xy[1][1] < P3.xy[0][1] && P3.xy[1][0] > P3.xy[0][0] && P3.xy[2][0] < P3.xy[0][0], "north is up and east is right");
  const d01 = Math.hypot(P3.xy[1][0] - P3.xy[0][0], P3.xy[1][1] - P3.xy[0][1]) * P3.mPerPx;
  ok(Math.abs(d01 - wayTo([47.99, -84.77], [47.992, -84.765]).m) < 3 && P3.bar.label === "500 ft" && Math.abs(P3.bar.px * P3.mPerPx - 152.4) < 0.5, "the picture is to scale and its bar says so");
  const P1 = plotSpots([[47.99, -84.77]], W, H);
  ok(P1.xy[0].join() === "160,120" && P1.mPerPx * (H - 52) >= 149.9 && plotSpots([], W, H) === null && plotSpots([[999, 0]], W, H) === null, "one spot sits in the middle with room around it");
  ok(hereInView([[47.99, -84.77]], [47.995, -84.77]) && !hereInView([[47.99, -84.77]], [39.86, -82.81]) && !hereInView([], [47.99, -84.77]) && hereInView([[47.99, -84.77], [48.09, -84.77]], [48.2, -84.77]), "you are drawn in only when you are near enough not to squash the picture");
}

// last time here
{
  const c = eyeBlock({ time: "day", sky: "overcast", wind: "light", trend: "steady" }), s2 = eyeBlock({ time: "day", sky: "sunny", wind: "light", trend: "steady" });
  const D = 86400000, now = 20 * D + 15 * 3600000;
  const L = cleanLog([logEntry("mepps-ft", 10 * D + 1000, c, "clear", "p", "Knife Lake"), logEntry("harness", 17 * D + 1000, s2, "clear", "w", "Knife Lake"), logEntry("mepps-ft", 17 * D + 2000, s2, "clear", "p", "Knife Lake"), logEntry("mepps-ft", 17 * D + 3000, c, "clear", "p", "Knife Lake"),
    logEntry("rw-spoon", 19 * D + 1000, c, "clear", "p", "Wawa area"), logEntry("jigs", 20 * D + 5000, c, "clear", "w", "Knife Lake"), logEntry("rw-spoon", 20 * D + 6000, c, "clear", "p", "")]);
  const h = lakeHistory(L, "Knife Lake", now);
  ok(h.today.n === 1 && h.today.baits[0].id === "jigs" && h.last.n === 3 && h.last.baits[0].id === "mepps-ft" && h.last.baits[0].n === 2 && h.last.sky === "sunny" && Math.floor(h.last.t / D) === 17, "the lake card gets today's fish and the last day there was one here");
  const w = lakeHistory(L, "Wawa area", now), none = lakeHistory(L, "Obatanga Park", now);
  ok(w.today === null && w.last.n === 1 && none.today === null && none.last === null && lakeHistory(L, "", now).last === null, "a lake with nothing today, a lake with nothing at all, and fish with no lake");
}

// how much line out
{
  for (const l of LURES) { const lo = lineOut(l), trolled = !l.tool && String(l.m).includes("t"); ok(trolled ? !!(lo && lo.lead && lo.runs && lo.deeper && lo.short && lo.short.length <= 44) : lo === null, l.id + (trolled ? " says how much line to let out" : " has no trolling line-out")); }
  ok(lineOut(lureById("minnow-nat")).kind === "lip" && lineOut(lureById("minnow-nat")).short.includes("3 to 6 ft") && lineOut(lureById("flicker")).short.includes("10 to 20 ft") && lineOut(lureById("flicker")).deeper.includes("third"), "lipped baits get a depth range by how deep they dive");
  ok(lineOut(lureById("mepps-ft")).kind === "nolip" && lineOut(lureById("mepps-ft")).short.includes("top few feet") && lineOut(lureById("mepps-ft")).deeper.includes("snap weight") && lineOut(lureById("diamond-big")).short.includes("sinks") && lineOut(lureById("harness")).kind === "rig" && lineOut(lureById("harness")).short.includes("tick bottom"), "blade baits need weight, the big spoon sinks, and harnesses are weighted to the bottom");
  ok(LINE_ANGLE.map((r) => r.join()).join(" ") === "45,0.7 30,0.5 15,0.25" && SNAP_3OZ.length === 3 && SNAP_3OZ.every(([mph, d], i) => mph > 0 && /ft$/.test(d) && (i === 0 || mph > SNAP_3OZ[i - 1][0])), "the line angle and snap weight tables");
  ok(PREP.some((x) => x.id === "fix-linemark" && x.g === "fix"), "marking the line at 50 and 100 feet is on the trip list");
}

// named spots and trolling speed
{
  const M = cleanMarks([{ id: "a1", name: "  Launch  ramp ", at: [47.991234567, -84.77], lake: "Wawa area", t: 5 }, { id: "a1", name: "dup", at: [47.99, -84.77] }, { id: "bad id", name: "x", at: [47.99, -84.77] }, { id: "b2", name: "", at: [47.99, -84.77] }, { id: "c3", name: "No place", at: [200, 0] }, { id: "d4", name: "A name that is much too long to keep whole", at: [48, -85] }, null, "x"]);
  ok(M.length === 2 && M[0].name === "Launch ramp" && M[0].at.join() === "47.99123,-84.77" && M[0].lake === "Wawa area" && M[1].name.length === 24 && M[1].lake === "" && M[1].t === 0 && cleanMarks("x").length === 0, "named spots are cleaned: one per id, a real position and a name needed");
  ok(cleanMarks(Array.from({ length: 80 }, (_, i) => ({ id: "m" + i, name: "S" + i, at: [48, -85] }))).length === 60, "at most sixty named spots are kept");
  const cur = { tally: {}, log: [], stock: cleanStock({}), prep: cleanPrep({}), marks: [M[0]] };
  const bak = readBackup(JSON.stringify(packBackup({ tally: {}, log: [], stock: {}, prep: {}, setups: DEFAULT_SETUPS, spots: [], lakeNotes: {}, lakeWater: {}, marks: [{ ...M[0], name: "Renamed elsewhere" }, { id: "z9", name: "Weed edge", at: [47.995, -84.76], lake: "Wawa area", t: 9 }, { id: "bad", name: "Nowhere", at: null }] }, 7)));
  const mg = mergeCatches(cur, bak);
  ok(bak.marks.length === 2 && mg.marks.length === 2 && mg.addedMarks === 1 && mg.marks[0].name === "Launch ramp" && mg.marks[1].name === "Weed edge", "named spots go into a backup, and loading adds the missing ones without changing this phone's");
  ok(mergeCatches({ ...cur, marks: undefined }, readBackup(JSON.stringify(packBackup({ tally: {}, log: [], stock: {}, prep: {} }, 1)))).marks.length === 0, "an older backup with no named spots still loads");
  for (const l of LURES) { const r = trollMph(l), trolled = !l.tool && String(l.m).includes("t"); ok(trolled ? !!(r && r[0] > 0 && r[1] > r[0] && r[1] <= 5) : r === null, l.id + (trolled ? " has a trolling speed range" : " has no trolling speed")); }
  ok(trollMph(lureById("mepps-ft")).join() === "2,3" && trollMph(lureById("harness")).join() === "0.8,1.5" && trollMph(lureById("mepps-gold")).join() === "2,3" && trollMph(lureById("magnum")).join() === "3,4", "the range comes from the bait's own notes, or from the baits it fishes like");
  ok(speedMph([{ t: 1000, at: [48, -85], speed: 1.2 }, { t: 3000, at: [48, -85], speed: 1.3 }], 4000) === 2.8, "speed is the average of the phone's last few readings, in mph");
  ok(speedMph([{ t: 0, at: [48, -85], speed: null }, { t: 4000, at: [48.00005, -85], speed: null }], 4500) === 3.1 && speedMph([{ t: 0, at: [48, -85], speed: null }, { t: 1500, at: [48.00005, -85], speed: null }], 2000) === null, "with no speed from the phone it uses distance over time, given a few seconds to work with");
  ok(speedMph([{ t: 0, at: [48, -85], speed: 1 }], 9000) === null && speedMph([], 5) === null && speedMph(null, 5) === null && speedMph([{ t: 0, at: [48, -85], speed: 0.05 }], 100) === 0 && speedMph([{ t: 0, at: [48, -85], speed: -1 }], 100) === null, "an old reading counts for nothing, a crawl reads as stopped, and a minus-one from the phone is no reading");
  ok(speedFit(2.7, [2, 3]) === "ok" && speedFit(1.8, [2, 3]) === "slow" && speedFit(3.2, [2, 3]) === "fast" && speedFit(3.05, [2, 3]) === "ok" && speedFit(null, [2, 3]) === null && speedFit(2, null) === null, "a speed is slow, good or fast for a bait, with a tenth of slack");
}

// short names for tight places
{
  const names = LURES.map((l) => brief(l));
  ok(new Set(names).size === LURES.length, "every bait's short name is its own");
  for (const l of LURES) ok(brief(l).length >= 3 && brief(l).length <= 26, l.id + " has a short name that fits on a pick: " + brief(l));
  ok(brief(lureById("mepps-ft")) === "Mepps Aglia, firetiger" && brief(lureById("rw-spoon")) === lureById("rw-spoon").n && brief(null) === "", "long names are shortened, short ones are left alone");
}

// the offline copy
const sw = readFileSync(new URL("sw.js", root), "utf8"), page = readFileSync(new URL("index.html", root), "utf8");
const shell = [...sw.slice(sw.indexOf("const SHELL"), sw.indexOf("];")).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const ver = /const VERSION = "(ttb-v\d+)"/;
ok(ver.test(sw) && ver.test(page) && sw.match(ver)[1] === page.match(ver)[1], "sw.js and index.html have the same version");
for (const f of shell) if (f !== "./") ok(has(f), "saved file exists: " + f);
for (const dir of ["boxes", "thumbs"]) for (const f of readdirSync(new URL(dir + "/", root))) ok(shell.includes(dir + "/" + f), dir + "/" + f + " is saved for offline");
for (const f of ["index.html", "tackle-core.js", "weather-core.js", "photos.js", "manifest.json", "icon-180.png", "icon-512.png"]) ok(shell.includes(f), f + " is saved for offline");
for (const m of page.matchAll(/url\("(fonts\/[^"]+)"\)/g)) ok(shell.includes(m[1]), m[1] + " is saved for offline");
ok(!/https?:\/\/(fonts\.googleapis|cdnjs|cdn\.jsdelivr|unpkg)/.test(page), "no outside scripts or fonts");
ok(/k\.startsWith\("ttb-"\)/.test(sw), "only this app's old copies are cleared");
ok(!/localStorage\.setItem\("lr\./.test(page) && !/store\.set\("lr\./.test(page), "never writes Liar's Ruler's storage");

// forecast blocks
const pack = packForecast(mockForecast()), now = Date.parse("2026-06-24T16:00:00Z");
const days = dayStarts(pack, now, 7);
ok(days.length === 7 && days[0] === localMidnight(now, pack.off), "seven days from today");
const bl = blocksFromPack(pack, days[0], 47.99, -84.77);
ok(bl.length === 5 && bl.map((b) => b.name).join() === "Dawn,Morning,Midday,Afternoon,Evening", "five blocks in order");
ok(bl[0].edge && bl[4].edge && !bl[2].edge && bl[0].light === "low", "dawn and evening are low light");
ok(bl.every((b) => Number.isFinite(b.gust) && b.gust >= b.windMph - 1 && (b.dir === null || (b.dir >= 0 && b.dir < 360)) && [0, 1, 2, 3].includes(b.boat)), "blocks carry gusts, wind direction and the small-boat call");
{
  const spin = packForecast(mockForecast()); const i0 = Math.floor((bl[2].from - spin.start) / HOUR);
  for (let k = i0; k < i0 + 4; k++) { spin.dir[k] = k % 2 ? 350 : 10; spin.wind[k] = 22; spin.gust[k] = 31; }
  const b2 = blocksFromPack(spin, days[0], 47.99, -84.77)[2];
  ok((b2.dir <= 2 || b2.dir >= 358) && b2.boat === 3 && b2.gust === 31, "wind from just either side of north averages to north, and a gale is a stay-in call");
}
ok(bl.every((b) => b.to > b.from && Number.isFinite(b.windMph) && ["calm", "light", "breezy", "strong"].includes(b.wind)), "blocks have wind and times");
ok(bl[0].from - days[0] > 3 * HOUR && bl[0].from - days[0] < 6 * HOUR, "dawn is near sunrise at 48 north in June");
const stormDay = days.find((d) => new Date(d + pack.off * 1000 + 12 * HOUR).toISOString().slice(0, 10) === "2026-06-25");
const sb = blocksFromPack(pack, stormDay, 47.99, -84.77).find((b) => b.name === "Afternoon");
ok(sb && sb.storm && planLine(sb, "p", {}).includes("Stay off"), "a thunderstorm block says stay off the water");
ok(dayStarts(pack, pack.start + pack.n * HOUR + 3 * 24 * HOUR).length === 0, "a run-out forecast covers no days");
ok(trendOf(-0.1) === "falling" && trendOf(0.1) === "rising" && trendOf(0.01) === "steady" && trendOf(null) === "steady", "pressure trend words");

// picking
const sample = samplePack(now), sd = dayStarts(sample, now, 3);
ok(sd.length === 3, "three sample days");
const [steady, storm, after] = sd.map((d) => blocksFromPack(sample, d, 47.99, -84.77));
ok(storm[2].trend === "falling" && after[2].trend === "rising" && steady[2].trend === "steady", "sample days have their trends");
const o = { how: "troll", water: "clear", cover: "edge", tally: {} };
const names = (c, sp, extra = {}) => picks(c, sp, 4, { ...o, ...extra }).map((p) => p.l.id);
ok(picks(steady[2], "p", 4, o).every((p) => ["flash", "natural", "white"].includes(p.l.col)), "bright clear water picks flash, natural or white for pike");
ok(names(steady[2], "w").slice(0, 2).every((id) => lureById(id).d === "deep"), "bright midday walleye picks run deep");
ok(names(steady[0], "w").some((id) => lureById(id).d === "shallow"), "dawn walleye picks include a shallow bait");
ok(picks(storm[3], "p", 4, { ...o, water: "stained" }).some((p) => p.l.sz >= 3 && p.l.col === "bright"), "before a front in stained water picks a big bright bait");
ok(picks(after[2], "w", 3, o).some((p) => p.l.slow), "after a front picks something slow");
ok(names(eyeBlock({ time: "day", sky: "overcast", wind: "light", trend: "steady" }), "p", { how: "cast", cover: "weeds" }).some((id) => lureById(id).wl), "casting in weeds picks a weedless bait");
ok(new Set(picks(steady[2], "p", 4, o).map((p) => p.l.t)).size === 4, "one pick per lure type");
ok(picks(steady[2], "p", 4, { ...o, how: "jig" }).every((p) => p.l.m.includes("j")) && planLine(steady[2], "p", { how: "jig" }).includes("troll or cast"), "pike jigging only offers jig baits and says so");
ok(score(lureById("snapweights"), steady[2], "w", o) === null && score(lureById("flicker"), steady[2], "p", o) === null, "tools and wrong-species lures are left out");
const base = score(lureById("rw-spoon"), steady[2], "p", o).s, more = score(lureById("rw-spoon"), steady[2], "p", { ...o, tally: { "rw-spoon": 3 } });
ok(more.s > base && more.why[0].includes("3 fish"), "a lure that has caught fish moves up");
ok(score(lureById("topwater"), eyeBlock({ time: "dawn", sky: "sunny", wind: "calm", trend: "steady" }), "p", { ...o, how: "cast" }).s > score(lureById("topwater"), eyeBlock({ time: "dawn", sky: "sunny", wind: "breezy", trend: "steady" }), "p", { ...o, how: "cast" }).s, "topwater wants calm water");
ok(activity(storm[0]) > activity(after[2]) && activity({ ...steady[2], storm: true }) < activity(steady[2]), "best-window ranking");
const t = cleanTally({ "rw-spoon": 2, nope: 5, "ft-spoon": -1, jigs: 1.5 });
ok(t["rw-spoon"] === 2 && Object.keys(t).length === 1, "fish counts are cleaned");

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
