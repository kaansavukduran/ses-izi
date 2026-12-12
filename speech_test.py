import json, shutil
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    p=browser.new_page(offline=True,locale='tr-TR',viewport={'width':360,'height':780})
    p.route('http://localhost/',lambda r:r.fulfill(path='dist/SesIzi.html',content_type='text/html'))
    p.goto('http://localhost/')
    p.set_default_timeout(5500)
    p.click('#speech')
    p.fill('#words','İşte işte işte')
    p.click('#readWords')
    expect(p.locator('#hits')).to_contain_text('işte × 3')
    assert p.evaluate('document.documentElement.scrollWidth')<=360
    sub='1\n00:00:05,000 --> 00:00:08,000\nçok iyi çok iyi'
    p.set_input_files('#wordFile',dict(name='text.srt',mimeType='text/plain',buffer=sub.encode()))
    p.click('#hits button')
    expect(p.locator('#selected')).to_contain_text('00:05')
    p.click('#projectButton')
    with p.expect_download() as d:p.click('#exportProject')
    data=d.value.path().read_bytes()
    assert json.loads(data)['transcript']==sub
    p.reload()
    p.click('#projectButton')
    p.set_input_files('#projectFile',dict(name='file.json',mimeType='application/json',buffer=data))
    p.click('#speech')
    expect(p.locator('#hits')).to_contain_text('çok iyi × 2')
    p.fill('#words','bad --> bad')
    p.click('#readWords')
    expect(p.locator('#textError')).not_to_be_empty()
    p.click('#clearWords')
    expect(p.locator('#hits')).to_be_empty()
    browser.close()
    print('Offline text, SRT, seek, project and error recovery passed')
