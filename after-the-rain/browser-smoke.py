"""Optional Chromium regression checks. Uses isolated browser contexts and localhost."""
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


def test_game(browser, url):
    errors = []

    def load(context):
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_selector('#loading.gone', state='attached')
        return page

    with browser.new_context(is_mobile=True, has_touch=True) as context:
        page = load(context)
        for w, h in [(844, 390), (852, 393), (568, 320), (390, 844), (320, 568)]:
            page.set_viewport_size({'width': w, 'height': h})
            # Check visibility before a locator can auto-scroll the button into view.
            page.wait_for_function("""() => ['firstSite','lesson'].every(id=>{
                const el=document.querySelector('#letter [data-act='+id+']')
                const card=el.closest('#letter').getBoundingClientRect()
                const r=el.getBoundingClientRect()
                return r.top>=card.top && r.bottom<=card.bottom &&
                    el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            })""")
        page.set_viewport_size({'width': 568, 'height': 320})
        page.locator('#letter [data-act=lesson]').tap()
        page.wait_for_selector('#guide:not([hidden])')
        print('Welcome choices visible and practice accessible')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 360, 'height': 740}) as context:
        page = load(context)
        act(page, 'views')
        act(page, 'walkLoops')
        act(page, 'loop-0')
        assert page.locator('#watchBar').is_visible()
        assert page.locator('#design').is_hidden()
        page.locator('#watchPace').tap()
        page.wait_for_function("document.querySelector('#watchPace').textContent === 'Pace 2×'")
        page.touchscreen.tap(150, 200)
        assert page.locator('#panel').inner_html() == ''
        act(page, 'explore')
        act(page, 'screensaver')
        act(page, 'watchNext')
        page.wait_for_selector('#watchBar.quiet', state='attached')
        page.touchscreen.tap(120, 230)
        assert page.locator('#watchBar').is_hidden()
        assert page.locator('#design').is_visible()
        assert page.locator('#panel').inner_html() == ''
        print('Auto-walk pace, screensaver fade and tap to exit passed')

    with browser.new_context() as context:
        page = load(context)
        for stop in ('Opening the bookshop', 'Sorting new arrivals'):
            page.keyboard.press('u')
            page.get_by_text('Nell Ward', exact=True).first.click()
            page.get_by_text(stop).first.click()
            clock = page.locator('#watchTime')
            clock.wait_for()
            page.wait_for_function(
                'time => document.querySelector("#watchTime").innerText !== time',
                arg=clock.inner_text())
            act(page, 'ps-stop')
        print('Both Spruce Books shifts render and advance')

    with browser.new_context() as context:
        page = load(context)
        act(page, 'firstSite')
        page.select_option('#parcel', value='4')
        act(page, 'page2')
        act(page, 'move2')
        page.reload()
        page.wait_for_selector('#loading.gone', state='attached')
        city = saved(page)
        assert city['lots'][2]['d'] == 17
        assert len(city['housing']['areas'][0]['sites'][2]['leases']) == 92
        assert not city['housing']['queue']
        print('Relocation retained all Northlight households')

    with browser.new_context() as context:
        owner = load(context)
        owner.locator('#clock').click()
        owner.select_option('#speed', value='0')
        other = load(context)
        act(owner, 'advance-week')
        owner.locator('#advanceStart').click()
        owner.wait_for_selector('#calendarDialog', state='hidden')
        assert saved(owner)['day'] == 7
        other.evaluate("window.dispatchEvent(new Event('blur'))")
        other.locator('#settings').click()
        other.locator('#storageNotice').wait_for()
        assert other.locator('[data-act=save]').is_hidden()
        assert other.locator('[data-act=import]').is_hidden()
        assert other.locator('[data-act=export]').is_visible()
        assert saved(other)['day'] == 7
        assert other.locator('#settings').get_attribute('data-storage') == 'conflict'
        owner.locator('#settings').click()
        with owner.expect_download() as download:
            act(owner, 'export')
        data = download.value.path().read_bytes()
        assert json.loads(data)['day'] == 7
        print('Stale tab rejected and current city exported')

    with browser.new_context() as context:
        page = load(context)
        page.locator('#settings').click()
        act(page, 'save')
        assert saved(page)['day'] == 0
        page.evaluate("""() => {
            window.originalWrite = Storage.prototype.setItem
            Storage.prototype.setItem = () => {throw new DOMException('Full','QuotaExceededError')}
        }""")
        file = {'name': 'city.json', 'mimeType': 'application/json', 'buffer': data}
        page.once('dialog', lambda prompt: prompt.accept())
        page.locator('#file').set_input_files(file)
        page.wait_for_selector('#settings[data-storage=session]')
        page.evaluate("""() => {
            Storage.prototype.setItem = window.originalWrite
            window.dispatchEvent(new Event('blur'))
        }""")
        assert saved(page)['day'] == 0
        page.locator('#settings').click()
        with page.expect_download() as download:
            act(page, 'export')
        assert json.loads(download.value.path().read_bytes())['day'] == 7
        print('Session-only import protected the prior save and could be exported')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 360, 'height': 740}) as context:
        page = load(context)
        act(page, 'explore')
        act(page, 'books')
        reader = page.locator('#bookReader')
        assert reader.locator('.bookTile').count() == 20
        count = page.evaluate("""async () => {
            const node = s => document.querySelector('#bookReader '+s)
            const press = key => node('[data-read="'+key+'"]').click()
            const {parseBook} = await import('./editions.js')
            let total = 0
            for(let id=1;id<=20;id++){
                const file = './books/'+String(id).padStart(2,'0')+'.md'
                const book = parseBook(await (await fetch(file)).text())
                press('book-'+id)
                for(let k=0;k<150 && !node('.bookPage');k++)await new Promise(resolve=>setTimeout(resolve,20))
                for(const [n,section] of book.entries()){
                    const page=node('.bookPage')
                    const text=Array.from(page.querySelectorAll('p:not(.blurb)'),p=>p.textContent)
                    if(page.querySelector('h3').textContent!==section.name ||
                        JSON.stringify(text)!==JSON.stringify(section.paragraphs))
                        throw Error('Missing text in '+id+' section '+n)
                    if(page.scrollWidth>page.clientWidth+1)throw Error('Overflow in '+id+' section '+n)
                    for(const img of page.querySelectorAll('img'))await img.decode()
                    total++
                    press(n===book.length-1?'finish':'next')
                }
            }
            return total
        }""")
        print(f'All 20 books rendered in full across {count} sections on mobile')
        reader.locator('[data-read=mine]').tap()
        assert reader.locator('.bookTile').count() == 20
        reader.locator('.bookTile[data-read=book-1]').tap()
        reader.locator('#contents').select_option('2')
        reader.locator('[data-read=larger]').tap()
        reader.locator('[data-read=night]').tap()
        reader.locator('.readingScroll').evaluate('el=>el.scrollTop=330')
        reader.locator('[data-read=close]').tap()
        page.wait_for_function("!document.querySelector('#bookReader').children.length")
        page.reload()
        page.wait_for_selector('#loading.gone', state='attached')
        page.keyboard.press('r')
        reader.locator('.bookTile[data-read=book-1]').tap()
        assert reader.locator('#contents').input_value() == '2'
        assert reader.locator('.readingScroll').evaluate('el=>el.scrollTop') > 300
        assert reader.evaluate("el=>el.classList.contains('night')")
        page.keyboard.press('Escape')
        reader.wait_for(state='hidden')
        print('Reader bookmarks, night mode, reloading and Escape passed')

    assert not errors, errors


if __name__ == '__main__':
    public = Path(__file__).resolve().parents[1] / 'public'
    handler = partial(StaticFiles, directory=str(public))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                                     args=['--disable-webgl'])
        try:
            test_game(browser, f'http://127.0.0.1:{server.server_port}/after-the-rain/')
        finally:
            browser.close()
            server.shutdown()
