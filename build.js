const fs=require('node:fs')
const read=name=>fs.readFileSync('src/'+name,'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
const version=read('version.txt').trim()
if(!/^\d+\.\d+\.\d{3}$/.test(version))throw Error('Version must end with exactly three digits, e.g. 0.32.002')
const path=require('node:path')
const mediaTypes={'.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'}
const art={}
for(const entry of fs.readdirSync('assets',{recursive:true}).sort()){
 const mime=mediaTypes[path.extname(entry)]
 if(!mime)continue
 const file='assets/'+entry.replaceAll('\\','/')
 const bytes=mime==='image/svg+xml'?Buffer.from(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')):fs.readFileSync(file)
 art[file]='data:'+mime+';base64,'+bytes.toString('base64')+'#'+file
}
const modules=['scoring','rules','replay','session','bots','deck','features','guide','receipts','bills','finish','mobile','recent-players','online','lobby','hand','app','interface','v2-settings','v2-results','v2-club','v2-home']
const js=['const clubArt='+JSON.stringify(art),fs.readFileSync('assets/cards/cartoon-decks.reference.js','utf8').replaceAll('\r\n','\n'),...modules.map(name=>read(name+'.js'))].join('\n;\n')
const favicon=fs.readFileSync('icons/icon-32.png','base64')
const css=read('table.css').replace('LOGO_HERE',fs.readFileSync('icons/icon-512.png','base64'))
const style=[css,...['v2-home','v2-table','v2-results','v2-room'].map(name=>read(name+'.css'))].join('\n').replace(/url\((['"]?)(?:\.\.\/|\.\/)?(assets\/[\w./-]+)\1\)/g,(value,quote,file)=>{
 if(!art[file])throw Error('Missing artwork '+file)
 return 'url("'+art[file]+'")'
})
const html=read('table.html').replace('FAVICON_HERE',favicon).replace('CSS_HERE',()=>style).replace('JS_HERE',()=>js).replaceAll('VERSION_HERE',version)
const assets=['manifest.webmanifest',...[16,32,48,180,192,512].map(n=>'icons/icon-'+n+'.png')]
const worker=read('worker.js').replace('ASSETS_HERE',JSON.stringify(assets))
const hash=require('node:crypto').createHash('sha256').update(html).update(worker)
for(const path of assets)hash.update(fs.readFileSync(path))
fs.writeFileSync('index.html',html)
fs.writeFileSync('sw.js',worker.replace('BUILD_ID',hash.digest('hex').slice(0,14)))
