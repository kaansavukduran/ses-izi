import json, re, time
from android_ui import adb, find, label, tap, downloads, save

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
