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
scope.speechSynthesis = {
  getVoices: () => voices,
  speak: u => utterances.push(u),
  cancel: () => {}
}
class Curve {
  setValueAtTime(value) {this.value = value}
  setTargetAtTime(value) {this.value = value}
  exponentialRampToValueAtTime(value) {this.value = value}
}
let count = 0
const nodes = []
const gains = []
const chain = {connect(node) {return node}}
class AudioMock {
  constructor() {
    this.currentTime = 0
    this.state = 'running'
    this.destination = {}
    count++
  }
  createOscillator() {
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
const audio = vm.runInNewContext(source+'\naudio', {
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
say()
tick()
voices.push({name:'David',lang:'en-US',localService:true},{name:'Zira',lang:'en_US',localService:true})
tick()
assert.equal(utterances.length,1)
const first = utterances[0]
assert.equal(first.voice.name,'Zira')
assert.equal(first.rate,1)
first.onstart()
first.onend()
assert.equal(history.at(-1),'ended')
assert.equal(timers.size,0)
say('en',1,true)
const second = utterances.at(-1)
assert.equal(second.rate,0.75)
assert.equal(second.voice.name,'David')
const late = second.onend
second.onstart()
audio.stop()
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
audio.set(false,false)
audio.scene(0)
audio.unlock()
audio.fx('rank')
assert.equal(count,0)
audio.set(true,true)
audio.unlock()
audio.unlock()
assert.equal(count,1)
assert.equal(nodes.length,4)
audio.scene(0)
assert.equal(nodes.length,4)
audio.scene(2)
assert.equal(nodes.length,8)
assert(nodes.slice(0,4).every(n=>n.stopped))
const baseline = gains[1].gain.value
say()
assert(gains[1].gain.value < baseline)
scope.hidden = true
events.visibilitychange()
assert(nodes.every(n=>n.stopped))
assert.equal(history.at(-1),'unavailable')
assert.equal(gains[0].gain.value,0)
audio.fx('win')
assert.equal(nodes.length,8)
scope.hidden = false
events.visibilitychange()
assert.equal(nodes.length,12)
audio.scene(-1)
assert(nodes.every(n=>n.stopped))
audio.fx('win')
assert.equal(nodes.length,17)
assert(nodes.every(n=>n.stopped))
audio.volume(-5,2,0.4)
assert.equal(gains[0].gain.value,0)
assert.equal(gains[1].gain.value,1)
say()
assert.equal(utterances.at(-1).volume,0.4)
events.pagehide()
assert.equal(timers.size,0)
assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|WebSocket|getUserMedia|sendBeacon/)
console.log('Audio OK · selección local, idiomas, retraso, errores, cancelación, visibilidad y mezcla simulados')
