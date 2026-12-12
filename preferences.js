import en from './en.json'
const el=id=>document.getElementById(id)
const root=document.documentElement
export const isEnglish=()=>root.lang==='en'
export const t=key=>isEnglish() && Object.hasOwn(en,key)?en[key]:key
export const percent=n=>isEnglish()?n+'%':'%'+n
const key='sesizi.preferences.v1'

export function settings(refresh){
  const labels=[]
  // Capture only the original template. Never translate user notes or filenames.
  const walker=document.createTreeWalker(document,NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
    const node=walker.currentNode
    if(node.parentElement?.closest('style,script,pre'))continue
    const original=node.data,source=original.trim()
    if(Object.hasOwn(en,source))labels.push(()=>node.data=original.replace(source,t(source)))
  }
  for(const attr of ['aria-label','title','placeholder']){
    for(const node of document.querySelectorAll('['+attr+']')){
      const source=node.getAttribute(attr)
      labels.push(()=>node.setAttribute(attr,t(source)))
    }
  }
  let prefs={}
  try{prefs=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
  el('language').value=['tr','en'].includes(prefs.language)?prefs.language:navigator.language.startsWith('en')?'en':'tr'
  el('theme').value=prefs.theme==='contrast'?'contrast':'dark'
  el('size').value=Number(prefs.size)||100
  function apply(save){
    const language=el('language').value,theme=el('theme').value,size=Number(el('size').value)
    const changed=root.lang!==language
    root.lang=language
    root.dataset.theme=theme
    root.classList.toggle('large',size>120)
    root.style.fontSize=size+'%'
    if(changed)for(const translate of labels)translate()
    el('sizeValue').textContent=percent(size)
    el('size').setAttribute('aria-valuetext',percent(size))
    if(save){
      try{localStorage.setItem(key,JSON.stringify({language,theme,size}))}
      catch{el('persist').textContent=t('Ayarlar yalnızca bu oturumda geçerli.')}
      refresh(changed)
    }
  }
  el('openSettings').onclick=()=>el('settings').showModal()
  for(const id of ['language','theme','size'])el(id).oninput=()=>apply(true)
  el('normalSize').onclick=()=>{el('size').value=100;apply(true)}
  apply(false)
}
