// 50 ms frames. Estimate periodicity at 4 kHz using normalized autocorrelation.
function pitch(data, n) {
  const x=new Float64Array(200), corr=new Float64Array(60)
  let avg=0, end=0
  for(let i=0;i<200;i++){
    const start=end
    end=Math.round((i+1)*n/200)
    for(let j=start;j<end;j++) x[i]+=data[j]
    x[i]/=end-start
    avg+=x[i]/200
  }
  for(let i=0;i<200;i++) x[i]-=avg
  let best=0
  for(let lag=9;lag<=59;lag++){
    let xy=0,xx=0,yy=0
    for(let i=0;i<200-lag;i++){
      const a=x[i],b=x[i+lag]
      xy+=a*b;xx+=a*a;yy+=b*b
    }
    corr[lag]=xy/Math.sqrt(xx*yy+1e-18)
    if(lag>10) best=Math.max(best,corr[lag-1])
  }
  for(let k=10;k<=58;k++){
    const a=corr[k-1],b=corr[k],c=corr[k+1]
    if(b>=0.7 && b>=best*.9 && b>a && b>=c){
      const hz=4000/(k+.5*(a-c)/(a-2*b+c))
      if(hz>=68 && hz<=410) return hz
    }
  }
  return null
}
export function frameReader(){
  let frame, used=0, rate, start=0
  const frames=[]
  function flush(){
    if(!used) return
    let power=0
    for(let i=0;i<used;i++)power+=frame[i]*frame[i]
    const db=10*Math.log10(1e-12+power/used)
    frames.push({t:start,dt:used/rate,db,hz:db>-75 && used===frame.length && rate>=4000 ? pitch(frame,used):null})
    used=0
  }
  return {
    frames,
    push(channels,sr,time){
      if(sr!==rate){flush();rate=sr;frame=new Float32Array(Math.round(sr/20))}
      if(used && Math.abs(start+used/sr-time)>.005)flush()
      for(let j=0;j<channels[0].length;j++){
        if(!used) start=time+j/sr
        let value=channels[0][j]
        for(let ch=1;ch<channels.length;ch++) value+=channels[ch][j]
        frame[used++]=value/channels.length
        if(used===frame.length)flush()
      }
    },flush
  }
}
function quantile(values,p=.5){
  if(!values.length)return null
  values.sort((a,b)=>a-b)
  const f=(values.length-1)*p,i=Math.floor(f)
  return values[i]+(values[Math.ceil(f)]-values[i])*(f-i)
}
export function analyze(frames){
  const valid=frames.filter(f=>f.t+f.dt>0)
  if(valid.length && valid[0].t<0){
    valid[0].dt+=valid[0].t
    valid[0].t=0
  }
  if(!valid.length)throw Error('empty')
  const duration=valid.at(-1).t+valid.at(-1).dt
  const floor=Math.max(-70,quantile(valid.map(f=>f.db),.9)-25)
  if(!valid.some(f=>f.db>floor)) throw Error('empty')
  // Group continuous quiet frames, even across a segment boundary.
  let run=[],total=0,pauses=0
  function close(){
    if(total>=.35-1e-6){
      pauses++
      for(const f of run) f.quiet=true
    }
    run=[];total=0
  }
  const parts=new Map(),wave=new Float32Array(1200)
  for(const f of valid){
    // A codec can start on a negative timestamp. Split boundary frames by overlap.
    const idx=Math.floor(f.t/5)
    const overlap=Math.max(0,f.t+f.dt-(idx+1)*5)
    if(!parts.has(idx))parts.set(idx,[])
    parts.get(idx).push({f,dt:f.dt-overlap})
    if(overlap>1e-6){
      if(!parts.has(idx+1))parts.set(idx+1,[])
      parts.get(idx+1).push({f,dt:overlap})
    }
    const bin=Math.min(1199,Math.floor(Math.max(0,f.t)*1200/duration))
    wave[bin]=Math.max(wave[bin],Math.pow(10,f.db/32))
    if(run.length && f.t-run.at(-1).t-run.at(-1).dt>.01)close()
    if(f.db<=floor){run.push(f);total+=f.dt}else close()
  }
  close()
  const rows=[]
  for(const [idx,block] of parts){
    const active=block.map(entry=>entry.f).filter(f=>f.db>floor)
    const tones=active.map(f=>f.hz).filter(Boolean)
    const span=block.reduce((n,f)=>n+f.dt,0)
    if(span<.05 && rows.length && idx*5>=duration-.05)continue
    const quiet=block.reduce((n,entry)=>n+(entry.f.quiet?entry.dt:0),0)
    rows.push({start:idx*5,end:Math.min(duration,idx*5+5),span,
      db:active.length>=5?quantile(active.map(f=>f.db)):null,
      hz:tones.length>=6?quantile(tones):null,sil:quiet/span*100})
  }
  const keys=['db','sil','hz']
  const base={}
  for(const key of keys){
    const values=rows.filter(r=>r.span>=4.99 && r[key]!=null).map(r=>r[key])
    base[key]=values.length>=3?quantile(values):null
  }
  for(const row of rows){
    row.score=null
    if(row.span<4.99 || base.db===null)continue
    const diff={}
    for(const key of keys){
      if(row[key]==null || base[key]==null)continue
      diff[key]=key==='hz'?12*Math.log2(row.hz/base.hz):row[key]-base[key]
    }
    const scale={db:12,sil:50,hz:8}
    const ranked=Object.keys(diff).sort((a,b)=>Math.abs(diff[b])/scale[b]-Math.abs(diff[a])/scale[a])
    row.key=ranked[0];row.diff=diff
    row.score=Math.min(100,Math.round(100*Math.abs(diff[row.key])/scale[row.key]))
  }
  const samples=Float32Array.from(valid,f=>Math.pow(10,f.db/32))
  return {duration,wave,base,rows,floor,pauses,samples}
}
