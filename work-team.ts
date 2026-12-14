// Conversaciones de trabajo independientes de la historia principal.
const teamMissions: Mission[] = [
  {
    title: ['Reunión diaria', 'Daily Standup'],
    desc: ['Tu arreglo está listo, pero falta una prueba. Cuenta qué hiciste y pide lo que necesitas para avanzar.', 'Your fix is ready, but one test is still pending. Share your progress and ask for what you need.'],
    lang: 'en', art: 1, name: 'Leo Cruz', role: ['Desarrollador', 'Developer'],
    location: ['Estudio · 9:00 a. m.', 'Studio · 9:00 AM'],
    steps: [
      reply(dialogue('Morning! What did you finish yesterday?', '¡Buenos días! ¿Qué terminaste ayer?', 'MÓR-ning! uat did yu FÍ-nish YÉS-ter-dei?'),
        ['past'], ['Cuenta qué corregiste en el sistema de pagos.', 'Tell Leo what you fixed in the payment system.']),
      listen(
        dialogue('The test server is back online, but your name is missing from the access list.', 'El servidor de pruebas vuelve a funcionar, pero tu nombre no figura en la lista de acceso.', 'de test SÉR-ver iz bak on-LÁIN, bat yor néim iz MÍ-sing from di ÁK-ses list'),
        ['¿Qué te impide hacer la prueba?', 'What is stopping you from running the test?'], 2,
        [['El servidor sigue caído', 'The server is still down'], ['Falta el código', 'The code is missing'], ['Te falta permiso', 'You need permission']],
        [['“Back online” indica que ya funciona.', '“Back online” means it’s working again.'], ['Lo que falta es tu nombre en la lista.', 'Your name is missing from the list.'], ['Necesitas que te añadan a la lista de acceso.', 'Someone needs to add you to the access list.']]
      ),
      order(dialogue('I’m writing to support. What should I ask for?', 'Le estoy escribiendo a soporte. ¿Qué debo pedir?', 'aim RÁI-ting ta sa-PÓRT. uat shud ai ask for?'),
        'blocker', ['I need', 'access', 'to the', 'test server.']),
      choice(
        dialogue('Mara wants to know if the fix is ready to use. What should we say?', 'Mara quiere saber si ya se puede usar el arreglo. ¿Qué le decimos?', 'MÁ-ra uants ta nóu if de fiks iz RÉ-di ta yuz. uat shud ui SÉI?'),
        ['Distingue entre terminar el código y comprobarlo.', 'Make it clear what is done and what still needs testing.'], 1,
        ['It’s ready to use.', 'The code is ready. We still need to test it.', 'The test server is down.'],
        [['Mara pide ver la prueba. Tienes que aclarar que falta hacerla.', 'Mara asks for the test result. You have to explain that the test is still pending.'], ['Mara reserva tiempo para la prueba antes de publicar.', 'Mara sets aside time for testing before release.'], ['Soporte revisa un servidor que ya funciona. Leo aclara que falta el permiso.', 'Support checks a working server. Leo explains that you need permission.']]
      ),
      reply(dialogue('You’re on the list now. What will you do next, and when will you update us?', 'Ya estás en la lista. ¿Qué harás ahora y cuándo nos avisarás?', 'yor on de LIST náu. uat uil yu du NEKST, and uén uil yu ap-DÉIT as?'),
        ['plan', 'update'], ['Explica tu próxima tarea y di cuándo informarás al equipo.', 'Say what you’ll do next and when you’ll update the team.'])
    ],
    outcome: ['Ya tienes acceso. Leo anota en el tablero quién hará la prueba y cuándo habrá noticias.', 'You have access. Leo adds the tester and the next update time to the team board.']
  },
  {
    title: ['Requisitos poco claros', 'Unclear Specs'],
    desc: ['Noor quiere una pantalla de pago más clara. Averigua qué confunde a los huéspedes antes de cambiar el diseño.', 'Noor wants a clearer payment screen. Find out what confuses guests before changing the design.'],
    lang: 'en', art: 2, name: 'Noor Vega', role: ['Directora de producto', 'Product lead'],
    location: ['Videollamada · 10:30 a. m.', 'Video call · 10:30 AM'],
    steps: [
      order(dialogue('Can we make the payment screen clearer?', '¿Podemos hacer más clara la pantalla de pago?', 'kan ui méik de PÉI-ment skrin KLÍ-rer?'),
        'clarify', ['Could you', 'give me', 'an example?']),
      listen(
        dialogue('Guests see the room price, but they only see the total after they pay.', 'Los huéspedes ven el precio de la habitación, pero solo ven el total después de pagar.', 'guests si de RUM práis, bat déi ÓUN-li si de TÓU-tal ÁF-ter déi péi'),
        ['¿Qué dato aparece demasiado tarde?', 'Which detail appears too late?'], 0,
        [['El total', 'The total'], ['El precio de la habitación', 'The room price'], ['La fecha de llegada', 'The arrival date']],
        [['“After they pay” indica cuándo ven el total.', '“After they pay” tells you when they see the total.'], ['Ya ven el precio de la habitación.', 'They can already see the room price.'], ['Noor habla de precios, no de fechas.', 'Noor is talking about prices.']]
      ),
      choice(
        dialogue('What change would you suggest?', '¿Qué cambio sugerirías?', 'uat CHÉINY ud yu sa-YÉST?'),
        ['Propón una solución para que el huésped sepa cuánto va a pagar.', 'Help the guest see how much they’ll pay.'], 2,
        ['Send the receipt faster.', 'Make the room photo smaller.', 'Show the total above the Pay button.'],
        [['El recibo llega después del pago. Noor pide ver el total antes.', 'The receipt comes after payment. Noor asks to see the total first.'], ['Ganas espacio, pero sigue faltando el total. Noor indica dónde ponerlo.', 'There’s more space, but the total is still missing. Noor shows you where it should go.'], ['Noor aprueba el cambio. El huésped verá el total antes de pagar.', 'Noor approves. Guests will see the total before they pay.']]
      ),
      reply(dialogue('The total goes above the button. There’s one more thing about the text.', 'El total va encima del botón. Hay otro detalle sobre el texto.', 'de TÓU-tal góuz a-BÁV de BÁ-ton. ders uán mor THING a-báut de TEKST'),
        ['clarify'], ['Pide un ejemplo del texto que le preocupa.', 'Ask for an example of the wording she means.']),
      reply(dialogue('It says “Done” before we take the payment. Can you check why and tell me when I’ll hear back?', 'Dice «Listo» antes de cobrar. ¿Puedes averiguar por qué y decirme cuándo me avisarás?', 'it sez DAN bi-FÓR ui téik de PÉI-ment. kan yu chek UÁI and tel mi uén ail jir BÁK?'),
        ['investigate', 'update'], ['Confirma que investigarás el mensaje y acuerda un plazo de respuesta.', 'Offer to check the message and say when you’ll reply.'])
    ],
    outcome: ['Noor anota dos requisitos. El total se verá antes del pago y «Listo» solo aparecerá al confirmarlo.', 'Noor writes down two requirements. Show the total before payment and “Done” only after confirmation.']
  },
  {
    title: ['Dos urgencias', 'Two Urgent Tasks'],
    desc: ['Dos tareas llevan la etiqueta «urgente». Aclara el orden con Mara y avisa al equipo que tendrá que esperar.', 'Two tasks are marked urgent. Check the order with Mara and update the team that has to wait.'],
    lang: 'en', art: 0, name: 'Mara Reyes', role: ['Supervisora', 'Team lead'],
    location: ['Oficina · 2:00 p. m.', 'Office · 2:00 PM'],
    steps: [
      reply(dialogue('Sales needs a new report. Support wants us to test a payment fix. Both teams say it’s urgent.', 'Ventas necesita un informe nuevo. Soporte quiere que probemos un arreglo de pagos. Ambos equipos dicen que es urgente.', 'séilz nids a niu ri-PÓRT. sa-PÓRT uants as ta test a PÉI-ment fiks. bóuth timz séi its ÉR-yent'),
        ['priority'], ['Solo puedes empezar una tarea. Pregunta cuál tiene prioridad.', 'You can only start one task. Ask which comes first.']),
      listen(
        dialogue('The report can wait until Friday. Guests can’t pay right now.', 'El informe puede esperar hasta el viernes. Los huéspedes no pueden pagar ahora mismo.', 'de ri-PÓRT kan uéit an-TÍL FRÁI-dei. guests kant PÉI ráit náu'),
        ['¿Qué necesita atención inmediata?', 'What needs attention right now?'], 1,
        [['El informe de ventas', 'The sales report'], ['El fallo de pagos', 'The payment issue'], ['La reunión del viernes', 'Friday’s meeting']],
        [['“Can wait” significa que puede esperar.', '“Can wait” means there’s time.'], ['“Right now” señala a quién afecta el problema en este momento.', '“Right now” tells you guests are already affected.'], ['El viernes es el plazo del informe.', 'Friday is the deadline for the report.']]
      ),
      reply(dialogue('Sorry, my headset cut out. Did you catch the deadline?', 'Perdón, se cortó el audio de mis audífonos. ¿Oíste el plazo?', 'SÓ-ri, mai JÉD-set kat ÁUT. did yu kach de DÉD-lain?'),
        ['repeatEN'], ['No oíste bien la fecha. Pide que la repita.', 'You missed the date. Ask Mara to repeat it.']),
      choice(
        dialogue('Friday for the report. The payment test comes first. What will you tell sales?', 'El informe es para el viernes. Primero va la prueba de pagos. ¿Qué le dirás a ventas?', 'FRÁI-dei for de ri-PÓRT. de PÉI-ment test kamz FERST. uat uil yu tel SÉILZ?'),
        ['Informa a ventas sin prometer dos tareas a la vez.', 'Update sales without promising to do both tasks at once.'], 0,
        ['I’ll test the fix first. You’ll have the report by Friday.', 'I’ll finish both in ten minutes.', 'The report is canceled.'],
        [['Ventas acepta el viernes y ajusta su agenda.', 'Sales agrees to Friday and updates its schedule.'], ['Ventas espera resultados en diez minutos. Mara corrige el plazo.', 'Sales expects both in ten minutes. Mara corrects the deadline.'], ['Ventas llama a Mara. Aplazar un informe es distinto de cancelarlo.', 'Sales calls Mara. Delaying a report is different from canceling it.']]
      ),
      reply(dialogue('Support is waiting. What’s your next step?', 'Soporte está esperando. ¿Cuál es tu próximo paso?', 'sa-PÓRT iz UÉI-ting. uats yor nekst STEP?'),
        ['plan'], ['Dile a soporte qué harás con el arreglo de pagos.', 'Tell support what you’ll do with the payment fix.'])
    ],
    outcome: ['Mara mueve el informe al viernes. El equipo de soporte ya sabe qué prueba sigue.', 'Mara moves the report to Friday. Support knows which test comes next.']
  },
  {
    title: ['Cambio de turno', 'Shift Change'],
    desc: ['Termina tu turno y queda un caso abierto. Pasa el caso a Leo sin perder el hilo de la conversación.', 'Your shift is ending with one ticket still open. Help Leo pick up where you left off.'],
    lang: 'en', art: 1, name: 'Leo Cruz', role: ['Desarrollador', 'Developer'],
    location: ['Soporte · 6:00 p. m.', 'Support desk · 6:00 PM'],
    steps: [
      listen(
        dialogue('I see two tickets. The payment bug is fixed, but the refund is still pending.', 'Veo dos casos. El fallo de pagos está resuelto, pero el reembolso sigue pendiente.', 'ai si tu TÍ-kets. de PÉI-ment bag iz fikst, bat de RÍ-fand iz stil PÉN-ding'),
        ['¿Qué caso sigue abierto?', 'Which ticket is still open?'], 2,
        [['El fallo de pagos', 'The payment bug'], ['Los dos casos', 'Both tickets'], ['El reembolso', 'The refund']],
        [['“Fixed” indica que los pagos ya funcionan.', '“Fixed” means payments work again.'], ['Solo uno sigue pendiente.', 'Only one is still pending.'], ['“Still pending” significa que falta resolverlo.', '“Still pending” means it needs more work.']]
      ),
      order(dialogue('My shift starts now. How can I help?', 'Mi turno empieza ahora. ¿En qué puedo ayudar?', 'mai shift starts NÁU. jau kan ai JELP?'),
        'handoff', ['Can you', 'take over', 'the ticket?']),
      choice(
        dialogue('Sure. Has the bank confirmed the refund?', 'Claro. ¿El banco confirmó el reembolso?', 'shur. jaz de bank kon-FÉRMD de RÍ-fand?'),
        ['Ya se pidió el reembolso. El banco aún no responde. Elige la nota más precisa.', 'You requested the refund. The bank hasn’t replied. Pick the most accurate note.'], 1,
        ['The guest has the money.', 'We sent the request. We’re waiting for the bank.', 'The bank said no.'],
        [['Leo busca la confirmación. Tienes que aclarar que aún no llegó.', 'Leo looks for confirmation. You have to explain that it hasn’t arrived.'], ['Leo sabe a quién contactar y mantiene el caso abierto.', 'Leo knows whom to contact and keeps the ticket open.'], ['Leo revisa el caso. La falta de respuesta no implica un rechazo.', 'Leo checks the ticket. No reply doesn’t mean a refusal.']]
      ),
      reply(dialogue('I’ll check with the bank. The case number is B fifteen.', 'Voy a consultar al banco. El número de caso es B quince.', 'ail chek uiz de BANK. de kéis NÁM-ber iz bi fif-TÍN'),
        ['repeatEN'], ['¿Quince o cincuenta? Pide que repita el número.', 'Fifteen or fifty? Ask Leo to repeat the number.']),
      reply(dialogue('B fifteen. Please leave a note in the team chat so everyone knows what you finished and who’s next.', 'B quince. Deja una nota en el chat del equipo para que todos sepan qué terminaste y quién sigue.', 'bi fif-TÍN. pliz liv a nóut in de tim CHAT sou ÉV-ri-uan nóuz uat yu FÍ-nisht and juz NEKST'),
        ['past', 'handoff'], ['Cuenta qué problema resolviste y pídele a Leo que tome el caso pendiente.', 'Say what you fixed and ask Leo to take over the open ticket.'])
    ],
    outcome: ['Leo se asigna el caso B15 y consulta al banco. Tu turno termina con un responsable claro para el reembolso.', 'Leo takes ticket B15 and contacts the bank. The refund has a clear owner as your shift ends.']
  }
]
