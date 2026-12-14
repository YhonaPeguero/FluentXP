const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
const { runInNewContext } = require('node:vm')

const source = [...require('./content.cjs'),'adaptive','storage'].map(file =>
  stripTypeScriptTypes(readFileSync(__dirname+'/'+file+'.ts','utf8'))
).join('\n')

function tab(store = {raw:null}) {
  const notices = []
  return runInNewContext(source + '\n;({player,restore,save,notices,canSave:()=>localOK})',{
    localStorage:{
      getItem(){return store.raw},
      setItem(key,value){
        if(store.full) throw Error('Sin espacio')
        store.raw = value
      }
    },
    tr:es=>es, toast:msg=>notices.push(msg), notices
  })
}

test('Una pestaña desactualizada conserva el avance ajeno y pide recargar',()=>{
  const store = {raw:null}
  const a = tab(store)
  const b = tab(store)
  a.player.xp = 60
  a.save()
  b.player.xp = 10
  b.save()
  assert.equal(b.canSave(),false)
  assert.match(b.notices[0],/Recarga/)
  assert.equal(tab(store).player.xp,60)
  store.raw = null
  a.save()
  assert.equal(store.raw,null)
})

test('Un fallo de cuota avisa y permite reintentar si el perfil sigue intacto',()=>{
  const store = {raw:null,full:true}
  const a = tab(store)
  a.player.xp = 30
  a.save()
  assert.equal(a.canSave(),false)
  assert.match(a.notices[0],/sesión/)
  store.full = false
  a.save()
  assert.equal(a.canSave(),true)
  assert.equal(tab(store).player.xp,30)
})

test('El volumen acepta silencio, conserva los límites y migra perfiles antiguos',()=>{
  const {restore} = tab()
  for(const v of [undefined,null,-1,101,1.4,'82']){
    const p = restore(JSON.stringify({fxLevel:v,ambientLevel:v,voiceLevel:v}))
    assert.deepEqual([p.fxLevel,p.ambientLevel,p.voiceLevel],[72,52,100])
  }
  const p = restore(JSON.stringify({fxLevel:0,ambientLevel:100,voiceLevel:15}))
  assert.deepEqual([p.fxLevel,p.ambientLevel,p.voiceLevel],[0,100,15])
})

test('Una tarjeta sin intentos solo puede conservar la visita al cuaderno',()=>{
  const {restore} = tab()
  const p = restore(JSON.stringify({cards:{logs:{free:3,retained:1,seen:4567,checks:[3,3,3]}}}))
  assert.equal(p.cards.logs.seen,4567)
  assert.equal(p.cards.logs.retained,0)
  assert.equal(p.cards.logs.free,0)
  assert.deepEqual([...p.cards.logs.checks],[0,0,0])
})

test('Al recargar se conserva el control pendiente y los perfiles previos usan la última práctica',()=>{
  const {restore} = tab()
  const logs = {tries:2,first:100,last:200,due:300,s:1,grade:3}
  const load = (anchor,assistedReviews)=>restore(JSON.stringify({
    cards:{logs:{...logs,anchor}},assistedReviews
  }))
  const p = load(100,2)
  assert.equal(p.cards.logs.anchor,100)
  assert.equal(p.assistedReviews,2)
  for(const invalid of [undefined,-1,90,201,4.5,'100']){
    const old = load(invalid,invalid)
    assert.equal(old.cards.logs.anchor,200)
    assert.equal(old.assistedReviews,0)
  }
})
