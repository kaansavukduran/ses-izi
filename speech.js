// A new intensity peak requires a 5 dB rise and fall and 150 ms separation.
// This is a rhythm proxy. It is not a syllable or word counter.
export function pulses(frames, floor) {
  let low=Infinity, high=-Infinity, time=-1, last=-1
  const peaks=[]
  for(let i=0;i<frames.length;i++){
    const at=frames.values[i*4], db=frames.values[i*4+2]
    if(at-last>.1){low=Infinity;high=-Infinity}
    last=at
    low=Math.min(low,db)
    if(db>=floor && db>=low+5 && db>high){high=db;time=at}
    if(high-db>=5){
      if(time>=0 && time-(peaks.at(-1)??-1)>=.15-1e-6)peaks.push(time)
      high=-Infinity;low=db
    }
  }
  return peaks
}

function seconds(stamp){
  const m=/^(?:(\d{1,3}):)?(\d{2}):(\d{2})[.,](\d{3})$/.exec(stamp)
  if(!m || +m[2]>59 || +m[3]>59)throw Error('time')
  return +(m[1]||0)*3600 + m[2]*60 + Number(m[3]) + m[4]/1000
}
export function transcript(raw,duration,lang='tr'){
  if(typeof raw!=='string'||raw.length>250000||!raw.trim()||raw.includes('\0'))throw Error('text')
  const text=raw.replace(/\r\n?/g,'\n').trim()
  const timed=text.includes('-->')||text.startsWith('WEBVTT')
  const cues=[]
  if(timed){
    for(const block of text.split(/\n[ \t]*\n+/)){
      const lines=block.trim().split('\n')
      if(/^(WEBVTT|NOTE|STYLE|REGION)\b/.test(lines[0]))continue
      const i=lines.findIndex(l=>l.includes('-->'))
      if(i<0||i>1)throw Error('time')
      const [a,b]=lines[i].split('-->').map(s=>seconds(s.trim().split(/\s/)[0]))
      if(b<=a || a>=duration || b>duration+.5 || a<(cues.at(-1)?.start??0))throw Error('time')
      cues.push({start:a,text:lines.slice(i+1).join(' ').replace(/<[^>]*>/g,' ')})
    }
  }else cues.push({start:null,text})
  const hits=[]
  let count=0, history=[], run=null
  for(const cue of cues){
    const words=cue.text.normalize('NFC').toLocaleLowerCase(lang).match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)*/gu)||[]
    for(const word of words){
      count++
      history.push(word)
      if(history.length>8)history.shift()
      for(let n=1;n<=4 && 2*n<=history.length;n++){
        const phrase=history.slice(-n).join(' ')
        if(phrase!==history.slice(-2*n,-n).join(' '))continue
        if(run?.phrase===phrase && count===run.end+n){
          run.times++;run.end=count
        }else if(!run||count-2*n>=run.end){
          run={phrase,times:2,start:cue.start,end:count}
          hits.push(run)
        }
        break
      }
    }
  }
  if(!count)throw Error('empty')
  return {count,wpm:count*60/duration,hits,timed}
}
