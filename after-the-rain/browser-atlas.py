"""Exercise a real atlas save, funded route and 3D handoffs on a local mobile viewport."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class LocalFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(page, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    page.wait_for_selector('#loading.gone', state='attached')

    def tap(name):
        page.locator('[data-atlas="' + name + '"]').tap()

    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('atr.alderton.1'))")

    page.locator('nav [data-act=metro]').tap()
    tap('all')
    tap('layers')
    assert page.locator('[data-layer]').count() == 11
    for button in page.locator('[data-layer][aria-pressed=false]').all():
        # The list of unselected controls changes on every tap.
        page.locator('[data-layer][aria-pressed=false]').first.tap()
    assert page.locator('[data-layer][aria-pressed=true]').count() == 11
    tap('explore')
    page.select_option('#atlasFind', 'town-0')
    tap('projects')
    tap('settle')
    assert not page.locator('[data-settlement=found]').count()
    assert page.locator('[data-link-mode] option').count() == 7
    page.select_option('[data-link-mode]', 'ferry')
    page.locator('[data-settlement=fit]').tap()
    page.locator('[data-settlement=fund]').tap()
    assert saved()['longwater']['links'][0]['mode'] == 'ferry'
    tap('exit')
    page.reload()
    page.wait_for_selector('#loading.gone', state='attached')
    page.locator('nav [data-act=metro]').tap()
    tap('layers')
    for _ in range(page.locator('[data-layer][aria-pressed=false]').count()):
        page.locator('[data-layer][aria-pressed=false]').first.tap()
    tap('explore')
    page.locator('[data-settlement^=go-]').first.tap()
    page.locator('[data-settlement=calendar-0]').tap()
    page.locator('#advanceStart').tap()
    page.fill('[data-settlement-name]', 'Tern Bay')
    page.locator('[data-settlement=found]').tap()
    page.locator('[data-settlement=add-5]').tap()
    tap('start')
    page.locator('[data-project=approach]').tap()
    page.locator('[data-project=review]').tap()
    before = saved()
    page.locator('[data-project=fund]').tap()
    after = saved()
    assert after['cash'] < before['cash']
    assert len(after['longwater']['works']) == len(before['longwater']['works']) + 1
    assert after['longwater']['projects'][0]['name'] == 'Tern Bay'
    tap('visit')
    page.locator('.lwfield .lwhud').get_by_text('Tern Bay', exact=False).wait_for()
    page.locator('.lwfield [data-lw=exit]').tap()
    assert page.locator('#atlasFind option:checked').inner_text() == 'Tern Bay'
    tap('layers')
    assert page.locator('[data-layer][aria-pressed=true]').count() == 11
    tap('exit')
    page.reload()
    page.wait_for_selector('#loading.gone', state='attached')
    page.locator('nav [data-act=metro]').tap()
    page.locator('#atlasFind').select_option(label='Tern Bay')
    assert len(saved()['longwater']['works']) == len(after['longwater']['works'])
    assert 'Tern Bay' in page.locator('.atlasPanel h2').inner_text()
    page.locator('#atlasFind').select_option('town-5')
    tap('plus')
    tap('plus')
    page.locator('#worldAtlas').wait_for(state='hidden')
    assert saved()['location'] == 5
    assert not errors, errors
    print('Atlas layers, village, funding, 3D entry, return, reload and Port Ellis zoom passed')


if __name__ == '__main__':
    public = Path(__file__).resolve().parents[1] / 'public'
    handler = partial(LocalFiles, directory=str(public))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-webgl'])
        try:
            page = browser.new_page(is_mobile=True, has_touch=True, viewport={'width': 390, 'height': 844})
            verify(page, f'http://127.0.0.1:{server.server_port}/after-the-rain/')
        finally:
            browser.close()
            server.shutdown()
