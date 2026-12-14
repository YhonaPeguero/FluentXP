const assert = require('node:assert/strict')
const { stripTypeScriptTypes } = require('node:module')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')
const source = stripTypeScriptTypes(readFileSync(__dirname+'/sound.ts','utf8'))
const events = {}
const scope = {
  hidden: false,
  addEventListener(name, fn) {events[name] = fn}
}
const timers = new Map()
let id = 0
function tick() {
  for (const [key,fn] of [...timers]) {
    timers.delete(key)
    fn()
  }
}
let voices = []
const utterances = []
const waitForVoice = new Set()
scope.speechSynthesis = {
  getVoices: () => voices,
  addEventListener(name,fn) {
    if (name==='voiceschanged') waitForVoice.add(fn)
  },
  removeEventListener(name,fn) {
    if (name==='voiceschanged') waitForVoice.delete(fn)
  },
  speak: u => utterances.push(u),
  cancel: () => {}
}
class Curve {
  setValueAtTime(value) {this.value = value}
  setTargetAtTime(value) {this.value = value}
  exponentialRampToValueAtTime(value) {this.value = value}
}
let count = 0, resumed = 0, closed = 0
let context
let failOscillator = false
const nodes = []
const gains = []
const chain = {connect(node) {return node}}
class AudioMock {
  constructor() {
    context = this
    this.currentTime = 0
    this.state = 'running'
    this.destination = {}
    count++
  }
  close() {
    closed++
    this.state = 'closed'
    return Promise.resolve()
  }
  resume() {
    resumed++
    this.state = 'running'
    return Promise.resolve()
  }
  createOscillator() {
    if (failOscillator) throw Error('Web Audio bloqueado')
    const node = { ...chain, frequency:new Curve(), start(){}, stop(){this.stopped=true} }
    nodes.push(node)
    return node
  }
  createGain() {
    const node = {...chain,gain:new Curve()}
    gains.push(node)
    return node
  }
}
const movement = []
const actor = {
  say: (text,slow) => movement.push([text,slow]),
  boundary: index => movement.push(index),
  stop: () => movement.push('stop')
}
const audio = vm.runInNewContext(source+'\ncreateGameAudio(deviceSpeech(), () => actor)', {
  actor,
  window: scope, document: scope, AudioContext: AudioMock,
  setTimeout(fn) {timers.set(++id,fn);return id},
  clearTimeout(id) {timers.delete(id)},
  SpeechSynthesisUtterance: class {constructor(text){this.text = text}}
})
const history = []
const say = (lang='en',art=0,slow=false) => audio.speak('Hello',lang,art,slow,s=>history.push(s))
voices = [{name:'Premium English',lang:'en-US',localService:false}]
say()
for (let i=0;i<10;i++) tick()
assert.deepEqual(history,['loading','unavailable'])
assert.equal(utterances.length,0)
assert.equal(waitForVoice.size,0)
say()
assert.equal(waitForVoice.size,1)
const oldRequest = [...waitForVoice][0]
audio.stop()
assert.equal(waitForVoice.size,0)
assert.equal(timers.size,0)
say()
tick()
voices.push({name:'David',lang:'en-US',localService:true},{name:'Zira',lang:'en_US',localService:true})
oldRequest()
assert.equal(utterances.length,0)
const ready = [...waitForVoice][0]
ready()
ready()
assert.equal(waitForVoice.size,0)
assert.equal(timers.size,1)
assert.equal(utterances.length,1)
const first = utterances[0]
assert.equal(first.voice.name,'Zira')
assert.equal(first.rate,1)
first.onstart()
assert.deepEqual(movement.at(-1),['Hello',false])
first.onboundary({name:'word',charIndex:0})
assert.equal(movement.at(-1),0)
first.onend()
assert.equal(movement.at(-1),'stop')
assert.equal(history.at(-1),'ended')
assert.equal(timers.size,0)
say('en',1,true)
const second = utterances.at(-1)
assert.equal(second.rate,0.75)
assert.equal(second.voice.name,'David')
const late = second.onend
second.onstart()
assert.deepEqual(movement.at(-1),['Hello',true])
const stale = second.onboundary
audio.stop()
stale({name:'word',charIndex:4})
assert.equal(movement.at(-1),'stop')
late()
assert.equal(history.at(-1),'playing')
assert.equal(timers.size,0)
voices.push({name:'Frank',lang:'nl-NL',localService:true})
say('nl',4)
assert.equal(utterances.at(-1).voice.name,'Frank')
tick()
assert.equal(history.at(-1),'unavailable')
say()
utterances.at(-1).onstart()
tick()
assert.equal(history.at(-1),'unavailable')
say()
utterances.at(-1).onerror()
assert.equal(history.at(-1),'unavailable')
audio.set(false)
audio.unlock()
audio.fx('rank')
assert.equal(count,0)
audio.set(true)
audio.unlock()
audio.unlock()
assert.equal(count,1)
const originalFx = gains[0].gain.value
say()
assert(gains[0].gain.value < originalFx)
utterances.at(-1).onstart()
utterances.at(-1).onend()
assert.equal(gains[0].gain.value,originalFx)
say()
scope.hidden = true
events.visibilitychange()
assert.equal(history.at(-1),'unavailable')
assert.equal(gains[0].gain.value,0)
audio.fx('win')
assert.equal(nodes.length,0)
scope.hidden=false
events.visibilitychange()
audio.fx('win')
assert.equal(nodes.length,5)
assert(nodes.every(n=>n.stopped))
audio.volume(-5,0.4)
assert.equal(gains[0].gain.value,0)
say()
assert.equal(utterances.at(-1).volume,0.4)
events.pagehide()
assert.equal(timers.size,0)
context.state='interrupted'
events.pageshow()
assert.equal(resumed,1)
const beforeHide=nodes.length
// Una avería de efectos no debe cortar la voz ni impedir el siguiente gesto.
audio.set(true)
say()
failOscillator = true
audio.fx('good')
assert.equal(closed,1)
utterances.at(-1).onstart()
utterances.at(-1).onend()
assert.equal(history.at(-1),'ended')
failOscillator = false
audio.fx('tap')
assert.equal(count,2)
assert.equal(nodes.length,beforeHide+1)
failOscillator = true
audio.fx('bad')
assert.equal(closed,2)
failOscillator = false
audio.unlock()
assert.equal(count,3)
assert.equal(nodes.length,beforeHide+1)
events.pagehide()
assert(nodes.every(n=>n.stopped))
assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|WebSocket|getUserMedia|sendBeacon/)
console.log('Audio OK · selección local, idiomas, retraso, errores, cancelación, visibilidad y mezcla simulados')
