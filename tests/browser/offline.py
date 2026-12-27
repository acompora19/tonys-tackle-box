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
        # 1. first open: no spot, no forecast, set by eye
        ctx, pg, calls, errs = await fresh(b)
        await pg.goto(url); await pg.wait_for_timeout(600)
        ok("Pick your fishing spot" in await pg.inner_text("#wxStatus"), "first open asks for a spot")
        ok(await pg.locator("#eyePanel").is_visible() and await pg.locator("#blocks .block").count() == 1, "with no forecast it falls back to set by eye")
        ok(await pg.locator("#blocks .pick").count() >= 3, "set by eye still gives picks")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/1-first.png")
        # 2. pick a spot by latitude and longitude, forecast arrives
        await pg.click("#locSum"); await pg.fill("#place", "47.99, -84.77"); await pg.click("#locFind"); await pg.wait_for_timeout(900)
        ok(len(calls) == 1 and "latitude=47.99" in calls[0], "one weather request for the spot")
        ok("saved just now" in await pg.inner_text("#wxStatus"), "status says the forecast is saved")
        ok(await pg.locator("#dayChips .chip").count() == 7, "seven days to pick from")
        n = await pg.locator("#blocks .block").count()
        ok(1 <= n <= 5 and await pg.locator("#blocks .best").count() == 1, "today's blocks with one best window")
        await pg.click('#dayChips .chip[data-v="1"]')
        # Five blocks in the fishing season; in winter the short day folds Morning or Afternoon away (tests/core.test.mjs covers both).
        nb = await pg.locator("#blocks .block").count()
        ok(3 <= nb <= 5, f"tomorrow has three to five blocks ({nb})")
        ok(await pg.locator("#blocks .pick").count() == 6 * nb, "three pike and three walleye picks per block")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/2-forecast.png", full_page=True)
        # 3. boxes: open a lid, tap a lure in the photo, count a fish
        await pg.click('.nav a[data-tab="boxes"]')
        ok(await pg.locator(".slots.drawn .slot svg.art").count() == 54 and await pg.locator("#trays img").count() == 0, "boxes open as clean drawings, one per lure, no photos")
        ok(await pg.locator("#blocks .pick svg.art").count() == 6 * nb, "every pick shows its drawing")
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
        await pg.click("#tPlus"); await pg.click("#tPlus")
        ok(await pg.evaluate('JSON.parse(localStorage.getItem("ttb.tally"))["mepps-ft"]') == 2, "fish count saved")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/3-sheet.png")
        await pg.click("#sheetClose")
        await pg.fill("#q", "weeds"); ok(await pg.locator(".slot").count() >= 4, "search finds weedless lures")
        await pg.fill("#q", "")
        # 4. saved for offline
        await pg.click('.nav a[data-tab="cheats"]')
        for _ in range(30):
            if "Saved on this phone" in await pg.inner_text("#offlineState"): break
            await pg.wait_for_timeout(1000)
        ok("Saved on this phone" in await pg.inner_text("#offlineState"), "every file is saved on the phone")
        ok(await pg.evaluate('caches.keys()') == ["ttb-v2"], "one cache, named for this app")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/4-cheats.png", full_page=True)
        # 5. server gone and browser offline: still opens, photos and forecast still there
        await pg.evaluate('caches.open("lr-v13").then(c=>c.put("x", new Response("keep")))')
        srv.shutdown(); srv.server_close(); await ctx.set_offline(True)
        await pg.goto(url + "#boxes"); await pg.wait_for_timeout(800)
        for k in ("p1", "w1", "w2"): await pg.click(f'.lid[data-lid="{k}"]')
        await pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); await pg.wait_for_timeout(1500)
        broken = await pg.evaluate("[...document.images].filter(i=>!(i.complete&&i.naturalWidth>0)).map(i=>i.getAttribute('src'))")
        ok(broken == [], f"all photos load offline ({broken[:3]})")
        await pg.click('.nav a[data-tab="today"]')
        ok("Forecast for" in await pg.inner_text("#wxStatus") and await pg.locator("#blocks .pick").count() > 0, "the saved forecast and picks show offline")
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
        ok("Forecast for Wawa, Ontario, Canada, saved 20 minutes ago" in await pg.inner_text("#wxStatus"), "borrows Liar's Ruler's spot and forecast")
        ok(calls == [], "and makes no weather request of its own while that one is fresh")
        ok(before == await pg.evaluate("JSON.stringify([localStorage.getItem('lr.settings'), localStorage.getItem('lr.wx.47.99,-84.77')])"), "Liar's Ruler's storage is untouched")
        ok(await pg.locator("#lrLink").get_attribute("href") == "../liars-ruler/", "link to Liar's Ruler")
        if SHOTS: await pg.screenshot(path=f"{SHOTS}/6-dark.png")
        ok(errs == [], f"no page errors ({errs[:2]})")
        await b.close()
    print(f"{passed} passed, {failed} failed"); sys.exit(1 if failed else 0)
asyncio.run(main())
