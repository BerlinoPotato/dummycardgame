const {randomBytes,randomInt,randomUUID,createHash}=require('node:crypto')
const {scoring}=require('../src/rules')
const {openStore,RoomError}=require('./store')
const {canCancelOpening}=require('./game')

const secret=()=>randomBytes(32).toString('base64url')
const digest=s=>createHash('sha256').update(s).digest('hex')
const digits=n=>String(randomInt(10**n)).padStart(n,'0')
function check(ok,reason='invalid'){if(!ok)throw new RoomError(reason)}
function label(value){
 check(typeof value==='string'&&value.trim()&&value.length<=32&&!/[\x00-\x1f\x7f]/.test(value),'name')
 return value.trim().normalize()
}
function unique(room){
 const names=room.seats.filter(s=>s.name).map(s=>s.name.toLowerCase())
 check(names.length===new Set(names).size,'name')
}
function reset(room){
 for(const s of room.seats)s.ready=s.kind==='robot'
}
function vacancy(kind,i,name){
 check(['open','robot','reserved'].includes(kind))
 return {kind,name:kind==='reserved'?label(name):kind==='robot'?'Robot '+(i+1):'',ready:kind==='robot'}
}
function create(cmd){
 const {count,robots}=cmd
 check([3,4].includes(count)&&Number.isInteger(robots)&&robots>=0&&robots<count)
 return {id:randomUUID(),title:label(cmd.title),version:0,auto:false,locked:false,invites:[],
  pointsPay:true,randomSeats:true,prices:scoring.sharedDefaults,
  seats:Array.from({length:count},(_,i)=>vacancy(i>=count-robots?'robot':'open',i))}
}
function claim(room,i,name,now,profile){
 const device=secret(),recovery=i?secret():undefined
 if(profile!==undefined){
  check(profile&&['bee','pim','nok','bank'].includes(profile.avatarId))
  check(typeof profile.status==='string'&&profile.status.length<=32)
  check(/^#[a-f0-9]{6}$/i.test(profile.pastelColor))
  room.seats[i].profile={avatarId:profile.avatarId,status:profile.status,pastelColor:profile.pastelColor}
  if(!room.seats[i].playerId&&typeof profile.playerId==='string'&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(profile.playerId)&&!room.seats.some(s=>s.playerId===profile.playerId)){
   room.seats[i].playerId=profile.playerId
  }
 }
 Object.assign(room.seats[i],{name:label(name),kind:'human',device:digest(device),
  recovery:recovery&&digest(recovery),seen:now,onScreen:true})
 unique(room)
 if(!room.locked)reset(room)
 return {device,recovery}
}
function issue(room,i,now){
 const s=room.seats[i]
 check(s.kind!=='robot')
 if(s.kind==='human'&&!room.locked){
  room.seats[i]=vacancy('reserved',i,s.name)
  reset(room)
 }
 const seat=s.kind==='open'?null:i
 const token=secret(),code=digits(6),pin=digits(4),expires=now+15*60000
 room.invites=room.invites.filter(a=>a.seat!==seat&&a.expires>now)
 room.invites.push({seat,expires,token:digest(token),manual:digest(code+pin)})
 return {seat,expires,token,code,pin}
}
function edit(room,me,cmd,now){
 check(cmd.version===room.version,'stale')
 if(cmd.type==='ready'){
  check(typeof cmd.ready==='boolean'&&(!room.locked||room.awaitingReady===true))
  room.seats[me].ready=cmd.ready
  return
 }
 check(me===0,'forbidden')
 check(!room.locked||cmd.type==='invite','locked')
 if(cmd.type==='settings'){
  if(cmd.randomSeats!==undefined){
   check(typeof cmd.randomSeats==='boolean')
   room.randomSeats=cmd.randomSeats
  }
  if(cmd.auto!==undefined){
   check(typeof cmd.auto==='boolean')
   room.auto=cmd.auto
  }
  if(cmd.prices!==undefined){
   check(scoring.valid(cmd.prices)&&scoring.isShared(cmd.prices)===scoring.isShared(room.prices)&&
    (scoring.isShared(cmd.prices)||room.seats.length===4||scoring.isWinOnly(cmd.prices)))
   room.prices=cmd.prices
  }
 }else{
  const i=cmd.seat
  check(Number.isInteger(i)&&i>0&&i<room.seats.length)
  if(cmd.type==='invite')return issue(room,i,now)
  check(cmd.type==='seat')
  room.seats[i]=vacancy(cmd.kind,i,cmd.name)
  unique(room)
  room.invites=room.invites.filter(a=>a.seat!==i&&a.seat!==null)
 }
 reset(room)
}

function openRooms({file,key,game=require('./game')}={}){
 check(typeof key==='string'&&key.length)
 const store=openStore(file)
 function project(room,me,now){
  const {id,title,version,auto,locked,prices}=room
  const seats=room.seats.map(({kind,name,ready,profile})=>({kind,name,ready,...(me!==null&&profile?{profile:{...profile}}:{})}))
  const view={id,title,version,auto,locked,prices,seats,me,series:room.series||0,randomSeats:room.randomSeats===true,awaitingReady:!!room.awaitingReady}
  if(me===null)return view
  view.presence=room.seats.map(s=>{
   if(s.kind==='robot')return 'bot'
   if(s.kind!=='human')return 'open'
   return s.onScreen===false||now-s.seen>=5000?'offScreen':'onScreen'
  })
  if(room.opening)view.opening={cards:[...room.opening.cards],first:room.opening.first,
   canCancel:me===0&&canCancelOpening(room,now)}
  if(game)view.game=game.viewFor(room,me,now)
  return view
 }
 function checkLeave(cmd,leaving){
  if(!leaving)return
  check(!leaving.hosting,'hosting')
  check(cmd.leave===leaving.id,'switch')
 }
 function redeem(cmd,now,leaving){
  const manual=cmd.token===undefined
  if(manual)check(!store.limited(now),'limit')
  const field=manual?'manual':'token'
  const valid=manual?typeof cmd.code==='string'&&/^\d{6}$/.test(cmd.code)&&typeof cmd.pin==='string'&&/^\d{4}$/.test(cmd.pin):typeof cmd.token==='string'
  const hash=valid&&digest(manual?cmd.code+cmd.pin:cmd.token)
  const room=hash&&store.invite(field,hash)
  const badge=room&&room.invites.find(a=>a[field]===hash&&a.expires>now)
  if(!badge){
   if(manual)store.miss(now)
   return {error:'invite'} // commit the failed-attempt counter
  }
  check(room.id!==leaving?.id,'forbidden')
  if(cmd.type==='preview')return {room:project(room,null,now),seat:badge.seat,leaving}
  checkLeave(cmd,leaving)
  const i=cmd.seat??badge.seat
  check(Number.isInteger(i)&&i>0&&i<room.seats.length,'invite')
  const s=room.seats[i]
  check(badge.seat===null?s.kind==='open':i===badge.seat,'invite')
  if(room.locked)check(typeof cmd.recovery==='string'&&digest(cmd.recovery)===s.recovery,'invite')
  const access=claim(room,i,s.name||cmd.name,now,cmd.profile)
  if(badge.seat!==null||!room.seats.some(s=>s.kind==='open'))
   room.invites=room.invites.filter(a=>a!==badge)
  room.version++
  store.save(room)
  return {...access,room:project(room,i,now)}
 }
 function execute(session,cmd,now){
  check(cmd&&typeof cmd.type==='string')
  if(cmd.type==='admin'){
   check(cmd.key===key,'forbidden')
   return {admin:true,adminCookie:key}
  }
  const admin=session.admin===key
  const hash=session.device&&digest(session.device)
  const room=hash&&store.device(hash)
  const leaving=room&&{id:room.id,title:room.title,hosting:room.seats[0].device===hash&&room.locked&&!room.awaitingReady}
  if(cmd.type==='create'){
   check(admin,'forbidden')
   checkLeave(cmd,leaving)
   if(room&&room.seats[0].device===hash)store.retire(room)
   const roomNext=create(cmd),access=claim(roomNext,0,cmd.name,now,cmd.profile)
   store.save(roomNext)
   return {admin,...access,room:project(roomNext,0,now)}
  }
  if(['preview','join'].includes(cmd.type)){
   const reply=redeem(cmd,now,leaving)
   if(cmd.type==='join'&&!reply.error&&room&&room.seats[0].device===hash)store.retire(room)
   return {admin,...reply}
  }
  if(!room&&cmd.type==='poll')return {admin,room:null}
  check(room&&session.device,'forbidden')
  const me=room.seats.findIndex(s=>s.device===hash)
  check(me>=0,'forbidden')
  const seat=room.seats[me]
  if(cmd.type==='poll'&&cmd.onScreen!==undefined){
   check(typeof cmd.onScreen==='boolean')
   if(cmd.onScreen===false&&seat.onScreen!==false)seat.hiddenSince=now
   seat.onScreen=cmd.onScreen
  }
  seat.seen=now
  const reply={admin}
  if(cmd.type!=='poll'){
   check(cmd.room===room.id,'stale')
   if(cmd.type==='game'&&game)reply.result=game.applyCommand(room,me,cmd,now)
   else{
    reply.invite=edit(room,me,cmd,now)
    room.version++
   }
  }
  store.save(room)
  return {...reply,room:project(room,me,now)}
 }
 return {
  dispatch(session,cmd,now=Date.now()){
   if(cmd?.type==='capabilities')return {playTogether:true}
   const reply=store.transaction(()=>execute(session,cmd,now))
   check(!reply.error,reply.error)
   return reply
  },
  tick(now=Date.now()){
   if(game)for(const id of store.ids()){
    try{
     store.transaction(()=>{
      const room=store.load(id)
      if(!room) return
      // Never expire a live deal, including a paused room or pending pair.
      if((!room.locked||room.awaitingReady)&&!room.invites.some(x=>x.expires>now)&&
       !room.seats.some(s=>s.kind==='human'&&now-s.seen<15*60000))store.retire(room)
      else if(game.tick(room,now))store.save(room)
     })
    }catch{
     // The transaction has unwound. Retry next tick without exposing game data.
     console.error('Room tick failed')
    }
   }
  },
  close:store.close
 }
}
module.exports={openRooms,RoomError}
