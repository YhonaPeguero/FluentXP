const assert = require('node:assert/strict')
const fs = require('node:fs')
const {stripTypeScriptTypes} = require('node:module')
const vm = require('node:vm')

const source = name => fs.readFileSync(__dirname + '/' + name, 'utf8')
const js = stripTypeScriptTypes([...require('./content.cjs').map(n=>n+'.ts'), 'story.ts'].map(source).join('\n'))
const player = {decisions: [-1, -1, -1, -1, -1]}
const {missions, chunks, judge, probes, missionOutcome, chapterIndex, storyClosed, storyText} = vm.runInNewContext(
  source('matcher.js') + '\n' + js + '\n;({missions, chunks, judge, probes, missionOutcome, chapterIndex, storyClosed, storyText})',
  {player, bi: pair => pair[0]}
)
const clean = item => {
  assert.equal(typeof item, 'string')
  assert(item.trim().length > 0)
  assert(!/[<>]/.test(item), item)
}
const bilingual = pair => {
  assert.equal(pair.length, 2)
  pair.forEach(clean)
}
const patterns = new Set()
const goals = new Set()
const turns = []
assert.deepEqual(Array.from(missions.slice(0,5), m => m.lang), ['en', 'en', 'en', 'en', 'nl'])
for (const [index, m] of missions.entries()) {
  for (const pair of [m.title, m.desc, m.location, m.role, m.outcome]) bilingual(pair)
  clean(m.name)
  assert.equal(missionOutcome(m, -1), m.outcome)
  if (m.outcomes) {
    const choices = m.steps.find(step => step.kind === 'choice').options
    assert.equal(m.outcomes.length, choices.length)
    m.outcomes.forEach((outcome, decision) => {
      bilingual(outcome)
      assert.equal(missionOutcome(m, decision), outcome)
    })
  }
  if(index<5) assert.equal(m.art, index)
  else { assert.equal(m.lang,'en'); assert.equal(m.name,missions[m.art].name) }
  assert(m.steps.length >= 5)
  assert.equal(m.steps.at(-1).kind, 'reply')
  const route = m.steps.map(s => s.kind)
  patterns.add(route.join(','))
  if(index<5)assert.equal(new Set(route).size, 4)
  else for(const kind of ['listen','choice','reply']) assert(route.includes(kind))
  for (const s of m.steps) {
    turns.push(s)
    clean(s.line)
    clean(s.phon)
    bilingual(s.task)
    bilingual(s.meaning)
    if (m.lang === 'nl') {
      assert(!s.meaning.includes(s.line), s.line)
    } else {
      assert.equal(s.meaning[1], s.line)
    }
    if (s.kind === 'reply' || s.kind === 'order') {
      assert(s.goals.length >= 1 && s.goals.length <= 3)
      const sample = s.goals.map(id => chunks[id].say).join(' ')
      for (const id of s.goals) {
        goals.add(id)
        assert.equal(id.endsWith('NL'), m.lang === 'nl')
        const phrase = chunks[id]
        for (const pair of [phrase.task, phrase.tip, phrase.meaning]) bilingual(pair)
        for (const item of [phrase.phon, phrase.ipa, phrase.say]) clean(item)
        assert(judge(phrase.say, id), id + ' · ' + phrase.say)
        assert(judge(sample, id), id + ' · ' + sample)
      }
      if (s.kind === 'order') {
        assert.equal(s.goals.length, 1)
        assert(s.parts.length >= 3)
        assert.equal(s.parts.join(' '), chunks[s.goals[0]].say)
      }
    } else {
      assert(Number.isInteger(s.correct) && s.correct >= 0 && s.correct < s.options.length)
      assert.equal(s.options.length, s.feedback.length)
      s.options.forEach(bilingual)
      s.feedback.forEach(bilingual)
      for (const lang of [0, 1]) {
        assert.equal(new Set(s.options.map(o => o[lang])).size, s.options.length)
      }
    }
  }
}
assert.equal(missions.length,13)
assert.equal(new Set(missions.slice(0,5).map(m=>m.steps.map(s=>s.kind).join(','))).size,5)
assert(patterns.size>=6)
assert.equal(goals.size, Object.keys(chunks).length)
assert.equal(new Set(turns.map(s => s.line)).size, turns.length)
assert.deepEqual(Array.from(missions[0].steps.at(-1).goals), ['receipt', 'investigate', 'update'])
for (const key of goals) {
  assert.equal(probes[key].length, 2)
  for (const probe of probes[key]) {
    bilingual(probe.task)
    bilingual(probe.meaning)
    clean(probe.line)
    clean(probe.phon)
  }
}
assert(judge('Sam', 'nameNL'))
assert(judge(chunks.impact.say, 'impact', 'numbers'))
assert.match(missionOutcome(missions[1], 1)[1], /still need access/)
assert.match(missionOutcome(missions[4], 0)[1], /wait at the desk/)
assert.match(missionOutcome(missions[4], 1)[1], /voucher/)
assert.match(missionOutcome(missions[4], 2)[1], /map/)
assert.equal(storyClosed(), false)
const endings = new Set()
for (const ferry of [0, 1, 2]) {
  player.decisions = [2, 0, 1, ferry, -1]
  assert.equal(chapterIndex(), 4)
  assert.equal(storyClosed(), true)
  endings.add(storyText(4)[0])
  player.decisions[4] = 1
  assert.equal(chapterIndex(), -1)
  assert.equal(storyClosed(), true)
  assert.equal(storyText(4)[0], storyText(5)[0])
}
assert.equal(endings.size, 3)
console.log('Campaña verificada · %d misiones, %d turnos, %d expresiones', missions.length, turns.length, goals.size)
