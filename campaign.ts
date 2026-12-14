// Los textos de interfaz siguen el orden español, inglés. El guion conserva el idioma meta.
type Bi = [string, string]
type Chunk = {
  task: Bi
  say: string
  meaning: Bi
  phon: string
  tip: Bi
  ipa?: string
}
type Step = {
  kind: 'listen' | 'choice' | 'order' | 'reply'
  line: string
  meaning: Bi
  task: Bi
  phon: string
  options?: Bi[]
  correct?: number
  feedback?: Bi[]
  parts?: string[]
  goals?: string[]
  art?: number
  name?: string
  role?: Bi
}
type Mission = {
  title: Bi
  desc: Bi
  lang: 'en' | 'nl'
  art: number
  role: Bi
  name: string
  location: Bi
  steps: Step[]
  outcome: Bi
  outcomes?: Bi[]
}

function missionOutcome(mission: Mission, decision: number): Bi {
  return mission.outcomes?.[decision] ?? mission.outcome
}

function phrase(task: Bi, say: string, es: string, phon: string, tip: Bi, ipa: string, en = say): Chunk {
  return {task, say, meaning: [es, en], phon, tip, ipa}
}

const chunks: Record<string, Chunk> = {
  logs: phrase(
    ['Pide los registros del error.', 'Ask for the error logs.'],
    'Could you send me the logs?', '¿Me envías los registros?', 'kud yu SÉND mi de LOGZ',
    ['Une “could you” y destaca LOGS.', 'Link “could you” and stress LOGS.'], '/kʊd ju sɛnd mi ðə lɔɡz/'
  ),
  investigate: phrase(
    ['Confirma que lo investigarás.', 'Say you’ll investigate.'],
    "I'll look into it.", 'Lo investigaré.', 'ail luk ÍN-tu it',
    ['Enlaza “look” con “into”.', 'Link “look” to “into”.'], '/aɪl lʊk ˈɪntu ɪt/'
  ),
  update: phrase(
    ['Di cuándo darás noticias.', 'Say when you’ll give an update.'],
    "I'll get back to you tomorrow.", 'Te responderé mañana.', 'ail guet BÁK ta yu tu-MÁ-rou',
    ['Cambia “tomorrow” por “in ten minutes”.', 'Try “in ten minutes” instead of “tomorrow”.'], '/aɪl ɡɛt bæk tə ju təˈmɑɹoʊ/'
  ),
  receipt: phrase(
    ['Pide el recibo o el número de pedido.', 'Ask for a receipt or order number.'],
    'Could you send me the receipt?', '¿Me envías el recibo?', 'kud yu send mi de ri-SÍT',
    ['La p de “receipt” es muda.', 'The p in “receipt” is silent.'], '/kʊd ju sɛnd mi ðə ɹɪˈsit/'
  ),
  past: phrase(
    ['Cuenta qué tarea técnica terminaste.', 'Describe a technical task you finished.'],
    'Yesterday I fixed the payment bug.', 'Ayer corregí el fallo de pagos.', 'YÉS-ter-dei ai fikst de PÉI-ment bag',
    ['La terminación de “fixed” suena como una t.', 'The ending of “fixed” sounds like a t.'], '/ˈjɛstɚdeɪ aɪ fɪkst ðə ˈpeɪmənt bʌɡ/'
  ),
  plan: phrase(
    ['Explica tu siguiente tarea.', 'Explain your next task.'],
    "Today I'll test the fix.", 'Hoy probaré la corrección.', 'tu-DÉI ail test de FIKS',
    ['“I’ll” ocupa una sola sílaba.', 'Say “I’ll” in one syllable.'], '/təˈdeɪ aɪl tɛst ðə fɪks/'
  ),
  blocker: phrase(
    ['Explica qué te impide avanzar.', 'Explain what’s blocking you.'],
    'I need access to the test server.', 'Necesito acceso al servidor de pruebas.', 'ai nid ÁK-ses ta de test SÉR-ver',
    ['“Access to” introduce el recurso que falta.', 'Use “access to” before the missing resource.'], '/aɪ nid ˈæksɛs tə ðə tɛst ˈsɝvɚ/'
  ),
  role: phrase(
    ['Preséntate con tu profesión.', 'Introduce yourself with your job title.'],
    "I'm a software developer.", 'Soy desarrollador de software.', 'aim a SÓFT-uer di-VÉ-la-per',
    ['Enlaza “I’m a” sin omitir el artículo.', 'Link “I’m a” and keep the article.'], '/aɪm ə ˈsɔftwɛɹ dɪˈvɛləpɚ/'
  ),
  impact: phrase(
    ['Explica cómo bajaron los errores de pago. Usa las dos cifras.', 'Describe the drop in payment errors. Use both numbers.'],
    'Payment errors went down from ten to two.', 'Los errores de pago bajaron de diez a dos.', 'PÉI-ment É-rors uent DÁUN from TEN ta TÚ',
    ['Usa “from” para la cifra inicial y “to” para la final.', 'Use “from” for the starting number and “to” for the final one.'], '/ˈpeɪmənt ˈɛɹɚz wɛnt daʊn frəm tɛn tə tu/'
  ),
  question: phrase(
    ['Haz una pregunta sobre el equipo o el puesto.', 'Ask about the team or the role.'],
    'How does your team test new features?', '¿Cómo prueba tu equipo las funciones nuevas?', 'jau daz yor tim test niu FÍ-chers',
    ['Después de “does”, usa “test” sin s.', 'After “does”, use “test” without an s.'], '/haʊ dʌz jʊɹ tim tɛst nu ˈfitʃɚz/'
  ),
  apology: phrase(
    ['Discúlpate por la espera.', 'Apologize for the wait.'],
    "I'm sorry about the delay.", 'Lamento la demora.', 'aim SÓ-ri a-BAUT de di-LÉI',
    ['Haz una pausa breve tras “sorry”.', 'Pause briefly after “sorry”.'], '/aɪm ˈsɑɹi əˈbaʊt ðə dɪˈleɪ/'
  ),
  booking: phrase(
    ['Pide la referencia de la reserva.', 'Ask for the booking reference.'],
    'May I have your booking number?', '¿Me da el número de reserva?', 'mei ai jav yor BÚ-king NÁM-ber',
    ['“May I” suena cortés. Une las dos palabras.', '“May I” sounds polite. Link both words.'], '/meɪ aɪ hæv jʊɹ ˈbʊkɪŋ ˈnʌmbɚ/'
  ),
  greetNL: phrase(
    ['Saluda a Finn por la tarde.', 'Greet Finn in the afternoon.'],
    'Goedemiddag.', 'Buenas tardes.', 'ju-de-MÍ-daj',
    ['La g inicial se parece a una jota suave.', 'The first g is a soft guttural sound.'], '/ˌɣudəˈmɪdɑx/', 'Good afternoon.'
  ),
  bookNL: phrase(
    ['Di que tienes una reserva.', 'Say you have a reservation.'],
    'Ik heb een reservering.', 'Tengo una reserva.', 'ik jep en re-ser-VÉ-ring',
    ['La b final de “heb” se oye como p en aislamiento.', 'The final b of “heb” sounds like p in isolation.'], '/ɪk ɦɛp ən reːzɛrˈveːrɪŋ/', 'I have a reservation.'
  ),
  nameNL: phrase(
    ['La reserva está a nombre de Sam. Díselo a Finn.', 'The booking is under Sam. Tell Finn the name.'],
    'Ik heet Sam.', 'Me llamo Sam.', 'ik jeet SAM',
    ['También puedes decir “Op naam van Sam” o solo “Sam”.', 'You can also say “Op naam van Sam” or just “Sam”.'], '/ɪk ɦeːt sɑm/', 'My name is Sam.'
  ),
  repeatNL: phrase(
    ['Pide que lo repita con cortesía.', 'Politely ask for a repeat.'],
    'Kunt u dat herhalen?', '¿Puede repetirlo?', 'künt ü dat jer-JÁ-len',
    ['Redondea los labios para “u” y di una i.', 'Round your lips while saying “ee” for “u”.'], '/kʏnt y dɑt ɦɛrˈɦaːlə(n)/', 'Could you repeat that?'
  )
}

// El texto de una decisión se conserva en el idioma que se está practicando.
function dialogue(line: string, es: string, phon: string, en = line) {
  return {line, meaning: [es, en] as Bi, phon}
}
type Cue = ReturnType<typeof dialogue>
function listen(cue: Cue, task: Bi, correct: number, options: Bi[], feedback: Bi[]): Step {
  return {kind: 'listen', ...cue, task, correct, options, feedback}
}
function choice(cue: Cue, task: Bi, correct: number, options: string[], feedback: Bi[]): Step {
  return {kind: 'choice', ...cue, task, correct, options: options.map((o): Bi => [o, o]), feedback}
}
function order(cue: Cue, goal: string, parts: string[]): Step {
  return {kind: 'order', ...cue, task: chunks[goal].task, parts, goals: [goal]}
}
function reply(cue: Cue, goals: string[], task = chunks[goals[0]].task): Step {
  return {kind: 'reply', ...cue, task, goals}
}

const missions: Mission[] = [
  {
    title: ['Fallo en producción', 'The 4:55 PM Bug'],
    desc: ['Faltan cinco minutos para salir. Mara te llama. Descubre qué falló y da un plan en inglés.', 'Five minutes to go. Mara is calling. Find the problem and give her a plan.'],
    lang: 'en', art: 0, name: 'Mara Reyes', role: ['Supervisora', 'Team lead'],
    location: ['Oficina · 4:55 p. m.', 'Office · 4:55 PM'],
    steps: [
      listen(
        dialogue("Hey, got a minute? People can sign in, but they can't finish checking out.", '¿Tienes un minuto? Los usuarios pueden entrar, pero no completar la compra.', 'jéi, gat a MÍ-nit? pí-pol kan sáin IN, bat dei KÁNT fí-nish ché-king ÁUT'),
        ['¿Dónde se atascan los usuarios?', 'Where are users getting stuck?'], 1,
        [['Al iniciar sesión', 'At sign-in'], ['Al completar la compra', 'At checkout'], ['Al descargar la app', 'During download']],
        [['“Can sign in” confirma que sí entran.', '“Can sign in” means access works.'], ['La compra queda a medias.', 'The checkout is incomplete.'], ['Escucha lo que viene tras “but”.', 'Listen for what follows “but”.']]
      ),
      reply(dialogue('I have the server open. What should I send you?', 'Tengo el servidor abierto. ¿Qué te envío?', 'ai jav de SÉR-ver ÓU-pen. uat shud ai SÉND yu?'), ['logs']),
      order(dialogue('Sent. The payment timed out. Can you check?', 'Enviado. El pago agotó el tiempo de espera. ¿Lo revisas?', 'sent. de PÉI-ment táimd ÁUT. kan yu CHEK?'), 'investigate', ["I'll", 'look', 'into', 'it.']),
      choice(
        dialogue('The release is ready, but one test failed. What do we do?', 'La versión está lista, pero falló una prueba. ¿Qué hacemos?', 'de ri-LÍS iz ré-di, bat uan test FÉILD. uat du ui DU?'),
        ['Decide qué hacer con la versión.', 'Decide what to do with the release.'], 2,
        ['Ship it now.', 'Cancel the whole project.', 'Hold the release. Let’s test again.'],
        [['Mara activa la pausa de seguridad. Falta comprobar el pago.', 'Mara pauses the release. Payment still needs testing.'], ['Mara mantiene el proyecto y retrasa solo la versión.', 'Mara keeps the project and delays only this release.'], ['Mara frena la versión y asigna una prueba a Leo.', 'Mara holds the release and assigns Leo a test.']]
      ),
      reply(dialogue('All right. When will I hear from you?', 'De acuerdo. ¿Cuándo me darás noticias?', 'ol RÁIT. uén uil ai JÍR from yu?'), ['update']),
      {
        ...reply(dialogue('One order, two charges! What do you need from me? When will I hear back?', '¡Un pedido y dos cargos! ¿Qué necesitas de mí? ¿Cuándo me responderás?', 'uan ÓR-der, tu CHÁR-yiz! uat du yu NÍD from mi? uén uil ai jir BÁK?'),
          ['receipt', 'investigate', 'update'], ['Pide un comprobante, confirma que investigarás y da un plazo de respuesta.', 'Ask for proof of payment, offer to investigate and set an update time.']),
        name: 'Alex Kim', art: 3, role: ['Cliente', 'Customer']
      }
    ],
    outcome: ['Alex envió el recibo. Dos cargos tienen el mismo número de pedido. Leo ya tiene una pista para mañana.', 'Alex sent the receipt. Both charges share one order number. Leo has a lead for tomorrow.']
  },
  {
    title: ['Antes del café', 'Before Coffee'],
    desc: ['La reunión dura un minuto. Cuenta qué arreglaste y consigue lo que falta para probarlo.', 'One quick stand-up. Explain your fix and get what you need to test it.'],
    lang: 'en', art: 1, name: 'Leo Cruz', role: ['Desarrollador', 'Developer'],
    location: ['Estudio · 8:45 a. m.', 'Studio · 8:45 AM'],
    steps: [
      order(dialogue('Morning! I heard you found the payment bug. What did you fix?', '¡Buen día! Supe que encontraste el fallo de pagos. ¿Qué corregiste?', 'MÓR-ning! ai jerd yu fáund de PÉI-ment bag. uat did yu FIKS?'), 'past', ['Yesterday', 'I fixed', 'the payment', 'bug.']),
      listen(
        dialogue('Your code is ready. The test server is up, but your account is locked.', 'Tu código está listo. El servidor de pruebas funciona, pero tu cuenta está bloqueada.', 'yor KÓUD iz ré-di. de test sér-ver iz AP, bat yor a-KÁUNT iz lokt'),
        ['¿Qué te frena?', 'What’s blocking you?'], 2,
        [['El código no compila', 'The code won’t build'], ['El servidor está caído', 'The server is down'], ['No puedes acceder', 'You can’t get access']],
        [['El código está listo.', 'The code is ready.'], ['“Up” significa que funciona.', '“Up” means it’s working.'], ['El bloqueo está en tu cuenta.', 'Your account is locked.']]
      ),
      reply(dialogue('I can open a support ticket. What do you need?', 'Puedo abrir un ticket. ¿Qué necesitas?', 'ai kan ÓU-pen a sa-PÓRT tí-ket. uat du yu NÍD?'), ['blocker']),
      choice(
        dialogue('I can request access or run the test for you. Which helps you test it yourself?', 'Puedo pedir acceso o probarlo por ti. ¿Qué opción te permite probarlo personalmente?', 'ai kan ri-KUÉST ák-ses or ran de TEST for yu. uich jelps yu test it yor-SÉLF?'),
        ['Elige cómo desbloquear la prueba.', 'Choose how to unblock the test.'], 0,
        ['Please request access for me.', 'Run it for me, please.', 'Let’s skip the test.'],
        [['Soporte activa tu cuenta. Puedes hacer la prueba.', 'Support activates your account. You can run the test.'], ['Leo hace la primera prueba. Aún necesitas acceso para repetirla.', 'Leo runs the first test. You still need access to repeat it.'], ['Leo mantiene la versión en pausa hasta completar la prueba.', 'Leo keeps the release on hold until the test runs.']]
      ),
      reply(dialogue('What’s on your list for today?', '¿Qué tienes planeado para hoy?', 'uats on yor LIST for tu-DÉI?'), ['plan']),
      reply(dialogue('Mara missed the call. Leave her a short update. What’s done, what’s next, and when will you check in?', 'Mara no pudo asistir. Déjale un resumen. ¿Qué terminaste, qué sigue y cuándo le avisarás?', 'MÁ-ra mist de KOL. liv jer a short ÁP-deit. uats DAN, uats NEKST, and uén uil yu chek IN?'),
        ['past', 'plan', 'update'], ['Deja una nota con avance, próximo paso y hora de contacto.', 'Leave a note with progress, next step and an update time.'])
    ],
    outcome: ['Leo te envía el informe de la prueba para tu entrevista.', 'Leo sends you the test report for your interview.'],
    outcomes: [
      ['Haces la compra de prueba y ves un solo cargo. Leo invita al café.', 'You place a test order and see just one charge. Coffee is on Leo.'],
      ['Leo te muestra el resultado de su prueba. Un pedido, un solo cargo. Aún necesitas acceso para repetirla.', 'Leo shows you his test result. One order, one charge. You still need access.'],
      ['Con la versión aún en pausa, el equipo repite la compra. Esta vez hay un solo cargo. Leo adjunta el resultado al informe.', 'Before release, the team tries the purchase again. This time there’s one charge. Leo adds the result to the report.']
    ]
  },
  {
    title: ['La entrevista', 'The Interview'],
    desc: ['Noor busca a alguien para su plataforma de hoteles. Convierte el incidente en una historia que se entienda.', 'Noor is hiring for a hotel platform. Turn the incident into a story anyone can follow.'],
    lang: 'en', art: 2, name: 'Noor Vega', role: ['Entrevistadora', 'Interviewer'],
    location: ['Videollamada · 7:15 p. m.', 'Video call · 7:15 PM'],
    steps: [
      reply(dialogue('Good evening. Before we start, what do you do?', 'Buenas noches. Antes de empezar, ¿a qué te dedicas?', 'gud ÍV-ning. bi-FÓR ui start, uat du yu DU?'), ['role']),
      choice(
        dialogue("I'm not an engineer. Can you explain the problem in plain English?", 'No soy ingeniera. ¿Puedes explicar el problema en palabras sencillas?', 'aim nat an en-yi-NÍR. kan yu eks-PLÉIN de pró-blem in pléin ÍNG-lish?'),
        ['Explícale lo ocurrido a alguien sin formación técnica.', 'Explain what happened to a nontechnical listener.'], 1,
        ['We had a retry issue in the API.', 'Some guests paid twice for one room.', 'Our customers had a problem.'],
        [['Noor pregunta qué vieron los clientes. Cambia el término técnico por su efecto.', 'Noor asks what customers saw. Replace the technical term with its effect.'], ['Noor entiende el problema. Ahora quiere ver las cifras.', 'Noor understands the problem. Now she wants to see the numbers.'], ['Noor necesita saber cuál fue el problema concreto.', 'Noor needs to know what actually went wrong.']]
      ),
      listen(
        dialogue('Your report says ten payment errors last week and only two this week. Is that right?', 'Tu informe dice que hubo diez errores de pago la semana pasada y solo dos esta semana. ¿Correcto?', 'yor ri-PÓRT sez ten PÉI-ment é-rors last uík and óun-li TU dis uík. iz dat RÁIT?'),
        ['¿Qué cambio describe Noor?', 'What changed according to Noor?'], 0,
        [['Bajaron de diez a dos', 'Errors fell from ten to two'], ['Aumentaron de dos a diez', 'Errors rose from two to ten'], ['Desaparecieron por completo', 'Errors disappeared completely']],
        [['Tienes un resultado concreto para la entrevista.', 'You have a concrete result for the interview.'], ['“Last week” introduce la cifra anterior.', '“Last week” introduces the earlier number.'], ['Todavía quedan dos errores.', 'Two errors remain.']]
      ),
      order(dialogue('Great. What did you improve?', 'Genial. ¿Qué mejoraste?', 'gréit. uat did yu im-PRÚV?'), 'impact', ['Payment errors', 'went down', 'from ten', 'to two.']),
      reply(dialogue('We work in small teams. What would you like to know about the role?', 'Trabajamos en equipos pequeños. ¿Qué te gustaría saber sobre el puesto?', 'ui uerk in smol TIMZ. uat ud yu láik ta NÓU a-báut de RÓUL?'), ['question']),
      reply(dialogue('Our developers test new features with hotel staff. Can you send a short intro for the team?', 'Nuestros desarrolladores prueban funciones nuevas con el personal del hotel. ¿Puedes enviar una presentación breve al equipo?', 'áu-er di-VÉ-la-pers test niu FÍ-chers uith jou-TÉL staf. kan yu send a short ÍN-trou for de tim?'),
        ['role', 'past', 'impact'], ['Di tu profesión, qué corregiste y cómo bajaron los errores. Incluye ambas cifras.', 'Give your role, what you fixed and how errors fell. Include both numbers.'])
    ],
    outcome: ['Noor te invita a una prueba con recepción. Esta vez escucharás el problema directamente de un huésped.', 'Noor invites you to a front desk trial. This time, you’ll hear directly from a guest.']
  },
  {
    title: ['La llave perdida', 'The Missing Key'],
    desc: ['Alex ya pagó la habitación. La llave digital no aparece y el último barco sale pronto.', 'Alex has paid for a room. The digital key is missing, and the last ferry leaves soon.'],
    lang: 'en', art: 3, name: 'Alex Kim', role: ['Huésped', 'Hotel guest'],
    location: ['Hotel del puerto · 5:40 p. m.', 'Harbor hotel · 5:40 PM'],
    steps: [
      listen(
        dialogue('My booking is fine. I can see my room, but there’s no key in the app.', 'Mi reserva está bien. Veo la habitación, pero la llave no aparece en la app.', 'mai BÚ-king iz fáin. ai kan sí mai RUM, bat ders nou KÍ in di ap'),
        ['¿Qué falta esta vez?', 'What’s missing this time?'], 2,
        [['El pago', 'The payment'], ['La reserva', 'The booking'], ['La llave digital', 'The digital key']],
        [['Alex no menciona ningún cargo.', 'Alex doesn’t mention a charge.'], ['“My booking is fine” descarta la reserva.', '“My booking is fine” rules that out.'], ['El problema es el acceso a la habitación.', 'The guest needs room access.']]
      ),
      order(dialogue('I’ve been waiting for twenty minutes.', 'Llevo veinte minutos esperando.', 'aiv bin UÉI-ting for TUÉN-ti mí-nits'), 'apology', ["I'm", 'sorry', 'about', 'the delay.']),
      reply(dialogue('I have my confirmation email. What number do you need?', 'Tengo el correo de confirmación. ¿Qué número necesitas?', 'ai jav mai kon-fer-MÉI-shon Í-meil. uat NÁM-ber du yu nid?'), ['booking']),
      choice(
        dialogue('It’s B seven. I need to drop my bag now. My ferry leaves in ten minutes!', 'Es B siete. Necesito dejar mi bolso ya. ¡Mi barco sale en diez minutos!', 'its bi SÉ-ven. ai nid ta drop mai BAG náu. mai FÉ-ri livz in ten MÍ-nits'),
        ['Ayuda a Alex a llegar al barco sin dar acceso indebido.', 'Help Alex catch the ferry while keeping the room secure.'], 0,
        ['The front desk can store your bag now.', 'Wait here for twenty minutes.', 'Use another guest’s key.'],
        [['Recepción guarda el bolso. Alex llega al muelle a tiempo.', 'The desk stores the bag. Alex reaches the pier in time.'], ['Alex pierde el barco y pide una solución para mañana.', 'Alex misses the ferry and asks for a plan for tomorrow.'], ['Recepción bloquea la entrega y verifica la identidad de Alex.', 'The desk stops the handoff and checks Alex’s ID.']]
      ),
      reply(dialogue('Could you check the key and tell me when you’ll get back to me?', '¿Puedes revisar lo de la llave y decirme cuándo me avisarás?', 'kud yu chek de KÍ an tel mi uén yul guet BÁK ta mi?'),
        ['investigate', 'update'], ['Confirma que lo revisarás y acuerda un plazo.', 'Offer to check and set an update time.']),
      reply(dialogue('One more thing. My friend is still waiting for a booking email. What should I tell her?', 'Una cosa más. Mi amiga todavía espera el correo de reserva. ¿Qué le digo?', 'uan mor THING. mai frend iz stil UÉI-ting for a BÚ-king í-meil. uat shud ai TEL jer?'),
        ['apology', 'investigate', 'update'], ['Redacta un mensaje para su amiga. Discúlpate, ofrece revisar el caso y fija un plazo.', 'Write her a message. Apologize, offer to check and give an update time.'])
    ],
    outcome: ['Alex confirma que ya ve la llave y que su amiga recibió el correo. Noor te escribe desde el puerto.', 'Alex can see the key again. The booking email arrived, too. Noor sends you a message from the harbor.']
  },
  {
    title: ['Al otro lado', 'Across the Desk'],
    desc: ['Ahora tú eres el huésped. Saluda a Finn, encuentra tu reserva y aclara una indicación en neerlandés.', 'Now you’re the guest. Greet Finn, find your reservation and clarify directions in Dutch.'],
    lang: 'nl', art: 4, name: 'Finn Vos', role: ['Recepcionista', 'Receptionist'],
    location: ['Recepción · 2:10 p. m.', 'Front desk · 2:10 PM'],
    steps: [
      reply(dialogue('Goedemiddag! Welkom in ons hotel.', '¡Buenas tardes! Bienvenido a nuestro hotel.', 'ju-de-MÍ-daj! UÉL-kom in ons jo-TÉL', 'Good afternoon! Welcome to our hotel.'), ['greetNL']),
      order(dialogue('Waarmee kan ik u helpen?', '¿En qué puedo ayudarle?', 'uar-MÉ kan ik ü JÉL-pen?', 'How can I help you?'), 'bookNL', ['Ik', 'heb', 'een', 'reservering.']),
      reply(dialogue('Op welke naam staat de reservering?', '¿A qué nombre está la reserva?', 'op UÉL-ke naam staat de re-ser-VÉ-ring?', 'What name is the reservation under?'), ['nameNL']),
      listen(
        dialogue('Uw kamer is nog niet klaar. U kunt hier wachten of naar het café gaan.', 'Su habitación aún no está lista. Puede esperar aquí o ir al café.', 'ü KÁ-mer is noj nit klaar. ü künt jir UÁJ-ten of naar et ka-FÉ jaan', 'Your room is not ready yet. You can wait here or go to the café.'),
        ['¿Qué acaba de decir Finn?', 'What did Finn just tell you?'], 1,
        [['Mi reserva se canceló', 'My booking was canceled'], ['Todavía no está lista la habitación', 'My room isn’t ready yet'], ['El café está cerrado', 'The café is closed']],
        [['La reserva sigue vigente.', 'Your booking is still valid.'], ['“Nog niet” significa “todavía no”.', '“Nog niet” means “not yet”.'], ['El café es una de las opciones.', 'The café is one of the options.']]
      ),
      choice(
        dialogue('Wilt u hier wachten of naar het café gaan?', '¿Quiere esperar aquí o ir al café?', 'uilt ü jir UÁJ-ten of naar et ka-FÉ jaan?', 'Would you like to wait here or go to the café?'),
        ['Quieres salir a tomar café. Elige tu respuesta.', 'You want to go out for coffee. Pick your reply.'], 1,
        ['Ik wacht hier.', 'Ik ga naar het café.', 'Ik weet het niet.'],
        [['Te quedas en recepción. “Hier” significa “aquí”.', 'You stay at the desk. “Hier” means “here”.'], ['Finn te prepara un vale de café.', 'Finn gets you a coffee voucher.'], ['Dices que no lo sabes y Finn te ofrece un mapa.', 'You say you don’t know. Finn offers you a map.']]
      ),
      reply(dialogue('Het café is links, naast de lift. De kamers zijn rechts.', 'El café está a la izquierda, junto al ascensor. Las habitaciones están a la derecha.', 'et ka-FÉ is links, naast de lift. de KÁ-mers sein rejts', 'The café is on the left, next to the elevator. The rooms are on the right.'),
        ['repeatNL'], ['No captaste las indicaciones. Pide que las repita.', 'You missed the directions. Ask Finn to repeat them.'])
    ],
    outcome: ['Finn repite las indicaciones despacio. Ya sabes dónde esperar.', 'Finn repeats the directions slowly. Now you know where to wait.'],
    outcomes: [
      ['Finn repite «De kamers zijn rechts». Esperas en recepción hasta que te entrega la llave.', 'Finn repeats “De kamers zijn rechts.” You wait at the desk until he hands you the key.'],
      ['Finn repite «Links, naast de lift». Encuentras el café y canjeas tu vale. Al volver, tu habitación está lista.', 'Finn repeats “Links, naast de lift.” You find the café and use your voucher. Your room is ready when you return.'],
      ['Finn repite «Links, naast de lift» y señala el café en el mapa. Ahora sabes cómo llegar.', 'Finn repeats “Links, naast de lift” and points to the café on the map. Now you know the way.']
    ]
  }
]
