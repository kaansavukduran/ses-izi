import {build} from 'esbuild'
import {readFileSync as read,readdirSync,writeFileSync as write,mkdirSync} from 'node:fs'
const load=f=>read(f,'utf8')
let html=load('app.html')
function replace(token,s){html=html.replace(token,()=>s)}
const fonts=['latin-ext','latin'].map(key=>{
 const data=read('node_modules/@fontsource-variable/manrope/files/manrope-'+key+'-wght-normal.woff2').toString('base64')
 return '@font-face{font-family:Manrope;font-weight:200 800;src:url(data:font/woff2;base64,'+data+') format("woff2");'+(key==='latin-ext'?'unicode-range:U+0100-024F;':'unicode-range:U+0000-00FF,U+2000-206F;')+'}'
})
for(const key of ['latin-ext','latin']){
 const data=read('node_modules/@fontsource/ubuntu-mono/files/ubuntu-mono-'+key+'-400-normal.woff2').toString('base64')
 fonts.push('@font-face{font-family:UbuntuMono;src:url(data:font/woff2;base64,'+data+') format("woff2");'+(key==='latin-ext'?'unicode-range:U+0100-024F;':'unicode-range:U+0000-00FF,U+2000-206F;')+'}')
}
replace('/*fonts*/',fonts.join('')+load('style.css'))
replace('/*sample*/',read('assets/sample.webm').toString('base64'))
replace('<!--logo-->',load('logo.svg'))
let notice='<p>Mediabunny 1.66.7 · MPL 2.0 · Kaynak kodu (değiştirilmedi) https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.7.tgz</p>'
for(const f of readdirSync('licenses'))notice+='<details><summary>'+f.slice(0,-4)+'</summary><pre>'+load('licenses/'+f).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></details>'
replace('<!--licenses-->',notice)
for(const name of ['main','worker']){
 const code=(await build({entryPoints:[name+'.js'],bundle:true,write:false,target:'chrome110',minify:true,charset:'utf8'})).outputFiles[0].text
 replace('/*'+name+'*/',code.replace(/<\/script/gi,'<\\/script'))
}
mkdirSync('dist',{recursive:true})
write('dist/SesIzi.html',html)
