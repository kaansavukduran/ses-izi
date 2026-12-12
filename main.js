const $=id=>document.getElementById(id)
const paths={
lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 15v2',
help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 2-3 2.5-3 4.5M12 17h.01',
folder:'M3 18V5a1 1 0 011-1h5l2 3h8a1 1 0 011 1v3M3 19l3-8h16l-3 9H3z',
play:'M6 4a1 1 0 011.5-.9l13 8a1 1 0 010 1.8l-13 8A1 1 0 016 20Z',
audio:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
pause:'M3 9v6m4-9v12m4-6h2m4-6v12m4-9v6',
pitch:'M2 12q2.5-16 5 0t5 0t5 0t5 0',
save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
close:'M5 5l14 14M19 5 5 19'
}
function icon(name){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
for(const [i,h] of [2,8,16,9,28,43,19,12,7,22,40,64,36,24,44,19,8,21].entries()){
  for(const x of [7+i*6.25,393-i*6.25]){
    $('waves').innerHTML+='<path opacity="'+(.25+i*.034)+'" d="M'+x+' '+(79-h/2)+'v'+h+'"/>'
  }
}
const video=$('video'),seek=$('seek'),canvas=$('wave')
let worker,url,report,current,pastButton,jobURL
const fmt=(n,d=1)=>n.toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:d})
function clock(t){
  t=Math.max(0,Math.floor(t+.001))
  return [t>=3600?Math.floor(t/3600):null,Math.floor(t/60)%60,t%60].filter(x=>x!=null).map(x=>String(x).padStart(2,'0')).join(':')
}
function interval(r){return clock(r.start)+' – '+clock(r.end)}
function screen(id){
  for(const key of ['home','loading','results'])$(key).hidden=key!==id
  window.scrollTo(0,0)
}
function stop(){
  worker?.terminate()
  worker=null
  if(jobURL)URL.revokeObjectURL(jobURL)
  jobURL=null
}
function reset(message){
  stop()
  report=current=pastButton=null
  video.pause()
  video.removeAttribute('src')
  video.load()
  if(url) URL.revokeObjectURL(url)
  url=null
  $('list').replaceChildren()
  $('file').value=''
  $('err').hidden=!message
  $('err').textContent=message||''
  screen('home')
  $('choose').focus()
}
const errors={
  empty:'Ölçülebilir ses bulunamadı. Sesi açık bir kayıt seç.',
  noTrack:'Videoda ses parçası yok. Ses içeren başka bir dosya seç.',
  codec:'Ses biçimi desteklenmiyor. AAC sesli bir MP4 veya WAV dosyası dene.',
  format:'Dosya okunamadı. Sağlam bir MP4, WebM, MP3 veya WAV kaydı dene.'
}
function processFile(file){
  if(!file)return
  reset()
  if(!file.size)return reset('Dosya boş. Başka bir kayıt seç.')
  $('fileName').textContent=file.name
  $('progress').removeAttribute('value')
  $('status').textContent='Ses parçası açılıyor…'
  screen('loading')
  $('cancel').focus()
  try{
    jobURL=URL.createObjectURL(new Blob([$('worker').textContent],{type:'text/javascript'}))
    worker=new Worker(jobURL)
    const job=worker
    worker.onerror=()=>{if(job===worker)reset('Analiz başlatılamadı. Güncel Edge veya Chrome ile tekrar dene.')}
    worker.onmessage=({data})=>{
      if(job!==worker)return
      if(data.error)return reset(Object.hasOwn(errors,data.error)?errors[data.error]:errors.format)
      if(data.result){
        stop()
        report=data.result
        openReport(file)
      }else if(data.duration>0){
        $('progress').value=Math.max(0,Math.min(1,data.time/data.duration))
        $('status').textContent=clock(data.time)+' / '+clock(data.duration)
      }
    }
    worker.postMessage(file)
  }catch{reset('Analiz başlatılamadı. Güncel Edge veya Chrome ile tekrar dene.')}
}
function demo(){
  const sr=16000,length=40*sr,bytes=new ArrayBuffer(44+length*2),view=new DataView(bytes)
  function label(at,s){for(let j=0;j<s.length;j++)view.setUint8(at+j,s.charCodeAt(j))}
  const u32=(p,n)=>view.setUint32(p,n,true),u16=(p,n)=>view.setUint16(p,n,true)
  label(0,'RIFF');u32(4,bytes.byteLength-8);label(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,sr);u32(28,2*sr);u16(32,2);u16(34,16);label(36,'data');u32(40,length*2)
  for(let j=0;j<length;j++){
    const t=j/sr,k=Math.floor(t/5),x=t%5
    const end=[4.6,4.3,2,4.4,4.6,4.2,4.8,4.2][k]
    const phase=2*Math.PI*([145,144,146,150,205,145,148,143][k]*x+.55*Math.sin(6*x))
    const env=Math.max(0,Math.min(1,10*x,10*(end-x)))*(.65+.26*Math.sin(10*x))
    view.setInt16(44+j*2,env*(k===5?12000:4400)*(Math.sin(phase)+.22*Math.sin(2*phase)),true)
  }
  return new File([bytes],'Örnek kayıt · Test tonları.wav',{type:'audio/wav'})
}
$('choose').onclick=()=>$('file').click()
$('file').onchange=()=>processFile($('file').files[0])
$('demo').onclick=()=>processFile(demo())
$('cancel').onclick=$('reset').onclick=()=>reset()
$('info').onclick=()=>$('guide').showModal()
$('legal').onclick=()=>$('licenses').showModal()
window.ondragover=e=>{e.preventDefault();if(!$('home').hidden)$('drop').classList.add('over')}
window.ondragleave=e=>{if(!e.relatedTarget)$('drop').classList.remove('over')}
window.ondrop=e=>{
  e.preventDefault();$('drop').classList.remove('over')
  if(!$('home').hidden)processFile(e.dataTransfer.files[0])
}
const names={db:'Ses seviyesi',sil:'Sessizlik',hz:'Ses perdesi'}
function value(key,n){
  if(n==null)return '—'
  return key==='db'?fmt(n)+' dBFS':key==='hz'?fmt(n,0)+' Hz':'%'+fmt(n)
}
function explain(r){
  if(r.score==null)return r.span<4.99?'Eksik bölüm': 'Karşılaştırma için veri az'
  if(!r.score)return 'Tipik değerlere yakın'
  const d=r.diff[r.key]
  const unit={hz:' yarım ses',db:' dB',sil:' yüzde puanı'}
  return names[r.key]+' '+fmt(Math.abs(d))+unit[r.key]+(d>0?' daha yüksek':' daha düşük')
}
function selectRow(r){
  if(!r || current===r)return
  current=r
  if(pastButton){pastButton.classList.remove('active');pastButton.removeAttribute('aria-current')}
  pastButton=$('r'+r.start)
  if(pastButton){pastButton.classList.add('active');pastButton.setAttribute('aria-current','true')}
  $('selected').textContent=interval(r)
  $('score').textContent=r.score??'—'
  document.querySelector('.ring').style.setProperty('--pct',(r.score??0)+'%')
  $('caption').textContent=r.score==null?'Puan hesaplanmadı':r.score>=60?'Belirgin değişim':r.score>=25?'Orta düzeyde değişim':'Küçük değişim'
  $('reason').textContent=r.score!=null?explain(r)+'.':r.span<4.99?'Tam 5 saniyelik ses yok.':'En az üç tam bölümde ölçülebilir ses gerekiyor.'
  $('metrics').innerHTML='<div><span>Ölçüm</span><span>Bu bölüm</span><span>Tipik</span></div>'+Object.keys(names).map(key=>'<div><span>'+names[key]+'</span><span>'+value(key,r[key])+'</span><span>'+value(key,report.base[key])+'</span></div>').join('')
}
function draw(){
  if(!report)return
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,dpr=window.devicePixelRatio||1
  if(!w)return
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
  const {duration,wave}=report,scale=w/duration
  ctx.fillStyle='#eef3ff'
  ctx.fillRect(current.start*scale,0,(current.end-current.start)*scale,h)
  const peak=Math.max(...wave)||1
  if(!$('audioArt').hidden){
    const start=Math.floor(current.start*wave.length/duration)
    const n=Math.max(1,Math.floor((current.end-current.start)*wave.length/duration))
    const bars=$('audioArt').children
    for(let i=0;i<bars.length;i++){
      let level=0
      for(let j=Math.floor(i*n/bars.length);j<(i+1)*n/bars.length;j++)level=Math.max(level,wave[start+j]||0)
      bars[i].style.height=(level/peak*68)+'%'
      bars[i].style.background=(i/bars.length<(Number(seek.value)-current.start)/(current.end-current.start))?'white':'#759aff'
    }
  }
  const bars=Math.floor(w/4)
  for(let i=0;i<bars;i++){
    let amp=0
    for(let j=Math.floor(i*wave.length/bars);j<(i+1)*wave.length/bars;j++)amp=Math.max(amp,wave[j]||0)
    const y=Math.max(2,amp/peak*(h-10)),x=i*w/bars
    ctx.fillStyle=x<Number(seek.value)*scale?'#2e56e3':'#94aae9'
    ctx.fillRect(x,h/2-y/2,2.3,y)
  }
  ctx.fillStyle='#152345';ctx.fillRect(Number(seek.value)*scale,0,2,h)
}
function update(t){
  if(!report)return
  t=Math.min(Math.max(0,t),report.duration)
  seek.value=t
  $('clock').textContent=clock(t)+' / '+clock(report.duration)
  selectRow(report.byStart.get(5*Math.floor(t/5)) || (t===report.duration?report.rows.at(-1):null))
  draw()
}
function goTo(t,play=false){
  if(!report)return
  update(t)
  if(!video.error){
    video.currentTime=t
    if(play)video.play().catch(()=>{})
  }
}
seek.oninput=()=>goTo(Number(seek.value))
canvas.onclick=e=>goTo(e.offsetX/canvas.clientWidth*report.duration)
canvas.style.cursor='pointer'
video.ontimeupdate=()=>{if(report && video.readyState>0)update(video.currentTime)}
video.onerror=()=>{if(report && video.src===url)$('playerError').hidden=false}
window.onresize=draw
function sorted(){
  return $('order').value==='score'?[...report.rows].sort((a,b)=>(b.score??-1)-(a.score??-1)):report.rows
}
function renderList(){
  const fragment=document.createDocumentFragment()
  for(const r of sorted()){
    const btn=document.createElement('button')
    btn.className='row';btn.id='r'+r.start
    btn.innerHTML='<span>'+interval(r)+'</span><span>'+explain(r)+'</span><span class="line"><span class="bar"><i style="width:'+(r.score||0)+'%"></i></span><b>'+(r.score??'—')+'</b></span>'+icon('play')
    btn.setAttribute('aria-label',interval(r)+' bölümünü oynat. '+explain(r)+'. Puan '+(r.score??'yok'))
    btn.onclick=()=>goTo(r.start,true)
    fragment.append(btn)
  }
  $('list').replaceChildren(fragment)
  $('list').scrollTop=0
  const last=current;current=null
  selectRow(last)
}
$('order').onchange=renderList
function openReport(file){
  const {duration,pauses,rows}=report
  report.byStart=new Map(rows.map(r=>[r.start,r]))
  $('name').textContent=file.name
  $('meta').textContent=clock(duration)+'  ·  '+pauses+' sessiz aralık  ·  '+rows.length+' bölüm'
  $('count').textContent='Bölümler ('+rows.length+')'
  $('order').value='score'
  $('playerError').hidden=true
  $('audioArt').hidden=true
  $('audioArt').innerHTML='<i></i>'.repeat(33)
  video.parentNode.classList.remove('audio')
  screen('results')
  seek.max=duration
  renderList()
  const first=sorted()[0]
  selectRow(first)
  update(first.start)
  url=URL.createObjectURL(file)
  video.onloadedmetadata=()=>{
    if(!report || video.src!==url)return
    $('audioArt').hidden=!!video.videoWidth
    video.parentNode.classList.toggle('audio',!video.videoWidth)
    goTo(Number(seek.value))
  }
  video.src=url
}
$('save').onclick=()=>{
  const cell=n=>n==null?'':fmt(n,2)
  const lines=['Başlangıç (sn);Bitiş (sn);Ses (dBFS);Sessizlik (%);Perde (Hz);Ses değişimi (0-100);Açıklama']
  for(const r of report.rows)lines.push([cell(r.start),cell(r.end),cell(r.db),cell(r.sil),cell(r.hz),r.score??'',explain(r)].join(';'))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}))
  a.download='SesIzi-olcumler.csv'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
