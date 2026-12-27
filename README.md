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
- **Mark the spot**: with marking on (Log tab, on by default), Caught one also saves the phone's GPS position on the fish (`at`, `acc` in `ttb.log`). The Log's "Where they bit" card draws one lake's spots as a north-up dot picture with a scale bar and no map underneath (`plotSpots`), and "Show where I am" follows the phone and gives the distance and direction to a spot (`wayTo`, `distWords`, `compass8`). Spots are in the backup file. Nothing is sent anywhere.
- **Named spots**: "Mark this spot" on the Where they bit card saves where the boat is under a name (Launch, Weed edge), drawn as a triangle with its name on that lake's picture. Kept in `ttb.marks` (`cleanMarks`, up to 60) and in the backup file.
- **Trolling speed**: "Show speed" on Today (a chip beside Open all and Close all) reads the phone's GPS speed (`speedMph`, a six-second average) and says whether it suits Line 1 and Line 2 of the open part, using each bait's own "troll at" range (`trollMph`, `speedFit`). It stops when you leave Today or the app goes to the background, to save battery. A phone's GPS speed is only good to a few tenths of a mph at trolling speeds.
- **Folded top card**: the top of Today shows the lake, the lake chips and one line (day, setup, method); Change opens the rest. How it was left is remembered in `ttb.top`. `renderTop` in `index.html`.
- **Short names**: `brief(l)` in `tackle-core.js` gives each bait a name of 26 characters or fewer for picks, the Log and messages. The full name stays on the bait's page and in the boxes.
- **Message bar**: `toast(msg, undo, more, len)`. After Caught one it has Undo, Details and an inches box; while the box is in use the bar moves to the top of the screen so the keyboard can't cover it. A second tap on the same Caught one within 0.7 seconds is ignored.
- **Log pages**: Fish, Spots and Backup chips (`paintLogTabs`). Backup also has "Start fresh for the trip": a backup file first, then a second tap clears every fish, count and named spot (with Undo).
- **Update banner**: when a newer version has been saved in the background the app shows "A new version is ready" with Reload (`watchUpdates`). It also looks for one when it comes back to the front, at most every half hour.
- **Last time here**: the lake card on Today shows today's count and the last day a fish came from that lake, with its top baits (`lakeHistory`).
- **How much line out**: `lineOut` in `tackle-core.js` gives each trolling bait a lead, a rough running depth and a way to go deeper, by whether it has a lip and how deep it dives. It shows on each line of the trolling spread, on the bait's page and in Tips. These are rules of thumb for the kind of bait, not measurements of Tony's lures; see "Where the line-out numbers come from".
- **Log and backup**: the Log tab lists every fish from Caught one (lure, species, lake, weather, and optional length, who, note), sums what is working at each lake, and makes or loads a backup file. `catchSummary`, `packBackup`, `readBackup` and `mergeCatches` in `tackle-core.js`. Loading a backup only adds; it never removes or lowers anything.
- **What's left**: Running low, All gone and Lost one on each bait's page are saved under `ttb.stock`. All gone takes a bait out of the picks; everything marked shows on the restock list under Prep.
- **Trip list**: the fix, buy, pack and phone jobs are `PREP` in `tackle-core.js`. Ticks and hand-added items are saved on the phone under `ttb.prep`.
- **Catches**: "Caught one" adds to `ttb.tally` (the count per lure) and `ttb.log` (one entry per fish with the light, water color, sky, wind and lake). Catches made in the same light and water push that lure up on days like it.
- **Trolling spread**: `spreadPicks` in `tackle-core.js` makes Line 1 the top pick and Line 2 the best bait of a different kind and color family.
- **How a lure is drawn**: its entry in `ART` in `lure-art.js` (pattern, blade, hair and so on). A lure with no entry is drawn from its type and its two colors, so a new lure always gets a picture.
- **New box photo**: save it in `boxes/`, add its tap targets to `HOT` in `photos.js` (percent of the photo: left, top, right, bottom), and add the file to `SHELL` in `sw.js`.
- **New close-up**: save `thumbs/<lure id>.jpg` (320 by 240), add the id to `PH` in `photos.js` and the file to `SHELL`.

## Tony's spinning rod

The Fuego rides on a Shakespeare Catch More Fish walleye combo rod (label `CMF2WSP66-2M`: 6 ft 6, two piece, medium, 6 to 12 lb line). Retail listings for the combo (model `CMF2WALLEYE`) give its lure rating as 1/8 to 1/2 oz. He runs 40 lb braid on it. So the medium setup stops at about half an ounce: the big-bladed bucktails are heavy-rod only (Mepps lists the Musky Killer at 3/4 oz), and Tips tells him to keep the drag light because the rod, not the line, is now the weak link. The other baits' weights are still not known; sizes are by eye.

## Where the line-out numbers come from

None of Tony's baits were measured. The app gives ranges by kind of bait and says so on screen.

- A lipped bait gets most of its depth in the first 75 feet of line and the last few feet in the next 75: In-Fisherman, "Crankbait Vibration for Walleyes" (in-fisherman.com/editorial/crankbait-vibration-for-walleyes/156106).
- Thin superline runs a crankbait about 20 to 30 percent deeper than 10 lb mono: Game & Fish, "Deep Thinking for Fall Walleyes" (gameandfishmag.com/editorial/deep-thinking-for-fall-walleyes/368058).
- The 50/50 snap weight method, and a 3 oz weight at 20 to 24 ft at 2 mph, 24 to 28 ft at 1.5 mph, 28 to 30 ft at 1 mph: a forum post quoting the Precision Trolling book (community.walleye.com/central-lake-erie-fishing-reports/2554-trolling-bible.html). The book itself was not checked.
- A 1 oz snap weight 20 feet ahead of a crankbait adds about a third more depth, and the line-angle shares (45 degrees 0.7, 30 degrees 0.5, 15 degrees 0.25, which is plain geometry for a straight line): community.walleye.com/western-lake-erie-fishing-reports/8989-lure-depth.html.
- Letting a weight out over known depth until it ticks bottom as the way to make your own chart: community.walleye.com/showthread.php?p=54581.
- The depth ranges for shallow, medium and deep lipped baits, and "roughly the top few feet" for an unweighted spoon or spinner at 2 to 3 mph, are Claude's general figures for those kinds of bait, not from a source checked for this app. The package depth is better where there is one.

## Releasing

1. `npm test` (the lure list, drawings, photos, picking rules, lakes, and that every file is in the offline list).
2. `python3 tests/browser/offline.py` (drives the page in headless Chrome with the weather service and the phone's location faked: setup, lakes, rod and reel setups, the day, catches, the log and backup, boxes, weather, prep, airplane mode, Liar's Ruler sharing).
3. Bump `VERSION` in **both** `sw.js` and `index.html` (`ttb-v15` → `ttb-v16`). Phones only pick up a release when it changes.
4. Push to `main`.

## Not checked yet

- On a real iPhone: the location prompt when Caught one marks a spot, how good the GPS fix is on the water, and following the phone on the spot picture. Tony reported v11 working on his phone (Dec 27, 2026) without saying which parts he tried.
- The tap targets on the photos were placed by eye.
- The real weather service has been checked from a desktop browser on the live site, not from the phone.
