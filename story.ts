// Las repeticiones libres conservan el aprendizaje sin reescribir el relato.
const chapterIndex = () => player.decisions.findIndex(choice => choice < 0)
const activeRuns = () => player.story ? player.storyRuns : player.runs
const openingLine = 'I booked one room. Why did I pay twice?'
let answering = false

function storyText(index:number){
  const [release, access, interview, ferry, desk] = player.decisions
  const scenes:Bi[] = [
    ['Son las 4:55. Estás a punto de cerrar la laptop cuando entra una llamada desde el puerto. Alex pide hablar con quien escribió el código.','It’s 4:55. You’re closing your laptop when a call comes in from the harbor. Alex wants to speak to whoever wrote the code.'],
    [release === 2 ? 'Leo siguió tu plan y detuvo la versión. Al amanecer te manda una captura.' : 'Mara detuvo la versión. Al amanecer Leo te manda una captura.',
     release === 2 ? 'Leo followed your plan and held the release. At sunrise he sends a screenshot.' : 'Mara held the release. At sunrise Leo sends a screenshot.'],
    [access === 0 ? 'La prueba lleva tu firma. Noor, directora de una plataforma de hoteles, quiere entrevistarte.' : 'Noor tiene el informe de la prueba del equipo. En la entrevista quiere saber qué hiciste tú.',
     access === 0 ? 'Your name is on the test. Noor runs a hotel platform and wants to interview you.' : 'Noor has the team’s test report. In the interview she wants to know what you did.'],
    [interview === 1 ? 'Noor recuerda cómo explicaste el doble cargo. Te pasa una llamada real. Reconoces la voz.' : 'Noor te da otra oportunidad para explicarte sin tecnicismos. Al otro lado de la línea reconoces una voz.',
     interview === 1 ? 'Noor remembers how you explained the double charge. She puts a real call through. You know that voice.' : 'Noor gives you another chance to use plain language. You recognize the voice on the line.'],
    [ferry === 0 ? 'Alex llegó al muelle a tiempo. Ahora te toca ser huésped. Finn te recibe en neerlandés.' : ferry === 1 ? 'Alex perdió el último ferry. Al día siguiente vas al hotel para entender la espera. Finn te recibe en neerlandés.' : 'Tras comprobar la identidad de Alex, recepción te invita a vivir la experiencia del huésped. Finn habla neerlandés.',
     ferry === 0 ? 'Alex reached the pier in time. Now you’re the guest. Finn greets you in Dutch.' : ferry === 1 ? 'Alex missed the last ferry. The next morning you visit the hotel to understand the delay. Finn greets you in Dutch.' : 'After checking Alex’s ID, the front desk invites you to try the guest experience. Finn speaks Dutch.'],
    [ferry === 0 ? 'Te llega una foto de Alex desde el ferry. «Gracias por encontrar dónde guardar mi bolso». Noor te invita a diseñar la próxima versión con recepción.' : ferry === 1 ? 'A la mañana siguiente Alex vuelve al puerto. Con Noor añades al protocolo una pregunta que ayer faltó. «¿A qué hora sale tu barco?»' : 'Recepción te enseña el registro de la llave bloqueada. Con Noor diseñas una alternativa segura para los huéspedes que llegan con prisa.',
     ferry === 0 ? 'Alex sends a photo from the ferry. “Thanks for finding a place for my bag.” Noor invites you to design the next release with the front desk.' : ferry === 1 ? 'Alex returns to the pier the next morning. You and Noor add the question you missed yesterday. “When does your ferry leave?”' : 'The desk shows you the blocked key record. You and Noor design a safer option for guests in a hurry.']
  ]
  const notes:Bi[] = [
    ['Alex Kim · Hotel del puerto','Alex Kim · Harbor Hotel'],
    ['Un pedido. Dos cargos. ¿Se repetirá con tu arreglo?','One order. Two charges. Will your fix hold?'],
    ['«Cuéntame cómo ayudaste a Alex».','“Tell me how you helped Alex.”'],
    ['«Me devolvieron el segundo cargo. Estoy en el hotel. ¿Tienes un minuto?»','“I got my refund. I’m at the hotel. Got a minute?”'],
    ['Tu habitación aún no está lista. Averigua dónde esperar.','Your room isn’t ready yet. Find out where to wait.'],
    [desk === 1 ? 'En el reverso del vale de café, Finn escribió «Goed gedaan!» · ¡Bien hecho!' : 'Finn te saluda desde el café. «Tot ziens!» · ¡Hasta pronto!',
     desk === 1 ? 'On the back of your coffee voucher, Finn wrote “Goed gedaan!” · Well done!' : 'Finn waves from the café. “Tot ziens!” · See you soon!']
  ]
  return [bi(scenes[index]), bi(notes[index])]
}

function projection(index:number){
  const labels = ['P-482','P-482','19:15','ALEX','NL','05 / 05']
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
  const i=end?missions.length:current
  job=jobMission(end?0:i)
  const resume=!end && (player.storyRuns[i].attempted || player.storyRuns[i].step>0)
  const incoming=i===0 && !resume && player.promise===0
  const [text,note]=storyText(i)
  const prompt=answering && incoming
  const title=end?tr('Caso cerrado','Case closed'):incoming?prompt?'Alex Kim':tr('Llamada entrante','Incoming call'):bi(missions[i].title)
  const copy=prompt?tr('Alex espera. Mara, tu supervisora, entra por la otra línea. ¿Qué le dices a Alex?','Alex is waiting. Mara, your team lead, is on the other line. What do you tell Alex?'):resume?bi(missions[i].desc):i===0 && !incoming?bi(missions[0].desc):text
  const action=end?primary('home',tr('Práctica libre','Free play')):prompt?
    ['Stay on the line.','I’ll call you back.'].map((line,k)=>btn('promise:'+(k+1),'<span lang="en">'+line+'</span>'+icon('next'),'soft pledge')).join(''):
    primary(incoming?'answerCall':'start',incoming?tr('Contestar','Answer call'):resume?tr('Continuar llamada','Resume call'):tr('Iniciar capítulo','Start chapter'))
  page(`<section class="story enter">
    <div class="kicker"><i></i>${tr('El último ferry','The last ferry')} <u></u> ${end?tr('Epílogo','Epilogue'):num(i+1)+' / 05'}</div>
    <h1>${title}</h1>
    <div class="dispatch">${icon('wave')} ${prompt?'<span lang="en">“'+openingLine+'”</span>':resume?bi(missions[i].location):note}</div>
    <p>${copy}</p>
    <div class="row actions">${action}</div>
    <div class="row exits">${end?btn('restartStory',tr('Volver a jugar la historia','Replay story'),'link'):btn('home',tr('Práctica libre','Free play'),'link')}
    ${prompt?btn('replayCall',icon('repeat')+tr('Escuchar','Listen'),'link'):''}</div>
    <div class="filmstrip" aria-hidden="true">${missions.map((m,k)=>'<b class="'+(player.decisions[k]>=0?'done':i===k?'now':'')+'"></b>').join('')}</div>
    </section>${projection(i)}`,screen,incoming||end?3:i)
  if(!localOK)toast(tr('Progreso solo en esta sesión','Progress saved for this session only'))
}

function playOpening(){
  if(player.voice)audio.speak(openingLine,'en',3,false,state=>{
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
