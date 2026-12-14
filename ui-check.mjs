import content from './content.cjs'
// Genera una página local de pruebas aislada. La copia del juego conserva su política CSP.
// Para no tocar una partida existente, abrir el archivo de prueba en un perfil nuevo.
import {readFileSync,writeFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
const read=n=>readFileSync(n,'utf8')
const {missions,chunks,probes}=vm.runInNewContext(stripTypeScriptTypes(content.map(name=>read(name+'.ts')).join('\n'))+'\n;({missions,chunks,probes})')
const routes=missions.map(m=>m.steps.map(s=>s.options?['option:'+s.correct]:s.parts?[...s.parts.map((_,i)=>'word:'+i),'check']:[s.goals.map(k=>chunks[k].say).join(' '),'send']))
function test(routes,keys,models){
  const trace={turns:0,missions:0,challenges:0,maxOverflow:0,ms:0}
  const frame=document.querySelector('iframe')
  const win=frame.contentWindow,d=win.document
  const find=code=>d.querySelector('[data-do="'+code+'"]')
  const check=()=>{
    trace.maxOverflow=Math.max(trace.maxOverflow,d.documentElement.scrollWidth-win.innerWidth)
  }
  const tap=code=>{
    const button=find(code)
    if(!button)throw Error('Missing '+code+' '+d.body.innerText.slice(-180))
    button.click()
  }
  const times=[]
  const start=performance.now()
  try {
    tap('settings')
    tap('section:2')
    tap('reset')
    tap('erase')
    tap('home')
    tap('settings')
    tap('section:1')
    const voice=d.querySelector('[data-pref="voice"]')
    if(voice.checked)voice.click()
    tap('close')
    for(const [i,route] of routes.entries()){
      const t=performance.now()
      if(i<5){
        tap('select:'+i)
        tap('start')
      }else{
        tap('work')
        tap('office:'+(i-5))
      }
      check()
      times.push(performance.now()-t)
      for(const [index,commands] of route.entries()){
        if(i===0&&index===0){
          tap('option:0')
          tap('lang')
          tap('translate')
          tap('phon')
          tap('lang')
        }
        if(i===0&&index===1){
          d.querySelector('#answer').value='<img src=x onerror=alert(1)>'
          tap('send')
          if(d.querySelector('main img'))throw Error('unsafe render')
          tap('help')
          tap('hide')
          tap('home')
          tap('select:0')
          tap('start')
        }
        if(index===3)tap('lang')
        check()
        for(const cmd of commands){
          if(find(cmd))tap(cmd)
          else d.getElementById('answer').value=cmd
        }
        check()
        tap('next')
        trace.turns++
      }
      if(d.body.dataset.mode!=='win')throw Error('Result missing')
      check()
      tap('rate:1')
      tap('home')
      trace.missions++
    }
    for(const k of keys){
      for(let i=0;i<2;i++){
        tap('book')
        tap('train:'+k)
        check()
        d.getElementById('answer').value=k==='blocker' && /mapa|map\b/i.test(d.querySelector('.prompt').textContent)?'I need the map files.':models[k]
        tap('send')
        tap('next')
        if(d.body.dataset.mode!=='win')throw Error('Probe missing '+k)
        tap('home')
        trace.challenges++
      }
    }
    tap('stats')
    check()
    tap('close')
    trace.ms=Math.round(performance.now()-start)
    trace.startMs=times.map(t=>Math.round(t*100)/100)
  } catch(err){trace.error=String(err)}
  document.title=JSON.stringify(trace)
  document.getElementById('status').textContent=document.title
}
const original=read('FluentXP.html')
const script=original.split('<script>')[1].split('</script>')[0]
const sha=s=>createHash('sha256').update(s).digest('base64')
const args=[routes,Object.keys(probes),Object.fromEntries(Object.entries(chunks).map(([key,ch])=>[key,ch.say]))].map(a=>JSON.stringify(a)).join(',')
for(const [w,h] of [[1440,900],[390,844],[320,640],[768,1024],[844,390]]){
  const isolated=script.replace('fluentxp.season1.2','qa.fluentxp.run'+w)
  const app=original.replace(script,isolated).replace(sha(script),sha(isolated)).replaceAll('&','&amp;').replaceAll('"','&quot;')
  writeFileSync('test-'+w+'.html',`<!doctype html><meta charset="utf-8"><title>Testing</title><p id="status"></p><iframe width="${w}" height="${h}" srcdoc="${app}"></iframe><script>window.onload=()=>{(${test.toString()})(${args})}</script>`)
}
