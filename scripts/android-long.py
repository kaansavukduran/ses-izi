"""Optional Android synthetic MP4 load check, separate from actual device testing."""
import re
import subprocess
import time
from android_ui import adb,find,tap,nodes,label

package='com.kaansavukduran.sesizi'
for minutes in (5,30,90):
    filename=f'run{minutes}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-stream_loop','-1','-i','src/scripts/sesizi-test.mp4',
                    '-t',str(minutes*60),'-c','copy','-movflags','+faststart',filename],check=True)
    subprocess.run(['adb','push',filename,'/sdcard/Download/'+filename],check=True)
    adb('am','broadcast','-a','android.intent.action.MEDIA_SCANNER_SCAN_FILE','-d','file:///sdcard/Download/'+filename)
    adb('am','force-stop',package)
    adb('am','start','-W','-n',package+'/.MainActivity')
    find('94')
    tap(find(r'^(Video veya ses aç|Open video or audio)$'))
    first=nodes()
    if not any(filename in label(n) for n in first):
        from android_ui import downloads
        downloads()
    tap(find(filename))
    start=time.monotonic()
    memory=[]
    expected={5:'05:0',30:'30:0',90:'01:30:0'}[minutes]
    while True:
        sample=re.search(r'TOTAL PSS:\s*(\d+)',adb('dumpsys','meminfo',package))
        if sample: memory.append(int(sample[1]))
        visible=' '.join(label(n) for n in nodes())
        complete=('Change score' in visible or 'Değişim puanı' in visible)
        if (complete and filename in visible and (' / '+expected) in visible
                and 'Cancel' not in visible and 'İptal et' not in visible):
            break
        if time.monotonic()-start>140 or re.search(r'codec|not supported|çözülemedi|unsupported|cannot decode',visible,re.I):
            raise RuntimeError(visible[:650])
        time.sleep(1)
    print(f'::notice::Android {minutes} min MP4 to visible report {time.monotonic()-start:.1f}s, sampled app PSS max {max(memory,default=0)} KiB',flush=True)
