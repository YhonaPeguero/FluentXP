const assert = require('node:assert/strict')
const test = require('node:test')
const {loadEngine, scenarios} = require('./bench.js')
const engine = loadEngine()
const {DAY, blank, observe, initCard, recall, recommend, missionGoals, goalLang,
  missions, finishJob, level, keys, probes} = engine
const start = Date.UTC(2026, 10, 2, 12)
const at = days => start + days * DAY

for (const fixture of scenarios(engine)) {
  test('Preferencia · ' + fixture.name, () => {
    const {p, now, quick, accepts} = fixture
    const before = JSON.stringify(p)
    const first = recommend(p, now, quick)[0]
    assert(accepts(first), 'Se recomendó ' + first.id)
    assert.equal(JSON.stringify(p), before, 'Consultar no debe modificar el perfil')
    assert.equal(recommend(p, now, quick)[0].id, first.id)
  })
}

test('Los 32 retos tienen diálogo, traducciones, guía y una misión válida', () => {
  const seen = new Set()
  for (const k of keys) {
    assert(probes[k].length >= 2)
    for (const variant of probes[k]) {
      const {line, task, meaning, phon, topic, art} = variant
      assert(!seen.has(line))
      seen.add(line)
      assert([line, phon, ...task, ...meaning].every(text => typeof text === 'string' && text.trim()))
      assert.equal(task.length, 2)
      assert.equal(meaning.length, 2)
      assert(missions[art] && topic >= 0 && topic < 4)
    }
  }
  assert.equal(seen.size, 32)
})

test('La interfaz y la preferencia de idioma meta son independientes', () => {
  for (const language of [0, 1, 2]) {
    for (const focus of [0, 1, 2, 3]) {
      for (const length of [0, 1, 2]) {
        for (const quick of [false, true]) {
          const p = Object.assign(blank(), {language, focus, length})
          const jobs = recommend(p, start, quick)
          assert(jobs.length)
          assert.equal(new Set(jobs.map(j => j.id)).size, jobs.length)
          for (const j of jobs) {
            assert(Number.isFinite(j.score))
            const lang = missions[j.m].lang
            if (language) assert.equal(lang, language === 1 ? 'en' : 'nl')
            if (quick) assert(j.k)
            if (j.k) {
              assert.equal(goalLang(j.k), lang)
              assert(missionGoals[j.m].includes(j.k))
              assert(probes[j.k][j.v])
            }
          }
          p.ui = 1
          assert.deepEqual(recommend(p, start, quick).map(j => j.id), jobs.map(j => j.id))
        }
      }
    }
  }
})

test('La práctica masiva no aumenta estabilidad, retención ni dificultad del reto', () => {
  const p = blank()
  const c = p.cards.logs
  observe(c, 3, start)
  const initial = c.s
  for (let i = 1; i <= 500; i++) observe(c, 3, start + i * 1000, i % 2)
  assert.equal(c.tries, 501)
  assert.equal(c.s, initial)
  assert.equal(c.retained, 0)
  assert.deepEqual([...c.checks], [0, 0, 0])
  assert(level(p, ['logs']) < 2)
})

test('Ver el modelo un segundo antes del control no prueba recuerdo independiente', () => {
  const c = initCard()
  observe(c, 3, start)
  observe(c, 2, at(1) - 1000, 0)
  observe(c, 3, at(1), 1)
  assert.equal(c.retained, 0)
  assert.deepEqual([...c.checks], [0, 0, 0])
})

test('Tras 32 días sin jugar se registra una única medición con su fecha real', () => {
  const c = initCard()
  observe(c, 3, start)
  for (let i = 0; i < 3; i++) observe(c, 3, at(32) + i, i % 2)
  assert.equal(c.retained, 1)
  assert.deepEqual([...c.checks], [0, 0, 3])
  assert.deepEqual([...c.actual], [0, 0, 32])
  assert(c.due >= at(33))
})

test('Solo un reto espaciado acredita transferencia y el primer resultado permanece', () => {
  const c = initCard()
  observe(c, 1, start)
  observe(c, 3, at(1))
  assert.equal(c.retained, 0)
  observe(c, 2, at(2), 0)
  observe(c, 3, at(3), 1)
  observe(c, 3, at(7), 0)
  observe(c, 1, at(30), 1)
  assert.equal(c.retained, 2)
  assert.deepEqual([...c.checks], [2, 3, 1])
  assert.deepEqual([...c.actual], [2, 7, 30])
})

test('El apoyo baja el nivel y la recuperación entre días puede subirlo', () => {
  const p = blank()
  const c = p.cards.past
  assert.equal(level(p, ['past']), 1)
  observe(c, 1, start)
  assert.equal(level(p, ['past']), 0)
  const low = c.s
  observe(c, 3, at(1), 0)
  observe(c, 3, at(7), 1)
  assert(c.s > low)
  assert.equal(level(p, ['past']), 2)
  assert(level(p, ['past', 'plan']) < 2)
  const high = c.s
  observe(c, 1, at(30), 0)
  assert(c.s < high)
  assert.equal(level(p, ['past']), 0)
  assert.equal(c.due, at(31))
})

test('El calendario mantiene límites bajo aciertos, fallos y cambios de reloj', () => {
  for (const grade of [1, 2, 3]) {
    const c = initCard()
    for (let i = 0; i < 200; i++) {
      observe(c, grade, at(i * 12), i % 2)
      assert(c.s >= .1 && c.s <= 365)
      assert(c.d >= 1 && c.d <= 10)
      assert(c.due >= c.last + DAY && c.due <= c.last + 45 * DAY)
      assert.equal(recall(c, c.last - DAY), 1)
      assert(recall(c, c.last + DAY) > recall(c, c.last + 7 * DAY))
    }
  }
})

test('Finalizar retos limita el historial y conserva el conteo por jornada', () => {
  const p = blank()
  for (let i = 0; i < 50; i++) finishJob(p, recommend(p, start, true)[0], start)
  assert.equal(p.reviews, 50)
  assert.equal(p.today, 50)
  assert(p.recent.length <= 4)
  assert(p.list.length <= 20)
  finishJob(p, recommend(p, at(1), true)[0], at(1))
  assert.equal(p.today, 1)
})

test('La preferencia de historia admite repasos vencidos y respeta el botón de reto',()=>{
  const p = blank()
  p.length = 2
  p.wins.fill(1)
  p.recent = ['m0','m1','m2','m3']
  assert.equal(recommend(p,start)[0].k,'')
  assert.ok(recommend(p,start,true)[0].k)
  observe(p.cards.logs,1,start)
  assert.equal(recommend(p,start)[0].k,'')
  assert.equal(recommend(p,at(1))[0].k,'logs')
  p.language = 2
  p.deferred = 'm4'
  p.snooze = at(2)
  assert.ok(recommend(p,at(1))[0].k)
  assert.equal(recommend(p,at(2))[0].id,'m4')
})

test('Practicar seis minutos antes cada día no aplaza indefinidamente los controles',()=>{
  const card = initCard()
  const interval = DAY - 6 * 60000
  observe(card,3,start,0)
  observe(card,3,start+interval,1)
  assert.equal(card.retained,0)
  assert.equal(card.due,at(1))
  for(let i=2;i<=32;i++) observe(card,3,start+i*interval,i%2)
  assert.equal(card.retained,16)
  assert.deepEqual([...card.checks],[3,3,3])
  assert.deepEqual([...card.actual],[1,7,31])
})

test('Dos repasos guiados dan paso a otra intención del idioma elegido',()=>{
  for(const language of [0,1,2]){
    const p = Object.assign(blank(),{language,length:1})
    const eligible = keys.filter(k=>!language || goalLang(k)===(language===1?'en':'nl'))
    for(let day=0;day<90;day++){
      const now = at(day)
      const jobs = recommend(p,now)
      const j = jobs[0]
      assert(eligible.includes(j.k))
      if(day===3){
        assert.equal(p.cards[j.k].tries,0)
        assert(jobs.some(x=>p.cards[x.k].tries===3))
      }
      observe(p.cards[j.k],2,now,j.v)
      finishJob(p,j,now)
    }
    assert(eligible.every(k=>p.cards[k].tries>=2))
    assert(keys.every(k=>p.cards[k].retained===0))
  }
})

test('La variedad conserva la pausa, la duración y las misiones a medias',()=>{
  const p = Object.assign(blank(),{language:1,assistedReviews:2})
  observe(p.cards.logs,2,start,0)
  p.deferred = 'm0'
  p.snooze = at(2)
  const next = recommend(p,at(1))[0]
  assert.notEqual(next.id,'m0')
  assert(!next.k)
  p.runs[3].attempted = true
  assert.equal(recommend(p,at(1))[0].id,'m3')
  p.length = 2
  assert.equal(recommend(p,at(1))[0].id,'m3')
  assert(recommend(p,at(1),true)[0].k)
  finishJob(p,next,at(1))
  assert.equal(p.assistedReviews,0)
})
