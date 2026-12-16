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


def verify_northern_transfer(page, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    page.wait_for_selector('#loading.gone', state='attached')
    page.select_option('#startTown', '8')
    page.locator('[data-act=startPlace]').tap()

    def chart(target, button):
        page.locator('nav [data-act=worldMap]').tap()
        page.select_option('#atlasFind', 'town-' + str(target))
        page.locator('[data-atlas=' + button + ']').tap()
        page.locator('#region[open]').wait_for()

    # Mercy Harbor shares Port Ellis's mainland anchor. Departures require a transfer.
    chart(6, 'ferry')
    page.select_option('#origin', '5')
    assert not page.locator('[data-map=sail], [data-map=air], [data-map=pier], [data-map=wharf]').count()
    assert page.locator('[data-map=retire]').is_visible()
    page.locator('[data-map=north]').tap()
    assert 'Departing Mercy Harbor' in page.locator('#panel').text_content()
    page.locator('#panel [data-act=close]').first.tap()
    chart(5, 'local')
    assert page.locator('.mapKey').is_hidden()
    assert not page.locator('[data-map=airport]').count()
    page.locator('[data-map=buses]').tap()
    page.locator('[data-b=suggest]').tap()
    page.locator('[data-b=launch]').tap()
    assert 'Travel here to ride this bus.' in page.locator('#manage').text_content()
    assert not page.locator('[data-b=ride]').count()
    page.locator('[data-b=exit]').first.tap()
    page.locator('nav [data-act=north-board]').tap()
    page.locator('[data-act=north-ticket7]').tap()
    page.locator('[data-act=north-board7]').tap()
    page.locator('nav [data-act=north-arrive]').tap()
    page.locator('nav [data-act=metro]').tap()
    page.select_option('#atlasFind', 'town-5')
    page.locator('[data-atlas=local]').tap()
    assert page.locator('[data-map=airport]').is_visible()
    page.locator('[data-map=buses]').tap()
    page.locator('[data-b="0"]').tap()
    assert page.locator('[data-b=ride]').is_visible()
    page.locator('[data-b=exit]').first.tap()
    page.locator('nav [data-act=metro]').tap()
    page.select_option('#atlasFind', 'town-6')
    page.locator('[data-atlas=ferry]').tap()
    assert page.locator('[data-map=sail]').is_visible()
    assert page.locator('[data-map=air]').is_visible()
    assert not errors, errors
    print('Mercy Harbor requires a transfer before Port Ellis departures are available')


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
            url = f'http://127.0.0.1:{server.server_port}/after-the-rain/'
            verify_northern_transfer(page, url)
            page.close()
            page = browser.new_page(is_mobile=True, has_touch=True, viewport={'width': 390, 'height': 844})
            verify(page, url)
        finally:
            browser.close()
            server.shutdown()
