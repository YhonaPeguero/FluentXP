// Las repeticiones libres conservan el aprendizaje sin reescribir el relato.
const chapterIndex = () => player.decisions.findIndex(choice => choice < 0)
// El caso termina con Alex. El epílogo conserva su propia partida y se puede omitir.
const epilogueIndex = 4
const storyClosed = () => player.decisions.slice(0, epilogueIndex).every(choice => choice >= 0)
const activeRuns = () => player.story ? player.storyRuns : player.runs
const openingLine = 'I booked one room. Why did I pay twice?'
let answering = false

function storyText(index:number){
  const [release, access, interview, ferry, desk] = player.decisions
  const ending: Bi = [ferry === 0 ? 'Te llega una foto de Alex desde el ferry. «¡Llegué a tiempo! Gracias por guardar mi bolso». Noor te invita a diseñar la próxima versión con recepción.' : ferry === 1 ? 'Alex perdió el ferry. Tú y Noor acuerdan ofrecer guardar el equipaje cuando un huésped tenga prisa.' : 'Recepción te enseña el registro de la llave bloqueada. Con Noor diseñas una alternativa segura para los huéspedes que llegan con prisa.',
     ferry === 0 ? 'Alex sends a photo from the ferry. “I made it! Thanks for storing my bag.” Noor invites you to design the next release with the front desk.' : ferry === 1 ? 'Alex missed the ferry. You and Noor change the desk guide so staff offer luggage storage as soon as a guest says they’re in a hurry.' : 'The desk shows you the blocked key record. You and Noor design a safer option for guests in a hurry.']
  const scenes:Bi[] = [
    ['Son las 4:55. Alex reservó una habitación y pagó dos veces. Contesta en inglés y descubre qué falló antes de publicar la nueva versión.', 'It’s 4:55. Alex booked one room and paid twice. Answer in English and find the bug before the next release.'],
    [release === 2 ? 'Mara siguió tu plan. La versión está en pausa y Leo te pide que pruebes el arreglo.' : 'Mara detuvo la versión por precaución. Leo te pide que pruebes el arreglo antes de publicarla.',
     release === 2 ? 'Mara followed your plan. The release is on hold and Leo needs you to test the fix.' : 'Mara paused the release as a precaution. Leo wants you to test the fix first.'],
    [access === 0 ? 'La prueba lleva tu firma. Noor, directora de una plataforma de hoteles, quiere entrevistarte.' : 'Noor tiene el informe de la prueba del equipo. En la entrevista quiere saber qué hiciste tú.',
     access === 0 ? 'Your name is on the test. Noor runs a hotel platform and wants to interview you.' : 'Noor has the team’s test report. In the interview she wants to know what you did.'],
    [interview === 1 ? 'Noor recuerda cómo explicaste el doble cargo. Te pasa una llamada real. Reconoces la voz.' : 'Noor te da otra oportunidad para explicarte sin tecnicismos. Al otro lado de la línea reconoces una voz.',
     interview === 1 ? 'Noor remembers how you explained the double charge. She puts a real call through. You know that voice.' : 'Noor gives you another chance to use plain language. You recognize the voice on the line.'],
    ending,
    ending
  ]
  const notes:Bi[] = [
    ['Alex Kim · Inglés A2 · 3–5 min','Alex Kim · English A2 · 3–5 min'],
    ['Un pedido. Dos cargos. ¿Se repetirá con tu arreglo?','One order. Two charges. Will your fix hold?'],
    ['«Cuéntame cómo ayudaste a Alex».','“Tell me how you helped Alex.”'],
    ['«Me devolvieron el segundo cargo. Estoy en el hotel. ¿Tienes un minuto?»','“I got my refund. I’m at the hotel. Got a minute?”'],
    ['Historia en inglés completada','English story complete'],
    [desk === 1 ? 'En el reverso del vale de café, Finn escribió «Goed gedaan!» · ¡Bien hecho!' : 'Finn se despide. «Tot ziens!» · ¡Hasta pronto!',
     desk === 1 ? 'On the back of your coffee voucher, Finn wrote “Goed gedaan!” · Well done!' : 'Finn waves goodbye. “Tot ziens!” · See you soon!']
  ]
  return [bi(scenes[index]), bi(notes[index])]
}

function projection(index:number){
  const labels = ['P-482','P-482','19:15','ALEX','NL','04 / 04']
  const tags = [
    tr('Pago','Payment'),tr('Prueba','Test'),tr('Entrevista','Interview'),
    tr('Reserva','Booking'),tr('Recepción','Front desk'),tr('Caso cerrado','Case closed')
  ]
  return `<div class="projector" aria-hidden="true">
    <div class="orbit"></div><div class="beam"></div>
    <div class="holo"><div class="glass">
      <small>FXP / ${tags[index]}</small>
      <strong>${labels[index]}</strong><div class="barcode"></div>
    </div></div>
  </div>`
}

function story(){
  screen='story'
  player.story=true
  save()
  const current=chapterIndex()
  const end=current<0
  const i=end?seasonSize:current
  job=jobMission(end?0:i)
  const resume=!end && (player.storyRuns[i].attempted || player.storyRuns[i].step>0)
  const finale=i===epilogueIndex && !resume
  const incoming=i===0 && !resume && player.promise===0
  const [text,note]=storyText(i)
  const prompt=answering && incoming
  const title=end?tr('Hasta pronto','See you soon'):
    finale?tr('Caso cerrado','Case closed'):
    prompt?'Alex Kim':incoming?tr('Llamada entrante','Incoming call'):bi(missions[i].title)
  const copy=prompt?tr('Mara, tu supervisora, llama por la otra línea. ¿Le pides a Alex que espere o prometes devolverle la llamada?', 'Mara, your team lead, is on the other line. Ask Alex to wait or promise to call back.'):
    end?tr('Ya conoces los dos lados del mostrador. Vuelve a practicar o toma otras decisiones en la historia.', 'You’ve seen both sides of the desk. Practice again or try different choices in the story.'):
    resume || (i===0 && !incoming)?bi(missions[i].desc):text
  const dispatch=prompt?'<span lang="en">“'+openingLine+'”</span>':
    resume?bi(missions[i].location):note
  const action=end?primary('home',tr('Práctica libre','Free play')):finale?
    primary('home',tr('Práctica libre','Free play'))+btn('start',tr('Epílogo opcional · Neerlandés A1','Optional epilogue · Dutch A1'),'soft'):prompt?
    ['Please stay on the line.','I’ll call you back.'].map((line,k)=>btn('promise:'+(k+1),'<span lang="en">'+line+'</span>'+icon('next'),'soft pledge')).join(''):
    primary(incoming?'answerCall':'start',incoming?tr('Contestar','Answer call'):resume?tr('Continuar llamada','Resume call'):tr('Iniciar capítulo','Start chapter'))
  const progress=(end || i===epilogueIndex && resume)?tr('Epílogo','Epilogue'):num(Math.min(i+1,epilogueIndex))+' / '+num(epilogueIndex)
  page(`<section class="story enter">
    <div class="kicker"><i></i>${tr('El último ferry','The last ferry')} <u></u> ${progress}</div>
    <h1>${title}</h1>
    <div class="dispatch">${icon('wave')} ${dispatch}</div>
    <p>${copy}</p>
    <div class="row actions">${action}</div>
    <div class="row exits">${end||finale?btn('restartStory',tr('Volver a jugar la historia','Replay story'),'link'):btn('home',tr('Práctica libre','Free play'),'link')}
    ${prompt?btn('replayCall',icon('repeat')+tr('Escuchar','Listen'),'link'):''}</div>
    ${prompt?'':workLink()}
    <div class="filmstrip"  aria-hidden="true">${missions.slice(0,epilogueIndex).map((m,k)=>'<b class="'+(player.decisions[k]>=0?'done':i===k?'now':'')+'"></b>').join('')}</div>
    </section>${projection(finale?seasonSize:i)}`,screen,incoming||finale?3:i)
  if(!localOK)toast(storageWarning())
}

function playOpening(manual=false){
  if(!autoVoice() && !manual)return face?.say(openingLine)
  if(!player.voiceLevel)return toast(tr('Sube la voz en Ajustes.','Raise the voice volume in Settings.'))
  audio.speak(openingLine,'en',3,false,state=>{
    if(state==='unavailable')toast(tr('Sin voz local. Sigue con el texto.','No local voice. Follow the text.'))
  })
}

function storyStep(original:Step){
  if(job.k || !player.story || job.m!==0 || original.art!==3 || !player.promise)return original
  const cue=player.promise===1?
    dialogue('Thanks for staying with me. What do you need? When will I hear back?', 'Gracias por seguir conmigo. ¿Qué necesitas? ¿Cuándo me avisarás?', 'zanks for STÉI-in uiz mi. uat du yu NÍD? uén uil ai jir BÁK?'):
    dialogue('You called back! What do you need? When will I hear back?', '¡Me devolviste la llamada! ¿Qué necesitas? ¿Cuándo me avisarás?', 'yu kold BÁK! uat du yu NÍD? uén uil ai jir BÁK?')
  return {...original,...cue}
}
