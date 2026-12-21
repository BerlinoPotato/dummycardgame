const http=require('node:http'),path=require('node:path'),fs=require('node:fs')
const {randomBytes}=require('node:crypto')
const {openRooms,RoomError}=require('./rooms')

const files=new Map([
 ['/index.html','text/html; charset=utf-8'],['/sw.js','text/javascript'],
 ['/manifest.webmanifest','application/manifest+json'],['/src/vendor/qrcode.mjs','text/javascript'],
 ['/dummy_icon.png','image/png'],...[16,32,48,180,192,512].map(n=>['/icons/icon-'+n+'.png','image/png'])
])
async function command(req){
 if(req.headers['content-type']?.split(';')[0]!=='application/json')throw new RoomError('invalid')
 let size=0,data=[]
 for await(const chunk of req){
  size+=chunk.length
  if(size>16384)throw new RoomError('invalid')
  data.push(chunk)
 }
 try{return JSON.parse(Buffer.concat(data).toString())}catch{throw new RoomError('invalid')}
}
function listen(service,port=8787){
 const server=http.createServer(async(req,res)=>{
  const host='127.0.0.1:'+server.address().port
  const json=(status,data)=>res.writeHead(status,{'Content-Type':'application/json'}).end(JSON.stringify(data))
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('X-Content-Type-Options','nosniff')
  if(req.headers.host!==host)return json(403,{error:'origin'})
  const url=req.url==='/'?'/index.html':req.url
  if(req.method==='GET'&&files.has(url)){
   return fs.readFile(path.join(__dirname,'..',url),(err,data)=>{
    if(err)return json(404,{error:'missing'})
    res.writeHead(200,{'Content-Type':files.get(url)}).end(data)
   })
  }
  if(req.method!=='POST'||url!=='/api')return json(404,{error:'missing'})
  if(req.headers.origin!=='http://'+host)return json(403,{error:'origin'})
  try{
   const cookies=Object.fromEntries((req.headers.cookie||'').split(/;\s*/).map(pair=>pair.split('=')))
   const {adminCookie,device,...reply}=service.dispatch({admin:cookies.dummyAdmin,device:cookies.dummySeat},await command(req))
   const flags='; Path=/api; HttpOnly; SameSite=Strict'
   if(adminCookie)res.setHeader('Set-Cookie','dummyAdmin='+adminCookie+flags)
   if(device)res.setHeader('Set-Cookie','dummySeat='+device+flags)
   json(200,reply)
  }catch(e){
   if(!(e instanceof RoomError))return json(500,{error:'internal'})
   const status={forbidden:403,limit:429,stale:409}[e.message]||400
   json(status,{error:e.message})
  }
 })
 return new Promise((resolve,reject)=>{
  server.once('error',reject)
  server.listen(port,'127.0.0.1',()=>{
   const timer=setInterval(()=>{
    try{service.tick()}catch{console.error('Service tick failed')}
   },500)
   server.once('close',()=>clearInterval(timer))
   resolve(server)
  })
 })
}
if(require.main===module){
 const dir=path.join(process.env.LOCALAPPDATA||require('node:os').homedir(),'.dummy-local')
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const key=randomBytes(32).toString('base64url')
 const rooms=openRooms({key,file:path.join(dir,'rooms.sqlite')})
 listen(rooms,Number(process.argv[2]||8787)).then(server=>{
  fs.writeFileSync(path.join(dir,'host-key.txt'),key,{mode:0o600})
  console.log('Local fixture http://127.0.0.1:'+server.address().port)
 })
}
module.exports={listen}
