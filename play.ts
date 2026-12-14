type RunState=ReturnType<typeof emptyRun>
let run:RunState, step:Step, mission:Mission
let words:number[]=[], shuffled:number[]=[], advanced=false,guide=false,translated=false,subtitles=false,phonetics=false
let picked=-1,feedback:Bi|null=null, result:Bi|null=null, allowOverride=false
let beforeRank=0, beforeBadges:Bi[]=[], beforeXP=0, finalScore=0, finalAward:Bi[]=[]
let pausedVoice=false
let speech:SpeechState='ended', showingModel=false, mutedVoice=false
const goals=()=>step.goals||[]
const remaining=()=>goals().filter(k=>!run.done.includes(k))
const exampleFor=(k:string)=>job.k==='blocker' && job.v===1?mapExample:chunks[k]
function contextFor(k:string){
  if(!job.k && k==='reschedule')return 'threePM'
  if(k==='logs')return 'logFile'
  if(k==='blocker' && job.k)return job.v===1?'map':'access'
  if(!job.k && k==='impact' && job.m===2)return 'numbers'
  if(k==='nameNL' && (!job.k || job.v===0))return 'reservation'
}
let textShown=false
const speaker=()=>step.art===undefined?mission.art:step.art
const target=(a:Bi)=>a[mission.lang==='en'?0:player.ui]
function begin(next:PickJob){
  job=next
  mission=missions[job.m]
  run=job.k?emptyRun():activeRuns()[job.m]
  if(!run.step&&!run.attempted)player.starts++
  beforeXP=player.xp
  beforeRank=mastery().rank
  beforeBadges=badges()
  lastRating=0
  visit()
  audio.fx('call')
  activate()
}
function activate(){
  screen='play'
  pausedVoice=false
  step=job.k?{kind:'reply',goals:[job.k],...probes[job.k][job.v]}:mission.steps[run.step]
  step=storyStep(step)
  words=[]
  shuffled=(step.parts||[]).map((_,i)=>i)
  for(let i=shuffled.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
  }
  if(shuffled.length&&shuffled.every((n,i)=>n===i)) shuffled.reverse()
  guide=translated=allowOverride=false
  picked=-1
  result=feedback=null
  speech='ended'
  showingModel=false
  advanced=level(player,goals())===2 && step.kind==='order'
  const listening=step.kind==='listen'
  if(listening && run.attempted) run.assisted=true
  run.attempted=true
  run.heard=false
  mutedVoice=!autoVoice()
  subtitles=textShown=mutedVoice
  phonetics=player.phon
  if(listening&&phonetics)run.assisted=true
  save()
  drawTurn()
  if(autoVoice()) speakLine(false)
  else face?.say(step.line)
}
function speakLine(slow:boolean,model=false,again=false){
  const key=remaining()[0]||goals()[0]
  if(model&&!key)return
  if(!player.voiceLevel){
    subtitles=mutedVoice=true
    updateLine()
    return toast(tr('Sube la voz en Ajustes.','Raise the voice volume in Settings.'))
  }
  if(!model && step.kind==='listen' && (again||slow))run.assisted=true
  if(slow) run.assisted=true
  showingModel=model
  save()
  audio.speak(model?exampleFor(key).say:step.line,mission.lang,speaker(),slow,status=>{
    if(screen!=='play')return
    speech=status
    document.body.classList.toggle('talk',status==='playing')
    if(status==='playing' && !model){
      mutedVoice=false
      run.heard=true
    }
    if(status==='unavailable'){
      mutedVoice=true
      subtitles=true
      if(step.kind==='listen')run.heard=false
      save()
    }
    updateLine()
  })
}
function lineText(){
  const warning=!mutedVoice?'':!player.voiceLevel?tr('Voz silenciada','Voice muted'):
    speech==='unavailable'?tr('Audio interrumpido o sin voz local. Pulsa 1× para reintentar.','Audio interrupted or no local voice. Press 1× to retry.'):
    !player.voice?tr('Voz automática desactivada','Auto-play off'):''
  return (subtitles?'<blockquote lang="'+mission.lang+'">'+step.line+'</blockquote>':'')+
    (translated?'<p class="translation">'+target(step.meaning)+'</p>':'')+
    (phonetics?'<p class="phon">'+tr('Aprox.','Approx.')+' · '+step.phon+'</p>':'')+
    (warning?'<div class="voiceNote">'+warning+'</div>':'')
}
function updateLine(){
  if(!$('line'))return
  if(subtitles || translated || phonetics)textShown=true
  document.querySelector('[data-do="cc"]')?.setAttribute('aria-disabled',String(mutedVoice))
  $('line').innerHTML=lineText()
  $('live').textContent=speech==='playing'?(showingModel?tr('Ejemplo','Model'):tr('Hablando','Speaking')):speech==='loading'?tr('Conectando','Connecting'):mutedVoice?tr('Texto','Text'):tr('En línea','Connected')
  for(const [key,flag] of [['cc',subtitles],['translate',translated],['phon',phonetics]] as const){
    document.querySelector('[data-do="'+key+'"]')?.setAttribute('aria-pressed',String(flag))
  }
}
function drawTurn(preserveInput=false){
  const i=run.step,m=mission,a=speaker(),p=job.k || step.art!==undefined?missions[a]:m,count=job.k?1:m.steps.length
  const who=step.name||p.name,role=step.role||p.role
  const label=job.k?bi(topics[job.topic]):bi(m.title)
  const title=step.kind==='listen'?tr('Escucha','Listen'):step.kind==='choice'?tr('Decide','Decide'):step.kind==='order'&&!advanced?tr('Ordena','Build'):tr('Responde','Respond')
  const old=preserveInput?(($('answer') as HTMLTextAreaElement)?.value||''):''
  page(`<section class="stage enter">
    <div class="trackrow">${tool('pause','back',tr('Pausar y salir','Pause and exit'))}<div class="track">
      <div class="row"><small>${label}</small><small>${num(i+1)} / ${num(count)}</small></div>
      <div class="segments">${Array.from({length:count},(_,n)=>'<b class="'+(n<i?'past':n===i?'present':'')+'"></b>').join('')}</div></div></div>
    <div class="caller"><div><small><i></i> ${bi(role)}</small><strong>${who}</strong></div>
      <div class="signal"><div class="wave" aria-hidden="true">${'<b></b>'.repeat(27)}</div><small id="live" role="status"></small></div></div>
    <div class="controls">${btn('repeat',icon('repeat')+'1×','soft',tr('Repetir voz','Replay voice'))}${btn('slowLine','0.75×','soft',tr('Escuchar despacio','Listen slowly'))}
      ${btn('cc','CC','soft',tr('Subtítulos','Captions'))}${btn('translate',tr('Traducir','Translate'),'soft')}${btn('phon','Aa','soft',tr('Pronunciación aproximada','Spanish pronunciation guide'))}</div>
    <div id="line">${lineText()}</div>
    <div class="prompt"><div class="kicker">${title} <u></u> ${languageName(m.lang)}</div>
    <h2>${bi(step.task)}</h2></div>
    <div id="interaction"></div><div id="response" role="status"></div>
    </section>`,screen,a)
  updateLine()
  drawInteraction()
  if($('answer')) ($('answer') as HTMLTextAreaElement).value=old
}
function guideHTML(){
  const k=remaining()[0]||goals()[0],ch=exampleFor(k)
  if(!guide||!ch)return ''
  player.cards[k].seen=Date.now()
  save()
  return `<div class="guide"><strong lang="${mission.lang}">${ch.say}</strong>
    <p>${target(ch.meaning)}</p><div class="row">${btn('model',icon('play')+'1×','soft')}${btn('modelSlow','0.75×','soft')}${btn('hide',tr('Ocultar y repetir','Hide & recall'),'link')}</div>
    <p class="phon">≈ ${ch.phon}<br>${ch.ipa||''}</p><p class="note">${bi(ch.tip)}</p></div>`
}
function drawInteraction(){
  if(result){
    $('interaction').innerHTML=''
    drawFeedback()
    return
  }
  const existing=($('answer') as HTMLTextAreaElement)?.value||''
  if(step.options){
    $('interaction').innerHTML=step.options.map((op,i)=>btn('option:'+i,'<span>'+String.fromCharCode(65+i)+'</span>'+bi(op),'option'+(picked===i?' wrong':''))).join('')
  } else if(step.parts && !advanced){
    const parts=step.parts
    $('interaction').innerHTML=`<div class="sentence">${words.length?words.map((id,pos)=>btn('undo:'+pos,parts[id],'token chosen')).join(''):'<span>'+tr('Toca los bloques en orden','Tap the chunks in order')+'</span>'}</div>
      <div class="bank">${shuffled.map(id=>words.includes(id)?'<button class="token empty" disabled>'+parts[id]+'</button>':btn('word:'+id,parts[id],'token')).join('')}</div>
      <div class="row">${primary('check',tr('Confirmar','Check'))}${btn('help',tr('Ejemplo','Example'),'link')}${btn('clear',icon('repeat'),'link',tr('Reiniciar frase','Clear sentence'))}</div>${guideHTML()}`
  } else {
    const mode=level(player,goals())
    const tags=goals().length>1?'<div class="tasklist">'+goals().map(k=>'<span class="'+(run.done.includes(k)?'hit':'')+'">'+(run.done.includes(k)?'✓ ':'○ ')+bi(chunks[k].task)+'</span>').join('')+'</div>':''
    const placeholder=mission.lang==='en'?'Your reply…':'Uw antwoord…'
    $('interaction').innerHTML=tags+`
      <label for="answer" class="note">${mode===0?tr('Escribe tu respuesta. Si te atascas, abre el ejemplo.','Type your reply. Open the example if you get stuck.'):tr('Puedes decirlo antes de escribir. Sin micrófono.','Try saying it first, then type it. No microphone.')}</label>
      <textarea id="answer" lang="${mission.lang}" rows="2" autocomplete="off" maxlength="500" spellcheck="false" placeholder="${placeholder}"></textarea>
      <div class="row">${primary('send',tr('Enviar','Send'))}${btn('help',icon('book')+tr('Ejemplo','Example'),mode===0?'soft':'link')}
      ${advanced?btn('blocks',tr('Usar bloques','Use chunks'),'link'):''}</div>${guideHTML()}`
    ;($('answer') as HTMLTextAreaElement).value=existing
  }
  drawFeedback()
}
function drawFeedback(){
  const el=$('response')
  el.innerHTML=result?`<div class="success enter">${icon('check')}<span>${bi(result)}</span></div>
    <div class="row">${primary('next',job.k||run.step===mission.steps.length-1?tr('Ver resultado','View result'):tr('Continuar','Continue'))}
    <small class="reward">+10 XP</small></div>`:feedback?'<div class="feedback">'+bi(feedback)+'</div>'+(allowOverride?btn('manual',tr('Mi frase sí lo expresa · sin rango','My reply works · no rank credit'),'link'):''):''
  if(result||feedback)el.scrollIntoView({block:'nearest'})
}
function lose(msg:Bi,override=false){
  run.miss=true
  feedback=msg
  allowOverride=override
  face?.react(false)
  audio.fx('bad')
  save()
  drawFeedback()
}
function resolveTurn(message:Bi,ok:boolean,accepted=true){
  if(result)return
  audio.stop()
  document.body.classList.remove('talk')
  speech='ended'
  updateLine()
  result=message
  if(ok) run.score++
  const slot=step.kind==='listen'&&textShown?4:advanced?3:['listen','choice','order','reply'].indexOf(step.kind)
  if(step.kind!=='listen'||run.heard||textShown){
    player.stats[slot][1]++
    if(ok) player.stats[slot][0]++
  }
  commitTurn()
  face?.react(accepted)
  audio.fx(ok?'good':'token')
  drawInteraction()
  document.querySelector<HTMLButtonElement>('[data-do="next"]')?.focus({preventScroll:true})
}
function assessReply(manual=false){
  if(!remaining().length)return
  const input=$('answer') as HTMLTextAreaElement
  const value=input.value.trim()
  if(!value&&!manual){input.focus();return}
  if(!manual && !remaining().includes('repeatEN') && mission.lang==='en' && /^(?:sorry[ ,]*)?(?:(?:can|could|would) you (?:please )?(?:repeat (?:that|it)|say that again|speak more slowly)|pardon|come again)[?.! ]*$/i.test(value)){
    input.value=''
    feedback=['Buena aclaración. Escucha de nuevo.','Good clarification. Listen again.']
    allowOverride=false
    drawFeedback()
    speakLine(false,false,true)
    return
  }
  const accepted=manual?remaining().slice(0,1):remaining().filter(k=>judge(value,k,contextFor(k)))
  if(!accepted.length){
    const k=remaining()[0]
    const msg:Bi=contextFor(k)==='threePM'?['Recuerda a qué hora está libre Noor. Propón mover la reunión a esa hora.','Remember when Noor is free. Ask to move the meeting to that time.']:
      contextFor(k)==='numbers'?['Indica cuántos errores había antes y cuántos quedan. Usa “from … to …”.','Give the starting and ending error counts. Use “from … to …”.']:
      contextFor(k)==='reservation'?['Mira el nombre de la reserva. Puedes decir solo el nombre.','Check the booking name. Just the name is enough.']:
      contextFor(k)==='map'?['Menciona el mapa o los archivos que necesitas.','Mention the map or the files you need.']:
      k==='logs'?['¿Qué archivo debe enviarte? Pide los registros del fallo.','Which file do you need? Ask for the error logs.']:
      k==='receipt'&&/logs?/i.test(value)?['Alex no tiene registros internos. Pide el recibo.','Alex can’t access internal logs. Ask for a receipt.']:
      k==='update'&&/soon|later|asap/i.test(value)?['Da un plazo concreto, por ejemplo mañana.','Give a clear time, such as tomorrow.']:
      ['No reconocí esa parte. '+(job.k?step.task:chunks[k].task)[0],'I missed that part. '+(job.k?step.task:chunks[k].task)[1]]
    // Una interpretación dudosa no es un error demostrado.
    feedback=msg
    run.assisted=true
    save()
    allowOverride=true
    drawFeedback()
    return
  }
  if(manual && !allowOverride)return
  if(manual || allowOverride || accepted.some(k=>Date.now()-player.cards[k].seen<DAY))run.assisted=true
  const grade=run.miss?1:run.assisted?2:3
  for(const k of accepted){
    run.done.push(k)
    if(grade===3)run.independent++
    observe(player.cards[k],grade,Date.now(),job.v)
  }
  input.value=''
  allowOverride=false
  if(!remaining().length){
    const success:Bi=manual?['Autoevaluación guardada. Practícalo después sin el modelo.','Self-assessment saved. Try again later without the model.']:
      !job.k && accepted.includes('logs')?['Mara te envió los registros del error.','Mara sent you the error logs.']:
      grade===3?['Mensaje recibido sin pistas.','Message received without hints.']:['Mensaje recibido. Prueba sin ayuda la próxima vez.','Message received. Try without help next time.']
    resolveTurn(success,grade===3)
  } else {
    feedback=accepted.includes('receipt')?['Alex envió el comprobante P-482.','Alex sent receipt P-482.']:['Recibido. '+chunks[remaining()[0]].task[0],'Got it. '+chunks[remaining()[0]].task[1]]
    audio.fx('token')
    guide=false
    drawInteraction()
    $('answer').focus({preventScroll:true})
    save()
  }
}
// Confirmación atómica antes de mostrar la recompensa. El botón solo navega.
function commitTurn(){
  player.xp+=10
  const again=!job.k && run.step+1<mission.steps.length
  if(again){
    activeRuns()[job.m]={...emptyRun(),step:run.step+1,score:run.score,independent:run.independent,decision:run.decision}
    save()
    return
  }
  finalScore=run.score
  if(!job.k){
    if(player.story)player.decisions[job.m]=run.decision
    player.wins[job.m]++
    player.best[job.m]=Math.max(player.best[job.m],finalScore)
    activeRuns()[job.m]=emptyRun()
  }
  finishJob(player,job)
  finalAward=badges().filter(b=>!beforeBadges.some(a=>a[0]===b[0]))
  save()
}
function nextStep(){
  if(!result)return
  if(!job.k && run.step+1<mission.steps.length){
    run=activeRuns()[job.m]
    return activate()
  }
  audio.fx(mastery().rank>beforeRank?'rank':'win')
  victory()
}
function victory(){
  screen='win'
  const promoted=mastery().rank>beforeRank,rank=bi(ranks[mastery().rank])
  const chapter=job.k?tr('Reto completado','Challenge complete'):tr('Misión cumplida','Mission complete')
  const end=job.k?bi(step.task):bi(missionOutcome(mission,run.decision))
  const reward=finalAward.map(a=>'<span class="award">'+icon('medal')+bi(a)+'</span>').join('')
  const decision=mission.steps.find(s=>s.kind==='choice')
  const consequence=!job.k&&run.decision>=0&&decision?.feedback?bi(decision.feedback[run.decision]):''
  const short=player.today>=2 && localOK
  const k=job.k||(missionGoals[job.m].slice().sort((a,b)=>player.cards[a].due-player.cards[b].due)[0])
  const due=player.cards[k].due
  const date=new Date(due).toLocaleDateString(player.ui?'en-US':'es-DO',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
  const reminder=due&&localOK?'<p class="note">'+tr('Próximo repaso sugerido','Suggested review')+' · '+date+'<br>'+bi(chunks[k].task)+'</p>':''
  page(`<section class="stage ending enter">
    <div class="kicker">${icon('medal')}${chapter} <u></u> +${player.xp-beforeXP} XP</div>
    <h1>${promoted?tr('Ascenso','Rank up'):tr('Canal','Channel')}<br><em>${promoted?rank:tr('cerrado','closed')}</em></h1>
    <p>${end}</p>
    ${consequence?'<p class="note">'+consequence+'</p>':''}
    <div class="metric">${tr('Turnos al primer intento sin ayuda','First try without help')}<strong>${finalScore} / ${job.k?1:mission.steps.length}</strong></div>
    ${bar(finalScore,job.k?1:mission.steps.length)}
    <div class="metric">${tr('Objetivos expresados sin pistas','Skills used without hints')}<strong>${run.independent}</strong></div>
    <div class="row prizes">${reward}</div>${reminder}
    <div class="row taste"><span>${tr('¿Más de este tema?','More of this topic?')}</span>${btn('rate:1',tr('Sí','Yes'),lastRating===1?'pill active':'pill')}${btn('rate:-1',tr('Menos','Less'),lastRating===-1?'pill active':'pill')}</div>
    ${short?'<p class="note">'+tr('Buen momento para descansar. Tu progreso está guardado.','A good time for a break. Progress saved.')+'</p>':''}
    <div class="row">${job.k?primary('home',tr('Volver al inicio','Back home')):job.m>=seasonSize?primary('work',tr('Más situaciones','More situations')):primary('story',!player.story?tr('Modo historia','Story mode'):storyClosed()?tr('Ver desenlace','See ending'):tr('Siguiente capítulo','Next chapter'))}
      ${job.k?'':btn('home',tr('Práctica libre','Free play'),'link')}${btn('stats',tr('Mi progreso','My progress'),'soft')}</div>
    </section>`,screen,speaker())
}
