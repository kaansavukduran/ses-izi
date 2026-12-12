"""A synthetic high contrast pattern with two temporary changes, no human footage."""
from pathlib import Path
import subprocess,shutil
from playwright.sync_api import sync_playwright,expect

points=[(80,42),(160,42),(120,72),(120,104),(125,145)]
def create_video():
    cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','gray','-s','240x180','-r','25','-i','pipe:0',
         '-f','lavfi','-i','sine=frequency=200:duration=12','-c:v','libvpx','-crf','8','-b:v','1M','-c:a','libopus','/tmp/iz-fixtures/motion.webm']
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for frame in range(300):
            image=bytearray([140])*(240*180)
            for i,(x,y) in enumerate(points):
                x+=min(9 if i!=4 else 5,frame//6)
                for dy in range(-16,17):
                    for dx in range(-16,17):
                        value=(dx*dx+dy*dy+dx*dy+i)%13<6
                        invert=(i<2 and (25<=frame<30 or 75<=frame<80)) or (i==3 and 50<=frame<60)
                        image[(y+dy)*240+x+dx]=235 if value!=invert else 24
            proc.stdin.write(image)
        proc.stdin.close()
        assert not proc.wait()

create_video()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page(offline=True,locale='tr-TR',viewport={'width':1280,'height':900})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.route('http://localhost/',lambda r:r.fulfill(path='dist/SesIzi.html',content_type='text/html'))
    p.goto('http://localhost/')
    p.set_default_timeout(7000)
    expect(p.locator('#score')).to_have_text('94')
    p.set_input_files('#file','/tmp/iz-fixtures/motion.webm')
    expect(p.locator('#name')).to_have_text('motion.webm')
    p.wait_for_timeout(500)
    assert p.evaluate('video.readyState>=2 && !video.seeking && video.videoWidth===240')
    p.locator('#r0').click()
    p.evaluate('video.pause();video.currentTime=0')
    p.wait_for_timeout(450)
    assert p.evaluate('!video.seeking')
    p.click('#motion')
    p.add_script_tag(content=Path('node_modules/axe-core/axe.min.js').read_text())
    violations=p.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
    assert not violations,violations
    for x,y in points:
        p.locator('#preview').click(position={'x':x*2,'y':y*2})
    p.select_option('#watchLength','30')
    p.click('#watch')
    expect(p.locator('#motionResults')).to_be_visible(timeout=19000)
    print(p.locator('#motionResults').inner_text())
    assert not errors,errors
    with p.expect_download() as csv:p.click('#motionSave')
    row=csv.value.path().read_text().splitlines()[1].split(';')
    assert int(row[6])==2 and 9<float(row[2])<=12 and 9<float(row[7])<14,row
    assert float(row[3])>3 and float(row[4])>1 and float(row[5])>70,row
    p.locator('#blinkList button').first.click()
    assert p.evaluate('video.currentTime')<2
    p.evaluate('video.pause()')
    p.set_viewport_size({'width':320,'height':720})
    p.click('#motion')
    assert p.evaluate('motionDialog.scrollWidth<=motionDialog.clientWidth+1')
    p.keyboard.press('Escape')
    p.set_input_files('#file','/tmp/iz-fixtures/short.wav')
    expect(p.locator('#name')).to_have_text('short.wav')
    expect(p.locator('#motion')).to_be_disabled()
    p.set_input_files('#file','/tmp/iz-fixtures/mute.mp4')
    p.click('#visualOnly')
    expect(p.locator('#name')).to_have_text('mute.mp4')
    expect(p.locator('#score')).to_have_text('—')
    expect(p.locator('#motion')).to_be_enabled()
    p.click('#motion')
    expect(p.locator('#motionResults')).to_be_hidden()
    print('Offline motion, event seek, rate, CSV, audio-only and narrow screen OK')
    b.close()
