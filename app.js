/* ===================== FONDO DINÁMICO (TONOS MORADOS-AZULES REALES) ===================== */
(() => {
  const body = document.body;
  let rafId = null;
  let lastX = window.innerWidth / 2;
  let lastY = window.innerHeight / 2;

  // Convierte un color HEX a HSL
  function hexToHSL(hex) {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  // Tu paleta de colores
  const paletteHex = ['#1C0B2B', '#301C41', '#413B6B', '#5C65C0', '#6F95FF'];
  const palette = paletteHex.map(hexToHSL);

  function lerp(a, b, t) { return a + (b - a) * t; }

  function paint(x, y) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const nx = Math.min(Math.max(x / w, 0), 1);
    const ny = Math.min(Math.max(y / h, 0), 1);

    // Escoge dos colores de la paleta según posición horizontal
    const idx = nx * (palette.length - 1);
    const i1 = Math.floor(idx);
    const i2 = Math.min(i1 + 1, palette.length - 1);
    const t = idx - i1;

    const c1 = palette[i1];
    const c2 = palette[i2];

    const h1 = lerp(c1.h, c2.h, t);
    const s1 = lerp(c1.s, c2.s, t);
    const l1 = lerp(c1.l, c2.l, t);

    // Variación vertical en luminosidad
    const l2 = Math.max(0, Math.min(100, l1 + (ny - 0.5) * 60));

    // Ángulo dinámico
    const angle = Math.atan2(y - h / 2, x - w / 2) * (180 / Math.PI);

    const grad1 = `hsl(${h1.toFixed(1)}, ${s1.toFixed(1)}%, ${l1.toFixed(1)}%)`;
    const grad2 = `hsl(${(h1 + 20).toFixed(1)}, ${s1.toFixed(1)}%, ${l2.toFixed(1)}%)`;

    body.style.background = `linear-gradient(${angle}deg, ${grad1}, ${grad2})`;
    body.style.backgroundAttachment = 'fixed';
    body.style.transition = 'background 0.2s ease-out';
  }

  function schedule(x, y) {
    lastX = x;
    lastY = y;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      paint(lastX, lastY);
    });
  }

  document.addEventListener('mousemove', e => schedule(e.clientX, e.clientY), { passive: true });
  document.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (t) schedule(t.clientX, t.clientY);
  }, { passive: true });

  paint(lastX, lastY);
  window.addEventListener('resize', () => paint(lastX, lastY));
})();