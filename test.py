from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1170,'height':810},offline=True)
 errors,net=[],[]
 page.on('console',lambda m: print(m.text[:400]) if m.type=='error' else None)
 page.on('pageerror',lambda m: errors.append(str(m)))
 page.on('request',lambda req:net.append(req.url) if req.url.startswith('http') else None)
 page.route('http://localhost/', lambda r:r.fulfill(path='dist/SesIzi.html', content_type='text/html'))
 page.goto('http://localhost/')
 page.set_default_timeout(5500)
 page.click('#info')
 assert page.is_visible('#guide')
 page.keyboard.press('Escape')
 page.click('#demo')
 page.wait_for_selector('#results')
 assert page.inner_text('#score')=='94'
 page.click('#r20')
 page.wait_for_timeout(350); assert page.locator("video").evaluate("v=>v.currentTime>20")
 page.click('#reset')
 for file in ['sample.mp4','sample.webm','short.wav','silence.wav','mute.mp4','bad.mp4']:
  page.set_input_files('#file','/tmp/iz-fixtures/'+file)
  page.wait_for_selector('#results:visible,#err:visible')
  if page.is_visible('#err'):
   print(file,page.inner_text('#err'))
   if file.startswith('sample'): errors.append(file)
   continue
  page.wait_for_timeout(400)
  print(file,page.inner_text('#meta'),page.inner_text('#score'),page.inner_text('#selected'),page.inner_text('#reason'),page.locator('video').evaluate('v=>[v.currentTime, v.duration, v.videoWidth]'))
  if file.startswith('sample'):
   page.screenshot(path='/tmp/'+file+'.png',full_page=True)
   assert page.inner_text('#selected').startswith('00:10')
   assert 77<=int(page.inner_text('#score'))<=82
   assert page.locator('video').evaluate('v=>v.videoWidth')==320
   page.select_option('#order','time')
   assert page.locator('#list button').first.get_attribute('id')=='r0'
   page.click('#r5')
   page.wait_for_timeout(400); assert page.locator("video").evaluate("v=>v.currentTime>5 && v.currentTime<7")
   with page.expect_download() as down: page.click('#save')
   csv=down.value.path().read_text(encoding='utf-8-sig')
   print(csv[:500])
   assert 'Ses değişimi' in csv and 'Eksik bölüm' not in csv and len(csv.splitlines())==6
   page.set_viewport_size({'width':360,'height':780})
   assert page.evaluate('document.documentElement.scrollWidth')<=360
   page.set_viewport_size({'width':1170,'height':810})
  elif file=='short.wav':
   assert page.inner_text('#score')=='—'
  else:
   errors.append(file)
  page.click('#reset')
 print(errors,net)
 assert not errors and net==['http://localhost/']
 b.close()
