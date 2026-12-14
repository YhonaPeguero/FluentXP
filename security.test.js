const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
const { stripTypeScriptTypes } = require('node:module')
const { runInNewContext } = require('node:vm')

const read = name => readFileSync(__dirname + '/' + name)
const text = name => read(name).toString('utf8')
const html = text('FluentXP.html')
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1]
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1]
const modules = [...require('./content.cjs'), 'adaptive', 'storage', 'sound', 'view', 'rig', 'gaze', 'portrait', 'articulation', 'expression', 'music', 'mixer', 'dashboard', 'story', 'play', 'app']
const source = modules.map(name => stripTypeScriptTypes(text(name + '.ts'))).join('\n')

test('CSP restrictiva antes de los recursos y hashes del contenido publicado', () => {
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)
  assert.ok(policy && policy.index < html.indexOf('<style>'))
  const rules = policy[1].split(';').map(s => s.trim().split(/\s+/))
  const directive = name => rules.filter(r => r[0] === name).map(r => r.slice(1))
  for (const name of ['default-src', 'base-uri', 'form-action', 'connect-src', 'object-src']) {
    assert.deepEqual(directive(name), [["'none'"]])
  }
  for (const name of ['img-src', 'font-src', 'media-src']) assert.deepEqual(directive(name), [['data:']])
  for (const [tag, body] of [['script', js], ['style', css]]) {
    assert.equal(html.match(new RegExp('<' + tag + '\\b', 'gi')).length, 1)
    const hash = createHash('sha256').update(body).digest('base64')
    assert.deepEqual(directive(tag + '-src'), [["'sha256-" + hash + "'"]])
  }
  assert.doesNotMatch(policy[1], /unsafe-|https?:|\*/)
  assert.match(html, /name="referrer" content="no-referrer"/)
})

test('Ilustraciones y tipografía idénticas a sus originales, con sus licencias', () => {
  const assets = [...js.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)]
  const files = ['scene', 'panel0', 'panel1', 'panel2', 'panel3']
  assert.equal(assets.length, files.length)
  files.forEach((name, i) => {
    const bytes = Buffer.from(assets[i][1], 'base64')
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length)
    assert.ok(bytes.equals(read(name + '.webp')), name)
  })
  const font = Buffer.from(css.match(/data:font\/woff;base64,([A-Za-z0-9+/=]+)/)[1], 'base64')
  assert.equal(font.toString('ascii', 0, 4), 'wOFF')
  assert.equal(font.readUInt32BE(8), font.length)
  assert.ok(font.equals(read('title.woff')))
  for (const name of ['OFL.txt', 'FSRS-LICENSE.txt']) assert.ok(html.includes(text(name)))
})

test('El HTML corresponde a las fuentes y no requiere servicios ni bibliotecas externas', () => {
  assert.ok(js.includes(source) && js.includes(text('matcher.js')), 'Reconstruye el HTML con node build.mjs')
  const styles = ['style', 'play', 'responsive', 'story', 'menu'].map(n => text(n + '.css')).join('\n')
  assert.ok(css === styles.replace('FONT_DATA', read('title.woff').toString('base64')))
  const external = /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|getUserMedia|MediaRecorder|eval|import|require)\s*\(|\b(?:indexedDB|sessionStorage|document\.cookie)\b/
  assert.equal(js.match(external)?.[0], undefined)
  assert.doesNotMatch(css, /@import|url\(\s*["']?(?:https?:|\/\/)/i)
  // Solo se admiten los dos iconos incrustados con sus bytes originales.
  const icons = [
    '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' + read('favicon.svg').toString('base64') + '">',
    '<link rel="apple-touch-icon" href="data:image/png;base64,' + read('apple-touch-icon.png').toString('base64') + '">'
  ]
  for (const icon of icons) assert.ok(html.includes(icon))
  const withoutIcons = icons.reduce((page, icon) => page.replace(icon, ''), html)
  assert.equal(/<(?:link|iframe|object|embed)\b|\b(?:src|href)=["'](?:https?:|\/\/)/i.test(withoutIcons), false)
  assert.match(js, /localService\s*===\s*true/)
})

// DOM mínimo y almacenamiento aislado. Se ejecutan los módulos reales sin tocar el perfil del navegador.
function session(raw = null, deny = false, holdVoice = false) {
  const writes = [], events = {}, nodes = new Map()
  const noop = () => {}
  const get = id => {
    if (!nodes.has(id)) nodes.set(id, {
      value: '', innerHTML: '', dataset: {}, focus: noop, setAttribute: noop,
      classList: { add: noop, remove: noop, toggle: noop },
      getContext: () => null, addEventListener: noop, scrollIntoView: noop
    })
    return nodes.get(id)
  }
  const document = {
    querySelector: get, getElementById: get, body: get('body'), documentElement: get('html'),
    addEventListener(name, handler) { events[name] = handler }
  }
  const localStorage = {
    getItem() { if (deny) throw Error('Bloqueado'); return raw },
    setItem(key, data) { if (deny) throw Error('Sin cuota'); raw=data; writes.push([key, data]) }
  }
  const speechSynthesis = {
    getVoices: () => [{ name: 'Local', localService: true, lang: 'en-US' }],
    cancel: noop,
    speak(line) { line.onstart(); if (!holdVoice) line.onend() }
  }
  const window = { addEventListener: noop, scrollTo: noop, setTimeout: noop, speechSynthesis }
  class SpeechSynthesisUtterance {
    constructor(text) { this.text = text }
  }
  const scope = { navigator:{hardwareConcurrency:4}, document, window, localStorage, SpeechSynthesisUtterance, setTimeout: noop, clearTimeout: noop, cancelAnimationFrame: noop, artFiles: [], clips:{} }
  scope.setTimeout = (fn, delay) => { if (delay === 200) fn() }
  const api = runInNewContext(text('matcher.js') + '\n' + source +
    '\n;({ player, storageKey, localOK, restore, blank, observe, recommend, act, save, begin, jobProbe, missions, chunks, settings, report, chapterIndex, storyText, currentStep:()=>step })', scope)
  return { ...api, get, events, writes, nodes }
}

test('Carga truncada, excesiva o de tipo incorrecto no impide iniciar el juego', () => {
  const { restore, blank, recommend } = session()
  for (const raw of [null, '', 'null', '{', '[', '{"xp":5}' + ' '.repeat(50000)]) {
    assert.deepEqual(restore(raw), blank())
  }
  for (const raw of ['[]', 'false', '0', '"texto"', '{"cards":[],"runs":[null],"stats":[{}]}']) {
    assert.ok(recommend(restore(raw)).length)
  }
  const blocked = session(null, true)
  assert.equal(blocked.localOK, false)
  assert.doesNotThrow(() => blocked.act('start'))
})

test('Solo se restauran campos conocidos e identificadores permitidos y acotados', () => {
  const { restore, blank } = session()
  const marker = 'dato-no-permitido'
  const p = restore(JSON.stringify({
    ui: 999, focus: -10, quality: 1.5, language: 12, xp: -10, voice: marker,
    likes: [4, marker], recent: [marker, 'logs', 'm0'], deferred: marker,
    list: Array(80).fill(999), cards: { [marker]: {}, logs: { grade: 5, checks: [100] } },
    runs: [{ step: 100, done: [marker] }], answer: marker, ['__proto__']: { text: marker }
  }))
  assert.deepEqual(Object.keys(p), Object.keys(blank()))
  assert.equal(JSON.stringify(p).includes(marker), false)
  assert.deepEqual([p.ui, p.focus, p.quality, p.language, p.xp, p.voice], [0, 0, 0, 0, 0, true])
  assert.deepEqual(Array.from(p.recent), ['logs', 'm0'])
  assert.ok(p.list.length <= 20 && p.list.every(i => i >= 0 && i < p.runs.length))
  assert.deepEqual(p.runs[0], blank().runs[0])
  assert.deepEqual(restore(JSON.stringify(blank())), blank())
})

test('Una tarjeta incompleta no genera plazos no finitos ni retención ficticia', () => {
  const { restore, observe } = session()
  const now = Date.UTC(2026, 11, 13)
  for (const data of [{ tries: 1, last: 1, s: 0 }, { tries: 2, first: 5, last: 1, s: 2 }]) {
    const p = restore(JSON.stringify({ cards: { logs: data } }))
    const card = p.cards.logs
    observe(card, 3, now, 1)
    assert.ok(Number.isFinite(card.s) && card.due > now && Number.isFinite(card.due))
    assert.equal(card.retained, 0)
    assert.deepEqual(Array.from(card.checks), [0, 0, 0])
  }
})

test('Una respuesta escrita no pasa a la vista como HTML ni al almacenamiento', () => {
  const { begin, jobProbe, get, act, writes, storageKey, nodes } = session()
  const marker = 'texto-privado-201'
  begin(jobProbe('logs', 0))
  const field = get('answer')
  field.value = marker
  act('send')
  act('manual')
  act('next')
  assert.ok(writes.length > 1)
  assert.ok(writes.every(([key, data]) => key === storageKey && !data.includes(marker)))
  assert.ok([...nodes.values()].every(n => !n.innerHTML.includes(marker)))
  assert.equal(field.value, '')
})

test('Activar apoyos desde ajustes marca la escucha en curso como asistida', () => {
  for (const [pref, checked] of [['voice', false], ['phon', true]]) {
    const { act, events, player } = session()
    act('answerCall')
    act('promise:1')
    const run = player.storyRuns[0]
    assert.equal(run.heard, true)
    assert.equal(run.assisted, false)
    events.change({ target: { dataset: { pref }, type: 'checkbox', checked } })
    assert.equal(run.assisted, true, pref)
  }
})

test('Cambiar de actividad tras acertar conserva el paso y no duplica XP', () => {
  const a = session()
  a.act('answerCall')
  a.act('promise:2')
  a.act('option:1')
  a.act('next')
  a.get('answer').value = 'Could you send me the logs?'
  a.act('send')
  assert.equal(a.player.xp, 20)
  assert.equal(a.player.storyRuns[0].step, 2)
  a.act('lang')
  const b = session(a.writes.at(-1)[1])
  b.act('start')
  assert.equal(b.player.storyRuns[0].step, 2)
  assert.equal(b.player.xp, 20)
  assert.deepEqual([...b.player.storyRuns[0].done], [])
})

test('Copiar una frase del cuaderno no concede dominio autónomo', () => {
  const a = session()
  a.act('train:logs')
  a.get('answer').value = 'Can you send me the logs?'
  a.act('send')
  assert.equal(a.player.cards.logs.tries,1)
  assert.equal(a.player.cards.logs.free,0)
  assert.equal(a.player.cards.logs.retained,0)
})

function finishChapter(game, index, decision) {
  const { act, missions, chunks, get } = game
  for (const step of missions[index].steps) {
    if (step.options) act('option:' + (step.kind === 'choice' ? decision : step.correct))
    else if (step.parts) {
      if (get('interaction').innerHTML.includes('data-do="blocks"')) act('blocks')
      step.parts.forEach((_, i) => act('word:' + i))
      act('check')
    } else {
      get('answer').value = step.goals.map(k => chunks[k].say).join(' ')
      act('send')
    }
    act('next')
  }
  assert.equal(get('body').dataset.mode, 'win')
}

test('El prólogo se puede pausar y la promesa cambia la segunda llamada', () => {
  for (const choice of [1, 2]) {
    const a = session()
    assert.match(a.get('main').innerHTML, /Llamada entrante/)
    a.act('answerCall')
    a.act('promise:' + choice)
    a.act('pause')
    assert.equal(a.get('body').dataset.mode, 'story')
    const b = session(a.writes.at(-1)[1])
    b.act('start')
    finishChapter(b, 0, 2)
    assert.match(b.currentStep().line, choice === 1 ? /staying/ : /called back/)
    assert.equal(b.chapterIndex(), 1)
  }
})

test('Tres desenlaces, cinco capítulos y reinicio sin perder experiencia', () => {
  const endings = new Set()
  for (const ferry of [0, 1, 2]) {
    const game = session()
    game.act('answerCall')
    game.act('promise:1')
    for (const [index, decision] of [2, 0, 1, ferry, 1].entries()) {
      if (index) game.act('start')
      finishChapter(game, index, decision)
      game.act('story')
    }
    assert.equal(game.chapterIndex(), -1)
    endings.add(game.storyText(5)[0])
    const xp = game.player.xp
    game.act('restartStory')
    assert.equal(game.chapterIndex(), 0)
    assert.equal(game.player.xp, xp)
    assert.equal(game.player.promise, 0)
  }
  assert.equal(endings.size, 3)
})

test('Las victorias anteriores y la práctica libre no adelantan ni reescriben la historia', () => {
  const game = session(JSON.stringify({ wins: [1,1,1,1,1], xp: 200 }))
  assert.equal(game.chapterIndex(), 0)
  game.act('home')
  game.act('select:3')
  game.act('start')
  finishChapter(game, 3, 1)
  assert.equal(game.player.decisions[3], -1)
  assert.equal(game.player.wins[3], 2)
  assert.equal(game.player.xp, 260)
})

test('Música y pistas inglesas integradas sin enlaces externos',()=>{
  assert.ok(js.includes('data:audio/mpeg;base64,'+read('marea.mp3').toString('base64')))
  const clips=JSON.parse(text('voice-clips.json'))
  assert.ok(js.includes(JSON.stringify(clips)))
  const {missions,chunks}=session()
  const expectClip=line=>assert.ok(clips[line]?.length>2000,line)
  for(const m of missions.filter(m=>m.lang==='en'))for(const s of m.steps)expectClip(s.line)
  for(const [k,phrase] of Object.entries(chunks))if(!k.endsWith('NL'))expectClip(phrase.say)
})

test('La primera escucha cuenta aunque se responda antes del final', () => {
  const a = session(null, false, true)
  a.act('answerCall')
  a.act('promise:1')
  a.act('option:1')
  assert.deepEqual([...a.player.stats[0]], [1, 1])
  assert.equal(a.player.xp, 10)
})

test('Sin voz, CC mantiene la transcripción y solo suma comprensión escrita', () => {
  const a = session(JSON.stringify({ voice: false }))
  a.act('answerCall')
  a.act('promise:1')
  a.act('cc')
  assert.match(a.get('line').innerHTML, /checkout|checking out/)
  a.act('option:1')
  assert.deepEqual([...a.player.stats[4]], [1, 1])
  assert.deepEqual([...a.player.stats[0]], [0, 0])
})

test('Un ejemplo de servidor no resuelve el mapa. El modelo contextual sí', () => {
  const a = session()
  a.begin(a.jobProbe('blocker', 1))
  a.get('answer').value = 'I need access to the test server.'
  a.act('send')
  assert.equal(a.player.xp, 0)
  assert.equal(a.player.cards.blocker.errors, 0)
  a.act('help')
  assert.match(a.get('interaction').innerHTML, /I need the map files/)
  a.get('answer').value = 'I need the map files.'
  a.act('send')
  assert.equal(a.player.xp, 10)
  assert.equal(a.player.cards.blocker.free, 0)
})

test('Mara pide un archivo y una pregunta general no lo sustituye', () => {
  const a = session()
  a.act('answerCall')
  a.act('promise:1')
  a.act('option:1')
  a.act('next')
  a.get('answer').value = 'What happened?'
  a.act('send')
  assert.equal(a.player.xp, 10)
  assert.match(a.get('response').innerHTML, /registros/)
  a.get('answer').value = 'Please send me the logs.'
  a.act('send')
  assert.equal(a.player.xp, 20)
  assert.equal(a.player.cards.logs.free, 0)
})

test('Ajustes agrupa controles únicos y expone preferencias en los dos idiomas', () => {
  const { settings, report, player } = session()
  for (const ui of [0, 1]) {
    player.ui = ui
    const html = settings()
    assert.equal(html.match(/data-do="section:/g).length, 3)
    assert.equal(html.match(/<section [^>]+ hidden>/g).length, 2)
    assert.equal(html.match(/data-do="like:[0-9]"[^>]+aria-pressed=/g).length, 4)
    for (const key of ['ui', 'language', 'length', 'focus', 'phon', 'quality', 'voice', 'fx', 'menuMusic']) {
      assert.equal(html.split('data-pref="' + key + '"').length, 2, key)
    }
    assert.equal(html.match(/type="range"/g).length, 3)
    assert.ok(html.includes(ui ? 'Auto-save on' : 'Guardado automático'))
    assert.ok(report().includes(ui ? 'How to rank up' : 'Cómo subir de rango'))
  }
})

test('Las ocho situaciones de trabajo se completan sin modificar la historia', () => {
  const a = session(JSON.stringify({ decisions: [2, -1, -1, -1, -1], promise: 1, voice: false }))
  const dialog = a.get('dialog')
  dialog.showModal = () => { dialog.open = true }
  dialog.close = () => { dialog.open = false }
  for (let n = 0; n < 8; n++) {
    a.act('work')
    assert.ok(dialog.innerHTML.includes('data-do="office:' + n + '"'))
    a.act('office:' + n)
    finishChapter(a, 5 + n, 0)
    assert.equal(a.player.wins[5 + n], 1)
  }
  assert.equal(a.player.xp, 400)
  assert.deepEqual([...a.player.decisions], [2, -1, -1, -1, -1])
  assert.equal(a.player.promise, 1)
  assert.equal(a.chapterIndex(), 1)
  const b = session(a.writes.at(-1)[1])
  assert.deepEqual([...b.player.wins], [...a.player.wins])
  assert.equal(b.player.list[0], 12)
  assert.equal(b.player.cards.repeatEN.tries > 0, true)
})

test('Los 16 retos laborales aceptan el modelo y se guardan en su propia habilidad', () => {
  const a = session()
  for (const k of ['priority','clarify','repeatEN','review','handoff','reproduce','reschedule','confirm']) {
    for (const variant of [0, 1]) {
      a.begin(a.jobProbe(k, variant))
      a.get('answer').value = a.chunks[k].say
      a.act('send')
      a.act('next')
      assert.equal(a.get('body').dataset.mode, 'win', k)
    }
    assert.equal(a.player.cards[k].tries, 2)
  }
})
