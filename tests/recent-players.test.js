const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const day=86400000,now=200*day
function history(){
 const file=path.join(__dirname,'../src/recent-players.js')
 const storage=new Map()
 const localStorage={get length(){return storage.size},key:i=>[...storage.keys()][i],getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}
 const context=vm.createContext({localStorage,crypto:require('node:crypto').webcrypto})
 if(fs.existsSync(file))vm.runInContext(fs.readFileSync(file,'utf8'),context)
 const recent=vm.runInContext('typeof RecentPlayers==="undefined"?null:RecentPlayers',context)
 assert.ok(recent,'Completed online hands must be available in recent history')
 return {recent,storage}
}
test('repeated polls record public co-players once and aggregate dated hands per period',()=>{
 const {recent,storage}=history()
 const people=[{name:'A',kind:'human'},{name:'B',kind:'human',profile:{avatarId:'nok',status:'Hello',pastelColor:'#abcdef'}},{kind:'robot',name:'Robot'}]
 const receipts=[0,12,60,101].map((age,i)=>({round:i+1,playedAt:now-age*day,winners:[1],dark:i===0,net:[-5,7,-2],players:people.map((s,j)=>s.kind==='human'?{name:s.name,playerId:'identity'+j,...s.profile}:null)}))
 const room={id:'table',me:0,series:0,seats:people,game:{receipts,hand:['private-card']},recovery:'secret-key'}
 recent.record(room)
 recent.record(room)
 for(const [days,hands] of [[7,1],[30,2],[90,3],[0,4]]){
  const players=recent.list(days,now)
  assert.equal(players.length,1)
  const p=players[0]
  assert.deepEqual([p.label,p.avatarId,p.status,p.pastelColor,p.hands,p.wins,p.dark,p.points,p.lastPlayedAt],['B','nok','Hello','#abcdef',hands,hands,1,hands*7,now])
 }
 assert.doesNotMatch([...storage.values()].join(''),/private-card|secret-key|Robot/)
 const legacy={...room,id:'older',game:{receipts:[{round:1,winners:[1],net:[-1,1,0]}]}}
 recent.record(legacy)
 assert.equal(recent.list(7,now).length,1)
 assert.equal(recent.list(0,now).length,2)
})
test('invite selects only an available host seat suitable for this person',()=>{
 const {recent}=history(),p={label:'B',playerId:'publicB'}
 const seats=[{kind:'human',name:'A'},{kind:'reserved',name:'X'},{kind:'open',name:''},{kind:'reserved',name:'B'}]
 const room={me:0,locked:false,seats}
 assert.equal(recent.inviteSeat(room,p),3)
 assert.equal(recent.inviteSeat({...room,seats:seats.slice(0,3)},p),2)
 for(const unsafe of [null,{...room,me:1},{...room,locked:true},{...room,seats:seats.slice(0,2)},{...room,seats:[...seats,{kind:'human',name:'B'}]}])
  assert.equal(recent.inviteSeat(unsafe,p),-1)
})
