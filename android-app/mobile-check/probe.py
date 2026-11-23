"""Mobile app-like check of the LIVE site (what the wrapper will show):
- white sticky header, bottom nav visible, no browser chrome (n/a in PW)
- /install page content (flag: website-only UI inside the wrapper)
- footer install link presence
Screenshots to verify visually. Uses the CONNECT relay on 127.0.0.1:18099.
"""
import json
from playwright.sync_api import sync_playwright

OUT = "/home/hatch/workspace/eduorbit/phase2-project-android-wrapper/android-app/mobile-check/"
out = {"routes": {}}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--proxy-server=http://127.0.0.1:18099", "--ignore-certificate-errors"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/605.1.15 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36")
    for name, url in [("home", "https://eduvelto.com/"), ("install", "https://eduvelto.com/install"), ("jobs", "https://eduvelto.com/jobs")]:
        pg.goto(url, wait_until="domcontentloaded")
        pg.wait_for_timeout(5000)
        header = pg.locator("header").first
        info = {
            "url": pg.url,
            "h1": pg.locator("h1").first.inner_text() if pg.locator("h1").count() else None,
            "header_visible": header.is_visible() if header.count() else False,
            "header_bg": pg.evaluate("() => { const h = document.querySelector('header'); if (!h) return null; return getComputedStyle(h).backgroundColor; }"),
            "bottom_nav": pg.evaluate("() => { const els=[...document.querySelectorAll('nav, [class*=bottom]')].filter(e=>{const r=e.getBoundingClientRect(); return r.bottom>800 && r.height<120 && r.width>300;}); return els.map(e=>e.textContent.slice(0,120)); }"),
            "body_scroll_h": pg.evaluate("() => document.body.scrollHeight"),
        }
        out["routes"][name] = info
        pg.screenshot(path=OUT + f"{name}-mobile.png", full_page=False)
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=2))
