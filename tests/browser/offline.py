"""Drives the real page in headless Chrome: first open, forecast (weather service faked), boxes, offline reload,
and borrowing Liar's Ruler's saved spot and forecast. Run from the repo root: python3 tests/browser/offline.py
Needs: pip install playwright, and Chrome at /usr/bin/google-chrome (or set CHROME)."""
import asyncio, json, os, subprocess, sys, threading, functools, http.server, datetime
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORT = 8765
SHOTS = os.environ.get("SHOTS")
start = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=10)).strftime("%Y-%m-%dT00:00")
MOCK = subprocess.check_output(["node", "--input-type=module", "-e",
    f'import {{mockForecast}} from "./tests/mock-weather.mjs"; console.log(JSON.stringify(mockForecast({{start:"{start}",days:26,stormDay:"none"}})))'], cwd=ROOT).decode()
passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print("FAIL", m)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv

async def fresh(b, **kw):
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, **kw)
    calls = []
    async def weather(route): calls.append(route.request.url); await route.fulfill(status=200, content_type="application/json", body=MOCK)
    await ctx.route("https://api.open-meteo.com/**", weather)
    pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    return ctx, pg, calls, errs

async def main():
    srv = serve(); url = f"http://localhost:{PORT}/"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        # 1. first open: setup card, no lake, no forecast, set by eye
        ctx, pg, calls, errs = await fresh(b)
        await pg.goto(url); await pg.wait_for_timeout(600)
        ok(await pg.locator("#firstRun").is_visible() and await pg.locator("#firstRun [data-frlake]").count() == 3, "first open shows the one-time setup with the three lake spots")
        ok("Pick a lake" in await pg.inner_text("#wxStatus"), "first open asks for a lake")
        ok(await pg.locator("#eyePanel").is_visible() and await pg.locator("#blocks .block").count() == 1, "with no forecast it falls back to set by eye")
        ok(await pg.locator("#blocks .pick").count() >= 3, "set by eye still gives picks")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/1-first.png", full_page=True)
        # 2. finish setup: three lakes saved, one tap fetched all three forecasts
        await pg.click('#firstRun [data-fr="water"][data-v="stained"]'); await pg.click("#frDone"); await pg.wait_for_timeout(1500)
        ok(not await pg.locator("#firstRun").is_visible(), "setup goes away once it is done")
        ok(len(calls) == 3 and "latitude=47.99" in calls[0], f"one weather request per lake ({len(calls)})")
        ok("Wawa area" in await pg.inner_text("#lakeName") and "saved just now" in await pg.inner_text("#wxStatus"), "the lake's name and a fresh forecast show")
        ok(await pg.locator("#lakeChips [data-lake]").count() == 5 and await pg.locator('#lakeChips [data-lake="here"]').is_visible(), "Find me, three lakes to switch between, and the add button")
        ok(await pg.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("ttb.wx.")).length') == 3, "a forecast is kept for every lake")
        ok("Stained water" in await pg.inner_text("#prefSum") and not await pg.locator("#targetChips").is_visible(), "settings are one line until Change is tapped")
        ok(await pg.locator("#dayChips .chip").count() == 7, "seven days to pick from")
        n = await pg.locator("#blocks .part").count()
        ok(1 <= n <= 5 and await pg.locator("#blocks .part.open").count() == 1, "today opens with one part of the day open and the rest closed to one line")
        await pg.click('#dayChips .chip[data-v="1"]')
        # Five blocks in the fishing season; in winter the short day folds Morning or Afternoon away (tests/core.test.mjs covers both).
        nb = await pg.locator("#blocks .part").count()
        ok(3 <= nb <= 5, f"tomorrow has three to five parts ({nb})")
        ok(await pg.locator(".part.open .best").count() == 1, "another day opens on its best window")
        ok(await pg.locator(".part.open .pick").count() == 6 and await pg.locator(".part.open .pick svg.art").count() == 6, "three pike and three walleye picks, each with its drawing")
        ok(await pg.locator(".part.open .lineno").count() == 4, "trolling gives a Line 1 and Line 2 for each fish")
        ok(await pg.locator("#blocks .part:not(.open) .mini svg.art").count() == 2 * (nb - 1), "each closed part shows its top pike and walleye bait")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/2-forecast.png", full_page=True)
        # 2a. open and close parts of the day
        await pg.click("#blocks .part:not(.open) .parthead >> nth=0")
        ok(await pg.locator("#blocks .part.open").count() == 2, "tapping a closed part opens it and leaves the others as they were")
        await pg.click("#blocks .part.open .parthead >> nth=0")
        ok(await pg.locator("#blocks .part.open").count() == 1, "tapping an open part's header closes it")
        await pg.click('#spanChips [data-span="all"]')
        ok(await pg.locator("#blocks .part.open").count() == nb and await pg.locator("#blocks .part.open .pick").count() == 6 * nb, "Open all opens every part of the day")
        ok(await pg.locator("#blocks .pull").count() == 1 and await pg.evaluate('JSON.parse(localStorage.getItem("ttb.prefs")).span') == "all", "with one list of the baits the day needs, and the choice is remembered")
        await pg.click("#blocks .pull summary"); ok(await pg.locator("#blocks .pull .pullbait").count() >= 4, "the bait list opens")
        await pg.click("#blocks .part.open .parthead >> nth=1")
        ok(await pg.locator("#blocks .part.open").count() == nb - 1 and await pg.locator("#blocks .pull[open]").count() == 1, "one part can be closed while the rest stay open")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/2a-openall.png", full_page=True)
        await pg.click('#spanChips [data-span="none"]')
        ok(await pg.locator("#blocks .part.open").count() == 0 and await pg.locator("#blocks .part").count() == nb, "Close all shrinks the day to one line each")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/2a-closeall.png", full_page=True)
        await pg.click("#blocks .part .parthead >> nth=0")
        ok(await pg.locator("#blocks .part.open").count() == 1, "and any one of them opens again with a tap")
        # 2b. caught one, undo, and the catch remembers its weather
        lure = await pg.locator(".part.open .caught >> nth=0").get_attribute("data-caught")
        await pg.click(".part.open .caught >> nth=0")
        ok(await pg.evaluate(f'JSON.parse(localStorage.getItem("ttb.tally"))["{lure}"]') == 1, "one tap counts a fish")
        e = await pg.evaluate('JSON.parse(localStorage.getItem("ttb.log"))[0]')
        ok(e["id"] == lure and e["light"] in ("bright", "mid", "low") and e["water"] == "stained" and e["sp"] == "p" and "Wawa" in e["lake"], "the catch is logged with its light, water and lake")
        ok("Undo" in await pg.inner_text("#toast"), "the toast offers Undo")
        await pg.click("#toast button")
        ok(await pg.evaluate('localStorage.getItem("ttb.tally")') == "{}" and await pg.evaluate('localStorage.getItem("ttb.log")') == "[]", "Undo takes the fish back off")
        await pg.click(".part.open .caught >> nth=0"); await pg.click(".part.open .caught >> nth=0"); await pg.wait_for_timeout(200)
        ok("in conditions like these" in await pg.inner_text(".part.open >> nth=0"), "a lure that produced in this weather says so")
        # 2c. from a pick straight to its place in the box
        goto = await pg.locator(".part.open [data-goto] >> nth=0").get_attribute("data-goto")
        await pg.click(".part.open [data-goto] >> nth=0"); await pg.wait_for_timeout(400)
        ok(await pg.locator("#view-boxes").is_visible() and await pg.locator(f'.slot.flash[data-lure="{goto}"]').count() == 1, "the box tag jumps to the lure in its box and marks it")
        ok(await pg.evaluate(f'(() => {{ const r = document.querySelector(\'.slot[data-lure="{goto}"]\').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }})()'), "and scrolls it into view")
        await pg.click('.nav a[data-tab="today"]')
        # 2d. lakes: switch, water color per lake, add one by numbers with a name
        await pg.click('#lakeChips [data-lake="48.34,-85.05"]')
        ok("Obatanga" in await pg.inner_text("#lakeName") and len(calls) == 3, "switching lakes uses the forecast already saved")
        await pg.click("#prefBox summary"); await pg.click('#waterChips .chip[data-v="clear"]')
        await pg.click('#lakeChips [data-lake="47.99,-84.77"]')
        ok("Stained water" in await pg.inner_text("#prefSum"), "water color is remembered for each lake")
        await pg.click('#lakeChips [data-lake="48.34,-85.05"]')
        ok("Clear water" in await pg.inner_text("#prefSum"), "and comes back when you switch")
        await pg.click('#lakeChips [data-lake="add"]'); await pg.fill("#place", "48.10, -84.60"); await pg.fill("#lakeNameIn", "Little shield lake"); await pg.click("#locFind"); await pg.wait_for_timeout(900)
        ok(await pg.inner_text("#lakeName") == "Little shield lake" and len(calls) == 4 and await pg.locator("#lakeChips [data-lake]").count() == 6, "a lake added by its numbers gets its name and its own forecast")
        await pg.click("#locSum"); await pg.click('#lakeRemove [data-rm="48.10,-84.60"]')
        ok(await pg.locator("#lakeChips [data-lake]").count() == 5 and await pg.evaluate('localStorage.getItem("ttb.wx.48.10,-84.60")') is None and "Wawa area" in await pg.inner_text("#lakeName"), "removing a lake drops its forecast and falls back to the first lake")
        # 2e. a pin pasted from a maps app, then renamed
        await pg.click('#lakeChips [data-lake="add"]'); await pg.fill("#place", "https://maps.apple.com/?ll=48.2133,-84.7156&q=Dropped%20Pin"); await pg.click("#locFind"); await pg.wait_for_timeout(900)
        ok(await pg.evaluate('!!localStorage.getItem("ttb.wx.48.21,-84.72")') and len(calls) == 5, "a pin link pasted from a maps app becomes a lake with its own forecast")
        await pg.click("#locSum"); await pg.click('#lakeRemove [data-rn="48.21,-84.72"]'); await pg.fill("#rnIn", "Magpie Mine pond"); await pg.click('#lakeRemove [data-rnsave]')
        ok(await pg.inner_text("#lakeName") == "Magpie Mine pond" and await pg.evaluate('JSON.parse(localStorage.getItem("ttb.prefs")).spots.some(s => s.name === "Magpie Mine pond")'), "a lake can be renamed")
        await pg.fill("#place", "https://maps.app.goo.gl/abc123"); await pg.click("#locFind")
        ok("doesn't carry the pin" in await pg.inner_text("#locMsg") and len(calls) == 5, "a short link with no numbers is turned down plainly")
        await pg.click('#lakeRemove [data-rm="48.21,-84.72"]')
        # 2f. Find me: near a saved lake it switches to it; far from all of them it adds the spot
        await ctx.grant_permissions(["geolocation"]); await ctx.set_geolocation({"latitude": 48.36, "longitude": -85.02})
        await pg.evaluate("TTB.ui.geoAge = 0")   # every tap takes a fresh fix, so the test can move the phone
        await pg.click('#lakeChips [data-lake="here"]'); await pg.wait_for_timeout(700)
        ok("Obatanga" in await pg.inner_text("#lakeName") and "Obatanga Park" in await pg.inner_text("#toast") and len(calls) == 5, "Find me near a saved lake switches to that lake with no new request")
        await ctx.set_geolocation({"latitude": 48.9, "longitude": -84.1})
        await pg.click('#lakeChips [data-lake="here"]'); await pg.wait_for_timeout(1200)
        ok(await pg.inner_text("#lakeName") == "Where I am" and len(calls) == 6 and await pg.locator("#rnIn").is_visible(), "Find me far from every lake adds this place, fetches it, and offers a name")
        await pg.fill("#rnIn", "North lake"); await pg.click('#lakeRemove [data-rnsave]')
        await ctx.set_offline(True); await ctx.set_geolocation({"latitude": 48.0, "longitude": -84.75})
        await pg.click('#lakeChips [data-lake="here"]'); await pg.wait_for_timeout(700)
        ok("Wawa area" in await pg.inner_text("#lakeName"), "Find me with no signal still switches to the lake you're at")
        await ctx.set_geolocation({"latitude": 47.6, "longitude": -84.9})
        await pg.click('#lakeChips [data-lake="here"]'); await pg.wait_for_timeout(700)
        ok("No signal" in await pg.inner_text("#toast") and "nearest lake you saved" in await pg.inner_text("#toast") and len(calls) == 6, "with no signal and no lake close by it falls back to the nearest saved lake and says how far")
        await ctx.set_offline(False)
        await pg.click("#locSum") if not await pg.locator("#lakeRemove").is_visible() else None
        await pg.click('#lakeRemove [data-rm="48.90,-84.10"]')
        # 2g. the choice to keep the whole day open survives a reload
        await pg.click('#lakeChips [data-lake="47.99,-84.77"]'); await pg.click('#dayChips .chip[data-v="1"]')
        await pg.click('#spanChips [data-span="all"]'); nb2 = await pg.locator("#blocks .part").count()
        await pg.reload(); await pg.wait_for_timeout(700)
        ok(await pg.locator("#blocks .part").count() >= 1 and await pg.locator("#blocks .part:not(.open)").count() == 0, "after Open all, the day comes up fully open next time")
        await pg.click('#spanChips [data-span="none"]'); await pg.click("#blocks .part .parthead >> nth=0")
        await pg.reload(); await pg.wait_for_timeout(700)
        ok(await pg.locator("#blocks .part.open").count() == 1, "after Close all, it comes up with just the current part open")
        # 3. boxes: drawings first, real photos one tap away
        await pg.click('.nav a[data-tab="boxes"]')
        ok(await pg.locator(".slots.drawn .slot svg.art").count() == 54 and await pg.locator("#trays img").count() == 0, "boxes open as clean drawings, one per lure, no photos")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/3a-drawn.png", full_page=True)
        await pg.click('.slots.drawn .slot[data-lure="rw-spoon"]')
        ok(await pg.locator("#sheet .looks svg.art").count() == 1 and await pg.locator("#sheet .looks img.ph").count() == 1, "a lure's sheet shows the drawing beside the real photo")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/3b-sheet-drawn.png")
        await pg.click("#sheetClose")
        await pg.click('#viewChips .chip[data-v="photo"]')
        ok(await pg.evaluate('JSON.parse(localStorage.getItem("ttb.prefs")).view') == "photo", "the Photos choice is remembered")
        await pg.click('.lid[data-lid="p2"]'); await pg.wait_for_timeout(400)
        await pg.click('.tray.p2 .hs[data-lure="mepps-ft"]')
        ok("firetiger" in await pg.inner_text("#sheetTitle"), "tapping the photo opens the lure")
        was = await pg.evaluate('(JSON.parse(localStorage.getItem("ttb.tally"))["mepps-ft"] || 0)')
        await pg.click("#tPlus"); await pg.click("#tPlus"); await pg.click("#tMinus")
        ok(await pg.evaluate('JSON.parse(localStorage.getItem("ttb.tally"))["mepps-ft"]') == was + 1, "fish count on the sheet goes up and down")
        ok(await pg.evaluate('JSON.parse(localStorage.getItem("ttb.log")).length') == await pg.evaluate('Object.values(JSON.parse(localStorage.getItem("ttb.tally"))).reduce((a,b)=>a+b,0)'), "the log and the counts agree")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/3-sheet.png")
        await pg.click('#sheet [data-goto]'); await pg.wait_for_timeout(300)
        ok(await pg.locator("#scrim").is_hidden() and await pg.locator('.slots.drawn .slot.flash[data-lure="mepps-ft"]').count() == 1, "the sheet's button shows the lure in its drawn box")
        await pg.fill("#q", "weeds"); ok(await pg.locator(".slot").count() >= 4, "search finds weedless lures")
        await pg.fill("#q", "")
        # 3c. trip list
        await pg.click('.nav a[data-tab="prep"]')
        for _ in range(30):
            if "Yes." in await pg.inner_text("#preVerdict"): break
            await pg.wait_for_timeout(1000)
        ok("Yes." in await pg.inner_text("#preVerdict") and "all 3 lakes" in await pg.inner_text("#preVerdict") and await pg.locator("#preList div").count() == 4, "the ready check says yes once the app and every lake are saved")
        ok("good through" in await pg.inner_text("#preList"), "and says how far ahead each forecast reaches")
        before = len(calls); await pg.click("#preBtn"); await pg.wait_for_timeout(1500)
        ok(len(calls) == before + 3, "Save everything now fetches every lake again")
        await pg.evaluate("""() => { const k = 'ttb.wx.48.44,-84.21', c = JSON.parse(localStorage.getItem(k)); c.fetched -= 2 * 86400000; localStorage.setItem(k, JSON.stringify(c)); }""")
        await pg.click('.nav a[data-tab="boxes"]'); await pg.click('.nav a[data-tab="prep"]'); await pg.wait_for_timeout(300)
        ok("Not yet. 1 lake needs" in await pg.inner_text("#preVerdict") and await pg.locator("#preList div.bad").count() == 1, "a lake whose forecast is two days old is called out")
        await pg.click("#preBtn"); await pg.wait_for_timeout(1500)
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/3c-ready.png")
        total = await pg.locator("#prepList input[type=checkbox]").count()
        ok(total >= 18 and f"0 of {total} done" in await pg.inner_text("#prepSum"), f"the trip list is there ({total} jobs)")
        await pg.check('#prepList input[data-prep="buy-line"]')
        ok(await pg.evaluate('JSON.parse(localStorage.getItem("ttb.prep")).done["buy-line"]') is True and f"1 of {total} done" in await pg.inner_text("#prepSum"), "a tick is saved")
        await pg.fill("#prepNew", "Bug spray"); await pg.click("#prepAdd")
        ok(await pg.locator("#prepList input[type=checkbox]").count() == total + 1 and "Bug spray" in await pg.inner_text("#prepList"), "your own item can be added")
        await pg.click('#prepList .see[data-lure="wc-sb"]')
        ok("spinnerbait" in (await pg.inner_text("#sheetTitle")).lower(), "a fix-it job opens the lure it is about")
        await pg.click("#sheetClose")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/3c-prep.png", full_page=True)
        # 4. saved for offline
        await pg.click('.nav a[data-tab="cheats"]')
        for _ in range(30):
            if "Saved on this phone" in await pg.inner_text("#offlineState"): break
            await pg.wait_for_timeout(1000)
        ok("Saved on this phone" in await pg.inner_text("#offlineState"), "every file is saved on the phone")
        ok(await pg.evaluate('caches.keys()') == ["ttb-v6"], "one cache, named for this app")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/4-cheats.png", full_page=True)
        # 5. server gone and browser offline: still opens, photos and forecast still there
        await pg.evaluate('caches.open("lr-v13").then(c=>c.put("x", new Response("keep")))')
        srv.shutdown(); srv.server_close(); await ctx.set_offline(True)
        await pg.goto(url + "#boxes"); await pg.wait_for_timeout(800)
        await pg.click('#viewChips .chip[data-v="photo"]')
        for k in ("p1", "w1", "w2"): await pg.click(f'.lid[data-lid="{k}"]')
        await pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); await pg.wait_for_timeout(1500)
        broken = await pg.evaluate("[...document.images].filter(i=>!(i.complete&&i.naturalWidth>0)).map(i=>i.getAttribute('src'))")
        ok(broken == [], f"all photos load offline ({broken[:3]})")
        await pg.click('.nav a[data-tab="today"]')
        ok("Forecast saved" in await pg.inner_text("#wxStatus") and await pg.locator("#blocks .pick").count() > 0, "the saved forecast and picks show offline")
        ok(await pg.evaluate('Object.values(JSON.parse(localStorage.getItem("ttb.tally"))).reduce((a,b)=>a+b,0)') >= 3 and await pg.evaluate('JSON.parse(localStorage.getItem("ttb.prep")).mine.length') == 1, "fish counts and the trip list are still there offline")
        await pg.click(".part.open .caught >> nth=0")
        ok("Counted" in await pg.inner_text("#toast"), "a fish can be counted with no signal")
        await pg.click("#wxUpdate"); await pg.wait_for_timeout(300)
        ok("No signal" in await pg.inner_text("#toast"), "updating offline says no signal")
        ok(await pg.evaluate('caches.has("lr-v13")'), "Liar's Ruler's saved copy is left alone")
        ok(errs == [], f"no page errors ({errs[:2]})")
        await ctx.close()
        # 6. a phone that already has a spot and forecast in Liar's Ruler
        srv = serve()
        ctx, pg, calls, errs = await fresh(b, color_scheme="dark")
        await pg.goto(url + "manifest.json")
        await pg.evaluate("""async (mock) => { const w = await import('/weather-core.js'); const pack = w.packForecast(JSON.parse(mock));
            localStorage.setItem('lr.settings', JSON.stringify({ spot: { name: 'Wawa, Ontario, Canada', lat: 47.99, lon: -84.77, tz: '' }, spots: [] }));
            localStorage.setItem('lr.wx.47.99,-84.77', JSON.stringify({ pack, fetched: Date.now() - 20 * 60000 })); }""", MOCK)
        before = await pg.evaluate("JSON.stringify([localStorage.getItem('lr.settings'), localStorage.getItem('lr.wx.47.99,-84.77')])")
        await pg.goto(url); await pg.wait_for_timeout(1800)
        ok("Wawa, Ontario, Canada" in await pg.inner_text("#lakeName") and "Forecast saved 20 minutes ago" in await pg.inner_text("#wxStatus"), "borrows Liar's Ruler's spot and forecast")
        ok(calls == [], "and makes no weather request of its own while that one is fresh")
        ok(before == await pg.evaluate("JSON.stringify([localStorage.getItem('lr.settings'), localStorage.getItem('lr.wx.47.99,-84.77')])"), "Liar's Ruler's storage is untouched")
        ok(await pg.locator("#lrLink").get_attribute("href") == "../liars-ruler/", "link to Liar's Ruler")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/6-dark.png")
        ok(errs == [], f"no page errors ({errs[:2]})")
        await ctx.close()
        # 7. a phone that already used version 2: its spot is kept and setup adds the lakes around it
        ctx, pg, calls, errs = await fresh(b)
        await pg.goto(url + "manifest.json")
        await pg.evaluate("""() => { localStorage.setItem('ttb.prefs', JSON.stringify({ target: 'p', how: 'cast', water: 'clear', cover: 'weeds', mode: 'forecast', view: 'photo', spot: { name: 'Sioux Lookout, Ontario, Canada', lat: 50.1, lon: -91.92, tz: 'America/Winnipeg' } })); localStorage.setItem('ttb.tally', JSON.stringify({ 'mepps-ft': 3 })); }""")
        await pg.goto(url); await pg.wait_for_timeout(1800)
        ok("Sioux Lookout" in await pg.inner_text("#lakeName") and await pg.locator("#firstRun").is_visible() and await pg.locator("#lakeChips [data-lake]").count() == 3, "the spot from version 2 is still there, with setup offered")
        ok("3 fish" in await pg.inner_text("#blocks") or await pg.evaluate('JSON.parse(localStorage.getItem("ttb.tally"))["mepps-ft"]') == 3, "fish counts from version 2 are kept")
        await pg.click("#frDone"); await pg.wait_for_timeout(1500)
        ok(await pg.locator("#lakeChips [data-lake]").count() == 6 and "Sioux Lookout" in await pg.inner_text("#lakeName"), "setup adds the Wawa lakes and leaves the current one picked")
        ok(await pg.evaluate('JSON.parse(localStorage.getItem("ttb.prefs")).how') == "cast", "the old settings are kept")
        ok(errs == [], f"no page errors ({errs[:2]})")
        await b.close()
    print(f"{passed} passed, {failed} failed"); sys.exit(1 if failed else 0)
asyncio.run(main())
