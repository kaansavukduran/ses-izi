from playwright.sync_api import sync_playwright, expect
from pathlib import Path
from time import monotonic
import tempfile, subprocess, shutil

with tempfile.TemporaryDirectory() as folder, sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(offline=True,locale='tr-TR')
    page.route('http://localhost/', lambda r:r.fulfill(path='dist/SesIzi.html',content_type='text/html'))
    page.goto('http://localhost/')
    expect(page.locator('#results')).to_be_visible()
    for minutes in (5,30,90):
        path=Path(folder)/f'{minutes}.wav'
        subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i',f'sine=frequency=180:sample_rate=16000:duration={minutes*60}',str(path)],check=True)
        start=monotonic()
        page.set_input_files('#file',path)
        expect(page.locator('#name')).to_have_text(path.name,timeout=90000)
        expect(page.locator('#count')).to_have_text(f'{minutes*12} bölüm')
        print(minutes,'minutes',round(monotonic()-start,3),'s')
    page.set_input_files('#file',path)
    page.click('#cancel')
    start=monotonic()
    with page.expect_file_chooser(timeout=2000) as chooser:page.click('#choose')
    chooser.value.set_files(Path(folder)/'5.wav')
    expect(page.locator('#name')).to_have_text('5.wav',timeout=5000)
    print('cancel to 5-minute report',round(monotonic()-start,3),'s')
    browser.close()
