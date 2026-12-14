let job:PickJob, screen='home', popup='', lastRating=0
const cast=(j:PickJob)=>j.k?probes[j.k][j.v].art:j.m
const languageName=(lang:string)=>lang==='nl'?tr('Neerlandés','Dutch'):tr('Inglés','English')
const titles:Bi[][]=[
  [['Fallo en','The 4:55'],['producción','PM Bug']],
  [['Antes del','Before'],['café','coffee']],
  [['La','The'],['entrevista','interview']],
  [['La llave','The missing'],['perdida','key']],
  [['Al otro','Across'],['lado','the desk']]
]
function home(item?:PickJob){
  screen='home'
  if(player.story){player.story=false;save()}
  job=item||recommend(player)[0]
  const j=job,i=j.m,q=!!j.k,m=missions[i],a=cast(j),character=missions[a]
  const resume=!q&&(player.runs[i].step||player.runs[i].attempted)
  const heading=q?[tr('Reto','Quick'),tr('rápido','challenge')]:titles[i].map(bi)
  const done=player.wins.filter(Boolean).length

  const cards=missions.map((x,k)=>btn('select:'+k,`
      <img alt="" decoding="async" loading="lazy" src="${artFiles[x.art]}">
      <span class="cardText"><small>${num(k+1)} · ${x.lang.toUpperCase()}${k===4?tr(' · Epílogo',' · Epilogue'):''}</small><strong>${bi(x.title)}</strong></span>
      ${player.wins[k]?icon('check'):''}`,(!q && i===k?'selected ':'')+'card',bi(x.title)+' · '+languageName(x.lang)+(player.wins[k]?tr(' · Completada',' · Completed'):''),!q && i===k)).join('')
  page(`<section class="lobby enter">
    <div class="kicker"><i></i>${q?bi(topics[j.topic]):tr('Misión','Mission')+' '+num(i+1)}<u></u>${languageName(m.lang)} · ${m.lang==='en'?'A2':'A1'}</div>
    <h1>${heading[0]}<br><em>${heading[1]}</em></h1>
    <p class="deck">${q?bi(probes[j.k][j.v].task):bi(m.desc)}</p>
    <div class="row launch">${primary('start',resume?tr('Continuar','Resume'):q?tr('Aceptar reto','Take challenge'):player.wins[i]?tr('Repetir misión','Replay mission'):tr('Iniciar misión','Start mission'))}
      <span class="duration">${icon('clock')}${q?'1 min':'3–5 min'}</span></div>
    <div class="row extras">${btn('story',tr('Modo historia','Story mode'),'link storyLink')}${btn('swap',icon('repeat')+tr('Otra sugerencia','Another pick'),'link')}${btn('why',tr('¿Por qué?','Why?')+' ⓘ','link muted')}</div>
    </section>
    <aside class="identity"><small><i></i>${bi(character.role)}</small><strong>${character.name}</strong><span>${icon('pin')}${bi(character.location)}</span></aside>
    <section class="chapters"><div class="rail"><span data-short="${done} / 5">${tr('Temporada 01','Season 01')} <b>/</b> ${done} ${tr('de','of')} 5</span>
      ${btn('quick',icon('bolt')+tr('Reto de 1 min','1 min challenge'),'link')}${btn('book',icon('book')+tr('Frases','Phrases'),'link')}</div>
      <div class="cards">${cards}</div></section>`,screen,a)
  if(!localOK)toast(storageWarning())
}
function explain(){
  const c=player.cards[job.k]
  const text=job.k ? (c.tries?
    tr('Has practicado esta intención '+c.tries+' veces. En la práctica reciente '+(c.grade===3?'la expresaste sin modelo.':'necesitaste apoyo.'),
       'You practiced this skill '+c.tries+' times. In recent practice, '+(c.grade===3?'you recalled it independently.':'you needed support.')):
    tr('Aún no has probado esta intención.','You haven’t tried this skill yet.')):
    tr('Llevas '+player.runs[job.m].step+' de 6 turnos en este capítulo.','You are '+player.runs[job.m].step+' turns into this chapter.')
  return '<p>'+text+'</p><p>'+tr('La sugerencia combina tu objetivo, los temas que prefieres, errores recientes y tiempo desde la última práctica. Alterna contextos y reduce las repeticiones.','Your pick balances goals, preferred topics, recent mistakes and time since practice. It rotates contexts and limits repetition.')+'</p>'+btn('settings',tr('Ajustar preferencias','Edit preferences'),'soft')
}
function pickList(label:string,key:string,values:string[]){
  return `<label class="setting">${label}<select data-pref="${key}">${values.map((v,i)=>'<option value="'+i+'" '+((player as any)[key]===i?'selected':'')+'>'+v+'</option>').join('')}</select></label>`
}
function settings(){
  return pickList(tr('Interfaz','Interface'),'ui',['Español','English'])+
    pickList(tr('Práctica sugerida','Recommended practice'),'language',[tr('Ambos · prioridad inglés','Both · English first'),'English','Nederlands'])+
    pickList(tr('Objetivo','Goal'),'focus',[tr('Equilibrado','Balanced'),tr('Equipo técnico','Tech team'),tr('Entrevista','Interview'),tr('Viajes y hotel','Travel & hotel')])+
    pickList(tr('Sesión','Session'),'length',[tr('Automática','Automatic'),tr('Corta · 1 min','Quick · 1 min'),tr('Priorizar historias · 3–5 min','Prefer stories · 3–5 min')])+
    '<p class="micro">'+tr('Mis intereses','My interests')+'</p><div class="row">'+topics.map((t,i)=>btn('like:'+i,(player.likes[i]?'✓ ':'')+bi(t),player.likes[i]?'pill active':'pill')).join('')+'</div>'+
    audioSettings()+
    '<label class="setting">'+tr('Fonética aproximada','Spanish phonetics')+'<input type="checkbox" data-pref="phon" '+(player.phon?'checked':'')+'></label>'+
    pickList(tr('Gráficos','Graphics'),'quality',[tr('Automáticos','Auto'),tr('Ahorro','Eco'),tr('Altos','High')])+
    '<p class="note">'+tr('Solo se guarda el progreso y tus preferencias en este navegador. Sin micrófono ni envío de respuestas. Usa datos ficticios.','Only progress and preferences are saved in this browser. No microphone or answer uploads. Use fictional details.')+'</p>'+
    '<div class="row">'+primary('close',tr('Listo','Done'))+btn('reset',tr('Borrar progreso','Reset progress'),'link')+'</div>'
}
function report(){
  const {free,retained,rank}=mastery()
  const fmt=[tr('Escucha a la primera','First listen'),tr('Decisiones','Decisions'),tr('Orden sin pistas','Unaided ordering'),tr('Respuestas autónomas','Unaided responses'),tr('Comprensión por texto','Reading comprehension')]
  const row=(a:string,b:string)=>'<div class="metric"><span>'+a+'</span><strong>'+b+'</strong></div>'
  const total=Object.values(player.cards)
  const byLanguage=['en','nl'].map(lang=>{
    const set=keys.filter(k=>goalLang(k)===lang)
    const count=set.filter(k=>player.cards[k].retained).length
    return row(languageName(lang)+' · '+tr('recuerdo','recall'),count+' / '+set.length)
  }).join('')
  const awards=badges()
  return '<div class="rankbanner">'+icon('shield')+bi(ranks[rank])+' · '+player.xp+' XP</div>'+
    row(tr('Intenciones sin modelo','Skills used independently'),free+'/16')+bar(free,16)+
    row(tr('Recordadas tras 24 h','Recalled after 24 h'),retained+'/16')+bar(retained,16)+byLanguage+
    '<p class="note">'+tr('XP por práctica. Los primeros rangos exigen 3 y 7 intenciones sin modelo. Después de las 7, recuerda 3 y luego 8 tras al menos 24 h. El rango combina ambos idiomas.','XP rewards practice. Early ranks require 3 and 7 independent skills. After 7, recall 3 and then 8 after at least 24 hours. Rank spans both languages.')+'</p>'+
    fmt.map((v,i)=>row(v,player.stats[i].join(' / '))).join('')+
    row(tr('Días activos','Active days'),String(player.visits))+
    '<h3>'+tr('Recuerdo diferido','Delayed recall')+'</h3>'+[1,7,30].map((day,i)=>{
      const measured=total.filter(c=>c.checks[i])
      return row(tr('Desde el día ','From day ')+day,measured.length?measured.filter(c=>c.checks[i]===3).length+' / '+measured.length:'—')
    }).join('')+'<p class="note">'+tr('Primer reto por expresión en cada intervalo. Sin datos, no hay penalización. El rango no certifica fluidez oral.','First challenge per skill in each window. Missing observations are not failures. Rank does not certify speaking fluency.')+'</p>'+
    '<h3>'+tr('Logros','Achievements')+' · '+awards.length+'/6</h3><div class="row">'+awards.map(v=>'<span class="award">'+icon('medal')+bi(v)+'</span>').join('')+'</div>'+btn('book',icon('book')+tr('Ver mis frases','My phrases'),'soft')
}
function notebook(){
  return '<p class="note">'+tr('Escucha, imita el ritmo y prueba una situación nueva. Abrir una frase cuenta como apoyo por 24 h. Fonética aproximada.','Listen, imitate the rhythm and try a new situation. Opening a phrase counts as help for 24 hours. Phonetics approximate the sounds for Spanish speakers.')+'</p>'+
    keys.map(k=>{
      const c=player.cards[k],ch=chunks[k]
      const due=c.tries?c.due<=Date.now()?tr('Disponible','Due'):tr('En ','In ')+Math.ceil((c.due-Date.now())/DAY)+' d':tr('Nueva','New')
      return `<details data-key="${k}" class="entry"><summary><strong>${bi(ch.task)}</strong><small>${due}</small></summary>
      <strong lang="${goalLang(k)}">${ch.say}</strong><p>${ch.meaning[goalLang(k)==='en'?0:player.ui]}</p><p class="note">${ch.ipa||''} · ≈ ${ch.phon}<br>${bi(ch.tip)}</p>
      <p class="note">${tr('Sin modelo','Without a model')} · ${c.free}/${c.tries} &nbsp; ${tr('Recuerdo diferido','Delayed recall')} · ${c.retained}</p>
      <div class="row">${btn('hear:'+k,icon('play')+'1×','soft')}${btn('slow:'+k,'0.75×','soft')}${btn('train:'+k,tr('Practicar','Practice'),'soft')}</div></details>`
    }).join('')
}
function openPanel(which:string){
  if(screen==='play' && !popup && (speech==='loading'||speech==='playing')) pausedVoice=true
  const prior=popup
  const previous=document.activeElement as HTMLElement|null
  const restore=previous?.dataset?.pref==='ui'?'[data-pref="ui"]':
    previous?.dataset?.do?.startsWith('like:')?'[data-do="'+previous.dataset.do+'"]':''
  const soundOpen=modal.open && modal.querySelector?.('.mixer[open]')
  popup=which
  audio.stop()
  theme.sample(false)
  document.body.classList.remove('talk')
  const title=which==='settings'?tr('Ajustes','Settings'):which==='stats'?tr('Mi progreso','My progress'):which==='book'?tr('Frases clave','Key phrases'):which==='reset'?tr('¿Borrar todo?','Reset everything?'):bi(job.why)
  const body=which==='settings'?settings():which==='stats'?report():which==='book'?notebook():which==='reset'?'<p>'+tr('Se perderán las partidas y los repasos de esta temporada en este navegador.','All progress and reviews for this season in this browser will be lost.')+'</p>'+btn('erase',tr('Sí, borrar','Yes, reset'),'soft')+btn('close',tr('Cancelar','Cancel')):explain()
  modal.innerHTML='<div class="modalhead"><h2 id="modalTitle">'+title+'</h2>'+tool('close','close',tr('Cerrar','Close'))+'</div><div class="inside">'+body+'</div>'
  if(!modal.open) modal.showModal()
  else {
    if(prior===which && soundOpen)modal.querySelector?.('.mixer')?.setAttribute('open','')
    if(prior!==which)modal.scrollTop=0
    modal.querySelector?.<HTMLElement>(prior===which && restore?restore:'.modalhead button')?.focus()
  }
}
