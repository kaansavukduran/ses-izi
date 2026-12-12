import {transcript} from './speech.js'
import {t,isEnglish} from './preferences.js'
export function speechPanel({video,report,clock,fmt,goTo}){
  const $=id=>document.getElementById(id), dialog=$('speechDialog')
  let saved='',revision=0
  function render(result){
    $('textSummary').textContent=result?[result.count+t(' kelime'),fmt(result.wpm)+t(' kelime/dk'),result.hits.length+t(' tekrar grubu')].join(' · '):''
    $('hits').replaceChildren()
    for(const hit of result?.hits.slice(0,100)??[]){
      const item=document.createElement(hit.start===null?'p':'button')
      item.textContent=(hit.start===null?'':clock(hit.start)+' · ')+hit.phrase+' × '+hit.times
      if(hit.start!==null)item.onclick=()=>{dialog.close();goTo(hit.start,true)}
      $('hits').append(item)
    }
    if(result?.hits.length>100)$('hits').append(t('İlk 100 grup gösteriliyor.'))
  }
  function read(text){
    return text?transcript(text,report().duration,isEnglish()?'en':'tr'):null
  }
  function reset(text=''){
    const result=read(text)
    revision++
    saved=text
    $('words').value=text
    $('textError').textContent=''
    render(result)
  }
  $('speech').onclick=()=>{
    video.pause()
    const {duration,peaks}=report()
    $('rhythm').textContent=report().visualOnly?t('Yalnız görüntü'):fmt(peaks.length*60/duration)+t(' ses vurgusu/dk')+' · '+clock(duration)
    render(read(saved))
    dialog.showModal()
  }
  $('readWords').onclick=()=>{
    try{
      if(!$('words').value.trim())throw Error()
      reset($('words').value)
    }catch{$('textError').textContent=t('Metni ve altyazı zamanlarını kontrol et.')}
  }
  $('words').oninput=()=>{revision++;saved='';render(null);$('textError').textContent=''}
  $('clearWords').onclick=()=>reset()
  $('loadWords').onclick=()=>$('wordFile').click()
  $('wordFile').onchange=async e=>{
    const file=e.target.files[0]
    e.target.value=''
    if(!file)return
    const token=++revision
    try{
      if(file.size>1000000)throw Error()
      const text=await file.text()
      if(token!==revision)return
      if(!text.trim())throw Error()
      reset(text)
    }catch{if(token===revision)$('textError').textContent=t('Metni ve altyazı zamanlarını kontrol et.')}
  }
  return {reset,read,get saved(){return saved},get dirty(){return !!saved||!!$('words').value}}
}
