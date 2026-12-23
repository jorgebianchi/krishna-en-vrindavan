// Lógica del juego: 60 pasos fijos por segundo, separados del dibujo.
const GRAVEDAD = 0.6, VEL = 4, SALTO = -13.2, ALTO_PIE = 62, ALTO_RUEDA = 32;
const COSTO_FLAUTA = 35, RADIO_FLAUTA = 300, POTES_VIDA = 30;

const teclas = new Set(), pulsadas = new Set();
let estado = 'titulo', reloj = 0;
let nivel, kaliya, p, venenos, particulas, ondas, camara, tiempo, temblor, finT;
let record = null;
try { record = Number(localStorage.getItem('krishna-record')) || null; } catch { /* sin almacenamiento */ }

function reiniciar() {
  nivel = crearNivel(); kaliya = crearKaliya();
  venenos = []; particulas = []; ondas = [];
  camara = 0; tiempo = 0; temblor = 0; finT = 0;
  p = { x: 80, y: SUELO - ALTO_PIE, w: 30, h: ALTO_PIE, vx: 0, vy: 0, dir: 1, piso: true, apoyo: null,
        coyote: 0, buffer: 0, saltando: false, rueda: 0, esperaRueda: 0, golpe: 0, golpeados: new Set(),
        flauta: 0, inv: 0, dentro: null, dentroT: 0, salud: 3, vidas: 3, energia: 100, potes: 0,
        seguro: 80, control: 80, anda: 0, muere: 0, baila: false };
}

const tocan = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const acercar = (v, m, d) => v < m ? Math.min(m, v + d) : Math.max(m, v - d);
const izq = () => teclas.has('ArrowLeft') || teclas.has('KeyA');
const der = () => teclas.has('ArrowRight') || teclas.has('KeyD');
const saltoTecla = c => c.has('Space') || c.has('ArrowUp') || c.has('KeyW');
const ruedaTecla = c => c.has('KeyC') || c.has('ArrowDown') || c.has('KeyS');

function chispas(x, y, color, n = 12, fuerza = 4) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = Math.random() * fuerza;
    particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, t: 25 + Math.random() * 20, color, r: 2 + Math.random() * 3 });
  }
}

// --- Jugador ---------------------------------------------------------------
const solidosVivos = () => nivel.solidos.concat(nivel.enemigos.filter(e => e.tipo === 'aghasura' && e.vivo));

function hayTecho() {
  const c = { x: p.x, y: p.y + p.h - ALTO_PIE, w: p.w, h: ALTO_PIE };
  return nivel.solidos.some(s => !s.fino && s.tipo !== 'tierra' && tocan(c, s));
}
function altura(h) { p.y += p.h - h; p.h = h; }

function mover() {
  const solidos = solidosVivos();
  p.x += p.vx;
  for (const s of solidos) if (!s.fino && tocan(p, s)) {
    p.x = p.vx > 0 ? s.x - p.w : s.x + s.w;
    p.vx = 0;
  }
  p.x = Math.max(kaliya.activo ? ARENA.x + 6 : 0, Math.min(FIN_MUNDO - p.w - 6, p.x));

  const antes = p.y + p.h;
  p.y += p.vy; p.piso = false;
  const apoyoAntes = p.apoyo; p.apoyo = null;
  for (const s of solidos) {
    if (p.x + p.w <= s.x || p.x >= s.x + s.w) continue;
    const pies = p.y + p.h;
    // Al bajar un loto, el jugador apoyado baja con él.
    const pegado = s === apoyoAntes && p.vy >= 0 && s.dy > 0;
    if (p.vy >= 0 && (pegado || (pies >= s.y && antes <= s.y + 6 + Math.abs(s.dy || 0)))) {
      p.y = s.y - p.h; p.vy = 0; p.piso = true; p.apoyo = s;
    } else if (!s.fino && p.vy < 0 && tocan(p, s)) { p.y = s.y + s.h; p.vy = 0; }
  }
  if (p.piso) {
    p.coyote = 7; p.saltando = false;
    const s = p.apoyo;
    if (s.tipo === 'tierra' && p.h === ALTO_PIE && p.x > s.x + 50 && p.x + p.w < s.x + s.w - 50) p.seguro = p.x;
  } else p.coyote--;
}

function actualizarJugador() {
  if (p.inv > 0) p.inv--;
  if (p.esperaRueda > 0) p.esperaRueda--;
  if (p.energia < COSTO_FLAUTA) p.energia = Math.min(COSTO_FLAUTA, p.energia + 0.08); // nunca queda sin flauta

  if (p.dentro) { // dentro de Aghasura: crece hasta vencerlo
    const e = p.dentro;
    if (++p.dentroT % 6 === 0) chispas(e.x + 60, SUELO - 60, '#ffe28a', 5, 5);
    if (p.dentroT > 55) {
      e.vivo = false; p.dentro = null; p.rueda = 0; altura(ALTO_PIE);
      p.x = e.x + 60; p.inv = 60; temblor = 14;
      chispas(e.x + 70, SUELO - 120, '#ffe28a', 50, 9); chispas(e.x + 70, SUELO - 120, '#6f9b52', 40, 8);
      Sonido.fx('impacto'); Sonido.fx('campana');
    }
    return;
  }

  p.buffer = saltoTecla(pulsadas) ? 8 : p.buffer - 1;
  const ocupado = p.flauta > 0;
  const eje = (der() ? 1 : 0) - (izq() ? 1 : 0);

  if (p.rueda > 0) {
    p.rueda--;
    const techo = hayTecho();
    if (p.rueda === 0 && techo) p.rueda = 1; // sigue rodando hasta poder pararse
    if (techo && p.rueda === 1 && eje) p.dir = eje;
    p.vx = p.dir * (p.rueda > 1 ? 7.2 : 4);
    if (p.rueda === 0) { altura(ALTO_PIE); p.esperaRueda = 16; }
  } else {
    if (eje && !ocupado) { if (p.golpe <= 0) p.dir = eje; p.vx = acercar(p.vx, eje * VEL, 0.55); }
    else p.vx = acercar(p.vx, 0, 0.5);
    if (!ocupado && p.piso && p.esperaRueda <= 0 && ruedaTecla(pulsadas)) {
      p.rueda = 27; p.golpe = 0; altura(ALTO_RUEDA); Sonido.fx('rodar');
    } else if (!ocupado && p.golpe <= 0 && pulsadas.has('KeyX')) {
      p.golpe = 20; p.golpeados.clear(); Sonido.fx('golpe');
    } else if (!ocupado && p.piso && pulsadas.has('KeyF')) {
      if (p.energia >= COSTO_FLAUTA) {
        p.energia -= COSTO_FLAUTA; p.flauta = 50; p.golpe = 0;
        ondas.push({ x: p.x + p.w / 2, y: p.y + 15, r: 10 });
        Sonido.fx('flauta');
      }
    }
  }
  if (p.golpe > 0) p.golpe--;
  if (p.flauta > 0) p.flauta--;

  if (p.buffer > 0 && p.coyote > 0 && !ocupado && !(p.rueda && hayTecho())) {
    if (p.rueda) { p.rueda = 0; p.esperaRueda = 10; altura(ALTO_PIE); }
    p.vy = SALTO; p.buffer = p.coyote = 0; p.saltando = true; p.apoyo = null;
    Sonido.fx('salto');
  }
  if (p.saltando && p.vy < -5 && !saltoTecla(teclas)) p.vy = -5; // salto corto al soltar
  p.vy = Math.min(13, p.vy + GRAVEDAD);
  if (Math.abs(p.vx) > 0.3) p.anda += Math.abs(p.vx) * 0.055;
  mover();
  if (p.y > ALTO + 40) caer();
}

function caer() {
  chispas(p.x + 15, SUELO + 30, '#9fe3ee', 18, 6);
  p.inv = 0; altura(ALTO_PIE); p.rueda = p.golpe = p.flauta = 0;
  danar(0);
  if (p.muere) return;
  p.x = p.seguro; p.y = SUELO - ALTO_PIE - 60; p.vx = p.vy = 0; p.apoyo = null; p.inv = 100;
}

function danar(desde) {
  if (p.inv > 0 || p.rueda > 0 || p.dentro || p.muere || kaliya.rendido) return;
  p.salud--; p.inv = 90; p.flauta = p.golpe = 0; temblor = 8;
  if (desde) { p.vx = desde * 6; p.vy = -6; p.saltando = false; }
  if (p.salud <= 0) { p.muere = 90; Sonido.fx('luz'); chispas(p.x + 15, p.y + 30, '#fff3b8', 40, 5); }
  else Sonido.fx('dano');
}

function revivir() {
  if (--p.vidas <= 0) { estado = 'fin'; finT = 0; return; }
  p.salud = 3; p.energia = Math.max(p.energia, 70);
  p.x = p.seguro = p.control; p.h = ALTO_PIE; p.y = SUELO - ALTO_PIE;
  p.vx = p.vy = p.rueda = p.golpe = p.flauta = 0; p.apoyo = null; p.inv = 120; p.dir = 1;
  venenos = [];
  kaliya.activo = false; kaliya.sube = 0; kaliya.calma = 0; kaliya.ataque = 130;
}

// --- Enemigos ----------------------------------------------------------------
function vencer(e) {
  e.vida--; e.dolor = 14;
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  Sonido.fx('impacto'); chispas(cx, cy, '#ffd27a', 10);
  if (e.vida <= 0) { e.vivo = false; chispas(cx, cy, '#c79bff', 22, 6); }
}

function zonaGolpe() {
  if (p.golpe < 6 || p.golpe > 16) return null;
  return { x: p.dir > 0 ? p.x + p.w - 6 : p.x - 48, y: p.y + 4, w: 54, h: 48 };
}

function actualizarEnemigo(e) {
  e.t++; if (e.dolor > 0) e.dolor--; if (e.calma > 0) e.calma--;
  const cx = p.x + p.w / 2, dist = cx - (e.x + e.w / 2);

  if (e.tipo === 'asura' && !e.calma) {
    e.x += e.dir * 1.3;
    if (Math.abs(e.x - e.x0) > 75) e.dir = e.x > e.x0 ? -1 : 1;
  } else if (e.tipo === 'trinavarta' && !e.calma) {
    if (Math.abs(dist) < 330) e.dir = Math.sign(dist) || 1;
    e.x = Math.max(e.x0 - 150, Math.min(e.x0 + 150, e.x + e.dir * 1.5));
    if (Math.abs(e.x - e.x0) >= 150 && Math.abs(dist) >= 330) e.dir *= -1;
  } else if (e.tipo === 'bakasura') {
    if (e.calma) { e.y = acercar(e.y, SUELO - e.h, 4); e.fase = 'sube'; }
    else if (e.fase === 'vuela') {
      e.x = e.x0 + Math.sin(e.t / 50) * 60; e.y = e.y0 + Math.sin(e.t / 18) * 8;
      if (Math.abs(dist) < 300 && e.t > 70) { e.fase = 'avisa'; e.t = 0; e.dir = Math.sign(dist) || 1; }
    } else if (e.fase === 'avisa') {
      e.y -= 0.5;
      if (e.t > 34) { e.fase = 'pica'; e.t = 0; e.xi = e.x; e.yi = e.y; e.xf = cx - e.w / 2 + dist * 0.9; }
    } else if (e.fase === 'pica') { // arco: baja al suelo y vuelve a subir
      const k = e.t / 62;
      e.x = e.xi + (e.xf - e.xi) * k;
      e.y = e.yi + (SUELO - e.h - 6 - e.yi) * Math.sin(k * Math.PI);
      if (k >= 1) e.fase = 'sube';
    } else {
      e.y = acercar(e.y, e.y0, 3); e.x = acercar(e.x, e.x0, 3);
      if (e.y === e.y0 && Math.abs(e.x - e.x0) < 4) { e.fase = 'vuela'; e.t = 0; }
    }
  } else if (e.tipo === 'aghasura') {
    const ciclo = e.t % 210;
    e.abierta = e.calma > 0 || ciclo < 130;
    if (p.dentro) return;
    const cerca = p.x + p.w > e.x - 46 && p.x < e.x;
    if (!e.calma && ciclo === 130 && Math.abs(dist) < 500) { Sonido.fx('golpe'); if (cerca) danar(-1); }
    if (e.abierta && p.rueda > 0 && p.dir > 0 && p.x + p.w >= e.x - 4 && p.x < e.x) {
      p.dentro = e; p.dentroT = 0; p.vx = p.vy = 0; Sonido.fx('campana'); return;
    }
  }

  const z = zonaGolpe();
  if (z && tocan(z, e) && !p.golpeados.has(e)) {
    p.golpeados.add(e);
    if (e.tipo === 'trinavarta' && !e.calma) chispas(e.x + 27, p.y + 25, '#e8e0f5', 6);
    else { vencer(e); if (!e.vivo) return; }
  }
  if (e.tipo === 'aghasura' || p.muere || !tocan(p, e)) return;
  const pisa = p.vy > 0 && p.y + p.h - p.vy <= e.y + e.h * 0.45;
  if (pisa && (e.tipo !== 'trinavarta' || e.calma)) {
    vencer(e); p.vy = -10; p.saltando = false; p.inv = Math.max(p.inv, 12);
  } else if (!e.calma && !e.dolor) danar(dist > 0 ? 1 : -1);
}

// --- Kaliya --------------------------------------------------------------------
function actualizarKaliya() {
  const k = kaliya; k.t++;
  if (!k.activo && !k.rendido && p.x > ARENA.entrada) { k.activo = true; k.ataque = 130; Sonido.fx('impacto'); temblor = 20; }
  k.sube = acercar(k.sube, k.activo || k.rendido ? 1 : 0, 0.012);
  if (k.calma > 0) k.calma--;

  for (const c of k.cabezas) {
    const quieta = k.calma || k.rendido ? 0.25 : 1;
    if (c.hundida > 0) c.hundida--;
    const alto = k.rendido ? 385 : c.i === k.brilla ? 372 : 346;
    const meta = alto + Math.sin(k.t / 28 + c.i * 2) * 9 * quieta + Math.sin(c.hundida / 18 * Math.PI) * 24;
    c.y = acercar(c.y, meta + (1 - k.sube) * 330, 6);
    c.x = ARENA.centro + c.d + Math.sin(k.t / 45 + c.i) * 9 * quieta - c.w / 2;
    if (c.carga > 0 && --c.carga === 0 && !k.calma && k.activo) escupir(c);
  }

  if (k.rendido) {
    const c = k.cabezas[1];
    p.x = acercar(p.x, c.x + c.w / 2 - 15, 5); p.y = acercar(p.y, c.y - p.h + 6, 7);
    p.dir = 1;
    if (k.t % 5 === 0) particulas.push({ x: ARENA.x + Math.random() * ANCHO, y: -10, vx: -0.5 + Math.random(), vy: 1.5, t: 260, r: 4, petalo: true, color: ['#ff9ec4', '#ffd27a', '#fff'][k.t / 5 % 3] });
    if (++finT === 230) estado = 'victoria';
    return;
  }
  if (!k.activo || k.sube < 1) return;

  if (++k.cambio > 280) { k.cambio = 0; k.brilla = (k.brilla + 1) % 3; }
  if (!k.calma && --k.ataque <= 0) {
    const furia = 1 - k.vida / k.max;
    k.ataque = 120 - furia * 45;
    k.cabezas[k.disparos++ % 3].carga = 40;
    if (furia > 0.5) k.cabezas[(k.disparos + 1) % 3].carga = 58;
  }

  const pies = p.y + p.h;
  if (p.vy > 0 && !p.muere) for (const c of k.cabezas) {
    if (p.x + p.w < c.x || p.x > c.x + c.w || pies < c.y || pies - p.vy > c.y + 12) continue;
    p.y = c.y - p.h; p.saltando = false; c.hundida = 18;
    if (c.i === k.brilla) {
      k.vida--; k.cambio = 0; p.vy = -12.5; p.inv = Math.max(p.inv, 25); temblor = 6;
      Sonido.fx('baile', k.max - k.vida);
      chispas(p.x + 15, c.y, '#ffe28a', 22, 6);
      // La próxima cabeza es vecina, para poder encadenar el baile.
      k.brilla = c.i === 1 ? (p.vx < 0 ? 0 : 2) : 1;
      if (k.vida <= 0) rendirKaliya();
    } else { p.vy = -10.5; Sonido.fx('golpe'); }
    break;
  }
}

function rendirKaliya() {
  kaliya.rendido = true; kaliya.activo = false; finT = 0; venenos = [];
  p.vx = p.vy = 0; p.rueda = p.golpe = p.flauta = 0; p.baila = true;
  Sonido.fx('victoria');
  const total = tiempo / 60;
  if (!record || total < record) {
    record = total;
    try { localStorage.setItem('krishna-record', String(total)); } catch { /* sin almacenamiento */ }
  }
}

function escupir(c) {
  const x = c.x + c.w / 2, y = c.y + 25, T = 58, g = 0.24;
  const dx = p.x + 15 - x, dy = p.y + 30 - y;
  venenos.push({ x: x - 9, y: y - 9, w: 18, h: 18, vx: dx / T, vy: dy / T - g * T / 2, g });
  Sonido.fx('veneno');
}

function actualizarVenenos() {
  const z = zonaGolpe();
  venenos = venenos.filter(v => {
    v.vy += v.g; v.x += v.vx; v.y += v.vy;
    if (z && tocan(z, v)) { chispas(v.x, v.y, '#a6e05a', 10); Sonido.fx('impacto'); return false; }
    if (!p.muere && !p.rueda && tocan(p, v)) { danar(Math.sign(v.vx) || 1); chispas(v.x, v.y, '#a6e05a', 10); return false; }
    const enTierra = v.x < ARENA.charcoIni || v.x > ARENA.charcoFin;
    if (v.y > (enTierra ? SUELO - 14 : SUELO + 25)) { chispas(v.x + 9, v.y, '#a6e05a', 7, 3); return false; }
    return true;
  });
}

// --- Paso general -----------------------------------------------------------------
function paso() {
  reloj++;
  if (pulsadas.has('KeyM')) Sonido.alternarMudo();
  const acepta = pulsadas.has('Enter') || pulsadas.has('Space');
  if (estado === 'titulo') { if (acepta) { reiniciar(); estado = 'jugando'; } return; }
  if (estado === 'pausa') { if (acepta || pulsadas.has('KeyP') || pulsadas.has('Escape')) estado = 'jugando'; return; }
  if (estado === 'fin' || estado === 'victoria') {
    // Espera breve para no reiniciar sin querer.
    if (++finT > (estado === 'victoria' ? 290 : 50) && acepta) { reiniciar(); estado = 'jugando'; return; }
    if (estado === 'victoria') { actualizarKaliya(); actualizarParticulas(); }
    return;
  }
  if (pulsadas.has('KeyP') || pulsadas.has('Escape')) { estado = 'pausa'; return; }

  if (!kaliya.rendido) tiempo++;
  Sonido.musica(kaliya.activo);
  for (const s of nivel.solidos) if (s.amp) { const y = s.y0 + Math.sin(reloj / 45) * s.amp; s.dy = y - s.y; s.y = y; }

  if (p.muere) { if (--p.muere === 0) revivir(); }
  else if (!kaliya.rendido) actualizarJugador();

  for (const o of ondas) {
    o.r += 9;
    for (const e of nivel.enemigos) if (e.vivo && Math.hypot(e.x + e.w / 2 - o.x, e.y + e.h / 2 - o.y) < o.r + 30) e.calma = Math.max(e.calma, 300);
    if (kaliya.activo) { kaliya.calma = Math.max(kaliya.calma, 210); venenos = []; }
  }
  ondas = ondas.filter(o => o.r < RADIO_FLAUTA);

  for (const e of nivel.enemigos) if (e.vivo && Math.abs(e.x - p.x) < 1100) actualizarEnemigo(e);
  actualizarKaliya(); actualizarVenenos(); actualizarParticulas();

  if (!p.muere && !p.dentro) {
    nivel.objetos = nivel.objetos.filter(o => {
      if (o.x < p.x - 16 || o.x > p.x + p.w + 16 || o.y < p.y - 14 || o.y > p.y + p.h + 14) return true;
      if (o.tipo === 'pluma') { p.energia = Math.min(100, p.energia + 50); Sonido.fx('pluma'); chispas(o.x, o.y, '#38c6a8'); }
      else {
        Sonido.fx('manteca'); chispas(o.x, o.y, '#fff1c2', 5, 3);
        if (++p.potes % POTES_VIDA === 0) { p.vidas++; Sonido.fx('campana'); }
      }
      return false;
    });
    for (const c of nivel.controles) if (!c.activo && p.x > c.x) {
      c.activo = true; p.control = c.x; p.salud = 3; Sonido.fx('campana'); chispas(c.x, SUELO - 70, '#ffd27a', 25, 5);
    }
  }
  if (temblor > 0) temblor--;

  const meta = kaliya.activo || kaliya.rendido ? ARENA.x : Math.max(0, Math.min(FIN_MUNDO - ANCHO, p.x - 380 + p.dir * 50));
  camara += (meta - camara) * 0.1;
}

function actualizarParticulas() {
  for (const q of particulas) { q.x += q.vx; q.y += q.vy; if (!q.petalo) q.vy += 0.12; q.t--; }
  particulas = particulas.filter(q => q.t > 0);
}

// --- Entrada y bucle -----------------------------------------------------------------
const USADAS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyX', 'KeyC', 'KeyF', 'KeyM', 'KeyP', 'Escape']);
addEventListener('keydown', e => {
  if (!USADAS.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); Sonido.iniciar();
  if (!e.repeat) { teclas.add(e.code); pulsadas.add(e.code); }
});
addEventListener('keyup', e => teclas.delete(e.code));
function perderFoco() { teclas.clear(); if (estado === 'jugando') estado = 'pausa'; }
addEventListener('blur', perderFoco);
document.addEventListener('visibilitychange', () => { if (document.hidden) perderFoco(); });

reiniciar();
let ultimo = performance.now(), resto = 0;
function cuadro(ahora) {
  resto += Math.min(100, ahora - ultimo); ultimo = ahora;
  while (resto >= 1000 / 60) { paso(); pulsadas.clear(); resto -= 1000 / 60; }
  Tactil.actualizar();
  dibujar();
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
