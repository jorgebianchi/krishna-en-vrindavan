// Todo el sonido se sintetiza con Web Audio: no hay archivos externos.
const Sonido = (() => {
  let ctx = null, maestro = null, mudo = false;
  let proxima = 0, pulso = 0;
  const SA = 261.63; // Do. Escala pentatónica: Sa Re Ga Pa Dha
  const ESCALA = [0, 2, 4, 7, 9];
  const nota = g => SA * 2 ** (Math.floor(g / 5) + ESCALA[((g % 5) + 5) % 5] / 12);
  const MELODIA = [0, null, 2, 3, null, 4, 3, 2, 1, null, 2, 1, 0, null, -1, null,
                   0, 2, 3, null, 5, null, 4, 3, 2, null, 3, 2, 1, 0, null, null];

  function iniciar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      maestro = ctx.createGain();
      maestro.gain.value = mudo ? 0 : 0.5;
      maestro.connect(ctx.destination);
    }
    ctx.resume();
  }

  function tono(f, { t = 0, dur = 0.2, tipo = 'sine', vol = 0.2, hasta = f, ataque = 0.005, vibrato = 0 } = {}) {
    if (!ctx) return;
    const ini = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, ini);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, hasta), ini + dur);
    if (vibrato) {
      const v = ctx.createOscillator(), vg = ctx.createGain();
      v.frequency.value = 5.5; vg.gain.value = vibrato;
      v.connect(vg).connect(o.frequency); v.start(ini); v.stop(ini + dur);
    }
    g.gain.setValueAtTime(0.0001, ini);
    g.gain.exponentialRampToValueAtTime(vol, ini + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
    o.connect(g).connect(maestro);
    o.start(ini); o.stop(ini + dur + 0.02);
  }

  const flauta = grados => grados.forEach((g, i) => {
    const op = { t: i * 0.15, dur: 0.32, ataque: 0.05, vibrato: 6 };
    tono(nota(g + 5), { ...op, vol: 0.22 });
    tono(nota(g + 5) * 2, { ...op, vol: 0.04, tipo: 'triangle' });
  });

  const efectos = {
    salto: () => tono(300, { hasta: 620, dur: 0.16, vol: 0.12, tipo: 'triangle' }),
    golpe: () => tono(210, { hasta: 90, dur: 0.1, vol: 0.18, tipo: 'triangle' }),
    impacto: () => { tono(160, { hasta: 45, dur: 0.18, vol: 0.4 }); tono(500, { hasta: 120, dur: 0.1, vol: 0.12, tipo: 'square' }); },
    rodar: () => tono(150, { hasta: 280, dur: 0.22, vol: 0.12, tipo: 'triangle' }),
    flauta: () => flauta([0, 2, 3, 4, 5]),
    manteca: () => { tono(nota(8), { dur: 0.1, vol: 0.12 }); tono(nota(10), { t: 0.06, dur: 0.18, vol: 0.12 }); },
    pluma: () => [5, 7, 8, 10].forEach((g, i) => tono(nota(g), { t: i * 0.06, dur: 0.22, vol: 0.12 })),
    dano: () => tono(330, { hasta: 110, dur: 0.3, vol: 0.18, tipo: 'sawtooth' }),
    luz: () => [10, 8, 7, 5, 3, 0].forEach((g, i) => tono(nota(g), { t: i * 0.11, dur: 0.4, vol: 0.14 })),
    campana: () => [1, 2.4, 3.9].forEach((m, i) => tono(660 * m, { dur: 1.4 - i * 0.3, vol: 0.14 / (i + 1) })),
    baile: n => { tono(110, { hasta: 60, dur: 0.2, vol: 0.45 }); tono(nota(5 + n), { dur: 0.35, vol: 0.2, tipo: 'triangle' }); },
    veneno: () => tono(420, { hasta: 170, dur: 0.22, vol: 0.09, tipo: 'sawtooth' }),
    victoria: () => flauta([0, 2, 3, 5, 4, 5, 7, 8, 7, 10]),
  };

  // Programa la música unos instantes antes de que suene.
  function musica(jefe) {
    if (!ctx || ctx.state !== 'running') return;
    const paso = jefe ? 0.17 : 0.24;
    if (proxima < ctx.currentTime) proxima = ctx.currentTime + 0.05;
    while (proxima < ctx.currentTime + 0.15) {
      const t = proxima - ctx.currentTime, g = MELODIA[pulso % MELODIA.length];
      if (g !== null) tono(nota(g), { t, dur: 0.5, vol: 0.06, tipo: 'triangle' });
      if (pulso % 8 === 0) tono(SA / 2, { t, dur: paso * 9, vol: 0.06, tipo: 'triangle', ataque: 0.15 });
      if (pulso % 8 === 4) tono(SA * 0.75, { t, dur: paso * 6, vol: 0.04, tipo: 'triangle', ataque: 0.15 });
      if (pulso % 4 === 0 || pulso % 8 === 3) tono(120, { t, hasta: 65, dur: 0.14, vol: jefe ? 0.25 : 0.13 });
      pulso++; proxima += paso;
    }
  }

  return {
    iniciar, musica,
    fx: (n, x) => ctx && efectos[n](x),
    alternarMudo() { mudo = !mudo; if (maestro) maestro.gain.value = mudo ? 0 : 0.5; },
    get mudo() { return mudo; },
  };
})();
