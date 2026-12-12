"""Exercise installed APK via the system accessibility tree, with no debug WebView."""
import json
import re
import subprocess
import time
import xml.etree.ElementTree as ET

def adb(*args):
    return subprocess.check_output(['adb','shell',*args],text=True,timeout=25)

def nodes():
    for _ in range(6):
        result=adb('uiautomator','dump','/sdcard/ui.xml')
        if 'dumped' in result:
            tree=list(ET.fromstring(adb('cat','/sdcard/ui.xml')).iter('node'))
            # On a cold CI boot, Launcher may display an ANR over the app.
            # Never dismiss a dialog from Sesİzi or from the file picker.
            if any(label(n)=="Pixel Launcher isn't responding" for n in tree):
                tap(next(n for n in tree if label(n)=='Close app'))
                time.sleep(2)
                continue
            return tree
        time.sleep(1)
    raise RuntimeError(result)

def label(node):
    return node.get('text') or node.get('content-desc','')

def find(pattern):
    for _ in range(6):
        names=nodes()
        for n in reversed(names):
            if re.search(pattern,label(n),re.I) and n.get('enabled')=='true':
                return n
        time.sleep(1)
    raise RuntimeError((pattern,[label(n) for n in names if label(n)][:30],names[0].get('package') if names else None))

def tap(n):
    l,t,r,b=map(int,re.findall(r'\d+',n.get('bounds')))
    assert l<r and t<b, (label(n),n.get('bounds'))
    adb('input','tap',str((l+r)//2),str((t+b)//2))

def downloads():
    # Side-loaded fixtures do not necessarily appear in Android's Recent list.
    tap(find(r'^(Show roots|Show navigation drawer)$'))
    tap(find(r'^Downloads$'))
    time.sleep(1)

def save(name):
    time.sleep(1)
    if not any(label(n)=='Downloads' for n in nodes()):
        downloads()
    tap(find(r'^(Save|Kaydet)$'))
    for _ in range(10):
        time.sleep(.5)
        if name in adb('ls','/sdcard/Download/'):
            return adb('cat','/sdcard/Download/'+name)
    raise RuntimeError(('Missing export',name,adb('ls','/sdcard/Download/'),[label(n) for n in nodes() if label(n)][:20]))

assert adb('settings','get','global','airplane_mode_on').strip()=='1'
find('94')
tap(find(r'^(Oynat|Play)$'))
time.sleep(2)
tap(find(r'^(Duraklat|Pause)$'))
timecode=re.search(r'00:[1-3]\d / 00:40',label(find(r'00:(1[1-9]|[23][0-9]) / 00:40'))).group()
adb('settings','put','system','accelerometer_rotation','0')
adb('settings','put','system','user_rotation','1')
time.sleep(2)
assert 'rotation=1' in adb('dumpsys','input') or 'ROTATION_90' in adb('dumpsys','window','displays')
adb('settings','put','system','user_rotation','0')
time.sleep(2)
find(re.escape(timecode))
print('Rotation preserved',timecode)
choose=r'^(Video veya ses aç|Open video or audio)$'
tap(find(choose))
time.sleep(2)
adb('input','keyevent','4')
find(re.escape(timecode))
tap(find(choose))
downloads()
tap(find(r'sesizi-test'))
find(r'00:10 / 00:25')
find(r'^80$')
print('MP4 selected in DocumentsUI and analysed')
tap(find(r'^(İşaretle|Mark)$'))
tap(find(r'^(Save CSV|CSV indir)$'))
report=save('SesIzi-olcumler.csv')
assert len(report.splitlines())==6 and ';80;' in report and re.search(r';(Yes|Evet)$',report,re.M), report
tap(find(r'^(Proje|Project)$'))
tap(find(r'^(Projeyi kaydet|Save project)$'))
project=json.loads(save('SesIzi-proje.json'))
assert project['marks']==[10] and project['start']==10
print('CSV and JSON exported with the selected MP4 segment')
