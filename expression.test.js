const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
const { runInNewContext } = require('node:vm')

function setup() {
  let frame, time = 0
  const canvas = {style:{},getContext:()=>({setTransform(){},clearRect(){}})}
  const state = {
    navigator:{hardwareConcurrency:8},player:{quality:0}, document:{hidden:false}, artIndex:0,
    $: id => id==='face' ? canvas : {clientWidth:1672,clientHeight:941},
    getComputedStyle:()=>({objectPosition:'73% 33%'}),
    matchMedia:()=>({matches:false}),
    createGameAudio(){}, deviceSpeech(){}, withClips(){}, clips:{},
    characterRig:()=>({
      layout(...args){state.layout=args},
      move(){}
    }),
    performance:{now:()=>time},
    requestAnimationFrame: fn => { frame = fn; return 1 },
    cancelAnimationFrame(){ frame = null },
    setTimeout(){}, clearTimeout(){},
    drawExpression(c,id,blink,jaw){state.pose = {id,blink,jaw}},
    advance(t){time = t; frame?.(time)}
  }
  const src = stripTypeScriptTypes(['articulation','expression'].map(name=>readFileSync(__dirname+'/'+name+'.ts','utf8')).join('\n'))
  const api = runInNewContext(src+'\n;({articulation,face})',state)
  return {...api,state,canvas}
}

test('La pausa separa frases y la velocidad lenta conserva las marcas',()=>{
  const {articulation} = setup()
  const normal = articulation('Go. Go!',false)
  const slow = articulation('Go. Go!',true)
  assert.equal(slow.rate,.75)
  assert.equal(slow.marks.get(4),normal.marks.get(4))
  assert.ok(normal.marks.get(4)>articulation('Go go',false).marks.get(3)+200)
})

test('El actor sigue la palabra, se detiene y respeta ahorro y movimiento reducido',()=>{
  const {state,face,canvas} = setup()
  face.layout()
  assert.deepEqual(state.layout,[true,672,0,1])
  face.say('Go. Go!')
  state.advance(144)
  assert.ok(state.pose.jaw>.5)
  face.boundary(4)
  state.advance(288)
  assert.ok(state.pose.jaw>.5)
  face.stop()
  state.advance(325)
  assert.equal(state.pose.jaw,0)
  for (const mode of ['eco','hidden','reduce']) {
    state.player.quality = mode==='eco'?1:0
    state.document.hidden = mode==='hidden'
    state.matchMedia = ()=>({matches:mode==='reduce'})
    state.pose = null
    face.layout()
    face.say('Hi')
    state.advance(500)
    assert.equal(state.pose,null)
  }
})

test('Los cierres de Alex y el redondeo preceden a la pausa',()=>{
  const {articulation} = setup()
  const line = articulation('I booked one room. Why did I pay twice?',false)
  const poses = (a,b) => Array.from({length:b-a},(_,i)=>line.sample(a+i))
  for (const [start,end] of [[2,9],[13,17],[29,33]]) {
    const frames = poses(line.marks.get(start),line.marks.get(end))
    assert.ok(frames.some(p=>p.seal>.98 && p.jaw<.02))
  }
  assert.ok(poses(line.marks.get(13),line.marks.get(17)).some(p=>p.round>.95))
  assert.equal(line.sample(line.marks.get(17)+120).jaw,0)
})

test('Los labios distinguen F y V y se mantienen estables al retroceder',()=>{
  const {articulation} = setup()
  for (const text of ['five','voor']) {
    const {sample,duration} = articulation(text,false)
    const first = sample(40)
    assert.ok(first.bite>.7)
    assert.equal(sample(duration).bite,0)
    assert.deepEqual(sample(40),first)
  }
})

test('La reacción se distingue del habla y se cancela al salir',()=>{
  const {state,face} = setup()
  state.drawExpression = (c,id,blink,jaw,round,emphasis)=>{state.pose={blink,jaw,emphasis}}
  face.layout()
  face.react(false)
  state.advance(360)
  assert.ok(state.pose.emphasis>.9)
  assert.equal(state.pose.jaw,0)
  face.stop()
  state.advance(400)
  assert.equal(state.pose.emphasis,0)
  face.react(true)
  state.advance(660)
  assert.ok(state.pose.blink>.9)
  assert.equal(state.pose.jaw,0)
})

test('Las capas se reutilizan al girar la pantalla y se liberan en reposo',()=>{
  const elements = {}
  let masks = 0, cycles = 0, prepare
  const state = {
    artIndex:0,
    Path2D:class {},
    $: id=>elements[id]??={
      style:{},
      getContext:()=>({
        clearRect(){},save(){},setTransform(){},fill(){},restore(){},drawImage(){masks++}
      }),
      animate(){cycles++;return {cancel(){cycles--}}}
    }
  }
  const src = stripTypeScriptTypes(readFileSync(__dirname+'/rig.ts','utf8'))
  const create = runInNewContext(src+'\ncharacterRig',state)
  const image = {complete:false,naturalWidth:1672,addEventListener(name,callback){prepare=callback}}
  const rig = create(image)
  rig.layout(true)
  assert.equal(masks,0)
  image.complete = true
  for(let id=0;id<5;id++){
    state.artIndex = id
    rig.layout(true)
    prepare()
    rig.layout(true,100,0,.5)
    assert.equal(masks,4*(id+1))
    assert.equal(cycles,2)
    assert.equal(elements.rig.hidden,false)
    assert.equal(elements.rig.style.transform,'translate(100px,0px) scale(0.5)')
  }
  rig.layout(false)
  prepare()
  assert.equal(cycles,0)
  assert.equal(elements.rig.hidden,true)
})
