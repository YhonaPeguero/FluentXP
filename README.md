<div align="center">
  <img src="favicon.svg" width="64" height="64" alt="">
  <h1>FluentXP</h1>
  <p><strong>12 English missions. An optional Dutch epilogue. What would you say?</strong></p>
  <p>
    <a href="https://fluentxp.vercel.app/"><strong>Play FluentXP ↗</strong></a>
    &nbsp; · &nbsp; <a href="#english">English</a>
    &nbsp; · &nbsp; <a href="#español">Español</a>
    &nbsp; · &nbsp; <a href="https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip">ZIP ↓</a>
  </p>
</div>

[![The Last Ferry — Alex is calling from the harbor. Play FluentXP.](docs/screenshots/story.webp)](https://fluentxp.vercel.app/)

## English

**The Last Ferry** opens at 4:55 PM. Alex got charged twice for one room. Your team lead calls on the other line. Do you ask Alex to stay on the line or promise to call back?

In FluentXP, you practice workplace English **(A2)** and beginner Dutch **(A1)** through short conversations. Listen to the caller, say your answer out loud, then choose, build or type your reply. The game checks written responses. Your microphone stays off.

<p align="center">
  <img src="docs/screenshots/call.webp" width="76%" alt="The Interview — Noor asks what you do. Type your introduction in English.">
  <img src="docs/screenshots/story-mobile.webp" width="21.9%" alt="Alex waits for your first decision on mobile.">
</p>

### English at work

Select **English at work** from the opening screen or Free play. Eight independent, five-turn calls let you practice a daily standup, unclear requirements, competing priorities, a shift handoff, code review, reproducing a bug, rescheduling and confirming next steps. Progress is saved separately from the story.

### Season 01

| Mission | Your goal |
| --- | --- |
| 01 · The 4:55 PM Bug | Explain what broke and propose a next step. |
| 02 · Before Coffee | Give a stand-up update and ask for what you need to test the fix. |
| 03 · The Interview | Tell a hiring manager how you handled the incident. |
| 04 · The Missing Key | Help a guest get a digital key before the last ferry leaves. |
| 05 · Across the Desk | Switch to Dutch, find your booking and clarify directions. |

### Your first call

1. [Open the game](https://fluentxp.vercel.app/). Use the globe in the header to switch the interface to **EN**.
2. Press **Answer call**. Your promise changes what Alex says later. Try listening once before turning on **CC**. Use **0.75×** to slow down the voice.
3. Finish the case in four English chapters, then choose whether to play the Dutch epilogue. Choose **Free play** for [mission select](docs/screenshots/home.webp) or a one-minute challenge. Practice shares your XP and reviews while keeping story decisions separate.

**Keyboard** · <kbd>1</kbd>–<kbd>3</kbd> choose an answer · <kbd>Enter</kbd> send · <kbd>Shift</kbd> + <kbd>Enter</kbd> new line · <kbd>Esc</kbd> leave the mission.

**Facial animation** · Each character has separate shoulder, head, jaw, brow and eye movements. Watch for a nod after a correct reply, even on a retry. The game estimates the timing of nine mouth shapes from the text and adjusts it when the device supplies word boundaries. Set Graphics to Eco or enable reduced motion to disable it.

**Music** · The original theme *Marea de las cinco* plays in the menu and pauses for practice. Tap the speaker if autoplay is blocked. Adjust levels in Settings → Sound.

**Offline play** · [Download the ZIP](https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip), extract it and open `FluentXP.html`. Progress stays in your browser. Use the same browser profile and the same URL or local file to resume. Online and offline saves are separate. English includes offline backup audio. For Dutch, install a local voice or use captions.

<details>
<summary><strong>Build and test locally</strong></summary>

Run from the project root with Node.js 24. No package installation is required.

```sh
node build.mjs
node --test *.test.js
```

Open the rebuilt `FluentXP.html` in your browser. The [learning engine notes](MOTOR.md) are in Spanish.

</details>

---

## Español

**El último ferry** empieza a las 4:55 de la tarde. A Alex le cobraron dos veces por una habitación. Tu supervisora llama por la otra línea. ¿Le pides a Alex que espere o prometes devolverle la llamada?

En FluentXP practicas inglés profesional **(A2)** y neerlandés básico **(A1)** en conversaciones cortas. Escucha a quien te llama, di tu respuesta en voz alta y luego elige, arma o escribe la frase. El juego evalúa las respuestas escritas. El micrófono permanece apagado.

### Inglés en el trabajo

Abre **Inglés en el trabajo** desde el inicio o la práctica libre. Elige entre ocho llamadas de cinco turnos para practicar la reunión diaria, aclarar requisitos, negociar prioridades, entregar un turno, solicitar una revisión de código, reproducir un fallo, mover una reunión y confirmar acuerdos. Puedes retomarlas sin alterar la historia.

### Temporada 01

| Misión | Tu objetivo |
| --- | --- |
| 01 · Fallo en producción | Explica qué falló y propón el siguiente paso. |
| 02 · Antes del café | Cuenta qué arreglaste en la reunión diaria y pide lo que necesitas para probarlo. |
| 03 · La entrevista | Cuéntale a la persona que te entrevista cómo manejaste el incidente. |
| 04 · La llave perdida | Ayuda a un huésped a conseguir su llave digital antes de que salga el último ferry. |
| 05 · Al otro lado | Ponte en el lugar del huésped, busca tu reserva y aclara una indicación en neerlandés. |

### Tu primera llamada

1. [Abre el juego](https://fluentxp.vercel.app/). El botón del globo cambia el idioma de la interfaz entre **ES** y **EN**.
2. Pulsa **Contestar**. Tu promesa cambia lo que Alex te dice después. Intenta escuchar una vez antes de activar los subtítulos con **CC**. Pulsa **0.75×** para escuchar más despacio.
3. Resuelve el caso en cuatro capítulos de inglés y elige si quieres jugar el epílogo en neerlandés. En **Práctica libre** puedes [elegir misiones](docs/screenshots/home.webp) o jugar un reto de un minuto. Compartes XP y repasos sin cambiar tus decisiones de historia.

**Teclado** · <kbd>1</kbd>–<kbd>3</kbd> elegir respuesta · <kbd>Enter</kbd> enviar · <kbd>Mayús</kbd> + <kbd>Enter</kbd> salto de línea · <kbd>Esc</kbd> salir de la misión.

**Animación facial** · Cada personaje mueve los hombros, la cabeza, la mandíbula, la ceja y los ojos por separado. Si aciertas, asiente incluso al segundo intento. El juego estima el ritmo de nueve posiciones de la boca a partir del texto y lo ajusta cuando el dispositivo indica el inicio de cada palabra. Para desactivarlo, selecciona Ahorro en Gráficos o activa la reducción de movimiento del sistema.

**Música** · El tema original *Marea de las cinco* suena en el menú y se pausa al practicar. Si el navegador bloquea el inicio, toca el altavoz. Ajusta el volumen en Ajustes → Sonido.

**Sin conexión** · [Descarga el ZIP](https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip), extrae la carpeta y abre `FluentXP.html`. El progreso se guarda en tu navegador. Para retomar la partida, usa el mismo perfil y la misma URL o archivo local. La web y el archivo guardan partidas independientes. El inglés incluye pistas de respaldo. Para neerlandés, instala una voz local o usa subtítulos.

<details>
<summary><strong>Desarrollo y pruebas</strong></summary>

Ejecuta estos comandos desde la raíz del proyecto con Node.js 24. No necesitas instalar paquetes.

```sh
node build.mjs
node --test *.test.js
```

Abre el archivo `FluentXP.html` recién generado en tu navegador. Consulta [cómo funciona el motor de aprendizaje](MOTOR.md).

</details>
