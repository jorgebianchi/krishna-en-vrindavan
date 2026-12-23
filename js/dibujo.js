// Dibujo: todo son formas de Canvas, sin imágenes.
const lienzo = document.getElementById('lienzo'), g = lienzo.getContext('2d');
const TAU = Math.PI * 2;
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const FUENTE = '"Trebuchet MS", "Segoe UI", "DejaVu Sans", sans-serif';

function ajustar() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  lienzo.width = Math.round(r.width * d) || ANCHO; lienzo.height = Math.round(r.height * d) || ALTO;
}
addEventListener('resize', ajustar); ajustar();

const circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const elip = (x, y, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const caja = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const poli = (c, ...pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
function linea(c, w, ...pts) {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
}
function texto(t, x, y, tam, c = '#fff', al = 'center', peso = 'bold') {
  g.font = `${peso} ${tam}px ${FUENTE}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y);
}
const azar = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const visible = (x, w) => x < camara + ANCHO + 60 && x + w > camara - 60;

function flor(x, y, r, c = '#ff9ec4', c2 = '#ffd0e2') {
  for (const [a, col] of [[-1.05, c], [1.05, c], [-0.55, c2], [0.55, c2], [0, c]])
    elip(x + Math.sin(a) * r * 0.6, y - Math.cos(a) * r * 0.55, r * 0.3, r * 0.7, col, a);
}
function plumaReal(x, y, e, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(e, e);
  linea('#7a8f3c', 1.6, [0, 0], [0, -12]);
  elip(0, -18, 6.5, 10, '#2f9e6d'); elip(0, -18.5, 4.4, 6.5, '#e0b13c'); elip(0, -19, 3, 4.4, '#27b5c4'); circ(0, -18.5, 2, '#23307c');
  g.restore();
}

// --- Fondo ------------------------------------------------------------------
function fondo() {
  const c = g.createLinearGradient(0, 0, 0, ALTO);
  c.addColorStop(0, '#5b3f8c'); c.addColorStop(0.4, '#d9688a'); c.addColorStop(0.72, '#ffb26b'); c.addColorStop(1, '#ffe0a3');
  g.fillStyle = c; g.fillRect(0, 0, ANCHO, ALTO);
  const sx = 690 - camara * 0.012;
  circ(sx, 285, 105, '#ffe9b030'); circ(sx, 285, 80, '#ffe9b050'); circ(sx, 285, 58, '#fff3cf');

  capa(0.06, 420, (x, i) => elip(x, 440, 300, 110 + azar(i) * 70, '#b9587f'));
  capa(0.14, 560, (x, i) => {
    elip(x, 470, 340, 120 + azar(i + 9) * 40, '#8f4674');
    if (i % 2) templo(x + 140, 372, 0.8 + azar(i) * 0.3);
  });
  capa(0.32, 210, (x, i) => arbol(x + azar(i) * 80, 480, 0.8 + azar(i + 3) * 0.45));
  g.fillStyle = '#4d2f60'; g.fillRect(0, 455, ANCHO, 90);
}
function capa(f, sep, pinta) {
  const o = camara * f;
  for (let i = Math.floor(o / sep) - 1; i * sep - o < ANCHO + sep; i++) pinta(i * sep - o, i);
}
function templo(x, y, e) {
  g.save(); g.translate(x, y); g.scale(e, e);
  const c = '#75375f';
  g.fillStyle = c; g.fillRect(-45, -25, 90, 60);
  for (const [dx, h, a] of [[-32, 45, 13], [32, 45, 13], [0, 85, 22]]) {
    g.beginPath(); g.moveTo(dx - a, -24); g.quadraticCurveTo(dx - a, -24 - h * 0.7, dx, -24 - h); g.quadraticCurveTo(dx + a, -24 - h * 0.7, dx + a, -24); g.fill();
    linea(c, 2, [dx, -20 - h], [dx, -36 - h]);
  }
  poli('#e8874f', [0, -121], [16, -115], [0, -110]);
  g.restore();
}
function arbol(x, y, e) {
  g.save(); g.translate(x, y); g.scale(e, e);
  linea('#4d2f60', 15, [0, 0], [4, -70], [-4, -125]); linea('#4d2f60', 7, [2, -75], [32, -125]);
  for (const [a, b, r] of [[-38, -135, 34], [0, -165, 44], [40, -140, 36], [4, -128, 36]]) circ(a, b, r, '#633a70');
  for (const [a, b] of [[-40, -130], [-8, -172], [22, -150], [46, -128], [6, -125]]) circ(a, b, 5, '#eba05a');
  g.restore();
}

// --- Escenario -----------------------------------------------------------------
function agua() {
  const y = SUELO + 28, veneno = camara > 8000 && !kaliya.rendido;
  g.fillStyle = veneno ? '#4a5a86' : '#3d8fa8'; g.fillRect(camara - 20, y, ANCHO + 40, 100);
  for (let i = Math.floor(camara / 60) - 1; i * 60 < camara + ANCHO + 60; i++) {
    const x = i * 60 + Math.sin(reloj / 40 + i) * 8;
    elip(x, y + 12 + azar(i) * 28, 20, 2, veneno ? '#8fae6a' : '#8fd3dc');
  }
}
function solido(s) {
  if (!visible(s.x, s.w)) return;
  if (s.tipo === 'tierra') {
    caja(s.x, s.y, s.w, s.h, 12, '#8a4f3d');
    for (let i = Math.ceil(Math.max(s.x, camara - 60) / 70); i * 70 < Math.min(s.x + s.w - 30, camara + ANCHO + 60); i++)
      if (i * 70 > s.x + 15) elip(i * 70 + azar(i) * 20, s.y + 38 + azar(i + 5) * 28, 11, 5, '#a3624a');
    caja(s.x, s.y, s.w, 17, 8, '#5e9b4c'); caja(s.x, s.y, s.w, 6, 3, '#8cc462');
    for (let i = Math.ceil(Math.max(s.x, camara - 60) / 47); i * 47 < Math.min(s.x + s.w - 14, camara + ANCHO + 60); i++) {
      const x = i * 47; if (x < s.x + 12) continue;
      if (azar(i) > 0.72) { linea('#5e9b4c', 2, [x, s.y + 2], [x, s.y - 9]); circ(x, s.y - 11, 4, azar(i + 1) > 0.5 ? '#ffd35c' : '#ff9ec4'); }
      else if (azar(i) > 0.35) linea('#7ab556', 2.5, [x - 4, s.y - 5], [x, s.y + 2], [x + 4, s.y - 7]);
    }
  } else if (s.tipo === 'rama') {
    caja(s.x, s.y, s.w, 14, 7, '#7b4a35');
    for (let x = s.x + 8; x < s.x + s.w; x += 18) circ(x, s.y + 3, 10, '#5e9b4c');
    caja(s.x, s.y - 1, s.w, 7, 4, '#8cc462');
  } else if (s.tipo === 'loto') {
    const cx = s.x + s.w / 2;
    elip(cx, s.y + 8, 50, 11, '#2f7a4f'); elip(cx, s.y + 5, 46, 8, '#5fb56b');
    flor(s.x + s.w - 13, s.y + 4, 13);
  } else {
    caja(s.x, s.y, s.w, s.h, 26, '#6e5a78'); caja(s.x + 9, s.y + 9, s.w - 26, s.h - 26, 20, '#87708f');
    elip(s.x + s.w * 0.4, s.y + 5, s.w * 0.42, 11, '#5e9b4c');
    linea('#6e5a78', 4, [s.x + 40, s.y + 60], [s.x + 60, s.y + 85], [s.x + 52, s.y + 112]);
  }
}
function cartel({ x, l, t }) {
  if (Tactil.activo && t) l = t;
  if (!visible(x - 110, 220)) return;
  const h = l.length * 23 + 18, y = SUELO - 100 - h;
  linea('#7b4a35', 7, [x, SUELO], [x, y + 10]);
  caja(x - 106, y, 212, h, 9, '#7b4a35'); caja(x - 101, y + 5, 202, h - 10, 6, '#f7dfb0');
  l.forEach((t, i) => texto(t, x, y + 21 + i * 23, 16, '#4b2a35'));
}
function control({ x, activo }) {
  if (!visible(x - 40, 80)) return;
  caja(x - 26, SUELO - 12, 52, 12, 3, '#d8c0a4');
  linea('#d8c0a4', 6, [x - 18, SUELO - 10], [x - 18, SUELO - 88]); linea('#d8c0a4', 6, [x + 18, SUELO - 10], [x + 18, SUELO - 88]);
  linea('#d8c0a4', 8, [x - 27, SUELO - 90], [x + 27, SUELO - 90]);
  if (activo) circ(x, SUELO - 62, 26, '#ffd27a66');
  g.save(); g.translate(x, SUELO - 86); g.rotate(activo ? Math.sin(reloj / 14) * 0.2 : 0);
  poli(activo ? '#ffcf4a' : '#a88b62', [-5, 6], [5, 6], [12, 32], [-12, 32]); circ(0, 34, 4, '#7b4a35');
  g.restore();
}
function objeto(o) {
  if (!visible(o.x, 10)) return;
  const y = o.y + Math.sin(reloj / 18 + o.x) * 3;
  if (o.tipo === 'pluma') { circ(o.x, y, 23, '#fff7d055'); plumaReal(o.x, y + 20, 1.35, Math.sin(reloj / 25) * 0.2); return; }
  elip(o.x, y + 3, 11, 10, '#b85c38'); caja(o.x - 8, y - 9, 16, 5, 2, '#d67a4c');
  elip(o.x, y - 9, 7.5, 5, '#fff6d8'); linea('#f2c14e', 2, [o.x - 9, y + 3], [o.x + 9, y + 3]);
}

// --- Krishna ------------------------------------------------------------------------
const PIEL = '#4f8fdc', PIEL2 = '#3f78c4', ORO = '#ffcf4a', TELA = '#ffc53a', TELA2 = '#ee9f2e';
function krishna() {
  if (p.dentro || (p.inv > 0 && !p.muere && !p.rueda && Math.floor(reloj / 4) % 2)) return;
  g.save();
  g.translate(p.x + p.w / 2, p.y + p.h);
  if (p.muere) {
    g.globalAlpha = Math.max(0, (p.muere - 30) / 60); g.translate(0, (p.muere - 90) * 0.5);
    circ(0, -30, 50, '#fff3b8aa');
  }
  g.scale(p.dir, 1);
  if (p.rueda > 0) {
    g.translate(0, -17); g.rotate(reloj * 0.42);
    circ(0, 0, 17, TELA); circ(4, -5, 11, PIEL); circ(7, -8, 7, '#2a1c3c');
    linea(TELA2, 3, [-12, 2], [-4, 11], [8, 11]); linea(ORO, 3, [1, -13], [14, -5]); plumaReal(8, -8, 0.6, 1.2);
    g.restore(); return;
  }
  const corre = p.piso && Math.abs(p.vx) > 0.5, a = p.anda * 3;
  const flauta = p.flauta > 0 || p.baila;
  if (p.baila) { g.translate(0, -Math.abs(Math.sin(reloj / 9)) * 7); g.rotate(Math.sin(reloj / 18) * 0.09); }
  const pie = f => corre ? [Math.sin(a + f) * 13, -Math.max(0, Math.cos(a + f)) * 8 - 3]
    : !p.piso && !p.baila ? [f ? -10 : 9, f ? -3 : -11] : flauta ? [f ? 7 : -5, -3] : [f ? 6 : -6, -3];
  const p1 = pie(0), p2 = pie(Math.PI);
  g.translate(0, corre ? -Math.abs(Math.sin(a)) * 2 : 0);

  linea(PIEL2, 7, [-3, -22], [(p2[0] - 3) / 2 + 2, -12], p2); linea(PIEL2, 6, p2, [p2[0] + 5, p2[1]]);
  // brazo de atrás
  if (flauta) linea(PIEL2, 6, [-3, -41], [4, -36], [15, -45]);
  else linea(PIEL2, 6, [-4, -41], [-10, -33], [-8 - (corre ? Math.sin(a) * 7 : 0), -26]);
  linea(PIEL, 7, [3, -22], [p1[0] / 2 + 4, -12], p1); linea(PIEL, 6, p1, [p1[0] + 5, p1[1]]);
  // dhoti
  poli(TELA, [-9, -32], [9, -32], [p1[0] * 0.6 + 8, -13], [0, -17], [p2[0] * 0.6 - 8, -13]);
  linea(TELA2, 2, [1, -30], [2, -18]);
  // torso, collar y faja al viento
  caja(-8.5, -46, 17, 17, 6, PIEL); linea('#d8433f', 3.5, [-9, -31], [9, -31]);
  linea('#d8433f', 3, [-8, -31], [-15 - Math.abs(p.vx), -27 + Math.sin(reloj / 7) * 2]);
  linea('#fff', 2, [-6, -45], [1, -36], [6, -45]); circ(1, -36, 2.3, '#ff7a9c');
  // cabeza
  circ(-3, -57, 12.5, '#2a1c3c'); circ(-13, -50, 5, '#2a1c3c'); circ(1, -56, 11, PIEL);
  g.fillStyle = '#2a1c3c'; g.beginPath(); g.arc(0, -58, 12, Math.PI * 0.95, TAU * 0.99); g.fill();
  linea(ORO, 4.5, [-11, -61], [11.5, -61]); circ(6, -64, 3, '#d8433f'); plumaReal(1, -62, 0.95, -0.25);
  elip(6, -55, 2.2, flauta ? 0.8 : 3.2, '#fff'); if (!flauta) circ(6.8, -54.6, 1.7, '#1d1430');
  linea('#fff', 1.3, [9, -60], [9, -57]); circ(-4, -51, 2.2, ORO);
  linea('#24427e', 1.4, [5, -49.5], [8, -49], [10, -50.5]);
  // brazo de adelante
  if (flauta) {
    linea('#b5793a', 3.5, [6, -49], [31, -44]); circ(28, -44.6, 2, '#d8433f');
    linea(PIEL, 6, [6, -41], [15, -34], [22, -44]);
  } else if (p.golpe > 5) {
    linea(PIEL, 7, [5, -41], [26, -40]); circ(29, -40, 6, PIEL); linea(ORO, 3, [21, -43], [21, -37]);
    g.strokeStyle = '#fff3b8cc'; g.lineWidth = 4; g.beginPath(); g.arc(12, -40, 34, -0.7, 0.7); g.stroke();
  } else {
    const m = [9 + (corre ? Math.sin(a) * 8 : 0), p.piso ? -26 : -48];
    linea(PIEL, 6, [5, -41], [11, -33], m); linea(ORO, 3, [7, -39], [9, -36]);
  }
  g.restore();
}

// --- Demonios ----------------------------------------------------------------------
function ojos(x, y, d, r, dormido) {
  for (const s of [-1, 1]) {
    if (dormido) linea('#2a1c3c', 2, [x + s * d - r, y], [x + s * d, y + 2], [x + s * d + r, y]);
    else { circ(x + s * d, y, r, '#fff6c9'); circ(x + s * d, y, r * 0.5, '#b3202c'); }
  }
}
function notas(e) {
  if (!e.calma || (e.calma < 60 && Math.floor(e.calma / 6) % 2)) return;
  texto('♪', e.x + e.w / 2 + Math.sin(reloj / 14) * 12, e.y - 14 - reloj % 40 / 4, 20, '#fff3b8');
}
function enemigo(e) {
  if (!e.vivo || !visible(e.x - 40, e.w + 160)) return;
  g.save(); g.translate(e.x + e.w / 2, e.y + e.h);
  if (e.dolor) g.translate(Math.sin(e.dolor * 2) * 4, 0);
  ({ asura: dibAsura, trinavarta: dibTrinavarta, bakasura: dibBakasura, aghasura: dibAghasura })[e.tipo](e);
  g.restore(); notas(e);
}
function dibAsura(e) {
  const m = e.calma ? 0 : Math.sin(e.t / 6) * 5;
  linea('#6b2a4e', 8, [-8, -8], [-8 + m, -3]); linea('#6b2a4e', 8, [8, -8], [8 - m, -3]);
  elip(0, -21, 20, 18, '#b0436a'); elip(0, -13, 12, 8, '#d9738c');
  poli('#f5e3b8', [-15, -30], [-21, -46], [-6, -37]); poli('#f5e3b8', [15, -30], [21, -46], [6, -37]);
  ojos(e.dir * 3, -24, 7, 4.5, e.calma);
  if (!e.calma) { linea('#4a1836', 2.5, [e.dir * 3 - 12, -32], [e.dir * 3 - 3, -28]); linea('#4a1836', 2.5, [e.dir * 3 + 12, -32], [e.dir * 3 + 3, -28]); }
  poli('#fff', [-6, -13], [-2, -13], [-4, -8]); poli('#fff', [6, -13], [2, -13], [4, -8]);
}
function dibTrinavarta(e) {
  if (e.calma) {
    elip(0, -24, 19, 23, '#9b86c9'); elip(0, -16, 11, 11, '#c0b0e2'); poli('#6d58a3', [-12, -40], [0, -62], [12, -40]);
    ojos(0, -28, 7, 4, true); return;
  }
  for (let i = 0; i < 9; i++) {
    const w = 11 + i * 3.7, dx = Math.sin(reloj / 6 + i * 0.7) * 6;
    elip(dx, -5 - i * 10.5, w, 8, i % 2 ? '#a493cf' : '#cfc3ea');
    linea('#fff9', 2, [dx - w * 0.6, -4 - i * 10.5], [dx + w * 0.2, -1 - i * 10.5]);
  }
  ojos(Math.sin(reloj / 6 + 4) * 6, -66, 10, 6, false);
  linea('#4a3478', 3, [-9, -48], [0, -51], [9, -48]);
}
function dibBakasura(e) {
  g.scale(e.dir, 1);
  const pica = e.fase === 'pica', al = e.calma ? 10 : pica ? -22 : Math.sin(reloj / 6) * 24;
  poli('#cfd6ea', [-10, -26], [-34, -26 - al], [-20, -14]);
  elip(-3, -20, 27, 15, '#f1f1fa'); poli('#cfd6ea', [-24, -22], [-46, -14], [-24, -10]);
  linea('#f1f1fa', 9, [16, -25], [24, -38], [30, -36]); circ(30, -37, 9, '#f1f1fa');
  poli('#e8693f', [36, -43], [66, -31], [35, -31]); linea('#8c2f20', 1.5, [37, -36], [60, -32]);
  poli('#d8433f', [22, -43], [16, -56], [33, -45]);
  if (e.calma) linea('#2a1c3c', 2, [29, -39], [34, -39]); else { circ(32, -39, 3, '#ffd35c'); circ(33, -39, 1.6, '#b3202c'); }
  poli('#dfe4f3', [8, -24], [-16, -26 - al * 1.35], [-14, -14]);
  if (e.fase === 'avisa') texto('!', 14, -72, 32, '#fff3b8');
}
function dibAghasura(e) {
  g.scale(1, 1);
  const V = '#4f7f45', V2 = '#79ab58';
  for (let i = 0; i < 4; i++) { elip(28, -28 - i * 46, 66 - i * 5, 34, i % 2 ? '#5b8f4d' : V); elip(34, -20 - i * 46, 42, 11, V2); }
  // mandíbulas; la boca llega hasta el suelo
  const b = e.abierta ? 1 : 0;
  elip(-18, -9, 64, 13, V);
  if (b) { elip(-14, -45, 58, 40, '#6b1f35'); elip(-14, -34, 38, 22, '#a53a4e');
    linea('#ff7a8c', 6, [0, -16], [-40, -14], [-60, -20 + Math.sin(reloj / 8) * 4]); }
  const y = b ? -96 : -46;
  elip(-14, y, 72, 38, V); elip(-22, y - 12, 48, 16, V2);
  for (const dx of [-62, -40, 10]) poli('#fff', [dx - 6, y + 20], [dx + 6, y + 22], [dx - 1, y + 42]);
  poli('#e8b83c', [4, y - 34], [22, y - 62], [28, y - 26]);
  if (e.calma) linea('#1d1430', 3, [-50, y - 10], [-34, y - 8]); else { elip(-42, y - 11, 9, 8, '#ffe28a'); elip(-43, y - 11, 2.5, 7, '#1d1430'); }
  if (p.dentro === e) circ(-4, -60, 20 + p.dentroT * 1.6, '#ffe28a99');
}
function dibKaliya() {
  if (kaliya.sube <= 0 && !kaliya.rendido) return;
  const dormido = kaliya.calma > 0 || kaliya.rendido;
  for (const c of kaliya.cabezas) {
    const x = c.x + c.w / 2, y = c.y, brilla = c.i === kaliya.brilla && !kaliya.rendido;
    g.lineCap = 'round';
    for (const [col, w] of [['#27466b', 40], ['#3d6d94', 24]]) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(ARENA.centro + c.d * 0.55, 590);
      g.quadraticCurveTo(x + (c.d ? Math.sign(c.d) * 45 : 0), y + 120, x, y + 35); g.stroke();
    }
    if (brilla) circ(x, y + 22, 66 + Math.sin(reloj / 7) * 6, '#ffe28a55');
    poli('#27466b', [x - 52, y + 28], [x - 38, y + 2], [x + 38, y + 2], [x + 52, y + 28], [x + 20, y + 70], [x - 20, y + 70]);
    poli('#3d6d94', [x - 38, y + 28], [x - 28, y + 9], [x + 28, y + 9], [x + 38, y + 28], [x + 14, y + 60], [x - 14, y + 60]);
    caja(x - 44, y, 88, 10, 5, brilla ? '#ffcf4a' : '#5c93b8');
    if (brilla) { circ(x, y + 9, 6, '#d8433f'); texto('▼', x, y - 26 + Math.sin(reloj / 8) * 5, 22, '#ffcf4a'); }
    ojos(x, y + 29, 13, 6.5, dormido);
    if (c.carga && !dormido) { elip(x, y + 51, 12, 11, '#1d2c44'); circ(x, y + 51, 4 + (40 - Math.min(40, c.carga)) / 7, '#a6e05a'); }
    else linea(dormido ? '#d9f0ff' : '#1d2c44', 3, [x - 10, y + (dormido ? 47 : 51)], [x, y + 51], [x + 10, y + (dormido ? 47 : 51)]);
  }
}

// --- Interfaz y pantallas --------------------------------------------------------------
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function hud() {
  caja(14, 12, 330, 62, 14, '#1d1430aa');
  for (let i = 0; i < 3; i++) flor(40 + i * 33, 38, 15, i < p.salud ? '#ff8fbb' : '#6b5a7c', i < p.salud ? '#ffd0e2' : '#837294');
  texto(`Vidas ${p.vidas}`, 134, 33, 17, '#fff', 'left');
  elip(238, 35, 10, 9, '#b85c38'); elip(238, 25, 7, 4.5, '#fff6d8'); texto(`${p.potes}`, 254, 33, 17, '#fff', 'left');
  texto(mmss(tiempo / 60), 330, 33, 15, '#e6d9f5', 'right', 'normal');
  texto('Flauta', 26, 59, 13, '#e6d9f5', 'left', 'normal');
  caja(74, 54, 256, 9, 4, '#4a3a66'); if (p.energia > 2) caja(74, 54, 2.56 * p.energia, 9, 4, p.energia >= COSTO_FLAUTA ? '#38c6a8' : '#9b86c9');
  if (Sonido.mudo) texto(Tactil.activo ? 'Sin sonido' : 'Sin sonido (M)', ANCHO - (Tactil.activo ? 150 : 20), 28, 14, '#fff', 'right');
  if (kaliya.activo) {
    caja(ANCHO / 2 - 110, 84, 220, 44, 12, '#1d1430aa'); texto('Kaliya', ANCHO / 2, 97, 15);
    for (let i = 0; i < kaliya.max; i++) circ(ANCHO / 2 - 77 + i * 22, 115, 6, i < kaliya.vida ? '#ffcf4a' : '#5b4a78');
  }
}
function panel(titulo, lineas, pie) {
  g.fillStyle = '#1d143088'; g.fillRect(0, 0, ANCHO, ALTO);
  const h = 150 + lineas.length * 30, y = (ALTO - h) / 2;
  caja(ANCHO / 2 - 270, y, 540, h, 20, '#2b1d47f2');
  texto(titulo, ANCHO / 2, y + 48, 34, '#ffcf4a');
  lineas.forEach((l, i) => texto(l, ANCHO / 2, y + 98 + i * 30, 18, '#fff', 'center', 'normal'));
  texto(Tactil.activo ? pie.replace(/^(Enter|P)/, 'Tocá') : pie, ANCHO / 2, y + h - 30, 17, '#8fe0cd');
}
const TACTIL_AYUDA = {
  'Caminar': ['◀ ▶', 'Caminar'], 'Saltar': ['Saltar', 'Mantené para subir más'], 'Golpear': ['Golpe', 'Pegar'],
  'Rodar': ['Rodar', 'Esquivar'], 'Tocar la flauta': ['Flauta', 'Calmar demonios'], 'Pausa / sonido': ['II  /  ♪', 'Pausa / sonido'],
};
function titulo() {
  g.fillStyle = '#1d143055'; g.fillRect(0, 0, ANCHO, ALTO);
  texto('Krishna en Vrindavan', ANCHO / 2 + 3, 113, 58, '#4a2458'); texto('Krishna en Vrindavan', ANCHO / 2, 110, 58, '#fff3cf');
  texto('Kaliya envenenó el río Yamuna. Llegá hasta él y devolvele la calma.', ANCHO / 2, 164, 19, '#fff', 'center', 'normal');
  caja(ANCHO / 2 - 250, 200, 500, 172, 18, '#1d1430cc');
  [['← →', 'Caminar'], ['Espacio', 'Saltar'], ['X', 'Golpear'], ['C  o  ↓', 'Rodar'], ['F', 'Tocar la flauta'], ['P  /  M', 'Pausa / sonido']].map(f => Tactil.activo ? TACTIL_AYUDA[f[1]] : f).forEach(([k, d], i) => {
    texto(k, ANCHO / 2 - 40, 222 + i * 26, 17, '#ffcf4a', 'right'); texto(d, ANCHO / 2 + 0, 222 + i * 26, 17, '#fff', 'left', 'normal');
  });
  texto(Tactil.activo ? 'Tocá para empezar' : 'Enter para empezar', ANCHO / 2, 408, 23, '#fff3cf');
  if (record) texto(`Mejor tiempo ${mmss(record)}`, ANCHO / 2, 438, 16, '#fff', 'center', 'normal');
}

function dibujar() {
  g.setTransform(lienzo.width / ANCHO, 0, 0, lienzo.height / ALTO, 0, 0);
  fondo();
  g.save();
  const t = sinMovimiento.matches ? 0 : temblor;
  g.translate(-camara + Math.sin(reloj * 1.9) * t * 0.5, Math.cos(reloj * 2.3) * t * 0.4);
  dibKaliya(); agua();
  nivel.solidos.forEach(solido);
  if (estado !== 'titulo') { // la portada muestra solo el paisaje
    nivel.carteles.forEach(cartel); nivel.controles.forEach(control);
    nivel.objetos.forEach(objeto); nivel.enemigos.forEach(enemigo);
  }
  krishna();
  for (const v of venenos) { circ(v.x + 9, v.y + 9, 13, '#a6e05a55'); circ(v.x + 9, v.y + 9, 9, '#a6e05a'); circ(v.x + 6, v.y + 6, 3, '#e6ffc2'); }
  for (const o of ondas) { g.globalAlpha = 1 - o.r / RADIO_FLAUTA; g.strokeStyle = '#fff3b8'; g.lineWidth = 5; for (const d of [0, 24]) if (o.r > d) { g.beginPath(); g.arc(o.x, o.y, o.r - d, 0, TAU); g.stroke(); } }
  for (const q of particulas) { g.globalAlpha = Math.min(1, q.t / 20); circ(q.x, q.y, q.r, q.color); }
  g.restore();

  if (estado === 'titulo') return titulo();
  hud();
  if (estado === 'pausa') panel('Pausa', ['Respirá un momento.'], 'P para seguir');
  if (estado === 'fin') panel('El dharma continúa', ['Krishna volverá a intentarlo.', `Potes de manteca: ${p.potes}`], 'Enter para empezar de nuevo');
  if (estado === 'victoria') panel('El Yamuna vuelve a brillar', ['Kaliya se rindió y dejó el río en paz.', `Tiempo ${mmss(tiempo / 60)}   ·   Potes de manteca ${p.potes}`, `Mejor tiempo ${mmss(record)}`], 'Enter para jugar otra vez');
}
