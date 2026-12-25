const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {spawnSync}=require('node:child_process')

test('build rejects release numbers without exactly three final digits before writing',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dummy-version-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 fs.mkdirSync(path.join(dir,'src'))
 for(const value of ['0.32.2','0.32.02','0.32.0002']){
  fs.writeFileSync(path.join(dir,'src/version.txt'),value)
  const result=spawnSync(process.execPath,[require.resolve('../build.js')],{cwd:dir,encoding:'utf8'})
  assert.notEqual(result.status,0)
  assert.match(result.stderr,/three digits/)
  assert.equal(fs.existsSync(path.join(dir,'index.html')),false)
 }
})
