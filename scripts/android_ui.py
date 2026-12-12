"""Exercise installed APK via the system accessibility tree, with no debug WebView."""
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

