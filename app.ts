function refresh(){
  if(screen==='story')story()
  else if(screen==='home')home(job)
  else if(screen==='play'){
    const replay=speech==='loading'||speech==='playing'
    speech='ended'
    drawTurn(true)
    if(replay && autoVoice() && !popup && !result)speakLine(false)
  } else victory()
}
function closePanel(){
  const restore=popup==='settings'?'settings':popup==='stats'?'stats':''
  if(modal.open) modal.close()
  if(restore)document.querySelector<HTMLButtonElement>('header [data-do="'+restore+'"]')?.focus({preventScroll:true})
  popup=''
  audio.stop()
  theme.sample(false)
  if(pausedVoice&&screen==='play'&&autoVoice()&&!result)speakLine(false)
  pausedVoice=false
}
function interaction(action:string,n:number){
  if(action==='cc'||action==='translate'||action==='phon'){
    if(action==='cc' && mutedVoice)return toast(tr('El texto sigue visible hasta que haya audio.','Captions stay on until audio is available.'))
    if(action==='cc')subtitles=!subtitles
    if(action==='translate')translated=!translated
    if(action==='phon')phonetics=!phonetics
    if((action==='cc' && subtitles && step.kind==='listen') ||
      (action==='translate' && translated) || (action==='phon' && phonetics))run.assisted=true
    updateLine()
    save()
    return
  }
  if(action==='repeat'||action==='slowLine')return speakLine(action==='slowLine',false,true)
  if(result){
    if(action==='next')nextStep()
    return
  }
  if(action==='help'||action==='hide'||action==='blocks'){
    if(action==='blocks')advanced=false
    guide=action==='help'?!guide:false
    run.assisted=true
    audio.stop()
    document.body.classList.remove('talk')
    speech='ended'
    updateLine()
    save()
    drawInteraction()
    if(guide)document.querySelector('.guide')?.scrollIntoView({block:'nearest'})
    else $('answer')?.focus()
    return
  }
  if(action==='model'||action==='modelSlow')return speakLine(action==='modelSlow',true)
  if(action==='option' && step.options && step.feedback){
    if(step.kind==='listen' && !run.heard && !textShown)return toast(tr('Espera al audio o activa los subtítulos.','Wait for audio or turn on captions.'))
    picked=n
    const correct=n===step.correct
    if(step.kind==='choice')run.decision=n
    if(step.kind==='listen'&&!correct){
      lose(step.feedback[n])
      drawInteraction()
      return
    }
    const eligible=step.kind!=='listen'||run.heard||textShown
    resolveTurn(step.feedback[n],correct&&!run.assisted&&!run.miss&&eligible,correct)
    return
  }
  if(action==='word'||action==='undo'||action==='clear'){
    if(action==='word'&&!words.includes(n))words.push(n)
    if(action==='undo')words.splice(n,1)
    if(action==='clear')words=[]
    audio.fx('token')
    feedback=null
    drawInteraction()
    const focus=words.length===shuffled.length?'check':'word'
    document.querySelector<HTMLButtonElement>('[data-do^="'+focus+'"]')?.focus({preventScroll:true})
  }
  if(action==='check'&&step.parts){
    if(words.length!==step.parts.length) return toast(tr('Usa todos los bloques.','Use all the chunks.'))
    if(!words.every((x,i)=>x===i)){
      words=[]
      const first=step.parts[0]
      lose(['Empieza con «'+first+'». Inténtalo de nuevo.','Start with “'+first+'”. Try again.'])
      drawInteraction()
      return
    }
    const k=goals()[0]
    observe(player.cards[k],run.miss?1:2,Date.now())
    resolveTurn([chunks[k].say+' · '+chunks[k].meaning[0],chunks[k].say+(mission.lang==='nl'?' · '+chunks[k].meaning[1]:'')],!run.assisted&&!run.miss)
  }
  if(action==='send'||action==='manual')assessReply(action==='manual')
}
function act(code:string){
  const [action,arg]=code.split(':')
  const n=Number(arg)
  if(['settings','why','stats','book','reset'].includes(action))return openPanel(action)
  if(action==='section' && popup==='settings' && n!==preferencePage){
    preferencePage=n
    audio.stop()
    theme.sample(false)
    modal.querySelectorAll<HTMLButtonElement>('.section').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)))
    modal.querySelectorAll<HTMLElement>('.inside>section').forEach((section,i)=>section.hidden=i!==n)
    modal.scrollTop=0
    return
  }
  if(action==='work')return openPanel('work')
  if(action==='office' && popup==='work' && workMissions[n]){
    closePanel()
    player.story=false
    answering=false
    return begin(jobMission(seasonSize+n))
  }
  if(action==='music')return theme.toggle()
  if(action==='close')return closePanel()
  if(action==='restartStory' && screen==='story' && storyClosed()){
    player.decisions.fill(-1)
    player.storyRuns=missions.slice(0,seasonSize).map(()=>emptyRun())
    player.promise=0
    answering=false
    return story()
  }
  if(action==='pause' && !job.k && job.m>=seasonSize){
    home(job)
    return openPanel('work')
  }
  if(action==='pause')return act(player.story && !job.k?'story':'home')
  if(action==='story'){
    answering=false
    return story()
  }
  if(action==='answerCall'){
    answering=true
    story()
    return playOpening()
  }
  if(action==='replayCall')return playOpening(true)
  if(action==='sample')return sampleVoice(arg==='nl'?'nl':'en')
  if(action==='promise'){
    player.promise=n
    answering=false
    return begin(job)
  }
  if(action==='erase'){
    pausedVoice=answering=false
    player=blank()
    localOK=true
    visit()
    closePanel()
    applyAudio()
    effects()
    return story()
  }
  if(action==='lang'){
    player.ui=1-player.ui
    save()
    return refresh()
  }
  if(action==='like'){
    player.likes[n]=1-player.likes[n]
    save()
    if(screen==='home')home()
    openPanel('settings')
    return
  }
  if(action==='hear'||action==='slow'){
    if(!player.voiceLevel){
      const node=modal.querySelector('[data-do="'+code+'"]')
      if(node)node.textContent=tr('Voz silenciada','Voice muted')
      return
    }
    const m=missionGoals.findIndex(gs=>gs.includes(arg))
    audio.speak(chunks[arg].say,goalLang(arg),m,action==='slow',s=>{
      if(s==='unavailable'){
        const node=modal.querySelector('[data-do="'+code+'"]')!
        if(node)node.textContent=tr('Sin voz local','No local voice')
      }
    })
    return
  }
  if(action==='train'){
    closePanel()
    player.cards[arg].seen=Date.now()
    return begin(jobProbe(arg,player.cards[arg].variant===0?1:0))
  }
  if(action==='home'){
    answering=false
    pausedVoice=false
    return home()
  }
  if(action==='swap'){
    player.deferred=job.id
    player.snooze=Date.now()+3600000
    save()
    const list=recommend(player)
    return home(list.find(x=>x.id!==job.id)||list[0])
  }
  if(action==='quick')return begin(recommend(player,Date.now(),true)[0])
  if(action==='select'){
    home(jobMission(n))
    document.querySelector<HTMLButtonElement>('[data-do="start"]')?.focus({preventScroll:true})
    return
  }
  if(action==='start')return begin(job)
  if(action==='rate' && !lastRating){
    player.affinity[job.topic]=clip(player.affinity[job.topic]+n*2,-4,4)
    lastRating=n
    save()
    victory()
    return
  }
  if(screen==='play')interaction(action,n)
}
document.addEventListener('click',event=>{
  const b=(event.target as Element).closest<HTMLButtonElement>('button[data-do]')
  if(!b||b.disabled)return theme.gesture()
  audio.unlock()
  const code=b.dataset.do!
  if(!/^(start|word|next|option|send|check)/.test(code))audio.fx('tap')
  act(code)
  if(code!=='music')theme.gesture()
})
document.addEventListener('input',event=>{
  const elem=event.target as HTMLInputElement
  if(elem.dataset.level)adjustLevel(elem,false)
})
document.addEventListener('change',e=>{
  const elem=e.target as HTMLInputElement
  if(elem.dataset.level)return adjustLevel(elem,true)
  const k=elem.dataset.pref
  if(!k || !['ui','focus','language','length','quality','phon','voice','fx','menuMusic'].includes(k))return
  ;(player as any)[k]=elem.type==='checkbox'?elem.checked:Number(elem.value)
  applyAudio()
  audio.unlock()
  if(k==='quality')effects()
  if(screen==='play'&&step.kind==='listen'&&(k==='voice'||k==='phon'))run.assisted=true
  if(k==='phon')phonetics=player.phon
  if(k==='voice'){
    mutedVoice=!autoVoice()
    if(mutedVoice)subtitles=true
    else if(screen==='play'&&!result)pausedVoice=true
  }
  save()
  if(k==='fx'||k==='menuMusic'){
    if(k==='fx' && player.fx)audio.fx('token')
    return
  }
  if(screen==='home')home(['language','length','focus'].includes(k)?undefined:job)
  else refresh()
  if(k==='ui')openPanel('settings')
})
document.addEventListener('keydown',e=>{
  if(modal.open || e.isComposing || e.altKey || e.ctrlKey || e.metaKey)return
  if(e.key==='Tab')theme.gesture()
  if(e.key==='Escape'&&screen!=='home')act(screen==='play'?'pause':'home')
  if(e.target===$('answer') && e.key==='Enter'&&!e.shiftKey){
    e.preventDefault()
    act('send')
  }
  if(screen==='play'&&step.options&&!result&&['1','2','3'].includes(e.key))act('option:'+(Number(e.key)-1))
})
modal.addEventListener('cancel',event=>{event.preventDefault();closePanel()})
modal.addEventListener('click',event=>{
  const entry=(event.target as Element).closest<HTMLElement>('.entry')
  const k=entry?.dataset.key
  if(validKey(k)){
    player.cards[k].seen=Date.now()
    save()
  }
},true)
if(typeof matchMedia==='function')matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',effects)
document.addEventListener('visibilitychange',effects)
window.addEventListener('resize',effects)
visit()
applyAudio()
if(player.story)story()
else home()
