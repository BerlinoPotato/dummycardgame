const {DatabaseSync}=require('node:sqlite')

// A write lock spans lookup, authorization, revision checks and commit.
// The loopback fixture scans its small room set by hashed capability.
function openStore(file=':memory:'){
 const db=new DatabaseSync(file,{timeout:5000})
 db.exec(`CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,state TEXT NOT NULL);
          CREATE TABLE IF NOT EXISTS scorebooks(id TEXT PRIMARY KEY,summary TEXT NOT NULL);
          CREATE TABLE IF NOT EXISTS limits(id INTEGER PRIMARY KEY,until INTEGER,n INTEGER)`)
 const write=db.prepare('INSERT OR REPLACE INTO rooms VALUES(?,?)')
 const read=db.prepare('SELECT state FROM rooms WHERE id=?')
 const find=field=>db.prepare(`SELECT state FROM rooms,json_each(state,'$.${field}')
   WHERE json_extract(value,?)=? LIMIT 1`)
 const seats=find('seats'),invites=find('invites')
 let closed=false
 return {
  transaction(fn){
   db.exec('BEGIN IMMEDIATE')
   try{
    const result=fn()
    db.exec('COMMIT')
    return result
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  retire(room){
   // Only financial summaries survive: no devices, recovery secrets, stock or replay.
   if(room.receipts?.length||room.archives?.length){
    const {archives,prices,receipts}=room
    const summary={archives,prices,receipts,totals:room.state?.totals,names:room.seats.map(s=>s.name)}
    db.prepare('INSERT INTO scorebooks VALUES(?,?)').run(room.id,JSON.stringify(summary))
   }
   db.prepare('DELETE FROM rooms WHERE id=?').run(room.id)
  },
  book(id){return JSON.parse(db.prepare('SELECT summary FROM scorebooks WHERE id=?').get(id)?.summary??'null')},
  save(room){write.run(room.id,JSON.stringify(room))},
  load(id){return JSON.parse(read.get(id)?.state??'null')},
  ids(){return db.prepare('SELECT id FROM rooms').all().map(row=>row.id)},
  device(hash){return JSON.parse(seats.get('$.device',hash)?.state??'null')},
  invite(field,hash){return JSON.parse(invites.get('$.'+field,hash)?.state??'null')},
  limited(now){
   return !!db.prepare('SELECT 1 FROM limits WHERE until>? AND n>=5').get(now)
  },
  miss(now){
   db.prepare('DELETE FROM limits WHERE until<=?').run(now)
   db.prepare('INSERT INTO limits VALUES(1,?,1) ON CONFLICT DO UPDATE SET n=n+1').run(now+60000)
  },
  close(){if(!closed)db.close();closed=true}
 }
}
class RoomError extends Error {}
module.exports={openStore,RoomError}
