<div align="center">
  <img src="favicon.svg" width="64" height="64" alt="">
  <h1>FluentXP</h1>
  <p><strong>Five calls. Two languages. What would you say?</strong></p>
  <p>
    <a href="https://fluentxp.vercel.app/"><strong>Play FluentXP ↗</strong></a>
    &nbsp; · &nbsp; <a href="#english">English</a>
    &nbsp; · &nbsp; <a href="#español">Español</a>
    &nbsp; · &nbsp; <a href="https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip">ZIP ↓</a>
  </p>
</div>

[![The 4:55 PM Bug — Mara calls five minutes before the end of your shift. Play FluentXP.](docs/screenshots/home.webp)](https://fluentxp.vercel.app/)

## English

It’s 4:55 PM. A production bug just landed, and Mara needs a plan. **What do you tell her first?**

In FluentXP, you practice workplace English **(A2)** and beginner Dutch **(A1)** through short conversations. Listen to the caller, say your answer out loud, then choose, build or type your reply. The game checks written responses. Your microphone stays off.

<p align="center">
  <img src="docs/screenshots/call.webp" width="76%" alt="The Interview — Noor asks what you do. Type your introduction in English.">
  <img src="docs/screenshots/mobile.webp" width="20.4%" alt="Before Coffee — the five missions in the mobile grid.">
</p>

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
2. Pick **The 4:55 PM Bug** and press **Start mission**. Try listening once before turning on **CC**. Use **0.75×** to slow down the voice.
3. Come back for a **1 min challenge** and try the same skill in a different situation.

**Keyboard** · <kbd>1</kbd>–<kbd>3</kbd> choose an answer · <kbd>Enter</kbd> send · <kbd>Shift</kbd> + <kbd>Enter</kbd> new line · <kbd>Esc</kbd> leave the mission.

**Offline play** · [Download the ZIP](https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip), extract it and open `FluentXP.html`. Progress stays in your browser. Use the same browser profile and the same URL or local file to resume. Online and offline saves are separate. If your device lacks a local voice, follow the captions.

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

Son las 4:55 de la tarde. Algo falló en producción y Mara necesita un plan. **¿Qué le dices primero?**

En FluentXP practicas inglés profesional **(A2)** y neerlandés básico **(A1)** en conversaciones cortas. Escucha a quien te llama, di tu respuesta en voz alta y luego elige, arma o escribe la frase. El juego evalúa las respuestas escritas. El micrófono permanece apagado.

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
2. Elige **Fallo en producción** y pulsa **Iniciar misión**. Intenta escuchar una vez antes de activar los subtítulos con **CC**. Pulsa **0.75×** para escuchar más despacio.
3. Vuelve para un **Reto de 1 min** y practica lo aprendido en otra situación.

**Teclado** · <kbd>1</kbd>–<kbd>3</kbd> elegir respuesta · <kbd>Enter</kbd> enviar · <kbd>Mayús</kbd> + <kbd>Enter</kbd> salto de línea · <kbd>Esc</kbd> salir de la misión.

**Sin conexión** · [Descarga el ZIP](https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip), extrae la carpeta y abre `FluentXP.html`. El progreso se guarda en tu navegador. Para retomar la partida, usa el mismo perfil y la misma URL o archivo local. La web y el archivo guardan partidas independientes. Si tu dispositivo no tiene una voz local compatible, usa los subtítulos.

<details>
<summary><strong>Desarrollo y pruebas</strong></summary>

Ejecuta estos comandos desde la raíz del proyecto con Node.js 24. No necesitas instalar paquetes.

```sh
node build.mjs
node --test *.test.js
```

Abre el archivo `FluentXP.html` recién generado en tu navegador. Consulta [cómo funciona el motor de aprendizaje](MOTOR.md).

</details>
