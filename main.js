import {t,isEnglish,percent,settings} from './preferences.js'
import {demo as audioDemo, tones} from './scripts/tones.cjs'
import {motionPanel} from './motion-ui.js'
import {speechPanel} from './speech-ui.js'
import {identify,validate,textCell} from './project.js'
const $=id=>document.getElementById(id)
const paths={
settings:'M3 6h3m4 0h11M3 18h11m4 0h3M3 12h8m4 0h6M10 6a2 2 0 11-4 0 2 2 0 014 0M15 12a2 2 0 11-4 0 2 2 0 014 0M18 18a2 2 0 11-4 0 2 2 0 014 0',
mark:'M6 4a1 1 0 011-1h10a1 1 0 011 1v17l-6-4-6 4Z',
back:'M5 5v14M19 5 8 12l11 7Z',
next:'M19 5v14M5 5l11 7-11 7Z',
repeat:'M17 2l4 4-4 4M3 11V9q0-3 3-3h15M7 22l-4-4 4-4m14-1v2q0 3-3 3H3',
stop:'M8 5v14m8-14v14',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 15v2',
help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 2-3 2.5-3 4.5M12 17h.01',
folder:'M3 18V5a1 1 0 011-1h5l2 3h8a1 1 0 011 1v3M3 19l3-8h16l-3 9H3z',
play:'M6 4a1 1 0 011.5-.9l13 8a1 1 0 010 1.8l-13 8A1 1 0 016 20Z',
save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
close:'M5 5l14 14M19 5 5 19'
}
function icon(name){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const video=$('video'),seek=$('seek'),canvas=$('wave')
let worker,url,report,current,pastButton,jobURL
const fmt=(n,d=1)=>n.toLocaleString(isEnglish()?'en-US':'tr-TR',{maximumFractionDigits:d,minimumFractionDigits:d})
function clock(t){
  t=Math.max(0,Math.floor(t+.001))
  return [t>=3600?Math.floor(t/3600):null,Math.floor(t/60)%60,t%60].filter(x=>x!=null).map(x=>String(x).padStart(2,'0')).join(':')
}
function interval(r){return clock(r.start)+' – '+clock(r.end)}
const errors=()=>({
  empty:t('Ölçülebilir ses bulunamadı. Sesi açık bir kayıt seç.'),
  noTrack:t('Videoda ses parçası yok. Ses içeren başka bir dosya seç.'),
  codec:t('Ses biçimi desteklenmiyor. AAC sesli bir MP4 veya WAV dosyası dene.'),
  format:t('Dosya okunamadı. Sağlam bir MP4, WebM, MP3 veya WAV kaydı dene.')
})
function demo(){
  const bytes=Uint8Array.from(atob($('sampleData').textContent),c=>c.charCodeAt(0))
  return new File([bytes],'Örnek video · Sesİzi.webm',{type:'video/webm'})
}
const names={db:'Ses seviyesi',sil:'Sessizlik',hz:'Ses perdesi'}
function value(key,n){
  if(n==null)return '—'
  return key==='db'?fmt(n)+' dBFS':key==='hz'?fmt(n,0)+' Hz':percent(fmt(n))
}
function explain(r){
  if(report.visualOnly)return t('Yalnız görüntü')
  if(r.score==null)return r.span<4.99?t('Eksik bölüm'): t('Karşılaştırma için veri az')
  if(!r.score)return t('Tipik değerlere yakın')
  const d=r.diff[r.key]
  const unit={hz:t(' yarım ses'),db:' dB',sil:t(' yüzde puanı')}
  return t(names[r.key])+' '+fmt(Math.abs(d))+unit[r.key]+(d>0?t(' daha yüksek'):t(' daha düşük'))
}
const marks=new Set(),limit=50
let page=0,filter=false,repeat=false,toastTimer
let ordered=[]
function toast(msg){
  clearTimeout(toastTimer)
  $('toast').hidden=false
  $('toast').textContent=msg
  toastTimer=setTimeout(()=>$('toast').hidden=true,3500)
}
function stop(error){
  worker?.terminate()
  worker=null
  if(jobURL)URL.revokeObjectURL(jobURL)
  jobURL=null
  if($('loading').open)$('loading').close()
  $('file').value=''
  $('home').hidden=!!report
  $('err').hidden=!error
  $('err').querySelector('span').textContent=error||''
}
let visualCandidate
function clearCandidate(){
  visualCandidate=null
  $('visualOnly').hidden=true
}
function offerVisual(file){
  const probe=document.createElement('video'),src=URL.createObjectURL(file)
  visualCandidate=file
  function dispose(){
    clearTimeout(timeout);probe.onloadedmetadata=probe.onerror=null
    probe.removeAttribute('src');probe.load();URL.revokeObjectURL(src)
  }
  const timeout=setTimeout(dispose,10000)
  probe.preload='metadata'
  probe.onerror=dispose
  probe.onloadedmetadata=()=>{
    const duration=probe.duration
    if(file===visualCandidate && probe.videoWidth && duration>0 && duration<=86400){
      $('visualOnly').hidden=false
      $('visualOnly').onclick=()=>{
        if(visualCandidate!==file||worker)return
        clearCandidate()
        $('err').hidden=true
        video.pause()
        const rows=[]
        for(let start=0;start<duration;start+=5){
          const end=Math.min(duration,start+5)
          rows.push({start,end,span:end-start,score:null,db:null,hz:null,sil:null})
        }
        report={visualOnly:true,duration,rows,base:{},peaks:[],pauses:0,wave:new Float32Array(1200),samples:[0]}
        openReport(file,false)
      }
    }
    dispose()
  }
  probe.src=src
}
function processFile(file,isDemo=false){
  if(!file || worker)return
  clearCandidate()
  if(!file.size)return stop(t('Dosya boş. Başka bir kayıt seç.'))
  video.pause()
  $('err').hidden=true
  $('fileName').textContent=isDemo?t(file.name):file.name
  $('progress').removeAttribute('value')
  $('status').textContent=t('Ses parçası açılıyor…')
  $('loading').showModal()
  try{
    jobURL=URL.createObjectURL(new Blob([$('worker').textContent],{type:'text/javascript'}))
    worker=new Worker(jobURL)
    const job=worker
    worker.onerror=()=>{if(job===worker)stop(t('Analiz başlatılamadı. Güncel Chromium, Edge veya Android System WebView ile dene.'))}
    worker.onmessage=async({data})=>{
      if(job!==worker)return
      if(data.decodeShort){
        $('status').textContent=t('Cihazın ses çözücüsü deneniyor…')
        try{
          const decoded=await new OfflineAudioContext(1,1,16000).decodeAudioData(await file.arrayBuffer())
          if(job!==worker)return
          const pcm=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i).slice())
          job.postMessage({pcm,sampleRate:decoded.sampleRate},pcm.map(c=>c.buffer))
        }catch{if(job===worker)stop(errors().codec)}
        return
      }
      if(data.error){
        stop(Object.hasOwn(errors(),data.error)?errors()[data.error]:errors().format)
        if(['noTrack','empty','codec'].includes(data.error))offerVisual(file)
        return
      }
      if(data.result){
        stop()
        report=data.result
        openReport(file,isDemo)
      }else if(data.duration>0){
        $('progress').value=Math.max(0,Math.min(1,data.time/data.duration))
        $('status').textContent=clock(data.time)+' / '+clock(data.duration)
      }
    }
    worker.postMessage(file)
  }catch{stop(t('Analiz başlatılamadı. Uygulamayı yeniden açıp dene.'))}
}
function replaceRecording(load){
  if(marks.size || notes.size || speech.dirty){
    $('confirmSwitch').showModal()
    $('proceed').onclick=()=>{$('confirmSwitch').close();load()}
  }else load()
}
$('choose').onclick=()=>replaceRecording(()=>$('file').click())
$('file').onchange=()=>processFile($('file').files[0])
$('reset').onclick=$('demo').onclick=()=>replaceRecording(()=>processFile(demo(),true))
for(const [id,create] of [['videoDemo',demo],['oldDemo',audioDemo]]){
  $(id).onclick=()=>{$('guide').close();replaceRecording(()=>processFile(create(),true))}
}
$('dismiss').onclick=()=>{clearCandidate();$('err').hidden=true}
$('cancel').onclick=()=>stop()
$('loading').oncancel=e=>{e.preventDefault();stop()}
$('info').onclick=()=>$('guide').showModal()
$('legal').onclick=()=>$('licenses').showModal()
window.ondragover=e=>{e.preventDefault();if(!document.querySelector('dialog[open]'))$('drop').hidden=false}
window.ondragleave=e=>{if(!e.relatedTarget)$('drop').hidden=true}
window.ondrop=e=>{
  e.preventDefault();$('drop').hidden=true
  const file=e.dataTransfer.files[0]
  if(file&&!document.querySelector('dialog[open]'))replaceRecording(()=>processFile(file))
}
function updateMarks(){
  const marked=marks.has(current.start)
  $('mark').setAttribute('aria-pressed',marked)
  $('mark').querySelector('span').textContent=marked?t('İşaretli'):t('İşaretle')
  $('markedCount').textContent=marks.size
  $('savedOnly').setAttribute('aria-pressed',filter)
}
function selectRow(r){
  if(!r || current===r)return
  current=r
  if(pastButton){pastButton.classList.remove('active');pastButton.removeAttribute('aria-current')}
  pastButton=$('r'+r.start)
  if(pastButton){pastButton.classList.add('active');pastButton.setAttribute('aria-current','true')}
  $('selected').textContent=interval(r)
  $('score').textContent=r.score??'—'
  $('caption').textContent=r.score==null?t('Puan hesaplanmadı'):r.score>=60?t('Belirgin değişim'):r.score>=25?t('Orta düzeyde değişim'):t('Küçük değişim')
  $('reason').textContent=report.visualOnly?t('Yalnız görüntü'):r.score!=null?explain(r)+'.':r.span<4.99?t('Tam 5 saniyelik ses yok.'):t('En az üç tam bölümde ölçülebilir ses gerekiyor.')
  $('metrics').innerHTML=Object.keys(names).map(key=>'<tr><th scope="row">'+t(names[key])+'</th><td data-heading="'+t('Bu bölüm')+'">'+value(key,r[key])+'</td><td data-heading="'+t('Tipik')+'">'+value(key,report.base[key])+'</td></tr>').join('')
  $('prev').disabled=r===report.rows[0]
  $('next').disabled=r===report.rows.at(-1)
  if(video.paused)$('spoken').textContent=interval(r)+' · '+$('caption').textContent+' · '+$('reason').textContent
  updateMarks()
  showNote()
  if(!video.videoWidth){
    const samples=report.samples
    const left=Math.floor(r.start*samples.length/report.duration)
    const right=Math.ceil(r.end*samples.length/report.duration)
    const levels=samples.slice(left,right)
    let path=''
    for(let i=0;i<110;i++){
      const h=1+68*(levels[Math.floor(i*levels.length/110)]||0)/report.peak
      path+='M'+(5+i*4.5)+' '+(80-h)+'v'+(h*2)
    }
    $('trace').innerHTML='<title id="artTitle">'+t('Seçili bölümün ses seviyesi')+'</title><path d="'+path+'" stroke="#ff9768" stroke-width="2.5" stroke-linecap="round"/>'
  }
}
function draw(){
  if(!report || !current)return
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,dpr=window.devicePixelRatio||1
  if(!w)return
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
  const {duration,wave,peak}=report,scale=w/duration
  const contrast=document.documentElement.dataset.theme==='contrast'
  ctx.fillStyle=contrast?'#17468a':'#502b23'
  ctx.fillRect(current.start*scale,0,Math.max(2,(current.end-current.start)*scale),h)
  const bars=Math.floor(w/3)
  for(let i=0;i<bars;i++){
    let amp=0
    for(let j=Math.floor(i*wave.length/bars);j<(i+1)*wave.length/bars;j++)amp=Math.max(amp,wave[j]||0)
    const y=Math.max(2,amp/peak*(h-10)),x=i*w/bars
    ctx.fillStyle=x<Number(seek.value)*scale?(contrast?'#ffeb33':'#ff9464'):(contrast?'#fff':'#b3b7c8')
    ctx.fillRect(x,h/2-y/2,1.8,y)
  }
  ctx.fillStyle='#9ed1ff'
  for(const t of marks)ctx.fillRect(t*scale,0,4,8)
  ctx.fillStyle='#fff';ctx.fillRect(Number(seek.value)*scale,0,2,h)
}
function update(t){
  if(!report)return
  t=Math.min(Math.max(0,t),report.duration)
  seek.value=t
  seek.setAttribute('aria-valuetext',clock(t)+' / '+clock(report.duration))
  $('clock').textContent=clock(t)+' / '+clock(report.duration)
  selectRow(report.byStart.get(5*Math.floor(t/5)) || (t>=report.rows.at(-1).end?report.rows.at(-1):report.rows[0]))
  draw()
}
function play(){video.play().catch(e=>{if(e.name!=='AbortError')toast(t('Bu kayıt oynatılamıyor.'))})}
function goTo(t,autoplay=false){
  if(!report)return
  update(t)
  if(!video.error){
    if(video.readyState>0)video.currentTime=t
    if(autoplay)play()
  }
}
function step(dir){
  const r=report.rows[current.index+dir]
  if(r)goTo(r.start)
}
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('play').onclick=()=>video.paused?play():video.pause()
function updatePlay(){
  $('play').setAttribute('aria-label',video.paused?t('Oynat'):t('Duraklat'))
  $('play').innerHTML=icon(video.paused?'play':'stop')
}
video.onplay=video.onpause=updatePlay
$('speed').onchange=()=>video.playbackRate=Number($('speed').value)
$('repeat').onclick=()=>{
  repeat=!repeat
  $('repeat').setAttribute('aria-pressed',repeat)
  toast(repeat?t('Seçili bölüm tekrarlanacak.'):t('Tekrar kapalı.'))
}
seek.oninput=()=>goTo(Number(seek.value))
canvas.onclick=e=>goTo(e.offsetX/canvas.clientWidth*report.duration)
video.ontimeupdate=()=>{
  if(!report || !video.readyState || video.seeking)return
  if(pair){pairStep();return}
  if(repeat && video.currentTime>=current.end-.002){
    goTo(current.start)
  }else update(video.currentTime)
}
video.onended=()=>{if(pair){nextPair();return}if(repeat)goTo(current.start,true)}
video.onerror=()=>{if(report && video.src===url){
  $('motion').disabled=true
  $('playerError').hidden=false
  for(const key of ['play','speed','repeat'])$(key).disabled=true
}}
window.onresize=draw
window.onkeydown=e=>{
  if(!report || e.target!==document.body || e.altKey || e.ctrlKey || e.metaKey)return
  if(e.key===' ')$('play').click()
  else if(e.key==='ArrowRight')step(1)
  else if(e.key==='ArrowLeft')step(-1)
  else return
  e.preventDefault()
}
function renderList(){
  ordered=report.rows.filter(r=>!filter||marks.has(r.start))
  if($('order').value==='score')ordered.sort((a,b)=>(b.score??-1)-(a.score??-1))
  const pages=Math.ceil(ordered.length/limit)
  page=Math.min(Math.max(page,0),Math.max(pages-1,0))
  $('pager').hidden=pages<2
  $('prevPage').disabled=page===0
  $('nextPage').disabled=page+1>=pages
  $('page').textContent=(page+1)+' / '+pages
  $('count').textContent=ordered.length+t(' bölüm')
  const fragment=document.createDocumentFragment()
  for(const r of ordered.slice(page*limit,(page+1)*limit)){
    const btn=document.createElement('button')
    btn.className='row';btn.id='r'+r.start
    const marked=marks.has(r.start)
    btn.innerHTML='<span>'+(marked?icon('mark'):'')+interval(r)+'</span><span>'+explain(r)+'</span><b>'+(r.score??'—')+'</b>'
    btn.setAttribute('aria-description',(marked?t('İşaretli. '):'')+t('Bölümü oynat. Puan ')+(r.score??t('yok')))
    if(notes.has(r.start)){
      const label=document.createElement('small')
      label.className='noteLabel'
      label.textContent=notes.get(r.start)
      btn.append(label)
    }
    btn.onclick=()=>{
      goTo(r.start,true)
      if(matchMedia('(max-width:850px)').matches)$('focus').closest('.console').scrollIntoView({block:'start'})
    }
    fragment.append(btn)
  }
  if(!ordered.length){
    const p=document.createElement('p')
    p.textContent=t('Henüz işaretli bölüm yok. Oynatıcıdaki İşaretle düğmesiyle buraya ekleyebilirsin.')
    fragment.append(p)
  }
  $('list').replaceChildren(fragment)
  const last=current;current=null
  selectRow(last)
}
function reSort(){page=0;renderList();$('list').scrollTop=0}
$('order').onchange=reSort
$('savedOnly').onclick=()=>{filter=!filter;reSort()}
$('jump').onclick=()=>{$('order').focus({preventScroll:true});document.querySelector('aside').scrollIntoView()}
$('mark').onclick=()=>{
  if(marks.has(current.start))marks.delete(current.start)
  else marks.add(current.start)
  renderList();draw()
}
for(const [id,delta] of [['prevPage',-1],['nextPage',1]]){
  $(id).onclick=()=>{page+=delta;renderList();$('list').scrollTop=0;$('list').querySelector('button')?.focus()}
}
const demoTracks=new Map()
function setCaptions(isSample){
  for(const track of demoTracks.values()){
    track.mode='hidden'
    for(const cue of Array.from(track.cues||[]))track.removeCue(cue)
    track.mode='disabled'
  }
  if(!isSample || !window.VTTCue)return
  const lang=document.documentElement.lang
  if(!demoTracks.has(lang))demoTracks.set(lang,video.addTextTrack('captions',t('Test tonları'),lang))
  const cap=demoTracks.get(lang)
  cap.mode='hidden'
  tones.hz.forEach((hz,i)=>{
    const start=i*5
    cap.addCue(new VTTCue(start,start+tones.ends[i],'['+hz+' Hz'+(i===5?t(' · yüksek ses'):'')+']'))
    cap.addCue(new VTTCue(start+tones.ends[i],start+5,t('[Sessizlik]')))
  })
}
function openReport(file,isDemo){
  const {duration,pauses,rows,wave}=report
  current=pastButton=null
  source=file;identity=null;sample=isDemo
  $('projectButton').disabled=false
  $('compare').disabled=!!report.visualOnly||rows.length<2
  resetMotion()
  $('motion').disabled=true
  speech.reset()
  notes.clear();marks.clear();filter=repeat=false
  $('repeat').setAttribute('aria-pressed',false)
  $('speed').value='1'
  $('reset').hidden=isDemo && file.type.startsWith('video/')
  if(url)URL.revokeObjectURL(url)
  report.peak=Math.max(...wave)||1
  report.byStart=new Map(rows.map((r,i)=>{r.index=i;return [r.start,r]}))
  $('name').textContent=isDemo?t(file.name):file.name
  $('meta').textContent=report.visualOnly?clock(duration)+' · '+t('Yalnız görüntü'):clock(duration)+'  ·  '+pauses+t(' sessiz aralık')
  $('order').value='score'
  $('playerError').hidden=$('home').hidden=true
  $('results').hidden=false
  for(const key of ['play','speed','repeat','save'])$(key).disabled=false
  seek.max=duration
  $('ticks').innerHTML=[0,.25,.5,.75,1].map(p=>'<span>'+clock(duration*p)+'</span>').join('')
  reSort()
  selectRow(ordered[0])
  update(current.start)
  url=URL.createObjectURL(file)
  video.onloadedmetadata=()=>{
    if(!report || video.src!==url)return
    $('audioArt').hidden=!!video.videoWidth
    $('motion').disabled=!video.videoWidth
    video.controls=!!video.videoWidth
    video.parentNode.classList.toggle('audio',!video.videoWidth)
    const t=Number(seek.value)
    current=null
    goTo(t)
  }
  video.src=url
  setCaptions(isDemo && file.type.startsWith("video/"))
  updatePlay()
  window.scrollTo(0,0)
}
window.csvResult=msg=>toast(t(msg))
$('save').onclick=()=>{
  const cell=n=>n==null?'':fmt(n,2)
  const lines=[t('Başlangıç (sn);Bitiş (sn);Ses (dBFS);Sessizlik (%);Perde (Hz);Ses değişimi (0-100);Açıklama;Not;İşaretli')]
  for(const r of report.rows)lines.push([cell(r.start),cell(r.end),cell(r.db),cell(r.sil),cell(r.hz),r.score??'',explain(r),textCell(notes.get(r.start)||''),marks.has(r.start)?t('Evet'):t('Hayır')].join(';'))
  const csv='\uFEFF'+lines.join('\r\n')
  if(window.SesIziAndroid){window.SesIziAndroid.saveReport(csv);return}
  download(csv,'SesIzi-olcumler.csv','text/csv;charset=utf-8')
}
const notes=new Map()
let source,identity,editing,pair=null,sample=false
function download(text,name,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
for(const button of document.querySelectorAll('.closeDialog')){
  button.onclick=()=>button.closest('dialog').close()
}
function showNote(){
  const text=notes.get(current.start)
  $('editNote').textContent=text?t('Notu düzenle'):t('Not ekle')
  $('notePreview').hidden=!text
  $('notePreview').textContent=text||''
}
$('editNote').onclick=()=>{
  video.pause()
  editing=current.start
  const value=notes.get(editing)||''
  $('noteText').value=value
  $('noteTime').textContent=interval(current)
  $('removeNote').hidden=!value
  $('applyNote').textContent=value?t('Değişikliği uygula'):t('Notu ekle')
  $('noteEditor').showModal()
  $('noteText').focus()
}
function setNote(text){
  if(text)notes.set(editing,text)
  else notes.delete(editing)
  $('noteEditor').close()
  renderList()
}
$('applyNote').onclick=()=>setNote($('noteText').value.trim())
$('removeNote').onclick=()=>setNote('')

$('projectButton').onclick=()=>{
  video.pause()
  $('summary').textContent=$('name').textContent+' · '+notes.size+t(' not · ')+marks.size+t(' işaret')
  $('projectMessage').textContent=''
  $('restoreActions').hidden=true
  $('project').showModal()
}
async function projectTask(run){
  const status=$('projectMessage')
  $('exportProject').disabled=$('importProject').disabled=true
  $('restoreActions').hidden=true
  const job=new AbortController()
  const cancel=()=>job.abort()
  $('project').addEventListener('close',cancel,{once:true})
  try{
    const file=source
    if(!identity){
      const result=await identify(file,(done,total)=>{
        if(job.signal.aborted)throw Error('cancelled')
        status.textContent=t('Kayıt kontrol ediliyor · %')+Math.round(100*done/total)+(isEnglish()?'%':'')
      })
      if(job.signal.aborted||source!==file)return
      identity=result
    }
    status.textContent=''
    await run()
  }catch(e){
    if(!job.signal.aborted)status.textContent=e.message==='mismatch'?t('Bu proje farklı bir kayda ait. Önce doğru kaydı aç.'):
      e.message==='size'?t('Proje 8 MB sınırını aşıyor.'):t('Proje işlenemedi. Kayıt ve proje dosyasını kontrol et.')
  }finally{
    $('project').removeEventListener('close',cancel)
    $('exportProject').disabled=$('importProject').disabled=false
  }
}
$('exportProject').onclick=()=>projectTask(()=>{
  const json=JSON.stringify({format:'sesizi',version:1,identity,start:current.start,marks:[...marks],notes:[...notes],transcript:speech.saved||undefined})
  if(new Blob([json]).size>8000000)throw Error('size')
  if(window.SesIziAndroid)window.SesIziAndroid.saveProject(json)
  else download(json,'SesIzi-proje.json','application/json')
  $('project').close()
})
$('importProject').onclick=()=>$('projectFile').click()
$('projectFile').onchange=()=>{
  const file=$('projectFile').files[0]
  $('projectFile').value=''
  if(!file)return
  projectTask(async()=>{
    if(file.size>8000000)throw Error('size')
    const incoming=validate(JSON.parse(await file.text()),identity,report)
    speech.read(incoming.transcript??'')
    const restore=()=>{
      speech.reset(incoming.transcript??'')
      marks.clear();notes.clear()
      for(const start of incoming.marks)marks.add(start)
      for(const [start,text] of incoming.notes)notes.set(start,text)
      filter=false
      $('order').value='time'
      page=Math.floor(report.byStart.get(incoming.start).index/limit)
      renderList()
      goTo(incoming.start)
      $('project').close()
      toast(t('Proje açıldı.'))
    }
    if(marks.size || notes.size || speech.dirty){
      $('projectMessage').textContent=incoming.notes.length+t(' not ve ')+incoming.marks.length+t(' işaret mevcut incelemenin yerini alacak.')
      $('restoreActions').hidden=false
      $('restore').onclick=restore
    }else restore()
  })
}
function endPair(){
  if(!pair)return
  pair=null
  video.pause()
  $('playPair').textContent=t('A ve B’yi dinle')
  $('pairStatus').textContent=''
}
function nextPair(){
  if(!pair)return
  if(!pair.length){endPair();return}
  const row=pair.shift()
  $('pairStatus').textContent=(pair.length?'A':'B')+' · '+interval(row)
  goTo(row.start,true)
}
function pairStep(){
  if(!pair || video.seeking)return
  if(video.currentTime>=current.end-.005)nextPair()
  else update(video.currentTime)
}
function renderPair(){
  endPair()
  const [a,b]=['partA','partB'].map(id=>report.byStart.get(Number($(id).value)))
  const data=[[t('Süre'),...([a,b].map(r=>fmt(r.end-r.start)+t(' sn')))],
    ...Object.keys(names).map(k=>[t(names[k]),value(k,a[k]),value(k,b[k])])]
  $('pairMetrics').innerHTML=data.map(([name,x,y])=>'<tr><th scope="row">'+name+'</th><td data-heading="A">'+x+'</td><td data-heading="B">'+y+'</td></tr>').join('')
  $('playPair').disabled=a===b||!!video.error
  $('pairStatus').textContent=a===b?t('İki farklı bölüm seç.'):video.error?t('Oynatma kullanılamıyor.'):''
}
$('compare').onclick=()=>{
  video.pause()
  const choices=report.rows.map(r=>'<option value="'+r.start+'">'+interval(r)+(marks.has(r.start)?' •':'')+'</option>').join('')
  $('partA').innerHTML=$('partB').innerHTML=choices
  $('partA').value=current.start
  $('partB').value=report.rows.find(r=>r!==current&&marks.has(r.start))?.start??report.rows[(current.index+1)%report.rows.length].start
  renderPair()
  $('comparison').showModal()
}
$('partA').onchange=$('partB').onchange=renderPair
$('playPair').onclick=()=>{
  if(pair){endPair();return}
  pair=['partA','partB'].map(id=>report.byStart.get(Number($(id).value)))
  $('playPair').textContent=t('Durdur')
  nextPair()
}
$('comparison').onclose=endPair

const resetMotion=motionPanel({video,goTo,clock,fmt,download})
const speech=speechPanel({video,report:()=>report,clock,fmt,goTo})
settings(changed=>{
  if(!report)return
  if(changed){
    $('name').textContent=sample?t(source.name):source.name
    $('meta').textContent=report.visualOnly?clock(report.duration)+' · '+t('Yalnız görüntü'):clock(report.duration)+'  ·  '+report.pauses+t(' sessiz aralık')
    const showing=Array.from(video.textTracks).some(track=>track.mode==='showing')
    setCaptions(sample && source.type.startsWith('video/'))
    if(showing)for(const track of Array.from(video.textTracks))if(track.language===document.documentElement.lang)track.mode='showing'
    updatePlay()
    renderList()
    $('err').hidden=true
  }
  requestAnimationFrame(draw)
})
processFile(demo(),true)
