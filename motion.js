// Track textured landmarks with zero-mean normalised cross correlation.
// Coordinates refer to a reduced video frame, not the display or source pixels.
export function tracker(width,height,points,first){
  const radius=Math.round(Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y)*.21)
  const fits=(x,y,r)=>x>=r && x<width-r && y>=r && y<height-r
  if(radius<5 || points[0].x>=points[1].x || points.some(p=>!fits(p.x,p.y,radius)))throw Error('size')
  function patch(p){
    const offsets=[],values=[]
    const step=Math.max(1,Math.floor(radius/6))
    for(let y=-radius;y<=radius;y+=step)for(let x=-radius;x<=radius;x+=step){
      offsets.push(y*width+x)
      values.push(first[(p.y+y)*width+p.x+x])
    }
    const n=values.length,mean=values.reduce((a,b)=>a+b)/n
    const energy=values.reduce((a,b)=>a+(b-mean)**2,0)
    if(energy<25*n)throw Error('contrast')
    const reference=values.map(v=>(v-mean)/Math.sqrt(energy))
    return (image,x,y)=>{
      if(!fits(x,y,radius))return -1
      const base=y*width+x
      let dot=0,sum=0,sq=0
      for(let i=0;i<n;i++){
        const v=image[base+offsets[i]]
        dot+=reference[i]*v
        sum+=v;sq+=v*v
      }
      return dot/Math.sqrt(Math.max(1,sq-sum*sum/n))
    }
  }
  const templates=points.map(patch)
  // An optional upper-eye region gives a second facial movement measure.
  const brows=points.slice(0,2).map(p=>({x:p.x,y:p.y-2*radius}))
  const upper=[]
  for(const p of brows){
    if(!fits(p.x,p.y,radius))continue
    try{upper.push({...p,compare:patch(p)})}catch{ /* uniform region */ }
  }
  const anchors=[2,4].map(i=>({...points[i],i}))
  function follow(image,a){
    let best=-Infinity,x=a.x,y=a.y
    const range=Math.min(10,radius)
    for(let j=-range;j<=range;j++)for(let k=-range;k<=range;k++){
      const score=templates[a.i](image,a.x+k,a.y+j)-.001*(j*j+k*k)
      if(score>best){best=score;x=a.x+k;y=a.y+j}
    }
    if(best<.62)return null
    a.x=x;a.y=y
    return {x:x-points[a.i].x,y:y-points[a.i].y}
  }
  let onset=null,last=-1
  const stats={frames:0,valid:0,seconds:0,head:0,body:0,mouth:0,brow:null,browAt:0,events:[],mouthAt:0,headAt:0,bodyAt:0}
  function maximum(key,value,time){
    if(value>stats[key]){stats[key]=value;stats[key+'At']=time}
  }
  function sample(image,time){
    stats.frames++
    const [head,body]=anchors.map(a=>follow(image,a))
    const gap=time-last
    if(gap>.14||gap<=0)onset=null
    if(!head || !body || ![0,1,3].every(i=>fits(points[i].x+head.x,points[i].y+head.y,radius))){
      onset=null;last=-1;return null
    }
    stats.valid++
    if(gap>0&&gap<=.14)stats.seconds+=gap
    last=time
    const moved=points.map((p,i)=>{
      const delta=i===4?body:head
      return {x:p.x+delta.x,y:p.y+delta.y}
    })
    const difference=i=>Math.max(0,1-templates[i](image,moved[i].x,moved[i].y))
    const l=difference(0),r=difference(1)
    if(l>.28 && r>.28 && onset===null)onset=time
    if(onset!==null && l<.17 && r<.17){
      const length=time-onset
      if(length>=.06 && length<=.5 && onset-(stats.events.at(-1)??-1)>.25)stats.events.push(onset)
      onset=null
    }
    maximum('head',100*Math.hypot(head.x,head.y)/width,time)
    maximum('body',100*Math.hypot(body.x,body.y)/width,time)
    for(const p of upper){
      const x=p.x+head.x,y=p.y+head.y
      if(!fits(x,y,radius))continue
      if(stats.brow===null)stats.brow=0
      maximum('brow',Math.min(1,1-p.compare(image,x,y)),time)
    }
    maximum('mouth',Math.min(1,difference(3)),time)
    return moved
  }
  return {stats,sample,radius}
}
