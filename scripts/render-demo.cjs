// Optional regeneration of the bundled example with @napi-rs/canvas and FFmpeg.
const {createCanvas}=require('@napi-rs/canvas')
const fs=require('node:fs')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {demo,tones}=require('./tones.cjs')
const canvas=createCanvas(768,432)
const c=canvas.getContext('2d')
const ivory='#f6e9c7', ink='#1c1720', orange='#ff713d'
function box(x,y,w,h,r,fill){
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function line(x,y,x2,y2,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
}
function label(s,x,y,size,fill=ink,align='left'){
  c.fillStyle=fill;c.font='bold '+size+'px "DejaVu Sans Mono"';c.textAlign=align;c.fillText(s,x,y)
}
function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function frame(t){
  const k=Math.floor(t/5),f=t%5
  const amp=f<tones.ends[k]?(.64+.23*Math.sin(10*f))*(k===5?1:.63):0
  const bg=c.createLinearGradient(0,0,768,432)
  bg.addColorStop(0,'#411229');bg.addColorStop(.57,'#201017');bg.addColorStop(1,'#702412')
  box(0,0,768,432,0,bg)
  box(40,37,688,369,28,'#160f16')
  box(40,28,688,365,28,'#938374')
  box(41,31,686,361,27,'#27232a')
  box(60,49,648,325,14,'#131317')
  box(66,55,636,313,10,'#e1d6bc')
  label('SESİZİ',88,98,30)
  label('STEREO   /   01',672,94,17,ink,'right')
  for(let i=0;i<5;i++)box(222+i*8,81-Math.abs(2-i)*-3,5,17-Math.abs(2-i)*6,2,'#cf421b')
  box(88,113,592,173,10,ink)
  box(92,117,584,165,8,'#393538')
  for(const [x,sign] of [[202,-1],[566,1]]){
    disc(x,199,76,'#191518')
    disc(x,199,60+sign*(t/40-.5)*26,'#74432f')
    disc(x,199,43,'#110f12')
    disc(x,199,39,ivory)
    c.save();c.translate(x,199);c.rotate(t*1.7)
    for(let i=0;i<6;i++){disc(24,0,8,ink);c.rotate(Math.PI/3)}
    disc(0,0,10,'#948b82');disc(0,0,6,ink)
    c.restore()
  }
  box(300,140,168,85,6,'#151518')
  label('0:'+String(Math.floor(t)).padStart(2,'0'),384,201,46,orange,'center')
  for(let i=0;i<20;i++){
    box(305+i*8,239,5,14,1,i<amp*20?(i>14?'#ff6b39':'#89eac0'):'#57504e')
  }
  label(amp>0?tones.hz[k]+' Hz':'– Hz',90,337,24)
  for(let i=0;i<8;i++)box(243+i*34,317,28,13,2,k===i?'#e75423':'#aba18f')
  label('0'+(k+1)+' / 08',675,337,23,ink,'right')
}
async function render(){
  fs.mkdirSync('build',{recursive:true})
  fs.writeFileSync('build/tones.wav',Buffer.from(await demo().arrayBuffer()))
  const ff=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','768x432','-r','15','-i','-','-i','build/tones.wav','-ac','2','-pix_fmt','yuv420p','-c:v','libvpx-vp9','-threads','3','-speed','4','-crf','29','-b:v','0','-g','75','-c:a','libopus','-b:a','48k','assets/sample.webm'],{stdio:['pipe','inherit','inherit']})
  for(let i=0;i<600;i++){
    frame(i/15)
    if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await once(ff,'exit'))[0])throw Error('ffmpeg')
}
render()
