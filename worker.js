import {Input,ALL_FORMATS,BlobSource,AudioSampleSink} from 'mediabunny'
import {analyze,frameReader} from './analysis.js'
self.onmessage=async({data:file})=>{
  let input
  try{
    if(file.pcm){
      const reader=frameReader()
      reader.push(file.pcm,file.sampleRate,0)
      reader.flush()
      self.postMessage({result:analyze(reader.frames)})
      return
    }
    input=new Input({formats:ALL_FORMATS,source:new BlobSource(file)})
    const track=await input.getPrimaryAudioTrack()
    if(!track)throw Error('noTrack')
    const duration=await track.getDurationFromMetadata() || await track.computeDuration()
    if(!await track.canDecode()){
      // Limit the fully decoded fallback to short recordings on memory-limited devices.
      if(duration>0 && duration<=300 && file.size<=48*1024*1024){
        self.postMessage({decodeShort:true})
        return
      }
      throw Error('codec')
    }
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
