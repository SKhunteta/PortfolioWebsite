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
    group = page.locator(f'#panel .tools details:not([open]):has([data-act="{name}"])')
    if group.count():
        group.first.locator('summary').click()
    page.locator(f'[data-act="{name}"]:visible').first.click()


def saved(page):
    return page.evaluate("JSON.parse(localStorage.getItem('atr.alderton.1'))")


def feedback(page, scope=''):
    link = page.locator(scope + ' .feedbackButton' if scope else '#giveFeedback')
    link.wait_for()
    assert link.get_attribute('href') == 'https://after-the-rain-feedback.coatedcycle1.chatgpt.site/'
    assert link.get_attribute('target') == '_blank'
    assert link.get_attribute('rel') == 'noopener noreferrer'
    assert link.evaluate("""el => {
        const r = el.getBoundingClientRect()
        return r.width >= 44 && r.height >= 44 &&
            el === document.elementFromPoint(r.x+r.width/2, r.y+r.height/2)
    }"""), scope or 'game'


def test_school_design(page):
    # Follow the proposal through the real desk, work order and enrollment panel.
    # Inspecting just the selected option would miss a lost building use on reload.
    act(page, 'firstSite')
    page.select_option('#style', label='Elementary school')
    act(page, 'sketch')
    page.locator('[data-tool=finish]').tap()
    bay = page.locator('[data-cell="14"]')
    height = bay.inner_text()
    material = 1 if "Steel" in bay.get_attribute('title') else 3
    page.locator(f'[data-mat="{material}"]').tap()
    bay.tap()
    assert bay.inner_text() == height
    act_use = page.locator('#architect [data-do=use]')
    act_use.tap()
    act(page, 'sketch')
    assert page.locator('[data-tool=finish]').get_attribute('aria-pressed') == 'true'
    assert bay.inner_text() == height
    act_use.tap()
    act(page, 'submit')
    if page.locator('[data-act=hProceed]').is_visible():
        act(page, 'hProceed')
    page.wait_for_function("""() => {
        const lot = JSON.parse(localStorage.getItem('atr.alderton.1'))?.lots[2]
        return lot?.plan && lot.style === 11
    }""")
    school = saved(page)['lots'][2]
    assert school['plan']['cells'][14][1] == material
    act(page, 'views')
    page.locator('#invertX').check()
    assert not page.locator('#invertY').is_checked()
    page.reload()
    page.wait_for_selector('#loading.gone', state='attached')
    act(page, 'views')
    assert page.locator('#invertX').is_checked()
    assert not page.locator('#invertY').is_checked()
    act(page, 'manage')
    act(page, 'community-0')
    assert '/ 160' in page.locator('[data-act=community-visit2]').inner_text()
    assert saved(page)['lots'][2]['plan'] == school['plan']
    print('School recladding, 160 places, plan and independent drag preferences survived reload')


def test_floor_editor(page):
    def hittable(selector):
        page.wait_for_function("""q => {
            const e = document.querySelector(q)
            if(!e) return false
            const r=e.getBoundingClientRect()
            return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }""", arg=selector)

    act(page, 'buildMenu')
    act(page, 'design')
    hittable('[data-act=sketch]')
    act(page, 'sketch')
    page.wait_for_function("""()=>document.querySelector('#architect .live').textContent.includes('15 homes')""")
    page.locator('[data-do=ideas]').tap()
    assert page.locator('[data-preset] canvas').count() == 8
    page.locator('[data-do=ideas]').tap()
    page.locator('[data-do=layers]').tap()
    page.locator('[data-tab=form]').tap()
    hittable('[data-grip=turn]')
    assert '15 homes' in page.locator('#architect .live').inner_text()
    assert page.locator('[data-do=repeatTurn]').is_disabled()
    grip = page.locator('[data-grip=turn]').bounding_box()
    x, y = grip['x'] + grip['width']/2, grip['y'] + grip['height']/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 38, y, steps=3)
    page.mouse.up()
    assert page.locator('#floorAngle').input_value() == '19'
    page.locator('[data-do=undo]').tap()
    assert page.locator('#floorAngle').input_value() == '0'
    page.locator('[data-do=redo]').tap()
    assert page.locator('#floorAngle').input_value() == '19'
    page.locator('[data-do=use]').tap()
    for w, h in [(320, 568), (844, 390), (390, 844)]:
        page.set_viewport_size({'width': w, 'height': h})
        hittable('[data-act=submit]')
    act(page, 'submit')
    act(page, 'hAccept')
    hittable('[data-act=submit]')
    assert page.locator('#panel').evaluate('e=>e.scrollTop') == 0
    print('Floor gestures, touch undo, visible commission and revised quote passed')


def test_phone(browser, url):
    errors = []
    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 375, 'height': 812}) as context:
        context.add_init_script("if(location.protocol==='http:')localStorage.setItem('atr.tips', 'off')")
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_selector('#loading.gone', state='attached')
        page.tap('#letter .dismiss')
        page.wait_for_selector('#hud.phoneIdle', state='attached')
        # Touching the hidden Views location should only wake the controls.
        page.touchscreen.tap(338, 763)
        page.wait_for_selector('#hud:not(.phoneIdle)', state='attached')
        assert page.locator('#panel').inner_html() == ''
        page.tap('#settings')
        assert page.locator('#hud').get_attribute('data-sheet') == '50'
        for size in ('90', '25', '50', '90'):
            page.tap('#sheetGrip')
            assert page.locator('#hud').get_attribute('data-sheet') == size
        for key, value in [('stick', '1'), ('walkLook', '2'), ('aerialLook', '0'),
                           ('performance', '0'), ('fade', '1')]:
            page.select_option('#phone-' + key, value)
        assert page.evaluate("JSON.parse(localStorage.getItem('rain.phone'))") == {
            'stick': 'fixed', 'walkLook': 'fast', 'aerialLook': 'slow',
            'performance': 'saver', 'fade': False}
        page.check('#invertY')
        assert page.evaluate("JSON.parse(localStorage.getItem('atr.cameraDrag')).y")
        page.tap('#panel .dismiss')
        page.wait_for_selector('#stick', state='visible')
        act(page, 'views')
        page.tap('[data-act=recenterCamera]')
        assert page.locator('#panel').inner_html() == ''
        act(page, 'views')
        page.tap('[data-act=camera]')
        page.tap('.gridToggle')
        page.tap('.hideTools')
        page.touchscreen.tap(193, 345)
        assert page.locator('.thirds').is_visible()
        page.set_viewport_size({'width': 812, 'height': 375})
        with page.expect_download() as download:
            page.tap('#phoneCamera .shutter')
        assert download.value.path().read_bytes().startswith(b'\xff\xd8')
        page.tap('#phoneCamera .done')
        assert page.locator('nav [data-act=views]').is_visible()
    with browser.new_context(viewport={'width': 1440, 'height': 900}) as context:
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_selector('#loading.gone', state='attached')
        page.click('#settings')
        assert page.locator('#quality').is_visible()
        assert not page.locator('#phone-stick, #sheetGrip').count()
        act(page, 'views')
        page.click('[data-act=camera]')
        assert page.locator('#hud').is_hidden()
        assert not page.locator('#phoneCamera').count()
        page.keyboard.press('p')
        assert page.locator('#hud').is_visible()
    assert not errors, errors
    print('HUD wake, panel heights, saved controls, recentering, touch photos and desktop passed')


def test_game(browser, url):
    test_phone(browser, url)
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
            feedback(page)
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
        original = saved(page)
        act(page, 'guidesite')
        act(page, 'guidecedar')
        leave = page.locator('header [data-act=endlesson]')
        for w, h in [(320, 568), (390, 844), (568, 320), (844, 390)]:
            page.set_viewport_size({'width': w, 'height': h})
            page.locator('#guide').evaluate('el => el.scrollTop = el.scrollHeight')
            page.wait_for_function('''() => {
                const el = document.querySelector('header [data-act=endlesson]')
                const r = el.getBoundingClientRect()
                return r.height >= 44 && r.width >= 44 &&
                    el.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2))
            }''')
        leave.tap()
        assert page.locator('#guide').is_hidden()
        assert leave.is_hidden()
        assert saved(page)['lots'][2] == original['lots'][2]
        act(page, 'office')
        act(page, 'lesson')
        act(page, 'guidesite')
        act(page, 'guidecedar')
        act(page, 'sketch')
        page.locator('#architect .practiceExit').tap()
        assert page.locator('#architect').count() == 0
        assert page.locator('#guide').is_hidden()
        act(page, 'office')
        act(page, 'lesson')
        page.keyboard.press('Escape')
        assert page.locator('#guide').is_hidden()
        print('Practice exit visible on phones, restored original city from design, sketch and Escape')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 320, 'height': 568}) as context:
        context.add_init_script("if(location.protocol==='http:')localStorage.setItem('rain.phone',JSON.stringify({stick:'fixed'}))")
        page = load(context)
        page.select_option('#startTown', value='8')
        act(page, 'startPlace')
        page.locator('#near [data-act=lantern]').wait_for()
        for width, height in [(320, 568), (390, 844), (568, 320), (844, 390)]:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_function("""() => [...document.querySelectorAll('#near button,nav button,#stick')].every(el=>{
                const r=el.getBoundingClientRect()
                return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
                    r.width>=44 && r.height>=44 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            })""")
        act(page, 'north-guide')
        act(page, 'walkPace')
        assert page.locator('#panel [data-act=walkPace]').inner_text() == 'Pace 2×'
        act(page, 'close')
        act(page, 'north-site0')
        assert page.locator('#panel [data-act=north-board]').count()
        assert page.locator('#panel [data-act=mapsNorth]').count()
        print('Longwater landing, walking pace, maps and departures accessible on mobile')

    with browser.new_context(viewport={'width': 1280, 'height': 720}) as context:
        page = load(context)
        page.select_option('#startTown', value='5')
        act(page, 'startPlace')
        page.keyboard.press('/')
        query = page.locator('#finder input')
        query.fill('Practice')
        query.press('Enter')
        act(page, 'guidesite')
        act(page, 'guidecedar')
        page.locator('[data-act=guidebuild]').wait_for()
        page.keyboard.press('Escape')
        assert saved(page)['location'] == 5
        page.wait_for_function("document.querySelector('#place').textContent.includes('Port Ellis')")
        print('Practice from regional search returned to Port Ellis')

    with browser.new_context(viewport={'width': 1280, 'height': 720}) as context:
        page = load(context)
        act(page, 'startPlace')
        sign = page.locator('#signs [data-act=jump-walk-stacks]')
        sign.wait_for()
        act(page, 'signToggle')
        sign.wait_for(state='hidden')
        act(page, 'signToggle')
        sign.click()
        assert page.locator('#panel').is_hidden()
        sign.wait_for(state='hidden')
        page.wait_for_function("document.querySelector('#place').textContent.includes('The Stacks')")
        act(page, 'explore')
        page.locator('#panel .tile[data-act=jump-walk-market]').click()
        page.wait_for_function("document.querySelector('#place').textContent.includes('Salt Market')")
        page.keyboard.press('/')
        query = page.locator('#finder input')
        for word in ('floor','layers','skywalk','skyway','reclad','blueprint','freeform'):
            query.fill(word)
            assert page.locator('.findList b').first.inner_text() == 'Freeform architecture'
        query.press('Enter')
        page.locator('#architect [data-do=ideas]').wait_for()
        page.locator('#architect [data-do=cancel]').click()
        act(page, 'close')
        page.keyboard.press('/')
        query.fill('money')
        assert page.locator('.findList b').first.inner_text() == 'Treasury'
        query.press('Enter')
        assert 'Treasury' in page.locator('#panel').inner_text()
        act(page, 'close')
        act(page, 'buildMenu')
        page.locator('#toolFilter').fill('hydro')
        act(page, 'findMore')
        assert query.input_value() == 'hydro'
        query.press('ArrowDown')
        page.keyboard.press('Enter')
        assert 'Stillwater Hydro' in page.locator('#panel').inner_text()
        act(page, 'close')
        page.keyboard.press('Control+k')
        query.fill('zzzzzz')
        assert page.locator('#finder [role=status]').inner_text().startswith('No matches')
        query.press('Escape')
        assert query.input_value() == ''
        query.press('Escape')
        assert page.locator('#finder').is_hidden()
        for menu, term, target in [('explore', 'Whale', 'humpbacks'),
                                   ('buildMenu', 'parking', 'parking'),
                                   ('manage', 'hydropower', 'hydro')]:
            act(page, menu)
            search = page.locator('#toolFilter')
            section = page.locator(f'.tools section:has([data-act="{target}"])')
            assert section.locator(f'[data-act="{target}"]').is_visible()
            search.fill('zzz')
            assert page.locator('.tools [role=status]').is_visible()
            search.fill(term)
            assert section.locator(f'[data-act="{target}"]').is_visible()
            search.press('Escape')
            assert search.input_value() == '' and section.is_visible()
            search.press('Escape')
            assert page.locator('#panel').is_hidden()
        act(page, 'views')
        act(page, 'plan')
        page.locator('#landTool').click()
        page.locator('#landTool').wait_for(state='hidden')
        print('Street signs, direct shortcuts, HUD search and city view round trip passed')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 320, 'height': 568}) as context:
        page = load(context)
        act(page, 'startPlace')
        def find(text):
            page.locator('#findGame').tap()
            page.locator('#finder input').fill(text)
            page.locator('.findList button').first.tap()
        find('Maya Chen')
        assert 'Maya Chen' in page.locator('#panel h2').first.inner_text()
        act(page, 'close')
        find('two black cats')
        page.locator('#bookReader').wait_for()
        assert 'Pip and the Two Black Cats' in page.locator('#bookReader').inner_text()
        page.keyboard.press('Escape')
        find('Spruce Books')
        page.wait_for_function("document.querySelector('#place').textContent.includes('Spruce Books')")
        find('Mercy Harbor')
        page.wait_for_function("document.querySelector('#hud').classList.contains('north')")
        find('The Stacks')
        page.wait_for_function("document.querySelector('#place').textContent.includes('The Stacks')")
        find('Park')
        page.locator('#style').wait_for()
        assert page.locator('#style').input_value() == '4'
        print('Search opened a resident, book, remote landmarks and park preview on mobile')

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
        feedback(page)
        act(page, 'watchNext')
        page.wait_for_selector('#watchBar.quiet', state='attached')
        page.touchscreen.tap(120, 230)
        assert page.locator('#watchBar').is_hidden()
        assert page.locator('nav [data-act=views]').is_visible()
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
        feedback(owner, '#calendarDialog')
        owner.locator('#advanceStart').click()
        owner.wait_for_selector('#calendarDialog', state='hidden')
        assert saved(owner)['day'] == 7
        other.evaluate("window.dispatchEvent(new Event('blur'))")
        other.locator('#settings').click()
        other.locator('#storageNotice').wait_for()
        assert other.locator('[data-act=save]').is_hidden()
        assert other.locator('[data-act=import]').is_hidden()
        assert other.locator('#panel [data-act=export]').is_visible()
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
        feedback(page, '#importDialog')
        page.locator('#importDialog [value=replace]').click()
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
        feedback(page, '#bookReader')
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
        feedback(page, '#bookReader')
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

    with browser.new_context() as context:
        page = load(context)
        page.locator('#settings').click()
        act(page, 'save')
        page.locator('#file').set_input_files(file)
        page.locator('#importDialog').wait_for()
        assert page.locator('#currentDate').inner_text() == '13 Nov 2042'
        assert page.locator('#incomingDate').inner_text() == '20 Nov 2042'
        with page.expect_download() as download:
            page.locator('#importDialog [data-act=export]').click()
        assert json.loads(download.value.path().read_bytes())['day'] == 0
        page.keyboard.press('Escape')
        page.locator('#importDialog').wait_for(state='hidden')
        assert saved(page)['day'] == 0
        page.locator('#file').set_input_files(file)
        page.locator('#importDialog [value=replace]').click()
        page.wait_for_function("JSON.parse(localStorage.getItem('atr.alderton.1')).day===7")
        page.reload()
        page.wait_for_selector('#loading.gone', state='attached')
        assert saved(page)['day'] == 7
        print('Import comparison, backup, cancellation and explicit replacement passed')

    with browser.new_context() as context:
        page = context.new_page()
        page.add_init_script("""if (location.protocol === 'http:') {
            localStorage.setItem('atr.alderton.1','damaged save')
            const write = Storage.prototype.setItem
            Storage.prototype.setItem = function(k,v) {
                if(k.endsWith('.unreadable')) throw new DOMException('Full','QuotaExceededError')
                return write.call(this,k,v)
            }
        }""")
        page.goto(url)
        page.wait_for_selector('#loading.gone', state='attached')
        page.evaluate("window.dispatchEvent(new Event('blur'))")
        assert page.evaluate("localStorage.getItem('atr.alderton.1')") == 'damaged save'
        page.locator('#settings').click()
        with page.expect_download() as download:
            act(page, 'rawCity')
        assert download.value.path().read_bytes() == b'damaged save'
        page.once('dialog', lambda prompt: prompt.accept())
        act(page, 'resetSlot')
        assert saved(page)['day'] == 0
        print('Recovery protects the original, allows downloading it and requires reset')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 375, 'height': 667}) as context:
        # Check the fixed stick's hit target. The floating stick is hidden until touched.
        context.add_init_script("if(location.protocol==='http:')localStorage.setItem('rain.phone',JSON.stringify({stick:'fixed'}))")
        page = load(context)
        act(page, 'firstSite')
        page.select_option('#style', label='Cedar frame')
        assert page.locator('#style').bounding_box()['y'] < page.locator('[data-act=sketch]').bounding_box()['y']
        page.select_option('#shop', label='Bar')
        page.select_option('#layout', label='Manufacturing')
        assert page.locator('#shop').count() == 0
        def height(n):
            page.locator('#h').evaluate('''(el,n) => {
                el.value=n
                el.dispatchEvent(new Event('input',{bubbles:true}))
            }''', n)
        height(7)
        assert page.locator('#offices option').count() == 8
        page.select_option('#offices', value='7')
        assert page.locator('[data-act=walkFlat]').count() == 0
        height(4)
        assert page.locator('#offices').input_value() == '4'
        height(7)
        assert page.locator('[data-act=walkFlat]').count() == 1
        page.select_option('#cover', label='Columned arcade')
        page.select_option('#layout', label='Flexible shop')
        assert page.locator('#shop').count() == 1
        assert 'Preview' in page.locator('[data-act=suggest]').inner_text()
        page.select_option('#parcel', value='4')
        page.locator('#designExit [data-choice=stay]').click()
        assert page.input_value('#parcel') == '2' and page.input_value('#h') == '7'
        act(page, 'resetDraft')
        page.select_option('#style', label='Cedar frame')
        act(page, 'submit')
        page.wait_for_selector('.hearingActions')
        for width, height in [(375, 667), (320, 568), (568, 320), (844, 390)]:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_function("""() => {
                const hits = el => {
                    const r=el.getBoundingClientRect()
                    return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                }
                return [...document.querySelectorAll('.hearingActions button, nav button, #design')].every(hits)
            }""")
        act(page, 'hRevise')
        act(page, 'close')
        page.locator("#designExit [data-choice=discard]").click()
        page.keyboard.press('1')  # Exit the design camera before checking walking controls.
        page.locator('#stick').wait_for()
        assert page.locator('#crouch:visible, #walkSpeed:visible, #landTool:visible').count() == 0
        # A new suggestion marks Pip without opening a panel or blocking the stick.
        page.locator('nav [data-act=pip]').evaluate("el=>el.classList.add('hasHint')")
        for width, height in [(667, 375), (568, 320)]:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_function("""() => [...document.querySelectorAll('#stick,nav button')].every(el=>{
                const r=el.getBoundingClientRect()
                return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            })""")
        page.set_viewport_size({'width': 320, 'height': 568})
        act(page, 'explore')
        act(page, 'walkPace')
        assert page.locator('#panel [data-act=walkPace]').inner_text() == 'Pace 2×'
        act(page, 'crouch')
        page.locator('#observe').wait_for()
        assert page.locator('#observe').bounding_box()['x'] >= page.locator('#crouch').evaluate('el=>el.getBoundingClientRect().right')
        page.locator('#crouch').tap()
        print('Small phone hearing decisions, navigation and walking controls are reachable')

    with browser.new_context() as context:
        page = context.new_page()
        for script in ('game.js', 'streetlife.js'):
            pattern = '**/' + script
            page.route(pattern, lambda route: route.abort())
            page.goto(url)
            page.locator('#retryLoad').wait_for()
            feedback(page)
            assert 'Unable to load' in page.locator('#loadDesc').inner_text()
            page.unroute(pattern)
        page.locator('#retryLoad').click()
        page.wait_for_selector('#loading.gone', state='attached')
        downloads = []
        page.on('download', lambda d: downloads.append(d.suggested_filename))
        page.keyboard.press('Control+f')
        page.keyboard.press('Meta+f')
        with page.expect_download():
            page.keyboard.press('f')
        assert len(downloads) == 1
        print('Failed modules show retry, retry succeeds and only bare F downloads a photo')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 320, 'height': 568}) as context:
        page = load(context)
        act(page, 'dismiss')
        # Intercept the new tab so the smoke test never contacts the live service.
        context.route('https://after-the-rain-feedback.coatedcycle1.chatgpt.site/**',
                      lambda route: route.fulfill(body='Feedback form'))
        for menu, action, dialog in [('explore', 'mapsSound', '#mapViewer'),
                                     ('explore', 'longwater', '#longwater'),
                                     ('buildMenu', 'grid', '#dispatch'),
                                     ('buildMenu', 'buses', '#dispatch'),
                                     ('buildMenu', 'bikes', '#dispatch'),
                                     ('metro', None, '#region')]:
            if not action or not page.locator(f'#panel [data-act={action}]').count():
                act(page, menu)
            if action:
                act(page, action)
            if dialog == '#region':
                feedback(page, '#worldAtlas')
                page.locator('#atlasFind').select_option('town-4')
                page.locator('[data-atlas=layers]').click()
                page.locator('[data-layer=values]').click()
                page.locator('[data-atlas=explore]').click()
                page.locator('[data-atlas=regional]').click()
            feedback(page, dialog)
            if dialog == '#region':
                page.locator('#mapGo').select_option('4')
                page.locator('[data-map=values]').click()
                page.locator('[data-map=plus]').click()
                scale = page.locator('#region .scaleBar').get_attribute('style')
                page.locator('[data-map=longwater]').click()
                page.locator('#longwater .lwmap [data-lw=exit]').click()
                page.locator('#region').wait_for()
                assert page.locator('#mapGo').input_value() == '4'
                assert page.locator('[data-map=values]').get_attribute('aria-pressed') == 'true'
                assert page.locator('#region .scaleBar').get_attribute('style') == scale
                print('Longwater returned to the zoomed local map with land values enabled')
            if dialog == '#mapViewer':
                with context.expect_page() as opened:
                    page.locator('#mapViewer .feedbackButton').tap()
                opened.value.get_by_text('Feedback form').wait_for()
                opened.value.close()
                assert page.locator(dialog).is_visible()
            page.keyboard.press('Escape')
            page.locator(dialog).wait_for(state='hidden')
        print('Feedback reachable inside maps, Longwater and planners without losing the current view')
        act(page, 'buildMenu')
        act(page, 'grid')
        canvas = page.locator('#dispatch canvas')
        rect = canvas.bounding_box()
        scale = min((rect['width'] - 18) / 236, (rect['height'] - 18) / 170)
        # Eastbank, one block north of Willow Street.
        canvas.tap(position={'x': rect['width']/2 + 54*scale, 'y': rect['height']/2})
        page.locator('#section [data-part="6"]').check()
        page.locator('#section [data-part="7"]').check()
        assert page.locator('#footOnly').is_checked()
        page.locator('[data-do=stage]').click()
        page.locator('[data-do=apply]').click()
        assert saved(page)['region']['grid'][0][0][4:] == ['walk', [12, 8, 2, 0, 0, 0, 1, 1]]
        print('Block selection, pedestrianization, market and park persisted on mobile')

    # Exercise the actual frame scheduler during a live job. Inject a failed
    # software draw only in the isolated browser, never in production code.
    with browser.new_context(viewport={'width': 1080, 'height': 740}) as context:
        page = load(context)
        act(page, 'firstSite')
        page.locator('#style').select_option('1')
        page.evaluate("""() => {
            const ctx = document.querySelector('#game').getContext('2d')
            const draw = ctx.putImageData.bind(ctx)
            window.draws = 0
            window.fail = 0
            document.addEventListener('click', e => {
                if (e.target.closest('[data-act=submit],[data-act=hProceed]')) window.fail = 1
            }, true)
            ctx.putImageData = (...args) => {
                if (window.fail > 0) {
                    window.fail--
                    throw Error('test draw interrupted')
                }
                window.draws++
                return draw(...args)
            }
        }""")
        act(page, 'submit')
        if page.locator('[data-act=hProceed]').is_visible():
            act(page, 'hProceed')
        assert len(saved(page)['jobs']) == 1
        page.wait_for_function('window.fail === 0')
        n = page.evaluate('window.draws')
        page.wait_for_function('n => window.draws > n + 2', arg=n, timeout=5000)
        assert not page.locator('#sceneRecovery').count()
        page.evaluate('window.fail = 3')
        page.locator('#sceneRecovery').wait_for(timeout=5000)
        assert 'test draw interrupted' in page.locator('#sceneRecovery').inner_text()
        page.locator('#sceneRecovery .primary').click()
        page.wait_for_function("JSON.parse(localStorage.getItem('atr.alderton.1')).jobs.length === 0")
        assert saved(page)['lots'][2]['style'] == 1
        print('Interrupted construction frames recovered and the commissioned building finished')

    with browser.new_context(permissions=['clipboard-read', 'clipboard-write']) as context:
        page = load(context)
        act(page, 'dismiss')
        act(page, 'views')
        act(page, 'shareView')
        share = page.locator('#photoShare')
        feedback(page, '#photoShare')
        # Intercept all composers. No social accounts or external requests.
        for name, url_prefix in [('Threads', 'https://www.threads.com/intent/post'),
                                ('Bluesky', 'https://bsky.app/intent/compose'),
                                ('X', 'https://x.com/intent/tweet')]:
            context.route(url_prefix + '**', lambda route: route.fulfill(body='Mock composer'))
            with context.expect_page() as opened:
                share.get_by_role('button', name=name, exact=True).click()
            draft = opened.value
            draft.get_by_text('Mock composer').wait_for()
            assert draft.url.startswith(url_prefix + '?text=')
            assert draft.evaluate("new URL(location.href).searchParams.get('text')") == share.locator('.photoCaption').inner_text()
            assert draft.evaluate('window.opener === null')
            draft.close()
            page.bring_to_front()
            assert page.evaluate("""async () => {
                const [item] = await navigator.clipboard.read()
                const photo = await createImageBitmap(await item.getType('image/png'))
                const preview = document.querySelector('#photoShare img')
                return photo.width === preview.naturalWidth && photo.height === preview.naturalHeight
            }""")
        page.evaluate("window.open = () => null")
        share.get_by_text('Threads').click()
        share.get_by_text('Open Threads').wait_for()
        page.evaluate("() => { navigator.clipboard.write = async () => { throw Error('denied') } }")
        share.get_by_text('Bluesky', exact=True).click()
        share.get_by_text('Open Bluesky').wait_for()
        assert 'Save the JPEG' in share.inner_text()
        with page.expect_download() as photo:
            share.get_by_text('Save JPEG').click()
        assert photo.value.path().read_bytes().startswith(b'\xff\xd8')
        page.keyboard.press('Escape')
        assert page.locator('[data-act=shareView]').is_visible()
        print('Photo copy, all three draft links, blocked pop-ups and JPEG fallback passed')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 320, 'height': 568}) as context:
        page = load(context)
        act(page, 'dismiss')
        page.evaluate("""() => {
            navigator.canShare = ({files}) => files[0].type === 'image/jpeg'
            navigator.share = async ({files}) => {
                window.shared = files[0]
                throw new DOMException('Cancelled', 'AbortError')
            }
        }""")
        page.keyboard.press('p')
        with page.expect_download() as photo:
            page.keyboard.press('f')
        page.locator('#photoNotice').tap()
        share = page.locator('#photoShare')
        assert share.locator('.photoTargets button').all_text_contents() == ['Threads', 'Bluesky', 'X']
        assert share.locator('.photoTargets button').evaluate_all('''buttons => buttons.every(b => {
            const r = b.getBoundingClientRect()
            return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth &&
                document.elementFromPoint(r.x + r.width/2, r.y + r.height/2) === b
        })''')
        share.locator('.primary').tap()
        assert page.evaluate('window.shared.size') == photo.value.path().stat().st_size
        assert page.evaluate('window.shared.name') == photo.value.suggested_filename
        assert 'unavailable' not in share.inner_text()
        original = share.locator('img').get_attribute('src')
        page.keyboard.press('Escape')
        assert not page.locator('#hud').is_visible()
        page.keyboard.press('p')
        act(page, 'views')
        page.evaluate("navigator.canShare = () => false")
        act(page, 'shareLast')
        assert not share.locator('.primary').is_visible()
        assert share.locator('img').get_attribute('src') == original
        print('Mobile file handoff, cancellation, unsupported devices and reopening the same frame passed')

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 390, 'height': 844}) as context:
        test_school_design(load(context))

    with browser.new_context(is_mobile=True, has_touch=True, viewport={'width': 390, 'height': 844}) as context:
        test_floor_editor(load(context))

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
