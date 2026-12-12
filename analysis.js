import {pulses} from './speech.js'
// 50 ms frames. Estimate periodicity at 4 kHz using normalized autocorrelation.
function pitch(data, n, x, corr) {
  x.fill(0)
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
  let channels=[],used=0,rate,start=0
  const x=new Float64Array(200),corr=new Float64Array(60)
  // One compact record per 50 ms. Never retain decoded audio beyond a frame.
  const frames={length:0,values:new Float64Array(4096)}
  function flush(){
    if(!used)return
    let total=0,strongest=-1,signal
    for(const data of channels){
      let power=0
      for(let i=0;i<used;i++)power+=data[i]*data[i]
      total+=power
      if(power>strongest){strongest=power;signal=data}
    }
    const db=10*Math.log10(1e-12+total/used/channels.length)
    const hz=db>-75 && used===signal.length && rate>=4000?pitch(signal,used,x,corr):null
    const offset=4*frames.length++
    if(offset===frames.values.length){
      const bigger=new Float64Array(2*offset)
      bigger.set(frames.values)
      frames.values=bigger
    }
    const buffer=frames.values
    buffer[offset]=start
    buffer[offset+1]=used/rate
    buffer[offset+2]=db
    buffer[offset+3]=hz||0
    used=0
  }
  return {
    frames,flush,
    push(input,sr,time){
      if(sr!==rate || input.length!==channels.length){
        flush()
        rate=sr
        channels=input.map(()=>new Float32Array(Math.round(sr/20)))
      }
      if(used && Math.abs(start+used/sr-time)>.005)flush()
      let pos=0
      while(pos<input[0].length){
        if(!used)start=time+pos/sr
        const count=Math.min(channels[0].length-used,input[0].length-pos)
        for(let ch=0;ch<channels.length;ch++){
          channels[ch].set(input[ch].subarray(pos,pos+count),used)
        }
        pos+=count
        used+=count
        if(used===channels[0].length)flush()
      }
    }
  }
}
function quantile(values,p=.5){
  if(!values.length)return null
  values.sort((a,b)=>a-b)
  const f=(values.length-1)*p,i=Math.floor(f)
  return values[i]+(values[Math.ceil(f)]-values[i])*(f-i)
}
export function analyze(frames){
  const data=frames.values,n=frames.length
  let first=0
  while(first<n && data[first*4]+data[first*4+1]<=0)first++
  if(first>=n)throw Error('empty')
  const duration=data[(n-1)*4]+data[(n-1)*4+1]
  const levels=new Float64Array(n-first)
  for(let i=first;i<n;i++)levels[i-first]=data[4*i+2]
  const floor=Math.max(-70,quantile(levels,.9)-25)
  if(levels.at(-1)<=floor)throw Error('empty')
  // Mark quiet runs globally before attributing their exact overlap to each row.
  const quiet=new Uint8Array(n)
  let begin=first,total=0,pauses=0
  function close(end){
    if(total>=.35-1e-6){
      pauses++
      quiet.fill(1,begin,end)
    }
    total=0
  }
  for(let i=first;i<n;i++){
    const k=i*4
    if(total && data[k]-data[k-4]-data[k-3]>.01)close(i)
    if(data[k+2]<=floor){
      if(!total)begin=i
      total+=data[k+1]+Math.min(0,data[k])
    }else if(total)close(i)
  }
  close(n)
  const wave=new Float32Array(1200),samples=new Float32Array(n-first),rows=[]
  let idx=-1,span=0,silent=0
  const active=[],tones=[]
  function finish(){
    if(idx<0 || (span<.05 && rows.length && idx*5>=duration-.05))return
    rows.push({start:idx*5,end:Math.min(duration,idx*5+5),span,
      db:active.length>=5?quantile(active):null,
      hz:tones.length>=6?quantile(tones):null,sil:silent/span*100})
  }
  function add(index,dt,i){
    if(dt<1e-7)return
    if(index!==idx){
      finish()
      idx=index
      active.length=tones.length=0
      span=silent=0
    }
    span+=dt
    if(quiet[i])silent+=dt
    if(data[4*i+2]>floor){
      active.push(data[4*i+2])
      if(data[4*i+3])tones.push(data[4*i+3])
    }
  }
  for(let i=first;i<n;i++){
    const k=i*4,t=Math.max(0,data[k]),end=data[k]+data[k+1]
    const index=Math.floor(t/5),boundary=(index+1)*5
    add(index,Math.min(end,boundary)-t,i)
    if(end>boundary)add(index+1,end-boundary,i)
    const bin=Math.min(1199,Math.floor(t*1200/duration))
    samples[i-first]=Math.pow(10,data[k+2]/32)
    wave[bin]=Math.max(wave[bin],samples[i-first])
  }
  finish()
  if(!rows.length)throw Error('empty')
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
  return {duration,wave,base,rows,floor,pauses,samples,peaks:pulses(frames,floor)}
}
