const callMissions: Mission[] = [
  {
    title: ['Revisión de código', 'Code Review'],
    desc: ['Leo tiene diez minutos antes de comer. Ayúdalo a decidir qué parte del código revisar primero.', 'Leo has ten minutes before lunch. Help him decide which part of the code to review first.'],
    lang: 'en', art: 1, name: 'Leo Cruz', role: ['Desarrollador', 'Developer'],
    location: ['Estudio · 11:50 a. m.', 'Studio · 11:50 AM'],
    steps: [
      listen(
        dialogue('I can check one file now. The rest will have to wait until after lunch.', 'Puedo revisar un archivo ahora. Los demás tendrán que esperar hasta después de comer.', 'ai kan chek UAN fail náu. de REST uil jav tu uéit an-TÍL áf-ter LANCH'),
        ['¿Cuánto puede revisar Leo ahora?', 'How much can Leo check now?'], 2,
        [['Todos los archivos', 'All the files'], ['Ningún archivo', 'No files'], ['Un archivo', 'One file']],
        [['El resto tendrá que esperar.', 'The rest will have to wait.'], ['Leo sí tiene algo de tiempo.', 'Leo does have some time.'], ['Toca elegir por dónde empezar.', 'You need to choose where to start.']]
      ),
      reply(dialogue('What did you fix yesterday?', '¿Qué corregiste ayer?', 'uat did yu FIKS yés-ter-dei?'), ['past']),
      choice(
        dialogue('The payment code is new. The other files only have new colors.', 'El código de pagos es nuevo. En los otros archivos solo cambiaron los colores.', 'de PÉI-ment koud iz NIU. di á-der fails óun-li jav niu KÁ-lors'),
        ['Aprovecha los diez minutos para proteger los pagos.', 'Use the ten minutes to keep payments safe.'], 0,
        ['Start with the payment file.', 'Check the colors first.', 'Read every file now.'],
        [['Leo abre el código que procesa los cobros.', 'Leo opens the code that handles payments.'], ['Leo revisa los colores. El pago sigue sin revisar.', 'Leo checks the colors. The payment code still needs a review.'], ['Leo apenas alcanza a leer el primer archivo.', 'Leo barely has time to read the first file.']]
      ),
      order(dialogue('There’s one thing I always check before a release.', 'Hay algo que siempre reviso antes de publicar una versión.', 'ders UAN zing ai ÓL-ueiz chek bi-FÓR a ri-LÍS'), 'clarify', ['Could you', 'give me', 'an example?']),
      reply(dialogue('For example, what if someone taps Pay twice? Send me a review request.', 'Por ejemplo, ¿qué pasa si alguien pulsa Pagar dos veces? Envíame una solicitud de revisión.', 'for eg-ZÁM-pol, uat if sám-uan taps PÉI tuáis? send mi a ri-VIÚ ri-KUÉST'), ['review'])
    ],
    outcome: ['Leo recibe tu solicitud de revisión.', 'Leo gets your review request.'],
    outcomes: [
      ['Antes de comer, Leo descubre que un segundo toque todavía genera otro cargo.', 'Before lunch, Leo finds that a second tap still creates another charge.'],
      ['El botón tiene el color correcto. Leo reserva la tarde para revisar los cobros.', 'The button is the right color. Leo sets aside the afternoon to check payments.'],
      ['Leo te pide una solicitud más pequeña que incluya solo el archivo de pagos.', 'Leo asks for a smaller review with just the payment file.']
    ]
  },
  {
    title: ['El fallo oculto', 'The Hidden Bug'],
    desc: ['A Alex se le borra un dato al reservar. En tu teléfono todo funciona. Averigua cómo repetir el fallo.', 'Alex loses a detail while booking. Everything works on your phone. Find out how to make the bug happen again.'],
    lang: 'en', art: 3, name: 'Alex Kim', role: ['Cliente', 'Customer'],
    location: ['Puerto · 12:20 p. m.', 'Harbor · 12:20 PM'],
    steps: [
      order(dialogue('Hello? I’ve been on hold for ten minutes.', '¿Hola? Llevo diez minutos en espera.', 'je-LÓU? aiv bin on JÓULD for ten MÍ-nits'), 'apology', ["I'm", 'sorry', 'about', 'the delay.']),
      listen(
        dialogue('I still see my room and the price, but one of my dates is gone.', 'Todavía veo la habitación y el precio, pero desapareció una de las fechas.', 'ai stil sí mai RUM and de PRÁIS, bat uan ov mai DÉITS iz gon'),
        ['¿Qué dato se pierde?', 'What goes missing?'], 1,
        [['El precio', 'The price'], ['Una fecha', 'A date'], ['La habitación', 'The room']],
        [['Alex todavía ve el precio.', 'Alex can still see the price.'], ['Ya sabes qué campo observar.', 'Now you know which field to watch.'], ['La habitación sigue en pantalla.', 'The room is still on the screen.']]
      ),
      reply(dialogue('It only happens on some trips.', 'Solo me pasa en algunos viajes.', 'it ÓUN-li já-pens on sam TRIPS'), ['clarify']),
      choice(
        dialogue('On my last trip, Friday was still there, but Sunday was gone. I saved a picture.', 'En mi último viaje, el viernes seguía ahí, pero el domingo desapareció. Guardé una captura.', 'on mai last TRIP, FRÁI-dei uaz stil der, bat SÁN-dei uaz gon. ai séivd a PÍK-cher'),
        ['Necesitas ver las fechas sin pedir datos personales.', 'You need to see the dates without asking for personal details.'], 2,
        ['Send the whole screen with your name.', 'Send a picture of the room.', 'Show me just the dates, please.'],
        [['Alex prefiere ocultar su nombre antes de enviar la captura.', 'Alex wants to hide their name first.'], ['La foto de la habitación no muestra el calendario.', 'The room photo leaves out the calendar.'], ['Alex recorta la captura. Solo se ven las fechas.', 'Alex crops the picture to show just the dates.']]
      ),
      reply(dialogue('I remember every button I tapped. What would you like to know?', 'Recuerdo cada botón que pulsé. ¿Qué quieres saber?', 'ai ri-MÉM-ber év-ri BÁ-ton ai tapt. uat ud yu láik tu NÓU?'), ['reproduce'])
    ],
    outcome: ['Alex explica qué hizo justo antes de perder la fecha.', 'Alex explains what happened just before the date disappeared.'],
    outcomes: [
      ['Mientras Alex oculta su nombre, pruebas los pasos por teléfono. Al volver al calendario desaparece el domingo.', 'While Alex hides their name, you try the steps over the phone. Sunday disappears when you go back to the calendar.'],
      ['La foto no ayuda, pero las instrucciones de Alex sí. Al volver al calendario, falta el domingo.', 'The photo doesn’t help, but the steps do. You go back to the calendar and Sunday is gone.'],
      ['Sigues los pasos de Alex y comparas las dos pantallas. En ambas falta el domingo al volver al calendario.', 'You follow the steps and compare both screens. On both phones, Sunday disappears when you return to the calendar.']
    ]
  },
  {
    title: ['Mover la reunión', 'Moving the Meeting'],
    desc: ['Tu reunión con Noor coincide con una prueba a las dos. Encuentra otra hora sin dejar a nadie fuera.', 'You have a test at two, right when you’re meeting Noor. Find a time that works for everyone.'],
    lang: 'en', art: 2, name: 'Noor Vega', role: ['Directora', 'Director'],
    location: ['Videollamada · 1:15 p. m.', 'Video call · 1:15 PM'],
    steps: [
      order(dialogue('I’m free at… Hello? Can you hear me now?', 'Puedo a las… ¿Hola? ¿Ya me oyes?', 'aim FRÍ at… je-LÓU? kan yu JÍR mi náu?'), 'repeatEN', ['Could you', 'repeat', 'that,', 'please?']),
      listen(
        dialogue('I’m free at three. At four I have a call with the hotel.', 'Puedo a las tres. A las cuatro tengo una llamada con el hotel.', 'aim FRÍ at ZRÍ. at FOR ai jav a KOL uiz de jou-TÉL'),
        ['¿Cuándo puede reunirse Noor?', 'When can Noor meet?'], 0,
        [['A las tres', 'At three'], ['A las cuatro', 'At four'], ['Después de las cuatro', 'After four']],
        [['Las tres te dejan tiempo para la prueba.', 'Three gives you time for the test.'], ['A esa hora llama al hotel.', 'That’s when she calls the hotel.'], ['Noor no ha confirmado que pueda después.', 'Noor hasn’t said she’s free later.']]
      ),
      reply(dialogue('Our meeting is still at two. What time works better for you?', 'La reunión sigue a las dos. ¿Qué hora te viene mejor?', 'áu-er MÍ-ting iz stil at TU. uat táim uerks BÉ-ter for yu?'), ['reschedule'], ['Propón mover la reunión a la hora libre de Noor.', 'Ask to move the meeting to the time Noor is free.']),
      choice(
        dialogue('Three works for me. Leo still has the old time on his calendar.', 'Las tres me van bien. Leo todavía tiene la hora anterior en su calendario.', 'ZRÍ uerks for mi. LÍ-ou stil jaz di óuld TÁIM on jiz KÁ-len-der'),
        ['Evita que Leo espere a las dos.', 'Make sure Leo won’t be waiting at two.'], 1,
        ['I’ll tell him at three.', 'I’ll update the invite for everyone now.', 'I’ll change my calendar only.'],
        [['A las tres Leo ya habrá esperado una hora.', 'By three, Leo will have waited an hour.'], ['Leo recibe la nueva hora en su calendario.', 'Leo gets the new time on his calendar.'], ['La hora de Leo no cambia.', 'Leo’s meeting time stays the same.']]
      ),
      reply(dialogue('So we’ll meet today at three, on the same link.', 'Entonces nos vemos hoy a las tres con el mismo enlace.', 'sou uil MÍT tu-DÉI at ZRÍ, on de séim LINK'), ['confirm'])
    ],
    outcome: ['Noor confirma las tres y mantiene el enlace.', 'Noor confirms three and keeps the same link.'],
    outcomes: [
      ['Noor confirma la hora. A las dos, Leo entra en una sala vacía y te escribe.', 'Noor confirms the time. At two, Leo joins an empty room and sends you a message.'],
      ['Noor confirma la hora. Leo acepta la invitación y los tres se conectan a las tres.', 'Noor confirms the time. Leo accepts the invite and all three of you join at three.'],
      ['Noor confirma la hora y ve que Leo sigue con la antigua. Le reenvía la invitación.', 'Noor confirms the time and notices Leo still has the old one. She forwards the new invite.']
    ]
  },
  {
    title: ['Antes de colgar', 'Before We Hang Up'],
    desc: ['Mara está a punto de cerrar la llamada. Aclara quién hará la prueba y quién avisará al hotel.', 'Mara is about to hang up. Check who will run the test and who will call the hotel.'],
    lang: 'en', art: 0, name: 'Mara Reyes', role: ['Supervisora', 'Team lead'],
    location: ['Oficina · 4:40 p. m.', 'Office · 4:40 PM'],
    steps: [
      order(dialogue('We have a fix. What are you going to do next?', 'Tenemos una corrección. ¿Qué vas a hacer ahora?', 'ui jav a FIKS. uat ar yu góu-ing tu du NEKST?'), 'plan', ['Today', "I'll", 'test', 'the fix.']),
      listen(
        dialogue('I’ll call the hotel myself. Leo will take notes while you test.', 'Yo llamaré al hotel. Leo tomará notas mientras haces la prueba.', 'ail kol de jou-TÉL mai-SÉLF. LÍ-ou uil téik NÓUTS uáil yu TEST'),
        ['¿Qué hará Leo?', 'What will Leo do?'], 2,
        [['Llamar al hotel', 'Call the hotel'], ['Hacer la prueba', 'Run the test'], ['Tomar notas', 'Take notes']],
        [['Mara se encarga de llamar.', 'Mara will make the call.'], ['La prueba te toca a ti.', 'You will run the test.'], ['Leo registrará el resultado.', 'Leo will record the result.']]
      ),
      reply(dialogue('Send the result to… Sorry, the line is bad.', 'Envía el resultado a… Perdón, se oye mal.', 'send de ri-ZÁLT tu… SÓ-ri, de LÁIN iz bad'), ['repeatEN']),
      choice(
        dialogue('Send it to me first. I need the result before I call the hotel.', 'Envíamelo a mí primero. Necesito el resultado antes de llamar al hotel.', 'send it tu MÍ ferst. ai nid de ri-ZÁLT bi-FÓR ai kol de jou-TÉL'),
        ['Elige la nota que refleja el acuerdo.', 'Choose the note that matches the plan.'], 0,
        ['Test, send Mara the result, then Mara calls.', 'Mara calls first, then we test.', 'Leo calls the hotel after the test.'],
        [['Mara guarda tu nota para la llamada.', 'Mara saves your note for the call.'], ['Mara corrige el orden. Primero necesita el resultado.', 'Mara changes the order. She needs the result first.'], ['Leo deja claro que solo tomará notas.', 'Leo explains that he will only take notes.']]
      ),
      reply(dialogue('You test, Leo takes notes, and I call the hotel once I have the result.', 'Tú haces la prueba, Leo toma notas y yo llamo al hotel cuando tenga el resultado.', 'yu TEST, LÍ-ou teiks NÓUTS, and ai kol de jou-TÉL uans ai jav de ri-ZÁLT'), ['confirm'])
    ],
    outcome: ['Mara confirma el acuerdo antes de colgar.', 'Mara confirms the plan before hanging up.'],
    outcomes: [
      ['Mara responde que sí. En cuanto recibe el resultado, llama al hotel con tus notas a mano.', 'Mara says yes. As soon as she gets the result, she calls the hotel with your note in hand.'],
      ['Mara confirma el nuevo orden y mueve la llamada para dejar tiempo a la prueba.', 'Mara confirms the new order and moves the call to give you time to test.'],
      ['Mara confirma que llamará ella. Leo añade los nombres junto a cada tarea.', 'Mara confirms she’ll make the call. Leo adds a name next to each task.']
    ]
  }
]
