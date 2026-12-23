// Datos del escenario. Medidas en píxeles; y crece hacia abajo.
const ANCHO = 960, ALTO = 540, SUELO = 460;
const FIN_MUNDO = 9660;
const ARENA = { x: 8700, entrada: 8790, charcoIni: 8980, charcoFin: 9380, centro: 9180 };

function crearNivel() {
  const solidos = [], enemigos = [], objetos = [];
  const tierra = (a, b) => solidos.push({ tipo: 'tierra', x: a, y: SUELO, w: b - a, h: 200 });
  const rama = (x, y, w) => solidos.push({ tipo: 'rama', x, y, w, h: 16, fino: true });
  const loto = (x, y, amp = 0) => solidos.push({ tipo: 'loto', x, y, y0: y, w: 92, h: 14, fino: true, amp, dy: 0 });
  // Roca con un hueco de 38 px: solo se pasa rodando.
  const roca = (x, w) => solidos.push({ tipo: 'roca', x, y: 230, w, h: SUELO - 38 - 230 });
  const manteca = (x, y, n = 1, arco = 0) => {
    for (let i = 0; i < n; i++) {
      const c = n > 1 ? Math.sin(i / (n - 1) * Math.PI) : 0;
      objetos.push({ tipo: 'manteca', x: x + i * 38, y: y - c * arco });
    }
  };
  const pluma = (x, y) => objetos.push({ tipo: 'pluma', x, y });
  const enemigo = (tipo, x, extra) => enemigos.push({
    tipo, x, x0: x, dir: -1, t: 0, calma: 0, dolor: 0, vivo: true, ...extra });
  const asura = x => enemigo('asura', x, { y: SUELO - 40, w: 38, h: 40, vida: 1 });
  const trinavarta = x => enemigo('trinavarta', x, { y: SUELO - 96, w: 54, h: 96, vida: 1 });
  const bakasura = x => enemigo('bakasura', x, { y: 150, y0: 150, w: 62, h: 44, vida: 2, fase: 'vuela' });

  // 1. Bosque: caminar, saltar, golpear
  tierra(-100, 1500);
  manteca(330, 420, 4); rama(520, 360, 150); manteca(550, 325, 3);
  rama(730, 275, 130); manteca(760, 240, 2);
  asura(800); asura(1130); asura(1330); manteca(1455, 400, 6, 90);

  // 2. Rocas: rodar
  tierra(1630, 3000);
  roca(1950, 130); manteca(1965, 445, 3); asura(2250);
  rama(2340, 360, 140); rama(2520, 275, 140); pluma(2590, 235);
  bakasura(2700); manteca(2780, 420, 4);

  // 3. Río con lotos
  loto(3080, 440); loto(3240, 410, 32); loto(3410, 440);
  manteca(3105, 400, 2); manteca(3265, 340, 2); manteca(3435, 400, 2);

  // 4. Torbellinos: flauta
  tierra(3560, 5000);
  pluma(3760, 400); trinavarta(4020);
  rama(4180, 360, 140); manteca(4210, 325, 3); rama(4360, 275, 130); manteca(4390, 240, 2);
  trinavarta(4560); asura(4720);

  // 5. Aghasura
  tierra(5140, 6600);
  manteca(5010, 390, 4, 70); bakasura(5450); roca(5720, 150); manteca(5745, 445, 3);
  asura(6000); asura(6120); rama(5960, 350, 140); pluma(6030, 310);
  enemigo('aghasura', 6430, { y: SUELO - 270, w: 160, h: 270, vida: 4, abierta: true });

  // 6. Antes del río sagrado
  tierra(6740, 8100);
  manteca(6610, 390, 4, 70); trinavarta(7050); bakasura(7330);
  rama(7180, 360, 140); manteca(7210, 325, 3); rama(7370, 275, 130); pluma(7435, 235);
  asura(7580); asura(7690); manteca(7800, 420, 5);
  loto(8180, 440); loto(8340, 415, 28); manteca(8205, 400, 2); manteca(8365, 350, 2);

  // 7. Kaliya
  tierra(8500, ARENA.charcoIni); tierra(ARENA.charcoFin, FIN_MUNDO + 100);
  pluma(8640, 400);

  return {
    solidos, enemigos, objetos,
    controles: [{ x: 4880, activo: false }, { x: 8580, activo: false }],
    carteles: [ // l: texto con teclado; t: texto con botones táctiles
      { x: 170, l: ['← →  caminar', 'Espacio  saltar'], t: ['◀ ▶  caminar', 'Saltar: subir'] },
      { x: 960, l: ['X  golpear', 'o caeles encima'], t: ['Golpe: pegar', 'o caeles encima'] },
      { x: 1750, l: ['C  o  ↓  rodar', 'por debajo de la roca'], t: ['Rodar: pasar', 'por debajo de la roca'] },
      { x: 3680, l: ['F  tocar la flauta', 'calma al torbellino;', 'después golpealo'],
        t: ['La flauta calma', 'al torbellino;', 'después golpealo'] },
      { x: 6240, l: ['Aghasura: rodá hacia', 'su boca abierta'] },
      { x: 7960, l: ['Kaliya envenenó el río.', 'Bailá sobre la cabeza', 'que brilla'] },
    ],
  };
}

function crearKaliya() {
  return {
    activo: false, rendido: false, t: 0, sube: 0, vida: 8, max: 8, brilla: 0, cambio: 0,
    calma: 0, ataque: 130, disparos: 0,
    cabezas: [-122, 0, 122].map((d, i) => ({ d, i, x: ARENA.centro + d, y: 700, w: 92, h: 46, carga: 0, hundida: 0 })),
  };
}
