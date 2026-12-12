"""CI-only smoke test on a clean Android emulator."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET

def adb(*args):
    return subprocess.check_output(['adb','shell',*args],text=True)
def nodes():
    adb('uiautomator','dump','/sdcard/ui.xml')
    return list(ET.fromstring(adb('cat','/sdcard/ui.xml')).iter('node'))
def label(node):
    return node.get('text') or node.get('content-desc','')
def find(pattern):
    for _ in range(12):
        names=nodes()
        for n in names:
            if re.search(pattern,label(n)):
                return n
        time.sleep(1)
    raise RuntimeError([label(n) for n in names])
def tap(n):
    l,t,r,b=map(int,re.findall(r'\d+',n.get('bounds')))
    adb('input','tap',str((l+r)//2),str((t+b)//2))

find(r'94')
tap(find(r'^(Oynat|Play)$'))
time.sleep(2)
tap(find(r'^(Duraklat|Pause)$'))
timecode=label(find(r'00:1[1-9] / 00:40'))
adb('settings','put','system','accelerometer_rotation','0')
adb('settings','put','system','user_rotation','1')
time.sleep(2)
find(re.escape(timecode))
print('Rotation preserved',timecode)
