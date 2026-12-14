let job:PickJob, screen='home', popup='', lastRating=0
const cast=(j:PickJob)=>j.k?probes[j.k][j.v].art:missions[j.m].art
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
  const j=job,i=j.m,q=!!j.k,m=missions[i],a=cast(j),character=q?missions[a]:m
  const resume=!q&&(player.runs[i].step||player.runs[i].attempted)
  const heading=q?[tr('Reto','Quick'),tr('rápido','challenge')]:i>=seasonSize?[bi(m.title),m.name.split(' ')[0]]:titles[i].map(bi)
  const done=player.wins.slice(0,seasonSize).filter(Boolean).length

  const cards=missions.slice(0,seasonSize).map((x,k)=>btn('select:'+k,`
      <img alt="" decoding="async" loading="lazy" src="${artFiles[x.art]}">
      <span class="cardText"><small>${num(k+1)} · ${x.lang.toUpperCase()}${k===4?tr(' · Epílogo',' · Epilogue'):''}</small><strong>${bi(x.title)}</strong></span>
      ${player.wins[k]?icon('check'):''}`,(!q && i===k?'selected ':'')+'card',bi(x.title)+' · '+languageName(x.lang)+(player.wins[k]?tr(' · Completada',' · Completed'):''),!q && i===k)).join('')
  page(`<section class="lobby enter">
    <div class="kicker"><i></i>${q?bi(topics[j.topic]):i>=seasonSize?tr('En el trabajo','At work'):tr('Misión','Mission')+' '+num(i+1)}<u></u>${languageName(m.lang)} · ${m.lang==='en'?'A2':'A1'}</div>
    <h1 class="${!q && i>=seasonSize?'officeTitle':''}">${heading[0]}<br><em>${!q && i>=seasonSize?tr('con ','with '):''}${heading[1]}</em></h1>
    <p class="deck">${q?bi(probes[j.k][j.v].task):bi(m.desc)}</p>
    <div class="row launch">${primary('start',resume?tr('Continuar','Resume'):q?tr('Aceptar reto','Take challenge'):player.wins[i]?tr('Repetir misión','Replay mission'):tr('Iniciar misión','Start mission'))}
      <span class="duration">${icon('clock')}${q?'1 min':'3–5 min'}</span></div>
    <div class="row extras">${btn('story',tr('Modo historia','Story mode'),'link storyLink')}${btn('swap',icon('repeat')+tr('Otra sugerencia','Another pick'),'link')}${btn('why',tr('¿Por qué?','Why?')+' ⓘ','link muted')}</div>
    </section>
    <aside class="identity"><small><i></i>${bi(character.role)}</small><strong>${character.name}</strong><span>${icon('pin')}${bi(character.location)}</span></aside>
    <section class="chapters">${workLink()}<div class="rail"><span data-short="${done} / 5">${tr('Temporada 01','Season 01')} <b>/</b> ${done} ${tr('de','of')} 5</span>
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
    tr('Llevas '+player.runs[job.m].step+' de '+missions[job.m].steps.length+' turnos en esta misión.','You are '+player.runs[job.m].step+' turns into this mission.')
  return '<p>'+text+'</p><p>'+tr('La sugerencia combina tu objetivo, los temas que prefieres, errores recientes y tiempo desde la última práctica. Alterna contextos y reduce las repeticiones.','Your pick balances goals, preferred topics, recent mistakes and time since practice. It rotates contexts and limits repetition.')+'</p>'+btn('settings',tr('Ajustar preferencias','Edit preferences'),'soft')
}
function pickList(label:string,key:string,values:string[]){
  return `<label class="setting">${label}<select data-pref="${key}">${values.map((v,i)=>'<option value="'+i+'" '+((player as any)[key]===i?'selected':'')+'>'+v+'</option>').join('')}</select></label>`
}
let preferencePage=0
function settings(){
  const names=[tr('Práctica','Practice'),tr('Sonido','Sound'),tr('Pantalla','Display')]
  const interests=topics.map((topic,i)=>btn('like:'+i,
    icon('check')+bi(topic),'pill',bi(topic),!!player.likes[i])).join('')
  const practice=pickList(tr('Idioma de práctica','Practice language'),'language',[tr('Ambos · inglés primero','Both · English first'),'English','Nederlands'])+
    pickList(tr('Objetivo','Goal'),'focus',[tr('Equilibrado','Balanced'),tr('Equipo técnico','Tech team'),tr('Entrevista','Interview'),tr('Viajes y hotel','Travel & hotel')])+
    pickList(tr('Duración','Length'),'length',[tr('Automática','Automatic'),tr('Reto · 1 min','Challenge · 1 min'),tr('Historia · 3–5 min','Story · 3–5 min')])+
    '<h3>'+tr('Mis intereses','My interests')+'</h3><div class="interests">'+interests+'</div>'+
    '<p class="note">'+tr('Personaliza tu práctica libre.','Tailor your free play suggestions.')+'</p>'
  const display=pickList(tr('Idioma de la interfaz','Interface language'),'ui',['Español','English'])+
    pickList(tr('Gráficos','Graphics'),'quality',[tr('Automáticos','Auto'),tr('Ahorro de energía','Power saving'),tr('Altos','High')])+
    '<label class="setting">'+tr('Guía de pronunciación','Pronunciation guide')+'<input type="checkbox" data-pref="phon" '+(player.phon?'checked':'')+'></label>'+
    '<p class="note">'+tr('Muestra una pronunciación aproximada para hispanohablantes.','Show an approximate pronunciation guide for Spanish speakers.')+'</p>'+
    '<h3>'+tr('Datos locales','Local data')+'</h3><p class="note">'+tr('Tu progreso se guarda en este navegador. El juego no usa el micrófono ni envía tus respuestas.','Progress stays in this browser. The game never uses your microphone or sends your answers.')+'</p>'+
    btn('reset',tr('Borrar progreso','Reset progress'),'link danger')
  return '<div class="sections" role="group" aria-label="'+tr('Secciones de ajustes','Settings sections')+'">'+
    names.map((name,i)=>btn('section:'+i,name,'section','',preferencePage===i)).join('')+'</div>'+
    [practice,audioSettings(),display].map((content,i)=>
      '<section aria-label="'+names[i]+'"'+(preferencePage===i?'':' hidden')+'>'+content+'</section>').join('')+
    '<div class="actionsEnd"><span>'+ (localOK?icon('check')+tr('Guardado automático','Auto-save on'):tr('Solo esta sesión','Session only'))+
    '</span>'+primary('close',tr('Listo','Done'))+'</div>'
}
function report(){
  const {free,retained,rank}=mastery()
  const fmt=[tr('Escucha a la primera','First listen'),tr('Decisiones','Decisions'),tr('Orden sin pistas','Unaided ordering'),tr('Respuestas autónomas','Unaided responses'),tr('Comprensión por texto','Reading comprehension')]
  const row=(a:string,b:string)=>'<div class="metric"><span>'+a+'</span><strong>'+b+'</strong></div>'
  const total=Object.values(player.cards)
  const byLanguage=['en','nl'].map(lang=>{
    const set=keys.filter(k=>goalLang(k)===lang)
    const count=set.filter(k=>player.cards[k].retained).length
    return row(languageName(lang),count+' / '+set.length)
  }).join('')
  const awards=badges()
  return '<div class="rankbanner">'+icon('shield')+bi(ranks[rank])+' · '+player.xp+' XP</div>'+
    row(tr('Objetivos sin pistas','Skills used independently'),free+' / '+keys.length)+bar(free,keys.length)+
    row(tr('Objetivos recordados tras 24 h','Recalled after 24 h'),retained+' / '+keys.length)+bar(retained,keys.length)+'<div class="languages">'+byLanguage+'</div>'+
    '<details class="rankHelp"><summary>'+tr('Cómo subir de rango','How to rank up')+'</summary><p class="note">'+tr('Ganas XP al practicar. Cumple primero 3 y luego 7 objetivos sin pistas. Para los últimos dos rangos, recuerda 3 y luego 8 tras 24 horas o más. Cuentan ambos idiomas.','Earn XP by practicing. Use 3 and then 7 skills without hints. For the last two ranks, recall 3 and then 8 skills after at least 24 hours. Both languages count.')+'</p></details>'+
    '<h3>'+tr('Resultados','Results')+'</h3>'+
    fmt.map((v,i)=>row(v,player.stats[i][1]?player.stats[i].join(' / '):'—')).join('')+
    row(tr('Días activos','Active days'),String(player.visits))+
    '<h3>'+tr('Lo que recuerdas','Delayed recall')+'</h3>'+[1,7,30].map((day,i)=>{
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
      <p class="note">${tr('Sin modelo','Without a model')} · ${c.free}/${c.tries} &nbsp; ${tr('Lo que recuerdas','Delayed recall')} · ${c.retained}</p>
      <div class="row">${btn('hear:'+k,icon('play')+'1×','soft')}${btn('slow:'+k,'0.75×','soft')}${btn('train:'+k,tr('Practicar','Practice'),'soft')}</div></details>`
    }).join('')
}
function openPanel(which:string){
  if(screen==='play' && !popup && (speech==='loading'||speech==='playing')) pausedVoice=true
  const prior=popup
  const previous=document.activeElement as HTMLElement|null
  const restore=previous?.dataset?.pref==='ui'?'[data-pref="ui"]':
    previous?.dataset?.do?.startsWith('like:')?'[data-do="'+previous.dataset.do+'"]':''
  if(which==='settings' && prior!=='settings' && prior!=='reset')preferencePage=0
  modal.dataset.panel=which
  popup=which
  audio.stop()
  theme.sample(false)
  document.body.classList.remove('talk')
  const mark=which==='settings'?'gear':which==='stats'?'shield':which==='book'?'book':'target'
  const title=which==='work'?tr('Inglés en el trabajo','English at work'):which==='settings'?tr('Ajustes','Settings'):which==='stats'?tr('Mi progreso','My progress'):which==='book'?tr('Frases clave','Key phrases'):which==='reset'?tr('¿Borrar todo?','Reset everything?'):bi(job.why)
  const reset='<p>'+tr('Se borrarán tus partidas, XP, repasos y preferencias de este navegador. Esta acción es permanente.','All saves, XP, reviews and preferences in this browser will be permanently removed.')+'</p>'+
    '<div class="row">'+primary('settings',tr('Cancelar','Cancel'))+btn('erase',tr('Sí, borrar','Reset everything'),'soft danger')+'</div>'
  const body=which==='work'?workList():which==='settings'?settings():which==='stats'?report():which==='book'?notebook():which==='reset'?reset:explain()
  modal.innerHTML='<div class="modalhead"><h2 id="modalTitle">'+icon(mark)+title+'</h2>'+tool('close','close',tr('Cerrar','Close'))+'</div><div class="inside">'+body+'</div>'
  if(!modal.open){
    modal.showModal()
    modal.scrollTop=0
  }
  else {
    if(prior!==which)modal.scrollTop=0
    modal.querySelector?.<HTMLElement>(prior===which && restore?restore:'.modalhead button')?.focus()
  }
}

function workLink(){
  const done=player.wins.slice(seasonSize).filter(Boolean).length
  return btn('work',icon('target')+tr('Inglés en el trabajo','English at work')+
    '<small>'+done+' / '+workMissions.length+'</small>'+icon('next'),'workLink')
}
function workList(){
  const intro=tr('Elige una conversación. Cada una dura unos 3 minutos.','Pick a conversation. Each takes about 3 minutes.')
  return '<p class="note">A2 · '+intro+'</p><div class="officeGrid">'+workMissions.map((m,n)=>{
    const i=seasonSize+n
    const run=player.runs[i]
    const status=run.attempted || run.step?tr('Continuar','Resume')+' · '+(run.step+1)+'/'+m.steps.length:
      player.wins[i]?icon('check')+tr('Repetir','Replay'):m.name.split(' ')[0]
    return btn('office:'+n,'<img alt="" src="'+artFiles[m.art]+'"><small>'+status+'</small><strong>'+bi(m.title)+'</strong>','officeCard')
  }).join('')+'</div>'
}
