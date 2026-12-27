const RecentPlayers=(()=>{
 const prefix='dummy.v2.together.completed.'
 const portraits=['bee','pim','nok','bank']
 function publicId(){
  const key='dummy.v2.together.publicId'
  try{
   const saved=localStorage.getItem(key)
   if(/^[0-9a-f-]{36}$/i.test(saved))return saved
   const id=crypto.randomUUID()
   localStorage.setItem(key,id)
   return id
  }catch{return undefined}
 }
 function record(room){
  if(!Number.isInteger(room?.me)||!room.game?.receipts?.length)return
  for(const receipt of room.game.receipts){
   const roundId=[room.id,room.series||0,receipt.round].join('.')
   const key=prefix+roundId+'.'+room.me
   try{
    if(localStorage.getItem(key)!==null)continue
    const peers=[]
    room.seats.forEach((seat,i)=>{
     if(i===room.me)return
     const player=receipt.players?receipt.players[i]:seat.kind==='human'?{name:seat.name,...seat.profile}:null
     if(!player||!Number.isFinite(receipt.net?.[i]))return
     const won=receipt.winners.includes(i)
     peers.push({playerId:player.playerId||room.id+'.'+i,label:player.name,
      avatarId:portraits.includes(player.avatarId)?player.avatarId:portraits[i],
      pastelColor:/^#[a-f0-9]{6}$/i.test(player.pastelColor)?player.pastelColor:'',
      status:typeof player.status==='string'?player.status.slice(0,32):'',
      won,darkWin:won&&!!receipt.dark,netPoints:receipt.net[i]})
    })
    localStorage.setItem(key,JSON.stringify({roundId,playedAt:Number.isFinite(receipt.playedAt)?receipt.playedAt:null,peers}))
   }catch{return}
  }
 }
 function list(days,now=Date.now()){
  const players=new Map(),seen=new Set()
  try{for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(!key?.startsWith(prefix))continue
   let entry
   try{entry=JSON.parse(localStorage.getItem(key))}catch{continue}
   if(!Array.isArray(entry?.peers)||days&&(entry.playedAt===null||entry.playedAt<now-days*86400000))continue
   for(const peer of entry.peers){
    if(!peer||typeof peer.label!=='string'||!Number.isFinite(peer.netPoints))continue
    const id=entry.roundId+':'+peer.playerId
    if(seen.has(id))continue
    seen.add(id)
    const p=players.get(peer.playerId)||{playerId:peer.playerId,hands:0,wins:0,dark:0,points:0,lastPlayedAt:null}
    if(p.lastPlayedAt===null||entry.playedAt!==null&&entry.playedAt>=p.lastPlayedAt){
     Object.assign(p,{label:peer.label,avatarId:peer.avatarId,pastelColor:peer.pastelColor,status:peer.status,lastPlayedAt:entry.playedAt})
    }
    p.hands++;p.wins+=Number(peer.won);p.dark+=Number(peer.darkWin);p.points+=peer.netPoints
    players.set(peer.playerId,p)
   }
  }}catch{}
  return [...players.values()]
 }
 function inviteSeat(room,person){
  if(room?.me!==0||room.locked||room.opening)return -1
  const matches=s=>s.name?.toLowerCase()===person.label.toLowerCase()
  if(room.seats.some(s=>s.kind==='human'&&matches(s)))return -1
  const reserved=room.seats.findIndex((s,i)=>i>0&&s.kind==='reserved'&&matches(s))
  return reserved>=0?reserved:room.seats.findIndex((s,i)=>i>0&&s.kind==='open')
 }
 return {publicId,record,list,inviteSeat}
})()
