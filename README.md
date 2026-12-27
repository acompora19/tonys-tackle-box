# Tony's Tackle Box

A phone app that knows every lure in Tony's boxes: what each one does, when to throw it, and which ones fit today's weather. Built for the late-June Canada pike and walleye trip. Sibling to [Liar's Ruler](https://acompora19.github.io/liars-ruler/).

Live at `https://acompora19.github.io/tonys-tackle-box/`.

## What it does

- **Today**: the day in parts (dawn, morning, midday, afternoon, evening). Each part opens and closes; open, it has pike picks and walleye picks with a one-line reason each, a two-line trolling spread, the wind and a small-boat call. It reads a saved 16-day forecast for the lake that is picked, or you set the sky, wind and weather by eye. Find me switches to the lake you are at.
- **Boxes**: every lure as a clean drawing, laid out by the box it lives in, with the real box photos one tap away.
- **Weather**: the same saved forecast as weather: small-boat call, next 12 hours, barometer, seven days, light and moon.
- **Prep**: a ready-for-no-signal check that saves every lake in one tap, and the fix, buy and pack list.
- **Tips**: trolling speeds, color rules, weather rules of thumb, snap weights, leaders.
- **Fish counts**: tap Caught one when a lure produces. It is remembered with the weather, so the lure moves up on days like it. Every fish also lands in the Log tab, where a length, who caught it and a note can be added.

The picks are common pike and walleye rules of thumb matched to Tony's own lures. They are a starting point, not a promise.

## Works with no signal

Everything, photos included, is saved on the phone the first time the app is opened with signal. After that it opens in airplane mode. The forecast is saved too and stays usable until it runs out (16 days).

On an iPhone: add it to the Home Screen, then **open it from the Home Screen once with signal** and tap **Update forecast**. The Home Screen app has its own storage, so a visit in Safari doesn't count. Cheat sheet → "This app on your phone" shows whether everything is saved.

## It shares with Liar's Ruler

Both apps live at `acompora19.github.io`, so they can see each other's saved data on the same phone.

- If no spot has been picked here, the app uses the spot picked in Liar's Ruler, and whichever app fetched the forecast most recently supplies it.
- This app never changes anything Liar's Ruler saved. Its own keys all start with `ttb.`.
- The lure list is saved as `ttb.lures` so Liar's Ruler can offer a "which lure?" picker on a measured fish (not built yet).

Whether two Home Screen apps from one address share storage on an iPhone is **not confirmed**. If they don't, pick the spot here too.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app |
| `tackle-core.js` | The lure list and the picking rules. Pure logic, tested. |
| `weather-core.js` | Weather and sun math, copied unchanged from Liar's Ruler |
| `photos.js` | Where each lure sits in each box photo, and which lures have a close-up |
| `lure-art.js` | A clean drawing of every lure, made from its type and colors. The Boxes tab opens on these; the real photos are one tap away under Photos |
| `boxes/`, `thumbs/` | Box photos and lure close-ups, cut from Tony's own photos |
| `sw.js`, `manifest.json`, `icon-*.png`, `fonts/` | Offline copy, Home Screen install, bundled fonts |

## Changing the tackle

- **Add or edit a lure**: one entry in `LURES` in `tackle-core.js`. The comment above the list explains the tags.
- **Lakes**: the three starting spots around Wawa are `LAKES` in `tackle-core.js`. Anything else is added in the app (nearest town, latitude and longitude, or the phone's location) and saved on the phone, up to eight. Update forecast saves every lake in one tap, and water color is remembered per lake.
- **Weather tab**: `renderWx` in `index.html` lays the saved forecast out as weather (small-boat call, next 12 hours, barometer, seven days, light and moon) using the helpers in `weather-core.js`. It makes no requests of its own.
- **Lake notes**: free text per lake in `P.lakeNotes` (800 characters each), shown on the Today tab whenever that lake is picked.
- **Setups and rigging**: `CLASSES`, `DEFAULT_SETUPS`, `classFits`, `cleanSetups`, `bestSetup` and `rigFor` in `tackle-core.js`. A setup is a rod and reel pair with a kind (light, medium, medium-heavy, heavy). The Setup row at the top of Today is one choice at a time: a single pair, or Both (All with three or more), and picks keep to what that can fish. Starts with the Fuego on the medium rod and the Abu 4600 on the heavy rod. These fits are rules of thumb.
- **Log and backup**: the Log tab lists every fish from Caught one (lure, species, lake, weather, and optional length, who, note), sums what is working at each lake, and makes or loads a backup file. `catchSummary`, `packBackup`, `readBackup` and `mergeCatches` in `tackle-core.js`. Loading a backup only adds; it never removes or lowers anything.
- **What's left**: Running low, All gone and Lost one on each bait's page are saved under `ttb.stock`. All gone takes a bait out of the picks; everything marked shows on the restock list under Prep.
- **Trip list**: the fix, buy, pack and phone jobs are `PREP` in `tackle-core.js`. Ticks and hand-added items are saved on the phone under `ttb.prep`.
- **Catches**: "Caught one" adds to `ttb.tally` (the count per lure) and `ttb.log` (one entry per fish with the light, water color, sky, wind and lake). Catches made in the same light and water push that lure up on days like it.
- **Trolling spread**: `spreadPicks` in `tackle-core.js` makes Line 1 the top pick and Line 2 the best bait of a different kind and color family.
- **How a lure is drawn**: its entry in `ART` in `lure-art.js` (pattern, blade, hair and so on). A lure with no entry is drawn from its type and its two colors, so a new lure always gets a picture.
- **New box photo**: save it in `boxes/`, add its tap targets to `HOT` in `photos.js` (percent of the photo: left, top, right, bottom), and add the file to `SHELL` in `sw.js`.
- **New close-up**: save `thumbs/<lure id>.jpg` (320 by 240), add the id to `PH` in `photos.js` and the file to `SHELL`.

## Releasing

1. `npm test` (the lure list, drawings, photos, picking rules, lakes, and that every file is in the offline list).
2. `python3 tests/browser/offline.py` (drives the page in headless Chrome with the weather service and the phone's location faked: setup, lakes, rod and reel setups, the day, catches, the log and backup, boxes, weather, prep, airplane mode, Liar's Ruler sharing).
3. Bump `VERSION` in **both** `sw.js` and `index.html` (`ttb-v11` → `ttb-v12`). Phones only pick up a release when it changes.
4. Push to `main`.

## Not checked yet

- Anything on a real iPhone: Home Screen install, airplane mode, the location prompt, a pin pasted from Maps.
- The tap targets on the photos were placed by eye.
- The real weather service has been checked from a desktop browser on the live site, not from the phone.
