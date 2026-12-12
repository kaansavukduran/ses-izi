from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import shutil

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':818},offline=True)
    errors,net=[],[]
    page.on('pageerror',lambda m: errors.append(str(m)))
    page.on('request',lambda req:net.append(req.url) if req.url.startswith('http') else None)
    page.route('http://localhost/', lambda r:r.fulfill(path='dist/SesIzi.html', content_type='text/html'))
    page.goto('http://localhost/')
    page.set_default_timeout(7500)
    el=page.locator
    def ready():
        expect(el('#loading')).not_to_be_visible()
        expect(el('#results')).to_be_visible()
    def audit():
        violations=page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])")
        assert not violations, violations
    ready()
    page.add_script_tag(content=Path('node_modules/axe-core/axe.min.js').read_text())
    audit()
    expect(el('#score')).to_have_text('94')
    page.click('#info')
    expect(el('#guide')).to_be_visible()
    page.keyboard.press('Escape')
    expect(el('#info')).to_be_focused()
    for w in [320,360,390,768,851,1024,1280]:
        page.set_viewport_size({'width':w,'height':818})
        assert page.evaluate('document.documentElement.scrollWidth')<=w,w
        if w==390:
            audit()
        if w in (390,1280):
            page.screenshot(path='dist/ekran-'+str(w)+'.png',full_page=True)
    page.click('#r20')
    page.wait_for_timeout(400)
    assert el('video').evaluate("v=>v.currentTime>20 && !v.paused")
    page.click('#play')
    page.click('#mark')
    page.click('#savedOnly')
    expect(el('#list button')).to_have_count(1)
    page.click('#choose')
    expect(el('#confirmSwitch')).to_be_visible()
    page.keyboard.press('Escape')
    expect(el('#markedCount')).to_have_text('1')
    page.click('#mark')
    expect(el('#list button')).to_have_count(0)
    page.click('#savedOnly')
    page.click('#repeat')
    page.select_option('#speed','2')
    page.click('#play')
    page.wait_for_timeout(2770)
    assert el('video').evaluate("v=>v.currentTime>=20 && v.currentTime<25 && !v.paused")
    page.click('#play')
    page.click('#repeat')
    print('Demo, dialogs, keyboard, 7 widths, marks, 2x loop, axe OK')
    for file in ['sample.mp4','sample.webm','short.wav','silence.wav','mute.mp4','bad.mp4']:
        with page.expect_file_chooser() as event:
            page.click('#choose')
            if page.is_visible('#confirmSwitch'):page.click('#proceed')
        event.value.set_files('/tmp/iz-fixtures/'+file)
        ready()
        if file in ('silence.wav','mute.mp4','bad.mp4'):
            expect(el('#err')).to_be_visible()
            expect(el('#name')).to_have_text('short.wav')
            expect(el('#markedCount')).to_have_text('1')
            print(file,page.inner_text('#err'))
            page.click('#dismiss')
            continue
        expect(el('#name')).to_have_text(file)
        page.wait_for_timeout(450)
        print(file,page.inner_text('#meta'),page.inner_text('#score'),page.inner_text('#selected'))
        if file.startswith('sample'):
            assert page.inner_text('#selected').startswith('00:10')
            assert 77<=int(page.inner_text('#score'))<=82
            assert el('video').evaluate("v=>v.videoWidth===320 && Math.abs(v.currentTime-10)<0.2")
            page.select_option('#order','time')
            assert el('#list button').first.get_attribute('id')=='r0'
            page.click('#r5')
            page.wait_for_timeout(400)
            assert el("video").evaluate("v=>v.currentTime>5 && v.currentTime<7")
            page.click('#play')
            page.click('#mark')
            with page.expect_download() as down: page.click('#save')
            csv=down.value.path().read_text(encoding='utf-8-sig')
            assert 'Ses değişimi' in csv and 'Eksik bölüm' not in csv and len(csv.splitlines())==6
            assert csv.splitlines()[2].endswith(';Evet')
            page.set_viewport_size({'width':360,'height':780})
            assert page.evaluate('document.documentElement.scrollWidth')<=360
            page.set_viewport_size({'width':1280,'height':818})
        else:
            assert page.inner_text('#score')=='—'
            page.click('#mark')
    page.click('#reset')
    page.click('#proceed')
    ready()
    expect(el('#score')).to_have_text('94')
    expect(el('#markedCount')).to_have_text('0')
    page.set_input_files('#file','/tmp/iz-fixtures/long.wav')
    ready()
    expect(el('#list button')).to_have_count(50)
    page.click('#nextPage')
    expect(el('#list button')).to_have_count(2)
    page.click('#prevPage')
    expect(el('#list button')).to_have_count(50)
    # Force the bounded Web Audio fallback with a WebCodecs-less worker.
    page.evaluate("""() => { const code=document.querySelector('#worker'); code.textContent='self.AudioDecoder=undefined;'+code.textContent }""")
    page.set_input_files('#file','/tmp/iz-fixtures/sample.mp4')
    ready()
    expect(el('#name')).to_have_text('sample.mp4')
    assert page.inner_text('#selected').startswith('00:10')
    assert not errors and net==['http://localhost/'],(errors,net)
    print("CSV, change recording, failed upload recovery, no outgoing requests OK")
    browser.close()
