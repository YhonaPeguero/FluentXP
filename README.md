# 🎮 FluentXP · Temporada 01

Practica inglés y neerlandés en **5 misiones interactivas**. Escucha a los personajes, elige qué decir y gana experiencia con cada conversación.

## 🚀 Cómo jugar

1. [Descarga el proyecto en ZIP](https://github.com/YhonaPeguero/FluentXP/archive/refs/heads/main.zip) y extrae la carpeta.
2. Haz doble clic en **`FluentXP.html`**. El juego se abrirá en tu navegador y podrás jugar sin conexión ni instalaciones.
3. Elige **Fallo en producción**, escucha a Mara y responde en inglés.

> [!TIP]
> ¿Mara habla muy rápido? Pulsa **0.75×** para escuchar más despacio o **CC** para leer el diálogo.

## ⌨️ Controles

| Tecla | Acción |
| --- | --- |
| <kbd>1</kbd> · <kbd>2</kbd> · <kbd>3</kbd> | Elegir una respuesta |
| <kbd>Enter</kbd> | Enviar |
| <kbd>Mayús</kbd> + <kbd>Enter</kbd> | Insertar un salto de línea |
| <kbd>Esc</kbd> | Salir de la misión |

💾 **Para retomar tu partida**, abre el mismo archivo con el mismo perfil del navegador.

<details>
<summary>🛠️ Desarrollo y pruebas</summary>

Con **Node.js 24**, abre una terminal en la carpeta del proyecto. No necesitas ejecutar `npm install`.

```sh
node build.mjs
node --test *.test.js
```

El primer comando regenera `FluentXP.html` y el segundo ejecuta las pruebas. Abre el HTML para ver tus cambios.

[Cómo funciona el motor de aprendizaje](MOTOR.md)

</details>
