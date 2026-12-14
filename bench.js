// Evalúa decisiones del selector sobre perfiles sintéticos, sin modelar resultados humanos.
const {readFileSync} = require('node:fs')
const {stripTypeScriptTypes} = require('node:module')
const {performance} = require('node:perf_hooks')
const vm = require('node:vm')

function loadEngine() {
  const source = [...require('./content.cjs'), 'adaptive'].map(file =>
    stripTypeScriptTypes(readFileSync(__dirname + '/' + file + '.ts', 'utf8'))
  ).join('\n')
  return vm.runInNewContext(source + `
    ;({DAY, blank, initCard, observe, level, recall, finishJob, recommend, probes, chunks,
       keys, missions, missionGoals, goalLang, jobProbe, jobMission})
  `)
}

function scenarios(engine) {
  const {blank, observe, DAY} = engine
  const now = Date.UTC(2026, 11, 15, 12)
  const cases = []
  const add = (name, accepts, setup = {}, quick = false) => {
    const p = blank()
    if (typeof setup === 'function') setup(p)
    else Object.assign(p, setup)
    cases.push({name, p, now, quick, accepts})
  }
  add('Inicio', j => j.id === 'm0')
  add('Siguiente capítulo', j => j.id === 'm1', p => { p.wins[0] = 1 })
  add('Continuar entrevista', j => j.id === 'm2', p => { p.runs[2].step = 2 })
  add('Solo neerlandés', j => j.m === 4, {language: 2})
  add('Solo inglés con repaso NL', j => j.m !== 4, p => {
    p.language = 1
    observe(p.cards.nameNL, 1, now - 4 * DAY, 0)
  })
  add('Preferencia corta', j => Boolean(j.k), {length: 1})
  add('Objetivo profesional', j => j.id === 'm2', {focus: 2})
  add('Objetivo de viajes', j => j.id === 'm3', {focus: 3})
  add('Interés en juegos', j => j.topic === 3, {likes: [0, 0, 0, 1]}, true)
  add('Posponer inicio', j => j.id !== 'm0', {deferred: 'm0', snooze: now + DAY})
  add('Variedad después de cuatro EN', j => j.m === 4, {
    list: [3, 2, 1, 0], wins: [1, 1, 1, 1, 0]
  }, true)
  add('Turno vencido', j => j.k === 'booking', p => {
    observe(p.cards.booking, 3, now - DAY, 0)
  })
  add('Cambiar de situación', j => j.k === 'logs' && j.v === 1, p => {
    observe(p.cards.logs, 3, now - 2 * DAY, 0)
  }, true)
  add('Priorizar dificultad reciente', j => j.k === 'past', p => {
    observe(p.cards.logs, 3, now - 3 * DAY, 0)
    observe(p.cards.past, 1, now - 2 * DAY, 0)
  })
  return cases
}

function benchmark() {
  const engine = loadEngine()
  const {missions, keys, goalLang, jobProbe, jobMission, recommend} = engine
  const cases = scenarios(engine)
  // Las referencias respetan idioma, duración, pausa y reanudación. No ordenan toda la lista.
  const allowed = (p, lang) => !p.language || lang === (p.language === 1 ? 'en' : 'nl')
  const open = (item, id) => item.p.deferred !== id || item.p.snooze <= item.now
  const fixed = item => {
    const {p, quick} = item
    if (!quick && p.length !== 1) {
      const valid = (m, i) => allowed(p, m.lang) && open(item, 'm' + i)
      const resumed = missions.findIndex((m, i) => valid(m, i) && (p.runs[i].attempted || p.runs[i].step))
      if (resumed >= 0) return jobMission(resumed)
      const next = missions.findIndex((m, i) => valid(m, i) && !p.wins[i])
      if (next >= 0) return jobMission(next)
    }
    const valid = k => allowed(p, goalLang(k)) && open(item, k)
    const k = keys.find(k => valid(k) && !p.cards[k].tries) || keys.find(valid)
    return jobProbe(k, 0)
  }
  const dueFirst = item => {
    const {p, now} = item
    let first = ''
    for (const k of keys) {
      const c = p.cards[k]
      if (!c.tries || c.due > now || !allowed(p, goalLang(k)) || !open(item, k)) continue
      if (!first || c.due < p.cards[first].due) first = k
    }
    return first ? jobProbe(first, 0) : fixed(item)
  }
  const adaptive = item => recommend(item.p, item.now, item.quick)[0]
  const strategies = [fixed, dueFirst, adaptive]
  const samples = strategies.map(() => [])
  const batch = cases.length * 10
  let checksum = 0
  // Mismo conjunto de perfiles para todos. Se alterna el orden y se descarta el calentamiento.
  for (let n = 0; n < 60; n++) {
    for (let i = 0; i < strategies.length; i++) {
      const k = (n + i) % strategies.length
      const choose = strategies[k]
      const t = performance.now()
      for (let j = 0; j < batch; j++) checksum += choose(cases[j % cases.length]).id.length
      const elapsed = performance.now() - t
      if (n >= 10) samples[k].push(1000 * elapsed / batch)
    }
  }
  const results = strategies.map((choose, i) => {
    const costs = samples[i].sort((a, b) => a - b)
    const failures = cases.filter(c => !c.accepts(choose(c))).map(c => c.name)
    return {
      method: choose.name, passes: cases.length - failures.length, failures,
      medianUs: +costs[24].toFixed(3), p95Us: +costs[47].toFixed(3)
    }
  })
  console.log(JSON.stringify({
    node: process.version, platform: process.platform, arch: process.arch, cases: cases.length,
    batches: samples[0].length, batchSize: batch, checksum, results
  }, null, 2))
}

if (require.main === module) benchmark()
module.exports = {loadEngine, scenarios}
