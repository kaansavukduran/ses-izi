const tones={ends:[4.6,4.3,2,4.4,4.6,4.2,4.8,4.2],hz:[145,144,146,150,205,145,148,143]}
function demo(){
  const sr=16000,length=40*sr,bytes=new ArrayBuffer(44+length*2),view=new DataView(bytes)
  function label(at,s){for(let j=0;j<s.length;j++)view.setUint8(at+j,s.charCodeAt(j))}
  const u32=(p,n)=>view.setUint32(p,n,true),u16=(p,n)=>view.setUint16(p,n,true)
  label(0,'RIFF');u32(4,bytes.byteLength-8);label(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,sr);u32(28,2*sr);u16(32,2);u16(34,16);label(36,'data');u32(40,length*2)
  for(let j=0;j<length;j++){
    const t=j/sr,k=Math.floor(t/5),x=t%5
    const end=tones.ends[k]
    const phase=2*Math.PI*(tones.hz[k]*x+.55*Math.sin(6*x))
    const env=Math.max(0,Math.min(1,10*x,10*(end-x)))*(.65+.26*Math.sin(10*x))
    view.setInt16(44+j*2,env*(k===5?12000:4400)*(Math.sin(phase)+.22*Math.sin(2*phase)),true)
  }
  return new File([bytes],'Örnek kayıt · Test tonları.wav',{type:'audio/wav'})
}
module.exports={demo,tones}
