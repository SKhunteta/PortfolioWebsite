"""Optional Chromium checks for the simple builder on desktop and touch screens."""
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class StaticFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def act(page, name):
    page.locator(f'[data-act="{name}"]:visible').first.click()


def saved(page):
    return page.evaluate("JSON.parse(localStorage.getItem('atr.alderton.1'))")


def reachable_build(page, regional=False):
    selector = '[data-act=lot-apply]' if regional else '[data-act=submit]'
    page.wait_for_function("""q => {
        const e=document.querySelector(q), p=document.querySelector('#panel')
        if(!e || e.disabled) return false
        const r=e.getBoundingClientRect(), b=p.getBoundingClientRect()
        return r.height>=44 && r.top>=b.top && r.bottom<=b.bottom &&
            r.left>=0 && r.right<=innerWidth &&
            e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }""", arg=selector)


def run(browser, url):
    errors = []
    seed = None
    for width, height in [(1440, 900), (375, 812), (320, 568), (844, 390)]:
        touch = width < 500 or height < 500
        with browser.new_context(viewport={'width': width, 'height': height},
                                 is_mobile=touch, has_touch=touch) as context:
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url)
            page.wait_for_selector('#loading.gone', state='attached')
            act(page, 'dismiss')
            act(page, 'buildMenu')
            act(page, 'newBuilding')
            reachable_build(page)
            assert page.locator('.buildingStarter').count() == 4
            assert page.locator('.buildingSizes button').count() == 3
            assert not page.locator('#style').count()
            assert page.locator('.buildingStarter, .buildingSizes button').evaluate_all("""es => es.every(e => {
                const r=e.getBoundingClientRect()
                return r.width>=44 && r.height>=44
            })""")
            assert page.locator('#panel').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            shots = os.getenv('QUICK_BUILD_SHOTS')
            if shots:
                Path(shots).mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(Path(shots) / f'quick-build-{width}.png'))
            for kind in ['house', 'offices', 'tower', 'apartments']:
                act(page, 'buildingType-' + kind)
                assert page.locator('[data-act=buildingType-' + kind + ']').get_attribute('aria-pressed') == 'true'
                reachable_build(page)
            for size in range(3):
                act(page, 'buildingSize-' + str(size))
                reachable_build(page)
            act(page, 'buildingSize-1')
            act(page, 'buildingDetails')
            page.select_option('#mat', '2')
            act(page, 'buildingDetails')
            assert 'Custom design' in page.locator('#panel').inner_text()
            reachable_build(page)
            act(page, 'submit')
            assert not page.locator('.hearingInfo').count()
            page.wait_for_function("""() => JSON.parse(localStorage.getItem('atr.alderton.1'))
                .lots.some(p=>p.newWork && p.mat===2)""")
            built = next(p for p in saved(page)['lots'] if p.get('newWork'))
            assert built['h'] == 4 and built['mat'] == 2 and built['reserve'] == 2
            page.reload()
            page.wait_for_selector('#loading.gone', state='attached')
            assert next(p for p in saved(page)['lots'] if p.get('newWork'))['mat'] == 2
            seed = saved(page)
            print(f'{width}×{height}: visible Build, starter/size changes, customization, construction and reload passed')

    for width, height in [(1440, 900), (375, 812)]:
        with browser.new_context(viewport={'width': width, 'height': height},
                                 is_mobile=width < 500, has_touch=width < 500) as context:
            town_seed = {**seed, 'location': 3}
            context.add_init_script("localStorage.setItem('atr.alderton.1'," + json.dumps(json.dumps(town_seed)) + ")")
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url)
            page.wait_for_selector('#loading.gone', state='attached')
            if page.locator('[data-act=dismiss]').is_visible():
                act(page, 'dismiss')
            original = len(saved(page)['region']['plots'][3])
            act(page, 'buildMenu'); act(page, 'newBuilding')
            reachable_build(page, True)
            act(page, 'buildingType-offices'); act(page, 'buildingSize-2')
            reachable_build(page, True)
            act(page, 'lot-turn')
            reachable_build(page, True)
            act(page, 'lot-apply')
            page.wait_for_function("""n => JSON.parse(localStorage.getItem('atr.alderton.1'))
                .region.plots[3].length===n""", arg=original + 1)
            built = saved(page)['region']['plots'][3][-1]
            assert built['style'] == 3 and built['offices'] == 8
            assert not page.locator('.hearingInfo').count()
            print(f'{width}×{height}: regional space finding, rotation and office construction passed')
    assert not errors, errors


if __name__ == '__main__':
    handler = partial(StaticFiles, directory=str(Path(__file__).resolve().parents[1] / 'public'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-webgl'])
        try:
            run(browser, f'http://127.0.0.1:{server.server_port}/after-the-rain/')
        finally:
            browser.close()
            server.shutdown()
