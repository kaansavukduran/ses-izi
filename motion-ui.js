import {tracker} from './motion.js'
import {t,percent} from './preferences.js'
export function motionPanel({video,goTo,clock,fmt,download}){
  const $=id=>document.getElementById(id)
  const dialog=$('motionDialog'),canvas=$('preview'),ctx=canvas.getContext('2d')
  const source=document.createElement('canvas'),buffer=source.getContext('2d',{willReadFrequently:true})
  const movie=document.createElement('video')
  movie.muted=true;movie.playsInline=true
  const labels=['Soldaki göz','Sağdaki göz','Burun köprüsü','Ağız','Gövde']
  let points=[],cursor,first,start,end,last,tracking,result,token=0,callback,watchdog
  function readFrame(frame){
    const {width,height}=source
    buffer.drawImage(frame,0,0,width,height)
    const data=buffer.getImageData(0,0,width,height).data
    const gray=new Uint8Array(width*height)
    for(let i=0;i<gray.length;i++)gray[i]=(data[4*i]*3+data[4*i+1]*6+data[4*i+2])/10
    return gray
  }
  function paint(list){
    ctx.drawImage(source,0,0,canvas.width,canvas.height)
    if(!list)return
    const dots=cursor&&!tracking&&points.length<5?[...list,cursor]:list
    dots.forEach(({x,y},i)=>{
      ctx.strokeStyle='#171320';ctx.lineWidth=5
      ctx.beginPath();ctx.arc(x*2,y*2,9,0,Math.PI*2);ctx.stroke()
      ctx.strokeStyle=i===list.length?'#fff':'#ff9b55';ctx.lineWidth=2;ctx.stroke()
      ctx.font='bold 17px sans-serif';ctx.fillStyle='white'
      ctx.strokeStyle='#171320';ctx.lineWidth=4
      ctx.strokeText(i+1,x*2+10,y*2);ctx.fillText(i+1,x*2+10,y*2)
    })
  }
  function setup(){
    $('hint').textContent=tracking?t('İzleniyor…'):points.length===5?t('Noktalar hazır'):(points.length+1)+'/5 · '+t(labels[points.length])
    $('undoPoint').disabled=!!tracking||!points.length
    $('watch').disabled=!!tracking||points.length!==5
    $('watchLength').disabled=$('restartWatch').disabled=!!tracking
    $('watchProgress').hidden=$('stopWatch').hidden=!tracking
    if(!tracking)paint(points)
  }
  function capture(){
    if(video.readyState<2 || video.seeking || !video.videoWidth){
      $('watchStatus').textContent=t('Video karesini bekle ve tekrar dene.')
      $('watch').disabled=true
      first=null
      return
    }
    const scale=Math.min(480/video.videoWidth,420/video.videoHeight,1)
    source.width=Math.round(video.videoWidth*scale)
    source.height=Math.round(video.videoHeight*scale)
    canvas.width=source.width*2;canvas.height=source.height*2
    first=readFrame(video);start=video.currentTime
    points=[];cursor=null
    $('watchStatus').textContent=clock(start)
    setup()
  }
  function place(p){
    if(!first||tracking||points.length===5)return
    points.push(p);cursor=null
    $('watchStatus').textContent=clock(start);setup()
  }
  canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect()
    place({x:Math.floor((e.clientX-b.left)*source.width/b.width),y:Math.floor((e.clientY-b.top)*source.height/b.height)})
  }
  canvas.onkeydown=e=>{
    if(tracking||points.length===5||!first)return
    const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
    if(e.key==='Enter'&&cursor){e.preventDefault();place(cursor);return}
    if(!Object.hasOwn(arrows,e.key))return
    e.preventDefault()
    cursor??={x:Math.floor(source.width/2),y:Math.floor(source.height/2)}
    const [x,y]=arrows[e.key],step=e.shiftKey?10:1
    cursor.x=Math.max(0,Math.min(source.width-1,cursor.x+x*step))
    cursor.y=Math.max(0,Math.min(source.height-1,cursor.y+y*step))
    paint(points)
  }
  $('undoPoint').onclick=()=>{points.pop();setup()}
  $('restartWatch').onclick=capture
  function render(){
    $('motionResults').hidden=!result
    if(!result)return
    const {stats:s,from,to}=result
    const enough=s.valid>=3 && s.seconds>=.5
    $('motionTime').textContent=clock(from)+' – '+clock(to)+' · '+s.valid+'/'+s.frames+t(' izlenen kare')+' · '+fmt(s.seconds)+t(' sn')
    const box=$('movement'),events=$('blinkList')
    box.replaceChildren();events.replaceChildren()
    function jump(name,time){
      const b=document.createElement('button')
      b.textContent=name
      b.onclick=()=>{dialog.close();goTo(Math.max(0,time-.35),true)}
      return b
    }
    function line(name,value,time){
      const row=document.createElement('div'),v=document.createElement('b')
      v.textContent=enough?value:'—'
      row.append(enough&&time!=null?jump(t(name),time):t(name),v)
      box.append(row)
    }
    line('Göz kırpma adayı',String(s.events.length))
    line('Aday / dakika',s.seconds>=10?fmt(s.events.length*60/s.seconds):t('En az 10 sn gerekli'))
    line('Baş hareketi',percent(fmt(s.head)),s.head?s.headAt:null)
    line('Gövde hareketi',percent(fmt(s.body)),s.body?s.bodyAt:null)
    line('Ağız değişimi',percent(fmt(100*s.mouth)),s.mouth?s.mouthAt:null)
    line('Kaş bölgesi değişimi',s.brow===null?'—':percent(fmt(100*s.brow)),s.brow?s.browAt:null)
    if(enough)for(const time of s.events.slice(0,60))events.append(jump(clock(time)+' · '+fmt(time,2)+t(' sn'),time))
    $('motionSave').disabled=!enough
  }
  $('motionSave').onclick=()=>{
    const {stats:s,from,to}=result
    const fields=['Start_s','End_s','Tracked_s','Head_width_pct','Body_width_pct','Mouth_change_pct','Blink_candidates','Candidates_per_min','Times_s','Brow_change_pct']
    const values=[from,to,s.seconds,s.head,s.body,100*s.mouth,s.events.length,s.seconds>=10?s.events.length*60/s.seconds:'',s.events.map(x=>x.toFixed(3)).join('|'),s.brow===null?'':100*s.brow]
    const csv='\uFEFF'+fields.join(';')+'\r\n'+values.join(';')
    if(window.SesIziAndroid)window.SesIziAndroid.saveMotion(csv)
    else download(csv,'SesIzi-motion.csv','text/csv;charset=utf-8')
  }
  function release(){
    token++;clearTimeout(watchdog)
    if(callback!=null)movie.cancelVideoFrameCallback(callback)
    movie.onended=movie.onerror=movie.onloadedmetadata=null
    movie.pause();movie.removeAttribute('src');movie.load()
  }
  function finish(message){
    if(!tracking)return
    const stats=tracking.stats
    tracking=null
    release()
    result=stats.frames?{stats,from:start,to:last}:null
    const low=stats.valid<3||stats.seconds<.5||stats.valid<.8*stats.frames
    capture()
    $('watchStatus').textContent=t(message||(low?'Takip zayıf. Noktaları değiştirip yeniden dene.':'İzleme tamamlandı.'))
    render()
  }
  $('stopWatch').onclick=()=>finish('İzleme durduruldu.')
  $('watch').onclick=()=>{
    if(!first||tracking)return
    if(!movie.requestVideoFrameCallback || video.duration-start<.5){
      $('watchStatus').textContent=t('Daha erken bir kare veya güncel bir tarayıcı seç.')
      return
    }
    try{tracking=tracker(source.width,source.height,points,first)}
    catch(e){
      $('watchStatus').textContent=t(e.message==='size'?'Yüzü daha yakından seç. Noktaları kenarlardan uzak tut.':'Daha belirgin, kontrastlı noktalar seç.')
      return
    }
    const id=++token
    const fail=()=>{if(id===token)finish('Görüntü okunamadı. Tekrar dene.')}
    const arm=()=>{clearTimeout(watchdog);watchdog=setTimeout(fail,10000)}
    last=start
    end=Math.min(video.duration,start+(Number($('watchLength').value)||video.duration))
    $('watchProgress').max=end-start;$('watchProgress').value=0
    $('watchStatus').textContent=clock(start)+' / '+clock(end)
    $('motionResults').hidden=true
    setup();arm()
    function frame(_,meta){
      if(id!==token)return
      arm()
      const time=meta.mediaTime
      if(time>=start-.001 && time<=end+.001){
        last=time
        paint(tracking.sample(readFrame(movie),time))
        $('watchProgress').value=time-start
        const progress=clock(time)+' / '+clock(end)
        if($('watchStatus').textContent!==progress)$('watchStatus').textContent=progress
      }
      if(time>=end-.001){last=end;finish();return}
      callback=movie.requestVideoFrameCallback(frame)
    }
    movie.onerror=fail
    movie.onended=()=>{if(id===token){last=end;finish()}}
    movie.onloadedmetadata=()=>{
      if(id!==token)return
      movie.currentTime=start
      callback=movie.requestVideoFrameCallback(frame)
      movie.play().catch(fail)
    }
    movie.src=video.src
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && tracking)finish('İzleme durduruldu.')
  })
  dialog.onclose=()=>{if(tracking)finish('İzleme durduruldu.')}
  $('motion').onclick=()=>{
    video.pause();dialog.showModal();capture();render()
  }
  return ()=>{release();tracking=null;first=null;result=null;points=[];canvas.width=source.width=1;render()}
}
