// Controles táctiles: cada botón simula una tecla, así la lógica del juego es la misma.
const Tactil = (() => {
  let activo = matchMedia('(pointer: coarse)').matches, estadoVisto = '';
  const caja = document.getElementById('tactil'), cruz = document.getElementById('cruz');
  const apretar = c => { teclas.add(c); pulsadas.add(c); };
  const mostrar = () => document.body.classList.toggle('con-tactil', activo);
  mostrar();

  // Un celular sin mouse se detecta al cargar; una notebook táctil, al primer toque.
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !activo) { activo = true; mostrar(); } }, true);
  // En celulares el audio solo se habilita al levantar el dedo.
  addEventListener('pointerup', () => Sonido.iniciar(), true);

  for (const b of caja.querySelectorAll('[data-tecla]')) {
    const c = b.dataset.tecla;
    const soltar = () => { teclas.delete(c); b.classList.remove('apretado'); };
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); b.setPointerCapture(e.pointerId); apretar(c); b.classList.add('apretado');
    });
    b.addEventListener('lostpointercapture', soltar);
  }

  // Izquierda y derecha son una sola zona: se cambia de lado deslizando el pulgar.
  let dedo = null;
  const lado = e => {
    const r = cruz.getBoundingClientRect(), d = e.clientX > r.left + r.width / 2;
    teclas.delete(d ? 'ArrowLeft' : 'ArrowRight'); teclas.add(d ? 'ArrowRight' : 'ArrowLeft');
    cruz.dataset.lado = d ? 'der' : 'izq';
  };
  cruz.addEventListener('pointerdown', e => {
    if (dedo !== null) return;
    e.preventDefault(); dedo = e.pointerId; cruz.setPointerCapture(dedo); lado(e);
  });
  cruz.addEventListener('pointermove', e => { if (e.pointerId === dedo) lado(e); });
  cruz.addEventListener('lostpointercapture', e => {
    if (e.pointerId !== dedo) return;
    dedo = null; teclas.delete('ArrowLeft'); teclas.delete('ArrowRight'); delete cruz.dataset.lado;
  });

  // En portada, pausa y pantallas finales se toca en cualquier parte.
  addEventListener('pointerup', e => {
    if (e.pointerType !== 'touch' || estado === 'jugando' || e.target.closest('[data-tecla]')) return;
    if (estado === 'titulo') pantallaCompleta();
    pulsadas.add('Enter');
  });

  // Donde el navegador no lo permite (iPhone), el juego sigue en la página normal.
  async function pantallaCompleta() {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation.lock('landscape');
    } catch { /* no disponible */ }
  }

  addEventListener('contextmenu', e => { if (activo) e.preventDefault(); });

  return {
    get activo() { return activo; },
    actualizar() {
      if (estado === estadoVisto) return;
      estadoVisto = estado;
      document.body.classList.toggle('jugando', estado === 'jugando');
    },
  };
})();
