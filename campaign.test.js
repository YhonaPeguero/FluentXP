const assert = require('node:assert/strict')
const fs = require('node:fs')
const {stripTypeScriptTypes} = require('node:module')
const vm = require('node:vm')

const source = name => fs.readFileSync(__dirname + '/' + name, 'utf8')
const js = stripTypeScriptTypes(source('campaign.ts'))
const {missions, chunks, judge} = vm.runInNewContext(
  source('matcher.js') + '\n' + js + '\n;({missions, chunks, judge})'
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
assert.deepEqual(Array.from(missions, m => m.lang), ['en', 'en', 'en', 'en', 'nl'])
for (const [index, m] of missions.entries()) {
  for (const pair of [m.title, m.desc, m.location, m.role, m.outcome]) bilingual(pair)
  clean(m.name)
  assert.equal(m.art, index)
  assert(m.steps.length >= 5)
  assert.equal(m.steps.at(-1).kind, 'reply')
  const route = m.steps.map(s => s.kind)
  patterns.add(route.join(','))
  assert.equal(new Set(route).size, 4)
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
assert.equal(patterns.size, missions.length)
assert.equal(goals.size, Object.keys(chunks).length)
assert.equal(new Set(turns.map(s => s.line)).size, turns.length)
assert.deepEqual(Array.from(missions[0].steps.at(-1).goals), ['receipt', 'investigate', 'update'])
console.log('Campaña verificada · %d misiones, %d turnos, %d expresiones', missions.length, turns.length, goals.size)
