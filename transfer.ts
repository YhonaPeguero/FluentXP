// Dos situaciones por intención. El interlocutor aporta el contexto, nunca la respuesta.
type Probe = {line: string, meaning: Bi, task: Bi, phon: string, art: number, topic: number}

function probe(art: number, topic: number, line: string, es: string, phon: string, task: Bi, en = line): Probe {
  return {line, meaning: [es, en], task, phon, art, topic}
}

const probes: Record<string, Probe[]> = {
  logs: [
    probe(1, 3, 'Our game crashed in the last round. I saved the files.',
      'El juego se cerró en la última ronda. Guardé los archivos.',
      'áu-er guéim KRASHT in de last RÁUND. ai séivd de FÁILZ',
      ['Pídele a Leo el registro del fallo.', 'Ask Leo for the crash log.']),
    probe(0, 0, 'The backup stopped at midnight. I still have the server window open.',
      'La copia de seguridad se detuvo a medianoche. Todavía tengo abierta la ventana del servidor.',
      'de BÁK-ap stopt at MÍD-nait. ai stil jav de SÉR-ver uín-dou ÓU-pen',
      ['Pide los registros de la copia de seguridad.', 'Ask for the backup logs.'])
  ],
  investigate: [
    probe(3, 2, 'My flight is on Sunday. Why does the app say Monday?',
      'Mi vuelo es el domingo. ¿Por qué dice lunes en la aplicación?',
      'mai fláit iz on SÁN-dei. uái daz di ap séi MÁN-dei?',
      ['Comprométete a revisar la diferencia.', 'Offer to check the difference.']),
    probe(1, 3, 'We won twice, but our score is still zero!',
      'Ganamos dos veces, ¡pero nuestro marcador sigue en cero!',
      'ui uán TUÁIS, bat áu-er skor iz stil ZÍ-rou',
      ['Asume la investigación del fallo.', 'Take responsibility for checking the issue.'])
  ],
  update: [
    probe(2, 1, 'I sent you the offer. Take your time. When can we talk again?',
      'Te envié la oferta. Tómate tu tiempo. ¿Cuándo podemos volver a hablar?',
      'ai sent yu di Ó-fer. téik yor TÁIM. uén kan ui tok a-GUÉN?',
      ['Comprométete a responder en un plazo concreto.', 'Commit to a specific time to reply.']),
    probe(1, 3, 'We need one more player for Friday. Can you let me know?',
      'Necesitamos un jugador más para el viernes. ¿Me avisas?',
      'ui nid uán mor PLÉI-er for FRÁI-dei. kan yu let mi NÓU?',
      ['Di cuándo confirmarás si puedes jugar.', 'Say when you’ll confirm if you can play.'])
  ],
  receipt: [
    probe(3, 3, 'I bought the season pass, but the game still says it’s locked.',
      'Compré el pase de temporada, pero el juego aún dice que está bloqueado.',
      'ai bot de SÍ-zon pas, bat de guéim stil sez its LOKT',
      ['Pide una prueba de compra del pase.', 'Ask for proof of purchase for the pass.']),
    probe(4, 2, 'The taxi fare looks high. I paid at the airport.',
      'La tarifa del taxi parece alta. Pagué en el aeropuerto.',
      'de TÁK-si fer luks JÁI. ai péid at di ÉR-port',
      ['Solicita el comprobante del taxi.', 'Request the taxi receipt.'])
  ],
  past: [
    probe(2, 1, 'Tell me about one task you finished at your last job.',
      'Cuéntame una tarea que terminaste en tu último trabajo.',
      'tel mi a-BÁUT uán task yu FÍ-nisht at yor last YOB',
      ['Menciona una tarea técnica que completaste.', 'Mention a technical task you completed.']),
    probe(1, 0, 'I missed the demo. What did you get done for the new app?',
      'Me perdí la demostración. ¿Qué terminaste para la nueva aplicación?',
      'ai mist de DÉ-mou. uat did yu guet DAN for de niu AP?',
      ['Resume un cambio que ya hiciste en la app.', 'Describe one change you made to the app.'])
  ],
  plan: [
    probe(0, 0, 'The patch is on your laptop. What happens before we go live?',
      'El parche está en tu portátil. ¿Qué sigue antes del lanzamiento?',
      'de pach iz on yor LÁP-top. uat JÁ-penz bi-FÓR ui gou LÁIV?',
      ['Explica la próxima tarea que harás con el parche.', 'Explain what you’ll do next with the patch.']),
    probe(3, 3, 'The new game build is ready. What are you working on next?',
      'La nueva versión del juego está lista. ¿En qué trabajarás ahora?',
      'de niu guéim bild iz RÉ-di. uat ar yu UÉR-king on NEKST?',
      ['Anuncia tu próxima tarea técnica para el juego.', 'State your next technical task for the game.'])
  ],
  blocker: [
    probe(2, 1, 'It’s your first day. What do you need before you can start?',
      'Es tu primer día. ¿Qué necesitas antes de poder empezar?',
      'its yor ferst DÉI. uat du yu NÍD bi-FÓR yu kan START?',
      ['Explica qué acceso te falta para empezar.', 'Explain which access you need to start.']),
    probe(1, 3, 'The tournament starts soon. Why can’t you test the new map?',
      'El torneo empieza pronto. ¿Por qué no puedes probar el mapa nuevo?',
      'de TÚR-na-ment starts SUN. uái kant yu test de niu MAP?',
      ['Pide acceso al mapa o a sus archivos.', 'Ask for access to the map or its files.'])
  ],
  role: [
    probe(3, 2, 'Small world! I’m here for the tech conference too. What do you do?',
      '¡Qué pequeño es el mundo! También vine a la conferencia de tecnología. ¿A qué te dedicas?',
      'smol UÉRLD! aim jir for de tek KÓN-fe-rens TU. uat du yu DU?',
      ['Preséntate a otro asistente con tu profesión.', 'Introduce yourself to another attendee with your profession.']),
    probe(1, 3, 'You’re joining our game project! What’s your job?',
      '¡Te unes al proyecto del juego! ¿De qué trabajas?',
      'yor YÓI-ning áu-er guéim PRÓ-yekt! uats yor YOB?',
      ['Di qué trabajo haces en tecnología.', 'Name your job in tech.'])
  ],
  impact: [
    probe(0, 0, 'We changed the checkout last month. What got better?',
      'Cambiamos el proceso de compra el mes pasado. ¿Qué mejoró?',
      'ui chéinyd de CHÉK-aut last manth. uat gat BÉ-ter?',
      ['Explica qué mejoró para quienes pagan en la app.', 'Report an improvement for people paying in the app.']),
    probe(2, 1, 'Your résumé lists a lot of tools. What changed for your users?',
      'Tu currículo enumera muchas herramientas. ¿Qué cambió para los usuarios?',
      'yor RÉ-zu-mei lists a lat av TULZ. uat chéinyd for yor YÚ-zers?',
      ['Destaca un resultado positivo de tu trabajo.', 'Highlight a positive result of your work.'])
  ],
  question: [
    probe(1, 3, 'We’re building a game after work. What would you like to know?',
      'Estamos desarrollando un juego después del trabajo. ¿Qué te gustaría saber?',
      'uir BÍL-ding a guéim áf-ter UÉRK. uat ud yu láik ta NÓU?',
      ['Haz una pregunta sobre el equipo del juego.', 'Ask about the game development team.']),
    probe(0, 1, 'Before you take the job, is there anything you want to ask?',
      'Antes de aceptar el trabajo, ¿hay algo que quieras preguntar?',
      'bi-FÓR yu téik de YOB, iz der É-ni-thing yu uant tu ASK?',
      ['Aclara una duda sobre el puesto o el equipo.', 'Ask a question about the role or team.'])
  ],
  apology: [
    probe(2, 1, 'We started the interview ten minutes ago. Is everything okay?',
      'Empezamos la entrevista hace diez minutos. ¿Está todo bien?',
      'ui STÁR-tid di ÍN-ter-viu ten MÍ-nits a-GÓU. iz ÉV-ri-thing ou-KÉI?',
      ['Discúlpate por llegar tarde a la entrevista.', 'Apologize for being late to the interview.']),
    probe(1, 3, 'The whole team has been waiting in the lobby. Even my coffee is cold!',
      'Todo el equipo te espera en la sala. ¡Hasta el café se me enfrió!',
      'de jóul tim jaz bin UÉI-ting in de LÓ-bi. Í-ven mai KÓ-fi iz KÓULD!',
      ['Discúlpate con tu equipo por la espera.', 'Apologize to your team for the wait.'])
  ],
  booking: [
    probe(4, 2, 'I need to change my boat tour from Tuesday to Thursday.',
      'Necesito cambiar mi paseo en barco del martes al jueves.',
      'ai nid ta chéiny mai bóut tur from TÚZ-dei ta THÉRZ-dei',
      ['Pide la referencia de la excursión reservada.', 'Ask for the tour booking reference.']),
    probe(2, 1, 'I booked a meeting room for our interview, but the door is locked.',
      'Reservé una sala para nuestra entrevista, pero la puerta está cerrada con llave.',
      'ai bukt a MÍ-ting rum for áu-er ÍN-ter-viu, bat de dor iz LOKT',
      ['Solicita el código de reserva de la sala.', 'Ask for the room reservation code.'])
  ],
  greetNL: [
    probe(4, 2, 'Welkom op de boot!',
      '¡Bienvenido al barco!', 'UÉL-kom op de BÓUT!',
      ['Es la una de la tarde. Saluda al capitán.', 'It’s one in the afternoon. Greet the captain.'],
      'Welcome aboard!'),
    probe(2, 1, 'Welkom bij ons team!',
      '¡Te damos la bienvenida al equipo!', 'UÉL-kom bei ons TIM!',
      ['Son las tres de la tarde. Saluda a tu nuevo equipo.', 'It’s three in the afternoon. Greet your new team.'],
      'Welcome to our team!')
  ],
  bookNL: [
    probe(4, 2, 'Een tafel voor twee?',
      '¿Una mesa para dos?', 'en TÁ-fel vor TUÉ?',
      ['En el restaurante, di que ya tienes reserva.', 'At the restaurant, say you already have a reservation.'],
      'A table for two?'),
    probe(3, 3, 'Alle computers zijn bezet.',
      'Todas las computadoras están ocupadas.', 'Á-le kom-PIÚ-ters sein be-ZÉT',
      ['En el centro de juegos, explica que tienes una reserva.', 'At the gaming lounge, explain that you have a booking.'],
      'All the computers are taken.')
  ],
  nameNL: [
    probe(2, 1, 'Welke naam mag ik op uw pasje zetten?',
      '¿Qué nombre pongo en su tarjeta de acceso?', 'UÉL-ke naam maj ik op ü PÁS-ye ZÉ-ten?',
      ['Usa el nombre ficticio Sam para la tarjeta de trabajo.', 'Give Sam as the name for your work badge.'],
      'What name should I put on your badge?'),
    probe(1, 3, 'Ik ben Leo. Hoe heet jij?',
      'Soy Leo. ¿Cómo te llamas?', 'ik ben LÉ-o. ju jeet YÉI?',
      ['Preséntate a Leo con un nombre inventado.', 'Introduce yourself to Leo with a made-up name.'],
      'I’m Leo. What’s your name?')
  ],
  repeatNL: [
    probe(4, 2, 'De bus vertrekt om tien over acht.',
      'El autobús sale a las ocho y diez.', 'de büs ver-TRÉKT om tin Ó-ver AJT',
      ['No entendiste la hora. Pide que la repitan.', 'You missed the time. Ask to hear it again.'],
      'The bus leaves at ten past eight.'),
    probe(0, 0, 'De code is vier, zeven, drie.',
      'El código es cuatro, siete, tres.', 'de KÓ-de is fir, ZÉ-ven, dri',
      ['Se cortó la llamada. Pide que repitan el código.', 'The call broke up. Ask to hear the code again.'],
      'The code is four, seven, three.')
  ]
}

// El ejemplo debe resolver el reto que se muestra, incluso con el audio de respaldo.
const mapExample:Chunk = {
  ...chunks.blocker,
  say:'I need the map files.',
  meaning:['Necesito los archivos del mapa.', 'I need the map files.'],
  phon:'ai NÍD de MAP fáils',
  ipa:'/aɪ niːd ðə mæp faɪlz/',
  tip:['Nombra el recurso que te falta para probar el mapa.', 'Name what you need to test the map.']
}
