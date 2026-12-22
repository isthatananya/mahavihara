const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8')
const uri=(p,mime)=>'data:'+mime+';base64,'+fs.readFileSync(p).toString('base64')
const pkgs=path.dirname(path.dirname(require.resolve('esbuild')))
const dep=path.resolve(pkgs,'..')
const hosted=process.argv[2]==='--site'
const root=hosted?path.resolve(process.argv[3]):null
if(hosted)fs.mkdirSync(root,{recursive:true})
const asset=(p,mime)=>{
 if(!hosted)return uri(p,mime)
 fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true})
 fs.copyFileSync(p,path.join(root,p))
 return p
}
let fonts="@font-face{font-family:'Folio TC';src:url("+asset("folio-tc.woff2","font/woff2")+") format('woff2');font-display:swap}", notices={'Noto Serif CJK':read('licenses/NotoSerifCJK.txt'),'Three.js':read(path.join(dep,'three/LICENSE'))}
for(const [key,alias,weights] of [['cinzel','Cinzel',[600]],['manrope','Manrope',[500,600,700,800]],['cormorant-garamond','Cormorant',[600]],['noto-serif-tibetan','Tibetan',[400]]]){
 const dir=path.join(dep,'@fontsource',key)
 notices[key]=read(path.join(dir,'LICENSE'))
 for(const w of weights)for(const sub of (key==='noto-serif-tibetan'?['tibetan']:['latin','latin-ext'])){
  let p=path.join(dir,'files',key+'-'+sub+'-'+w+'-normal.woff2')
  let range=sub==='latin-ext'?'unicode-range:U+0100-024F,U+0300-036F,U+1E00-1EFF;':sub==='tibetan'?'unicode-range:U+0F00-0FFF;':''
  fonts+='@font-face{font-family:'+alias+';font-style:normal;font-weight:'+w+';font-display:swap;src:url('+uri(p,'font/woff2')+') format("woff2");'+range+'}\n'
 }
}
const images={}
for(const f of fs.readdirSync('assets')){
 let key=({'2r.jpg':'recto','2v.jpg':'verso','fallback.jpg':'fallback'})[f]||'assets/'+f
 images[key]=asset('assets/'+f,f.endsWith('.jpg')?'image/jpeg':'image/webp')
}
for(const f of fs.readdirSync('scans'))images['scans/'+f]=asset('scans/'+f,'image/jpeg')
const data=JSON.parse(read('scripture.json'))
data.collection=JSON.parse(read('collection.json'))
data.headers=JSON.parse(read('cbeta-headers.json'))
data.glossary=JSON.parse(read('glossary.json'))
data.index=JSON.parse(read('leaf-index.json'))
data.research=JSON.parse(read('research.json'))
const js=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['main.js'],bundle:true,write:false,format:'iife',minify:true,charset:'utf8',target:'es2020',legalComments:'inline'}).outputFiles[0].text
const html=read('template.html').replace('/*STYLES*/',()=>fonts+['game','study','folio','play','clock','survey','brick','pothi','hand','mystery'].map(a=>read(a+'.css')).join('\n')).replace('__DATA__',()=>JSON.stringify({images,data,notices}).replace(/</g,'\\u003c')).replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script'))
const dest=hosted?path.join(root,'index.html'):path.resolve(process.argv[2]||'Nalanda-3D.html')
fs.writeFileSync(dest,html)
console.log('Built',dest,fs.statSync(dest).size,'bytes')
