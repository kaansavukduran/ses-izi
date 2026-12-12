import {Input,ALL_FORMATS,BlobSource,AudioSampleSink} from 'mediabunny'
import {analyze,frameReader} from './analysis.js'
self.onmessage=async({data:file})=>{
  let input
  try{
    input=new Input({formats:ALL_FORMATS,source:new BlobSource(file)})
    const track=await input.getPrimaryAudioTrack()
    if(!track)throw Error('noTrack')
    if(!await track.canDecode())throw Error('codec')
    const duration=await track.getDurationFromMetadata() || await track.computeDuration()
    const sink=new AudioSampleSink(track),reader=frameReader()
    let previous=0
    for await(const sample of sink.samples()){
      try{
        const channels=[]
        for(let i=0;i<sample.numberOfChannels;i++){
          const data=new Float32Array(sample.numberOfFrames)
          sample.copyTo(data,{format:'f32-planar',planeIndex:i})
          channels.push(data)
        }
        reader.push(channels,sample.sampleRate,sample.timestamp)
        if(performance.now()-previous>160){
          self.postMessage({time:sample.timestamp,duration})
          previous=performance.now()
        }
      }finally{sample.close()}
    }
    reader.flush()
    self.postMessage({result:analyze(reader.frames)})
  }catch(err){
    self.postMessage({error:err.message||'format'})
  }finally{input?.dispose()}
}
