# FluentXP · Temporada 01

Abre FluentXP.html en un navegador moderno con JavaScript. El juego está completo en ese archivo y puede funcionar sin conexión. Al descargarlo por separado se llama FluentXP-Temporada-01.html. Conserva la misma copia y el mismo perfil del navegador. El almacenamiento de archivos locales depende del navegador. La temporada utiliza un perfil separado del piloto y no importa sus resultados.

## Primera partida

Entra en **Fallo en producción**. Escucha a Mara sin abrir el texto y contesta en voz alta antes de escribir. Si no entendiste una frase, prueba “Could you repeat that?” en una respuesta abierta en inglés. Los números 1 a 3 eligen opciones, Enter envía, Mayús + Enter inserta una línea y Escape permite salir. El progreso se guarda al resolver cada turno. No se almacena el borrador. En un reto breve se guarda el resultado al completarlo.

El globo alterna la interfaz entre español e inglés sin traducir automáticamente el diálogo. En Ajustes se elige el idioma de las sugerencias. Las cinco misiones siguen disponibles para selección manual. Las cuatro primeras forman una historia profesional en inglés. En la quinta cambias de papel para pedir una habitación en neerlandés. En móvil desliza los retratos lateralmente.

**Cuando solo tengas un minuto**, entra en el reto breve. Si quieres probar la adaptación, marca Gaming en Ajustes y elige sesión corta. Prueba otro contexto al día siguiente. Los botones de valoración al terminar modifican el peso del tema. Otra sugerencia reduce durante una hora la prioridad de la actividad actual. No se inicia nada automáticamente.

Elige CC para leer, Aa para la pronunciación aproximada y 0.75× para escuchar más despacio. La traducción del inglés se presenta en español. Para neerlandés depende del idioma de la interfaz. Activa ambiente musical si te apetece. Si no hay una voz inglesa o neerlandesa local compatible, el texto permite continuar. El sintetizador del dispositivo puede sonar artificial. No hay reconocimiento, calificación de pronunciación ni conversación generativa.

## Qué medir

El escudo abre Mi progreso. Los XP suben al participar. Los primeros ascensos requieren elegir palabras por cuenta propia, los superiores exigen recordar varias intenciones tras al menos 24 horas en un reto. La autoevaluación permite continuar cuando el reconocedor de texto falla. No da crédito independiente. El cuaderno y los modelos cuentan como apoyo por 24 h para esa intención. El historial de lectura se separa de la escucha. Un mismo mensaje puede expresar varias intenciones.

Prueba un hábito pequeño antes de tu primera partida de otro juego. Completa una llamada y cierra al terminar. Al día siguiente prueba una respuesta sin consultar Frases. En los días 7 y 30 compara con tu primera semana. Anota por tu cuenta si conseguiste usar de verdad una expresión con otra persona y si quisiste volver. No uses nombres, credenciales, registros ni datos de trabajo reales. Una mejora en la puntuación escrita no implica necesariamente una mejora al hablar.

## Reproducibilidad

Node 24.24.0 fue la versión usada. No se necesita npm install. Desde la carpeta extraída ejecuta estos comandos.

```sh
node build.mjs
node --test *.test.js
node bench.js
node ui-check.mjs
```

El último comando genera tres páginas de prueba autocontenidas de 320, 390 y 1440 píxeles. Ábrelas por separado en un perfil de prueba para revisar el resumen superior. Usan una clave de almacenamiento independiente, reinician esa copia y desactivan la voz. Para una ruta estable también puedes servir solo el HTML generado desde una carpeta privada con `python -m http.server 8080 --bind 127.0.0.1`. Cambiar de origen cambia el almacenamiento.

El empaquetador elimina anotaciones TypeScript y concatena módulos dentro de una función privada. No realiza comprobación estática con tsc. Son fuentes destinadas al empaquetador incluido. El juego resultante no necesita Node. Los resultados archivados están en measures.json, ui-results.json y tests.log. SHA256SUMS sirve para detectar modificaciones accidentales al extraer.

## Mapa del código

- campaign.ts y transfer.ts contienen los diálogos, 16 objetivos y 32 pruebas de aplicación.
- adaptive.ts decide el orden y actualiza la memoria. storage.ts restaura únicamente datos permitidos y acotados.
- matcher.js identifica intenciones y niega crédito a muchas formulaciones negativas. El sistema puede rechazar alternativas válidas o pasar otras inadecuadas.
- sound.ts separa síntesis, efectos y futuros proveedores. SpeechProvider se implementa con las voces locales. RecognitionProvider y ConversationProvider son contratos para trabajo futuro.
- view.ts, dashboard.ts, play.ts y app.ts gestionan escenas, controles, puntuación, estados y navegación. Las decisiones tienen consecuencias narrativas locales que pueden cambiar el resumen. Las ramas vuelven a la misma campaña.
- MOTOR.md detalla las referencias, pruebas, arquitectura de seguridad y límites.
