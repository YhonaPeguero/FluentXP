// Cada habilidad vuelve en dos conversaciones distintas de la misión original.
Object.assign(chunks, {
  clarify: phrase(
    ['Pide un ejemplo concreto.', 'Ask for an example.'],
    'Could you give me an example?', '¿Me podrías dar un ejemplo?', 'kud yu guiv mi an ig-ZÁM-pol',
    ['Usa “an” antes de “example”.', 'Use “an” before “example”.'], '/kʊd ju ɡɪv mi ən ɪɡˈzæmpəl/'
  ),
  priority: phrase(
    ['Pregunta qué tarea va primero.', 'Ask which task comes first.'],
    'Which task should I do first?', '¿Qué tarea debería hacer primero?', 'uích task shud ai du férst',
    ['“Which” ayuda a elegir entre varias opciones.', 'Use “which” to choose between options.'], '/wɪtʃ tæsk ʃʊd aɪ du fɝst/'
  ),
  handoff: phrase(
    ['Pide que alguien se haga cargo del ticket.', 'Ask someone to take over the ticket.'],
    'Can you take over the ticket?', '¿Puedes hacerte cargo del ticket?', 'kan yu téik ÓU-ver de TÍ-ket',
    ['“Take over” indica un cambio de responsable.', '“Take over” means becoming responsible for something.'], '/kæn ju teɪk ˈoʊvɚ ðə ˈtɪkɪt/'
  ),
  repeatEN: phrase(
    ['Pide que repitan lo último.', 'Ask to hear that again.'],
    'Could you repeat that, please?', '¿Podrías repetir eso, por favor?', 'kud yu ri-PÍT dat plís',
    ['“That” señala lo que acabas de oír.', '“That” refers to what you just heard.'], '/kʊd ju rɪˈpit ðæt pliz/'
  ),
  review: phrase(
    ['Pide una revisión de tus cambios.', 'Ask for a review of your changes.'],
    'Could you review my changes?', '¿Podrías revisar mis cambios?', 'kud yu ri-VIÚ mai CHÉIN-yis',
    ['Como verbo, “review” lleva el acento al final.', 'Stress the last syllable of “review”.'], '/kʊd ju rɪˈvju maɪ ˈtʃeɪndʒɪz/'
  ),
  reproduce: phrase(
    ['Pregunta cómo reproducir el fallo.', 'Ask how to reproduce the issue.'],
    'How can I reproduce the issue?', '¿Cómo puedo reproducir el fallo?', 'jáu kan ai ri-pro-DÚS di Í-shu',
    ['Pide los pasos para que vuelva a ocurrir el fallo.', 'Ask for the steps that trigger the issue.'], '/haʊ kæn aɪ ˌriprəˈdus ði ˈɪʃu/'
  ),
  reschedule: phrase(
    ['Propón otra hora para la reunión.', 'Suggest another meeting time.'],
    'Can we move the meeting to three?', '¿Podemos pasar la reunión a las tres?', 'kan ui muv de MÍ-tin tu zrí',
    ['“Move it to” introduce la nueva hora.', 'Use “move it to” before the new time.'], '/kæn wi muv ðə ˈmitɪŋ tə θri/'
  ),
  confirm: phrase(
    ['Comprueba que entendiste bien.', 'Check that you understood correctly.'],
    'Just to confirm, is that correct?', 'Solo para confirmar, ¿es correcto?', 'yast tu kon-FÉRM is dat ko-RÉKT',
    ['Tras resumir un acuerdo, pregunta “Is that correct?”.', 'After summarizing, ask “Is that correct?”.'], '/dʒʌst tə kənˈfɝm ɪz ðæt kəˈrɛkt/'
  )
})
Object.assign(probes, {
  clarify: [
    probe(0,0,'Make the dashboard easier to use.', 'Haz que el panel sea más fácil de usar.', 'méik de DÁSH-bord Í-si-er tu iús', ['Pide un ejemplo de lo que cambiaría Mara.', 'Ask Mara for an example of a change.']),
    probe(2,1,'We want a more personal welcome message.', 'Queremos un mensaje de bienvenida más personal.', 'ui uánt a mor PÉR-so-nal UÉL-kom MÉ-sich', ['Pide un ejemplo de mensaje.', 'Ask for an example of the message.'])
  ],
  priority: [
    probe(1,0,'We have a failed test and a slow report.', 'Tenemos una prueba fallida y un informe lento.', 'ui jav a féild test and a slóu ri-PÓRT', ['Averigua qué atender primero.', 'Find out what to tackle first.']),
    probe(0,1,'The client needs a demo and a price estimate.', 'El cliente necesita una demostración y un presupuesto.', 'de KLÁI-ent nids a DÉ-mou and a práis ÉS-ti-met', ['Pregunta qué encargo tiene prioridad.', 'Ask which task takes priority.'])
  ],
  handoff: [
    probe(1,0,'Your laptop is about to restart. I have the ticket open.', 'Tu laptop se va a reiniciar. Tengo el ticket abierto.', 'yor LÁP-top is a-BÁUT tu ri-STÁRT. ai jav de TÍ-ket ÓU-pen', ['Pide a Leo que se ocupe del ticket.', 'Ask Leo to take over the ticket.']),
    probe(0,1,'You have a client call now. Who can handle this ticket?', 'Ahora tienes una llamada con un cliente. ¿Quién puede atender este ticket?', 'yu jav a KLÁI-ent kol náu. ju kan JÁN-dol dis TÍ-ket', ['Pide que Mara se haga cargo.', 'Ask Mara to take over.'])
  ],
  repeatEN: [
    probe(2,1,'The interview link is in the second email.', 'El enlace de la entrevista está en el segundo correo.', 'di ÍN-ter-viu link is in de SÉ-kond Í-meil', ['La llamada se cortó. Pide que lo repita.', 'The line cut out. Ask her to repeat that.']),
    probe(3,2,'My reference number is four, eight, six, one.', 'Mi número de referencia es cuatro, ocho, seis, uno.', 'mai RÉ-fe-rens NÁM-ber is for éit siks uan', ['No oíste el número. Pide que lo repita.', 'You missed the number. Ask to hear it again.'])
  ],
  review: [
    probe(1,0,'I have ten minutes before lunch. Need a hand?', 'Tengo diez minutos antes del almuerzo. ¿Necesitas ayuda?', 'ai jav ten MÍ-nits bi-FÓR lanch. nid a jand', ['Pídele que revise tus cambios de código.', 'Ask him to review your code changes.']),
    probe(0,1,'I saw your new draft. What do you need from me?', 'Vi tu nuevo borrador. ¿Qué necesitas de mí?', 'ai so yor niu draft. uat du yu nid from mi', ['Pide una revisión de los cambios.', 'Ask for a review of your changes.'])
  ],
  reproduce: [
    probe(3,0,'The file disappears when I use the mobile app.', 'El archivo desaparece cuando uso la app móvil.', 'de fáil dis-a-PÍRS uen ai iús de MÓU-bal ap', ['Pide los pasos para reproducir el fallo.', 'Ask how to reproduce the issue.']),
    probe(1,0,'The search box freezes on my laptop.', 'El buscador se congela en mi laptop.', 'de sérch boks FRÍ-sis on mai LÁP-top', ['Pregunta cómo provocar el mismo fallo.', 'Ask how to trigger the same problem.'])
  ],
  reschedule: [
    probe(2,1,'The morning meeting overlaps with your interview.', 'La reunión de la mañana coincide con tu entrevista.', 'de MÓR-nin MÍ-tin ou-ver-LÁPS uid yor ÍN-ter-viu', ['Propón cambiar la reunión a otra hora.', 'Propose a new time for the meeting.']),
    probe(0,0,'Two people are still testing. Can we meet later?', 'Dos personas siguen haciendo pruebas. ¿Podemos reunirnos más tarde?', 'tu PÍ-pol ar stil TÉS-tin. kan ui mit LÉI-ter', ['Propón un horario concreto para mover la reunión.', 'Suggest a specific time to reschedule.'])
  ],
  confirm: [
    probe(0,0,'Only the support team gets the new version today.', 'Hoy solo el equipo de soporte recibe la nueva versión.', 'ÓUN-li de sa-PÓRT tim guets de niu VÉR-shon tu-DÉI', ['Comprueba que entendiste la decisión.', 'Check that you understood the decision.']),
    probe(2,1,'You will meet the director before the technical test.', 'Conocerás a la directora antes de la prueba técnica.', 'yu uil mit de di-RÉK-tor bi-FÓR de TÉK-ni-kal test', ['Pide confirmación del orden acordado.', 'Ask for confirmation of that order.'])
  ]
})
