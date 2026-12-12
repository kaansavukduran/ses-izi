// Hash all bytes in bounded blocks. The project never contains paths or audio.
export async function identify(file,progress){
  const chunk=4*1024*1024
  const hashes=new Uint8Array(32*Math.ceil(file.size/chunk))
  for(let pos=0;pos<file.size;pos+=chunk){
    const data=await file.slice(pos,pos+chunk).arrayBuffer()
    hashes.set(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),32*pos/chunk)
    progress(Math.min(file.size,pos+chunk),file.size)
  }
  const fingerprint=new Uint8Array(await crypto.subtle.digest('SHA-256',hashes))
  return Array.from(fingerprint,b=>b.toString(16).padStart(2,'0')).join('')
}

export function validate(input,identity,report){
  if(input?.format!=='sesizi' || input.version!==1 || !Array.isArray(input.marks) ||
     !Array.isArray(input.notes))throw Error('invalid')
  if(input.transcript!=null && typeof input.transcript!=='string')throw Error('invalid')
  if(input.identity!==identity)throw Error('mismatch')
  const valid=t=>Number.isSafeInteger(t) && report.byStart.has(t)
  if(!valid(input.start) || !input.marks.every(valid) ||
    !input.notes.every(a=>Array.isArray(a) && a.length===2 && valid(a[0]) &&
      typeof a[1]==='string' && a[1].length<=2000))throw Error('invalid')
  if(new Set(input.marks).size!==input.marks.length || new Map(input.notes).size!==input.notes.length)throw Error('invalid')
  return input
}

export function textCell(text){
  // User-entered notes must remain text when opened in a spreadsheet.
  const safe=/^\s*[=+@-]/.test(text)?"'"+text:text
  return '"'+safe.replaceAll('"','""')+'"'
}
