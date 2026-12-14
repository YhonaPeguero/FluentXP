const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
const { runInNewContext } = require('node:vm')

function setup(blocked=false) {
  const events = {}
  let now=0, id=0
  const frames = new Map()
  const view = {hidden:false,addEventListener(k,fn){events[k]=fn}}
  const state = {
    screen:'story',answering:false,popup:'',themeSource:'menu',
    player:{menuMusic:true,ambientLevel:52},
    document:view,window:view,events,blocked,
    $:()=>null,save(){},tr:s=>s,performance:{now:()=>now},
    requestAnimationFrame(fn){frames.set(++id,fn);return id},
    cancelAnimationFrame(n){frames.delete(n)},
    Audio:class {
      constructor(){this.paused=true;this.plays=0;state.track=this}
      play(){
        this.plays++
        if(state.blocked)return Promise.reject(new Error('Gesto requerido'))
        this.paused=false
        return Promise.resolve()
      }
      pause(){this.paused=true}
    },
    async settle(){
      await Promise.resolve()
      await Promise.resolve()
      now+=600
      for(const [key,fn] of [...frames]){frames.delete(key);fn(now)}
    }
  }
  const source=stripTypeScriptTypes(readFileSync(__dirname+'/music.ts','utf8'))
  state.theme=runInNewContext(source+'\ntheme',state)
  return state
}

test('La música solo acompaña el menú y vuelve en el mismo punto',async()=>{
  const s=setup()
  s.theme.sync()
  await s.settle()
  const clip=s.track
  assert.equal(clip.loop,true)
  assert.equal(clip.volume,.312)
  clip.currentTime=12.6
  for(const [screen,answering,popup] of [['story',true,''],['play',false,''],['win',false,''],['home',false,'book']]){
    Object.assign(s,{screen,answering,popup})
    s.theme.sync()
    s.theme.gesture()
    await s.settle()
    assert.equal(clip.paused,true)
    assert.equal(clip.volume,0)
  }
  s.popup=''
  s.theme.sync()
  await s.settle()
  assert.equal(s.track,clip)
  assert.equal(clip.currentTime,12.6)
  assert.equal(clip.paused,false)
})

test('Un bloqueo de autoplay se recupera con un toque y se respeta el silencio',async()=>{
  const s=setup(true)
  s.theme.sync()
  await s.settle()
  assert.equal(s.track.paused,true)
  s.blocked=false
  s.theme.gesture()
  await s.settle()
  assert.equal(s.track.paused,false)
  s.theme.toggle()
  await s.settle()
  s.theme.gesture()
  s.events.pageshow()
  await s.settle()
  assert.equal(s.track.paused,true)
  assert.equal(s.player.menuMusic,false)
})

test('Interrupción, prueba de voz y vuelta rápida desde el menú',async()=>{
  const s=setup()
  s.theme.sync()
  s.screen='play'
  s.theme.sync()
  await s.settle()
  assert.equal(s.track.paused,true)
  s.screen='home'
  s.theme.sync()
  await s.settle()
  s.events.pagehide()
  assert.equal(s.track.paused,true)
  s.events.pageshow()
  await s.settle()
  assert.equal(s.track.paused,false)
  s.theme.sample(true)
  await s.settle()
  assert.equal(s.track.paused,true)
  s.theme.sample(false)
  await s.settle()
  assert.equal(s.track.paused,false)
  s.document.hidden=true
  s.events.visibilitychange()
  assert.equal(s.track.paused,true)
})

test('El respaldo respeta la velocidad, se cancela y no sustituye el neerlandés',()=>{
  const source=stripTypeScriptTypes(readFileSync(__dirname+'/sound.ts','utf8'))
  let clip
  const fallback=runInNewContext(source+'\nwithClips',{
    document:{hidden:false},setTimeout(){},clearTimeout(){},
    Audio:class{
      constructor(){clip=this;this.duration=2.4}
      play(){this.onplaying();return Promise.resolve()}
      pause(){this.paused=true}
      removeAttribute(){}
    }
  })
  const provider=fallback({stop(){},speak(req,report){report('loading');report('unavailable')}},{hi:'data'})
  const states=[]
  const request={lang:'en',slow:true,volume:.64,text:'hi'}
  provider.speak(request,(status,duration)=>states.push([status,duration]))
  assert.deepEqual(states.at(-1),['playing',2400])
  assert.equal(clip.playbackRate,.75)
  assert.equal(clip.volume,.64)
  const late=clip.onended
  provider.stop()
  late()
  assert.equal(states.length,2)
  assert.equal(clip.paused,true)
  provider.speak({...request,lang:'nl'},s=>states.push(s))
  assert.equal(states.at(-1),'unavailable')
})
