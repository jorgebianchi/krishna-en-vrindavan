# Krishna en Vrindavan

Juego de plataformas para el navegador, hecho con HTML, Canvas y JavaScript puro. No tiene backend ni dependencias, y no hay nada que compilar.

Krishna cruza el bosque de Vrindavan enfrentando demonios hasta llegar al río Yamuna, donde Kaliya envenenó el agua.

## Seguir en la Mac

### La primera vez

1. Aceptar la [invitación al repo](https://github.com/jorgebianchi/krishna-en-vrindavan/invitations) con la cuenta de GitHub que se va a usar en la Mac.
2. Instalar GitHub CLI y Git. Con [Homebrew](https://brew.sh):

   ```bash
   brew install gh git
   ```

3. Iniciar sesión, eligiendo HTTPS y aceptando que `gh` configure Git:

   ```bash
   gh auth login
   ```

4. Clonar y abrir el juego:

   ```bash
   gh repo clone jorgebianchi/krishna-en-vrindavan
   cd krishna-en-vrindavan
   open index.html
   ```

5. Si Git nunca se usó en esa Mac, configurar el nombre y el email de los commits:

   ```bash
   git config user.name "Tu nombre"
   git config user.email "tu-email"
   ```

### Cada vez

```bash
git pull                          # antes de empezar: traer lo último
open index.html                   # jugar; tras cada cambio, recargar con Cmd+R
git add -A
git commit -m "Qué cambió"
git push                          # al terminar: subirlo para la otra compu
```

El mejor tiempo se guarda en cada navegador, así que no pasa de una computadora a la otra.

## Controles

| Tecla | Acción |
|---|---|
| ← → o A D | Caminar |
| Espacio, ↑ o W | Saltar (mantener para saltar más alto) |
| X | Golpear |
| C, ↓ o S | Rodar: esquiva y pasa por huecos bajos |
| F | Tocar la flauta: calma a los demonios cercanos |
| P o Esc | Pausa |
| M | Sonido |

### En el celular

Los botones aparecen solos en pantallas táctiles. Conviene jugar con el celular en horizontal. Para probarlo desde la compu, con los dos aparatos en la misma red wifi:

```bash
python3 -m http.server 8000
ipconfig getifaddr en0            # en la Mac: muestra la IP de la compu
```

En el celular, abrir `http://LA-IP:8000`. Al terminar, cortar el servidor con Ctrl+C.

## Cómo se vence a cada uno

| Demonio | Cómo |
|---|---|
| Asura | Un golpe, o caerle encima |
| Trinavarta, el torbellino | Calmarlo con la flauta y después golpearlo |
| Bakasura, la grulla | Esquivar la picada; dos golpes o pisotones |
| Aghasura, la serpiente | Rodar hacia su boca abierta, o cuatro golpes |
| Kaliya, el jefe final | Bailar sobre la cabeza que brilla, ocho veces |

Cada vida aguanta 3 golpes. Los potes de manteca dan una vida extra cada 30, y las plumas recargan la flauta.

## Código

| Archivo | Contenido |
|---|---|
| `index.html` | Página y orden de carga |
| `js/nivel.js` | Escenario: plataformas, enemigos, objetos y carteles |
| `js/juego.js` | Física, jugador, enemigos y bucle principal |
| `js/dibujo.js` | Gráficos, indicadores y pantallas |
| `js/tactil.js` | Botones táctiles: cada uno simula una tecla |
| `js/audio.js` | Música y efectos sintetizados |

### Qué tocar para ajustar el juego

| Para cambiar | Dónde |
|---|---|
| Velocidad, salto y gravedad | `VEL`, `SALTO` y `GRAVEDAD`, al inicio de `js/juego.js` (un `SALTO` más negativo salta más alto) |
| Costo y alcance de la flauta | `COSTO_FLAUTA` y `RADIO_FLAUTA`, en el mismo lugar |
| Potes para una vida extra | `POTES_VIDA`, en el mismo lugar |
| Vidas y salud iniciales | `vidas` y `salud` en `reiniciar()`, `js/juego.js` |
| Resistencia de Kaliya | `vida` y `max` en `crearKaliya()`, `js/nivel.js` (los dos iguales) |
| Enemigos, plataformas y potes | `crearNivel()`, `js/nivel.js`: por ejemplo, `asura(800)` pone uno en x = 800 |
| Melodía | `MELODIA`, en `js/audio.js` |

## Estado

Primera versión completa: un nivel con jefe final, para teclado y celular.

Ideas para seguir:

- [ ] Más niveles
- [ ] Más música
