// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA «AJUSTE DE REACCIONES»
//  Pasados del boceto aprobado (capturas/escena-ajuste/boceto.html) a trazados
//  sobre el lienzo de p5, con las mismas coordenadas en escritorio (1330 × 680).
//  Perspectiva única: todo de frente (balanza de Roberval, cajas de vidrio,
//  matraz y balanza electrónica). El volumen sale de degradados, brillos y
//  sombras de tinta. Cada pieza recibe su geometría G para servir también en
//  el móvil (370 de ancho). Usa forma(), R(), E(), T() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

// Colores del boceto (los objetos no cambian con el tema)
const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a',
    paper: '#d6e6f3', grid: '#b9cfe2', paperInk: '#24323f', headBg: '#0e2238', headEdge: '#9fb9cc',
    OK: '#34e3a8', ERR: '#ff9b5a', line: '#2d6996',
};
const INK = CO.ink;

// Color de cada elemento: c (relleno), k (sombra del degradado), t (letra del símbolo)
const hex = (a) => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const EC = {};
Object.keys(ELEMENTS).forEach(e => { const c = ELEMENTS[e].col; EC[e] = { c: hex(c), k: hex(c.map(v => v * 0.55)), t: hex(ELEMENTS[e].ink) }; });
Object.assign(EC, {
    H: { c: '#eef3f8', k: '#9fb0c2', t: '#1e2633' }, C: { c: '#6b7686', k: '#2f3742', t: '#ffffff' },
    O: { c: '#f05252', k: '#a51f2a', t: '#ffffff' }, N: { c: '#4b82f7', k: '#1f47a8', t: '#ffffff' },
});

Object.assign(GR, {
    fondoFoco: ['r', [0.5, 0.5, 0.5], [[0, 'rgba(45,119,173,.55)'], [1, 'rgba(45,119,173,0)']]],
    vidrio:   ['l', [0, 0, 1, 0], [[0, 'rgba(191,227,255,.16)'], [0.5, 'rgba(191,227,255,.05)'], [1, 'rgba(191,227,255,.14)']]],
    metal:    ['l', [0, 0, 0, 1], [[0, '#8fa9be'], [0.45, '#46627a'], [1, '#2f4558']]],
    metalV:   ['l', [0, 0, 1, 0], [[0, '#2f4558'], [0.4, '#8fa9be'], [1, '#2f4558']]],
    laton:    ['l', [0, 0, 0, 1], [[0, '#ffe7a3'], [0.5, '#d9a441'], [1, '#8a5f17']]],
    platillo: ['l', [0, 0, 0, 1], [[0, '#dbe7f1'], [0.5, '#8fa9be'], [1, '#46627a']]],
    madera:   ['l', [0, 0, 0, 1], [[0, '#8a5a3a'], [1, '#4e2f1c']]],
    tapon:    ['l', [0, 0, 1, 0], [[0, '#5a1f1f'], [0.45, '#b0503f'], [1, '#5a1f1f']]],
    balE:     ['l', [0, 0, 0, 1], [[0, '#eef3f8'], [1, '#b8c7d4']]],
    modBg:    ['r', [0.45, 0.4, 0.7], [[0, '#1a2e44'], [1, '#0d1824']]],
    brillo:   ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,216,74,.55)'], [0.55, 'rgba(255,216,74,.2)'], [1, 'rgba(255,216,74,0)']]],
});

// Atajos
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
const sombra = () => THEME.fun;
const OSC = () => { const t = temaActual(); return t === 'pizarra' || t === 'contraste'; };
function partir(txt, w, o) {
    const pal = String(txt).split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}

// Trazos con degradados propios (más ricos que los de GR): tr(d, { f, s, sw, op, dash })
function mezcla(a, b, t) {
    const h = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return hex(A.map((v, i) => v + (B[i] - v) * t));
}
function lin(x1, y1, x2, y2, st) { const g = cx2().createLinearGradient(x1, y1, x2, y2); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(x, y, r0, r1, st) { const g = cx2().createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function tr(d, o) {
    const ctx = cx2(), p = new Path2D(d); ctx.save();
    if (o.op != null) ctx.globalAlpha *= o.op;
    if (o.f) { ctx.fillStyle = o.f; ctx.fill(p); }
    if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.sw || 1; ctx.lineJoin = o.lj || 'round'; ctx.lineCap = o.lc || 'round'; if (o.dash) ctx.setLineDash(o.dash); ctx.stroke(p); }
    ctx.restore();
}
const LATON = (x1, y1, x2, y2) => lin(x1, y1, x2, y2, [[0, '#fff1c4'], [0.3, '#f0c463'], [0.6, '#c58f2c'], [1, '#7a5212']]);
const ACERO_H = (x1, x2) => lin(x1, 0, x2, 0, [[0, '#1e3346'], [0.22, '#7f9bb2'], [0.42, '#e6eff6'], [0.62, '#8aa5ba'], [1, '#22384b']]);

// ═════════ PIEZAS DEL BOCETO ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (sombra()) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papelE(x, y, w, h) {
    if (sombra()) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: sombra() ? INK : THEME.paperLine, sw: sombra() ? 2.5 : 1.5 });
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => [x2 - hd * Math.cos(a + t), y2 - hd * Math.sin(a + t)];
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a);
    forma(`M${x1} ${y1}L${ex} ${ey}`, { s: col, sw: w, lc: 'round' });
    forma(P([x2, y2], p(0.45), p(-0.45)), { f: col, s: col, sw: 1, lj: 'round' });
}
// Píldora de rótulo (tag) del panel de estado, con salto al cambiar
function tagPanel(x, y, txt, col, t0, fs = 17) {
    const tw = ancho(txt, fs) * 1.06 + 34;
    grupo({ x: x + tw / 2, y: y + 18, s: salto(t0) }, () => {
        if (sombra()) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: col, s: INK, sw: 2.5 });
        T(0, 6, txt, { fs, w: 700, a: 'middle', c: INK });
    });
    return tw;
}
// Sello de papel del momento clave, girado −5°
function selloPapel(x, y, t, sub, t0, m) {
    const fsT = m ? 19 : 23, fsS = m ? 13 : 15;
    const w = Math.max(m ? 250 : 316, ancho(t, fsT) + 50, ancho(sub, fsS, 600) + 40), h = m ? 70 : 82;
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * Math.PI / 180, s: salto(t0) }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + (m ? 32 : 38), t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + (m ? 56 : 63), sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}
// Candado (subíndices bloqueados)
function candado(x, y, k = 1, col = '#8fa9be') {
    grupo({ x, y, s: k }, () => {
        forma('M5 5V0a6 6 0 0 1 12 0V5', { s: INK, sw: 6, lc: 'round' });
        forma('M5 5V0a6 6 0 0 1 12 0V5', { s: col, sw: 3, lc: 'round' });
        rect_(0, 4, 22, 18, 4, { f: col, s: INK, sw: 2 });
        circ_(11, 13, 2.6, { f: INK });
    });
}

// ═════════ FÓRMULAS ═════════
// «C3H8» → [['C',0],['3',1],['H',0],['8',1]]
function trozosF(f) { const out = []; f.replace(/([A-Z][a-z]?)(\d*)/g, (m, e, n) => { out.push([e, 0]); if (n) out.push([n, 1]); }); return out; }
const fU = (f) => formulaUnicode(f);
function anchoF(f, fs, w = 600) { return trozosF(f).reduce((a, [t, s]) => a + anchoT(t, { fs: s ? fs * 0.64 : fs, w, fija: true }), 0); }
// Fórmula con subíndices a tamaño fijo fs (y = línea base). Devuelve el ancho.
function formula(x, y, f, fs, col, o = {}) {
    const w = o.w || 600, total = anchoF(f, fs, w);
    let xx = o.a === 'middle' ? x - total / 2 : o.a === 'end' ? x - total : x;
    trozosF(f).forEach(([t, s]) => {
        const ff = s ? fs * 0.64 : fs;
        T(xx, s ? y + fs * 0.17 : y, t, { fs: ff, w, c: col, fija: true });
        xx += anchoT(t, { fs: ff, w, fija: true });
    });
    return total;
}

// ═════════ ÁTOMOS Y MOLÉCULAS ═════════
// Cada átomo se pinta una vez en un lienzo pequeño (degradado, contorno y símbolo) y se copia.
const _SPR = new Map();
function borrarSprites() { _SPR.clear(); }
function sprite(e, R, letra) {
    R = Math.max(1.5, R);   // un átomo nunca se dibuja con radio nulo o negativo
    const key = e + '|' + (Math.round(R * 4) / 4) + '|' + (THEME.fun ? 1 : 0) + '|' + (letra ? 1 : 0);
    let s = _SPR.get(key);
    if (s) return s;
    const k = 3, pad = 5, size = Math.ceil((R + pad) * 2);
    const cv = document.createElement('canvas'); cv.width = size * k; cv.height = size * k;
    const ctx = cv.getContext('2d'); ctx.scale(k, k);
    const antes = CTX_FUERA; CTX_FUERA = ctx;
    try {
        const c = R + pad - 1.5, v = EC[e] || EC.C;
        // sombra blanda, esfera con luz arriba a la izquierda, penumbra y luz rebotada
        const gs = ctx.createRadialGradient(c + 1.5, c + 2.8, R * 0.5, c + 1.5, c + 2.8, R + 3.2);
        gs.addColorStop(0, 'rgba(3,12,22,.6)'); gs.addColorStop(1, 'rgba(3,12,22,0)');
        ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(c + 1.5, c + 2.8, R + 3.2, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(c - R * 0.34, c - R * 0.4, R * 0.05, c - R * 0.1, c - R * 0.12, R * 1.25);
        g.addColorStop(0, mezcla(v.c, '#ffffff', 0.75)); g.addColorStop(0.3, v.c); g.addColorStop(0.78, mezcla(v.c, v.k, 0.75)); g.addColorStop(1, v.k);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.clip();
        const gr = ctx.createRadialGradient(c + R * 0.5, c + R * 0.62, 0, c + R * 0.5, c + R * 0.62, R * 0.9);
        gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.fillRect(c - R, c - R, 2 * R, 2 * R);
        if (R > 3) { ctx.lineWidth = Math.max(1.2, R * 0.16); ctx.strokeStyle = 'rgba(3,12,22,.22)'; ctx.beginPath(); ctx.arc(c, c, R - ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
        ctx.lineWidth = R > 9 ? 2.2 : 1.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
        if (letra) T(c, c + R * 0.34, e, { fs: Math.round(R * (e.length > 1 ? 0.8 : 0.95)), w: 700, a: 'middle', c: v.t, fija: true });
        // brillo especular
        ctx.save(); ctx.translate(c - R * 0.42, c - R * 0.5); ctx.rotate(-0.7);
        ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.3, R * 0.15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } finally { CTX_FUERA = antes; }
    s = { cv, size, o: R + pad - 1.5 };
    if (_SPR.size > 400) _SPR.clear();
    _SPR.set(key, s);
    return s;
}
function atomo(e, x, y, R, o = {}) {
    if (o.hueco) { forma(E(x, y, R, R), { f: (EC[e] || EC.C).c, fo: 0.12, s: o.col || (EC[e] || EC.C).c, sw: 2, dash: [4, 4], op: 0.85 }); return; }
    if (o.fantasma) { forma(E(x, y, R, R), { f: '#8fb3d1', fo: 0.1, s: '#8fb3d1', sw: 1.2, so: 0.35 }); return; }
    const s = sprite(e, R, o.letra != null ? o.letra : R >= 10.5);
    cx2().drawImage(s.cv, x - s.o, y - s.o, s.size, s.size);
}
// Símbolo dentro del átomo: todos o ninguno en cada vista. Se decide con la escala, de modo que
// el átomo más pequeño (H) aún lo lleve legible; si no cabe en el H, no se pone en ninguno.
const conLetra = (s) => ELEMENTS.H.r * s >= 8.5;
// Posiciones de los átomos de una plantilla: [[e, x, y, i], …]
function atomosDe(f, cx, cy, s, rot = 0, sep = 1) {
    const c = Math.cos(rot), sn = Math.sin(rot);
    return SPECIES[f].map(([e, x, y], i) => [e, cx + (x * c - y * sn) * s * sep, cy + (x * sn + y * c) * s * sep, i]);
}
// Molécula. o = { rot, fantasma, hueco, huecos: [índices], enl (0..1), sep }
function molecula(f, cx, cy, s, o = {}) {
    const a = atomosDe(f, cx, cy, s, o.rot || 0, o.sep || 1);
    if (o.fantasma) { a.forEach(([e, x, y]) => atomo(e, x, y, ELEMENTS[e].r * s, { fantasma: true })); return; }
    const enl = o.enl == null ? 1 : o.enl;
    if (!o.hueco && enl > 0.01) {
        // varillas claras con contorno oscuro: se ven sobre el fondo oscuro y sobre el papel.
        // Enlace doble o triple = dos o tres varillas paralelas.
        ENLACES[f].forEach(([i, j, n]) => {
            const hue = o.huecos && (o.huecos.includes(i) || o.huecos.includes(j)), op = enl * (hue ? 0.35 : 1);
            const dx = a[j][1] - a[i][1], dy = a[j][2] - a[i][2], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
            const g = n === 1 ? 0.25 : n === 2 ? 0.15 : 0.11, paso = n === 2 ? 0.25 : 0.2;
            for (let k = 0; k < n; k++) {
                const d = (k - (n - 1) / 2) * paso * s;
                const p = `M${a[i][1] + nx * d} ${a[i][2] + ny * d}L${a[j][1] + nx * d} ${a[j][2] + ny * d}`;
                forma(p, { s: INK, sw: s * (g + 0.12), lc: 'butt', op });
                forma(p, { s: '#eef4fa', sw: s * g, lc: 'butt', op });
            }
        });
    }
    if (o.soloEnlaces) return;
    a.slice().sort((p, q) => (p[0] === 'H') - (q[0] === 'H')).forEach(([e, x, y, i]) =>
        atomo(e, x, y, ELEMENTS[e].r * s, { hueco: o.hueco || (o.huecos && o.huecos.includes(i)), letra: conLetra(s) }));
}
// Medida de una plantilla en unidades de enlace (con el radio de los átomos)
const _EXT = {};
function extension(f) { return _EXT[f] || (_EXT[f] = speciesExtent(f)); }

// ═════════ ECUACIÓN CON FICHAS DE COEFICIENTE ═════════
// G = { x, y, w, h, movil }. Devuelve la colocación de cada término para los botones HTML.
function medirEcuacion(rx, coefs, G) {
    const m = G.movil, fs = m ? 34 : 50, chipW = m ? 52 : 68, gap = m ? 12 : 26;
    const especies = rx.r.concat(rx.p), nR = rx.r.length;
    const term = (i) => ({ i, f: especies[i], w: chipW + (m ? 8 : 16) + anchoF(especies[i], fs) });
    const filas = m ? [[...rx.r.keys()].map(term), [...rx.p.keys()].map(k => term(nR + k))] : [especies.map((f, i) => term(i))];
    const out = { fs, chipW, chipH: m ? 46 : 58, items: [], ops: [] };
    filas.forEach((fila, k) => {
        const piezas = [];
        fila.forEach((t, j) => {
            if (!m && t.i === nR) piezas.push({ op: '→', w: 64 });
            else if (m && k === 1 && j === 0) piezas.push({ op: '→', w: 40 });
            else if (j > 0) piezas.push({ op: '+', w: m ? 22 : 40 });
            piezas.push(t);
        });
        let total = piezas.reduce((a, p) => a + p.w + gap, -gap), esc = 1;
        const libre = m ? G.w - 20 : G.estrecha ? 812 : 850;
        if (total > libre) esc = libre / total;
        const cx = m ? G.x + G.w / 2 : G.x + 582;
        let x = cx - total * esc / 2;
        if (G.estrecha && !m) x = Math.max(G.x + 152, G.x + 982 - total * esc);
        const yF = m ? G.y + 10 + k * 116 : G.y;
        piezas.forEach(p => {
            if (p.op) out.ops.push({ op: p.op, x, w: p.w * esc, y: yF });
            else out.items.push({ i: p.i, f: p.f, x, y: yF, w: p.w * esc, esc });
            x += (p.w + gap) * esc;
        });
    });
    return out;
}
function dibujarEcuacion(rx, coefs, G, L, o) {
    const m = G.movil, ok = o.ajustada;
    tarjetaE(G.x, G.y, G.w, G.h, m ? 22 : 24);
    const chipBg = OSC() ? '#0f2d49' : THEME.pillBg, colTxt = THEME.title || THEME.text;
    L.ops.forEach(p => {
        const yb = p.y + (m ? 50 : 62);
        if (p.op === '→') flecha(p.x + 4, yb, p.x + p.w - 4, yb, THEME.text, m ? 3.2 : 4, m ? 11 : 14);
        else T(p.x + p.w / 2, yb + (m ? 13 : 18), '+', { fs: m ? 32 : 44, w: 600, a: 'middle', c: THEME.textDim, fija: true });
    });
    L.items.forEach(it => {
        const c = coefs[it.i], tx = it.x, e = it.esc, cw = L.chipW, ch = L.chipH, y0 = it.y;
        const yC = y0 + (m ? 26 : 35), foco = o.foco === it.i, uno = c === 1;
        const flechaBtn = (y, txt, act) => {
            rect_(tx + cw / 2 - 24 * (m ? 0.8 : 1), y, 48 * (m ? 0.8 : 1), m ? 20 : 22, 11, { f: THEME.panelBg, s: THEME.border, sw: 1.5, op: act ? 1 : 0.45 });
            T(tx + cw / 2, y + (m ? 15 : 17), txt, { fs: m ? 12 : 14, a: 'middle', c: THEME.accent, fija: true, op: act ? 1 : 0.45 });
        };
        flechaBtn(y0 + (m ? 2 : 8), '▲', c < MAX_COEF);
        if (sombra()) rect_(tx + 2, yC + 3, cw, ch, 14, { f: INK });
        rect_(tx, yC, cw, ch, 14, { f: chipBg, s: foco ? CO.cam : THEME.accent, sw: foco ? 3 : 2.2 });
        T(tx + cw / 2, yC + ch * 0.77, String(c), { fs: m ? 32 : 42, w: 700, a: 'middle', c: uno ? (OSC() ? '#6f93b4' : THEME.textDim) : THEME.accent, fija: true });
        flechaBtn(yC + ch + (m ? 4 : 8), '▼', c > 1);
        const fx = tx + cw + (m ? 8 : 16) * e;
        grupo({ x: fx, y: yC + ch * 0.8, s: e }, () => formula(0, 0, it.f, L.fs, colTxt, { w: 600 }));
        const nom = i18n.t(NOMBRE_SUST[it.f] || it.f);
        if (m) partir(nom, Math.max(it.w - cw - 4, 70), { fs: 12, sys: true }).slice(0, 2).forEach((t, k) => T(fx, yC + ch + 18 + k * 14, t, { fs: 12, c: THEME.textDim, sys: true }));
        else {
            const disp = Math.max(98, it.w - cw - 16 * e + 22 * e), lin2 = anchoT(nom, { fs: 15, sys: true }) > disp ? partir(nom, disp, { fs: 15, sys: true }).slice(0, 2) : [nom];
            lin2.forEach((t, k2) => T(fx, yC + ch + (lin2.length > 1 ? 17 : 23) + k2 * 16, t, { fs: 15, c: THEME.textDim, sys: true }));
        }
        it.fx = fx; it.fw = anchoF(it.f, L.fs) * e; it.yC = yC;
    });
    if (!ok || m) notaSubindice(G);
}
function notaSubindice(G) {
    if (G.movil) {
        const y = G.y + G.h - 30;
        candado(G.x + 18, y - 2, 0.8);
        T(G.x + 42, y + 13, i18n.t('Los subíndices no se tocan: toca una fórmula'), { fs: 12.5, w: 600, c: THEME.textDim, sys: true });
        return;
    }
    const x = G.x + 1040;
    forma(`M${x - 18} ${G.y + 22}V${G.y + 110}`, { s: THEME.cardEdge, sw: 1.5 });
    candado(x, G.y + 28);
    // hasta el borde de la tarjeta: si una traducción no cabe, se encoge lo justo
    const wMax = G.x + G.w - 14 - (x + 32), cabe = (t, o) => { let f = o.fs; while (f > 11 && anchoT(t, Object.assign({}, o, { fs: f })) > wMax) f -= 0.25; return Object.assign({}, o, { fs: f }); };
    T(x + 32, G.y + 46, i18n.t('Los subíndices no se tocan:'), cabe(i18n.t('Los subíndices no se tocan:'), { fs: 16, w: 700, c: THEME.text }));
    T(x + 32, G.y + 70, i18n.t('dicen qué sustancia es.'), cabe(i18n.t('dicen qué sustancia es.'), { fs: 16, w: 600, c: THEME.textDim }));
    T(x + 32, G.y + 96, i18n.t('Toca uno y verás por qué.'), cabe(i18n.t('Toca uno y verás por qué.'), { fs: 15, c: THEME.accent, sys: true }));
}
// Bocadillo del candado: la fórmula que saldría y qué sustancia es
function bocadilloSubindice(b, x, y, m) {
    const w = m ? 330 : 400, h = m ? 116 : 126;
    const x0 = Math.max(m ? 20 : 8, Math.min(x - w / 2, (m ? 350 : 1322) - w));
    if (sombra()) rect_(x0 + 4, y + 5, w, h, 16, { f: INK, op: 0.55 });
    forma(`M${x - 12} ${y + 1}L${x} ${y - 13}L${x + 12} ${y + 1}Z`, { f: '#fff6d6', s: '#a5281b', sw: 2.5, lj: 'round' });
    rect_(x0, y, w, h, 16, { f: '#fff6d6', s: '#a5281b', sw: 2.5 });
    forma(`M${x - 10} ${y + 2.5}H${x + 10}`, { s: '#fff6d6', sw: 4 });
    candado(x0 + 16, y + 18, 1, '#a5281b');
    const fs = m ? 24 : 28;
    let xx = x0 + 52;
    xx += formula(xx, y + 40, b.de, fs, '#24323f') + 12;
    T(xx, y + 38, '→', { fs: 22, w: 700, c: '#a5281b', fija: true }); xx += 32;
    formula(xx, y + 40, b.a, fs, '#a5281b');
    const l1 = b.nombre ? i18n.t('Eso ya es {n}: otra sustancia.', { n: b.nombre }) : i18n.t('Esa sustancia no existe.');
    const fsL = m ? 13 : 15.5;
    partir(l1, w - 32, { fs: fsL, w: 600, sys: true }).slice(0, 2).forEach((t, i) => T(x0 + 16, y + 70 + i * 19, t, { fs: fsL, w: 600, c: '#24323f', sys: true }));
    T(x0 + 16, y + h - 12, i18n.t('Para ajustar, cambia solo el coeficiente.'), { fs: fsL, c: '#5a1a10', sys: true });
}

// ═════════ BALANZA DE ROBERVAL (protagonista de «Ajustar») ═════════
// G = { x, y, w, h, cx, PV, BRZ, cw, ch, k, movil }. Los platillos siguen horizontales al inclinarse (paralelogramo).
// Caja de vidrio: fondo oscuro, suelo con sombra, reflejos en diagonal, canto grueso y tapa.
function cajaVidrio(cx, yb, w, h, contenido) {
    const x = cx - w / 2, y = yb - h, ctx = cx2();
    tr(R(x, y, w, h, 12), { f: lin(0, y, 0, yb, [[0, 'rgba(10,30,50,.86)'], [0.7, 'rgba(12,34,54,.8)'], [1, 'rgba(22,52,78,.9)']]) });
    // suelo de la caja: una franja más clara donde se apoyan las moléculas
    recortar(R(x + 3, y + 3, w - 6, h - 6, 9), () => {
        tr(R(x, yb - h * 0.16, w, h * 0.16, 0), { f: lin(0, yb - h * 0.16, 0, yb, [[0, 'rgba(143,198,255,0)'], [1, 'rgba(143,198,255,.16)']]) });
        contenido();
        // reflejos del vidrio por delante del contenido
        ctx.save(); ctx.globalAlpha *= 0.07; ctx.fillStyle = '#fff';
        [[0.1, 0.1], [0.24, 0.035], [0.72, 0.06]].forEach(([p, a]) => {
            ctx.beginPath(); ctx.moveTo(x + w * p + h * 0.42, y); ctx.lineTo(x + w * (p + a) + h * 0.42, y); ctx.lineTo(x + w * (p + a), yb); ctx.lineTo(x + w * p, yb); ctx.closePath(); ctx.fill();
        });
        ctx.restore();
    });
    // canto del vidrio: tinta, cristal y luz interior
    tr(R(x, y, w, h, 12), { s: INK, sw: 8 });
    tr(R(x, y, w, h, 12), { s: lin(x, y, x + w, yb, [[0, '#f2fbff'], [0.35, '#a9d3ef'], [0.7, '#7fb2d6'], [1, '#d8efff']]), sw: 3.4 });
    tr(R(x + 4.5, y + 4.5, w - 9, h - 9, 8), { s: 'rgba(255,255,255,.22)', sw: 1 });
    // brillo vertical del canto izquierdo y destello en la esquina
    tr(R(x + 10, y + 12, 7, h - 24, 3.5), { f: lin(0, y, 0, yb, [[0, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,.06)']]) });
    tr(`M${x + w - 30} ${y + 9}h14a6 6 0 0 1 6 6v14`, { s: 'rgba(255,255,255,.5)', sw: 2.2 });
}
function lectura(x, y, txt, col, fs = 22) {
    const w = ancho(txt, fs) + 34, h = fs + 18;
    if (sombra()) rect_(x - w / 2 + 2, y + 3, w, h, 10, { f: INK });
    tr(R(x - w / 2, y, w, h, 10), { f: lin(0, y, 0, y + h, [[0, '#07182a'], [1, '#12304c']]), s: col || CO.headEdge, sw: 2.4 });
    tr(R(x - w / 2 + 4, y + 4, w - 8, h - 8, 7), { s: 'rgba(255,255,255,.1)', sw: 1 });
    T(x, y + h * 0.7, txt, { fs, w: 700, a: 'middle', c: '#fff', fija: fs < 18 });
}
// Barra de acero entre dos puntos, con luz arriba, sombra abajo y remaches
function barraAcero(x1, y1, x2, y2, g, remaches) {
    const d = `M${x1} ${y1}L${x2} ${y2}`;
    tr(d, { s: INK, sw: g + 6 });
    tr(d, { s: '#5d7a92', sw: g });
    tr(`M${x1} ${y1 + g * 0.26}L${x2} ${y2 + g * 0.26}`, { s: '#2f4558', sw: g * 0.34 });
    tr(`M${x1 + 4} ${y1 - g * 0.24}L${x2 - 4} ${y2 - g * 0.24}`, { s: '#e6eff6', sw: Math.max(1.2, g * 0.2), op: 0.8 });
    (remaches || []).forEach(t => { const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
        tr(E(x, y, g * 0.22, g * 0.22), { f: '#cfdbe6', s: INK, sw: 1.2 }); });
}
function dibujarBalanza(G, incl, o) {
    const m = G.movil, k = G.k, cx = G.cx, PV = G.PV, BRZ = G.BRZ;
    tarjetaE(G.x, G.y, G.w, G.h, m ? 22 : 24);
    if (THEME.foco !== 0) forma(E(cx, G.y + G.h * 0.59, G.w * 0.49, G.h * 0.48), { f: 'g:fondoFoco', bb: [cx - G.w * 0.49, G.y + G.h * 0.11, G.w * 0.98, G.h * 0.96], op: OSC() ? 1 : 0.35 });
    T(G.x + (m ? 18 : 24), G.y + (m ? 30 : 32), i18n.t('Balanza de la ecuación'), { fs: m ? 15 : 18, w: 700, c: THEME.title || THEME.text });
    if (!m) {
        const mw = Math.max(316, anchoT(i18n.t('Modelo: así imaginamos las moléculas'), { fs: 15.5, w: 700 }) + 28), mx = G.x + 436 - mw / 2, my = G.y + 11;
        if (sombra()) rect_(mx + 2, my + 2, mw, 32, 16, { f: INK });
        rect_(mx, my, mw, 32, 16, { f: OSC() ? '#0f2c45' : THEME.pillBg, s: THEME.accent, sw: 1.6 });
        T(G.x + 436, my + 22, i18n.t('Modelo: así imaginamos las moléculas'), { fs: 15.5, w: 700, a: 'middle', c: THEME.text });
    } else T(G.x + 18, G.y + 68, i18n.t('Modelo: así imaginamos las moléculas'), { fs: 12, w: 600, c: THEME.textDim, sys: true });
    if (!m && o.nota) {   // una línea hasta la caja de la masa de la derecha: si no cabe, se encoge lo justo
        const wMax = G.w * 0.66; let fs = 15;
        while (fs > 12 && anchoT(o.nota, { fs, sys: true }) > wMax) fs -= 0.5;
        T(G.x + 24, G.y + 62, o.nota, { fs, c: THEME.textDim, sys: true });
    }
    const dy = incl * 14 * k, yL = PV + dy, yR = PV - dy, xL = cx - BRZ, xR = cx + BRZ, pie = G.y + G.h;
    const kk = Math.max(k, 0.6), base = pie - 12;
    // ── sombra en la mesa y peana de madera (zócalo, cuerpo con veta, patas niveladoras y placa) ──
    const pb = 150 * k, pt = 124 * k, ph = 30 * k, zh = 9 * kk, yT = base - zh - ph;
    tr(E(cx, base + 3, pb * 1.2, 8 * kk), { f: rad(cx, base + 3, 0, pb * 1.2, [[0, 'rgba(3,12,22,.55)'], [1, 'rgba(3,12,22,0)']]) });
    [-1, 1].forEach(sg => { const fx = cx + sg * (pb - 26 * k);
        tr(R(fx - 9 * kk, base - 3, 18 * kk, 7 * kk, 2.5), { f: LATON(0, base - 3, 0, base + 4 * kk), s: INK, sw: 2 }); });
    tr(R(cx - pb, base - zh, 2 * pb, zh, 3.5), { f: lin(0, base - zh, 0, base, [[0, '#74492c'], [1, '#3a2114']]), s: INK, sw: 3.2 });
    const cuerpo = `M${cx - pb + 8 * k} ${base - zh}L${cx - pt} ${yT + 5}Q${cx - pt + 1} ${yT} ${cx - pt + 7} ${yT}H${cx + pt - 7}Q${cx + pt - 1} ${yT} ${cx + pt} ${yT + 5}L${cx + pb - 8 * k} ${base - zh}Z`;
    tr(cuerpo, { f: lin(0, yT, 0, base - zh, [[0, '#b57a50'], [0.4, '#8f5d3b'], [1, '#5b3722']]), s: INK, sw: 3.2 });
    recortar(cuerpo, () => {
        for (let i = 0; i < 7; i++) { const yy = yT + 4 + i * ph / 7, a = (i % 3 - 1) * 3 * k;
            tr(`M${cx - pb} ${yy}C${cx - pb * 0.4} ${yy + a} ${cx + pb * 0.3} ${yy - a} ${cx + pb} ${yy + a * 0.5}`, { s: i % 2 ? 'rgba(58,30,14,.4)' : 'rgba(226,170,120,.22)', sw: 1.1 }); }
        tr(`M${cx - pt} ${yT + 2.5}H${cx + pt}`, { s: 'rgba(255,214,170,.6)', sw: 2 });
    });
    if (!m) { tr(R(cx + 44, yT + 9, 62, 13, 3), { f: LATON(0, yT + 9, 0, yT + 22), s: INK, sw: 1.6 });
        tr(`M${cx + 50} ${yT + 15.5}h50`, { s: 'rgba(90,60,10,.55)', sw: 1.4, dash: [7, 3] }); }
    // ── columna torneada con collarines de latón ──
    const cw2 = 14 * kk, cT = PV - 2;
    tr(R(cx - cw2, cT, 2 * cw2, yT - cT, 0), { f: ACERO_H(cx - cw2, cx + cw2), s: INK, sw: 3.2 });
    tr(R(cx - cw2 - 9 * kk, yT - 9 * kk, 2 * cw2 + 18 * kk, 9 * kk, 3), { f: LATON(0, yT - 9 * kk, 0, yT), s: INK, sw: 2.6 });
    tr(R(cx - cw2 - 4 * kk, yT - 15 * kk, 2 * cw2 + 8 * kk, 6 * kk, 2.5), { f: LATON(0, yT - 15 * kk, 0, yT - 9 * kk), s: INK, sw: 2.2 });
    // ── fiel: placa esmaltada con escala y aguja ──
    const LF = 120 * k, A0 = 0.22, r1 = LF - 22 * k, r2 = LF + 20 * k, ang = -incl * 12 * Math.PI / 180;
    const pol = (r, a) => `${cx + r * Math.sin(a)} ${PV - r * Math.cos(a)}`;
    const placa = `M${pol(r1, -A0)}L${pol(r2, -A0)}A${r2} ${r2} 0 0 1 ${pol(r2, A0)}L${pol(r1, A0)}A${r1} ${r1} 0 0 0 ${pol(r1, -A0)}Z`;
    tr(placa, { f: lin(0, PV - r2, 0, PV - r1, [[0, '#fbf3d8'], [1, '#e2d3a4']]), s: INK, sw: 3 });
    for (let i = -4; i <= 4; i++) { const a = i * A0 / 5, lg = i === 0 ? 15 : i % 2 ? 6 : 10;
        tr(`M${pol(r2 - 5 * k, a)}L${pol(r2 - (5 + lg) * k, a)}`, { s: i === 0 ? '#a5281b' : '#3d4a57', sw: i === 0 ? 2.6 : 1.5 }); }
    const col = Math.abs(incl) > 0.02 ? CO.ERR : CO.cam, tip = [cx + (LF + 8 * k) * Math.sin(ang), PV - (LF + 8 * k) * Math.cos(ang)];
    const nx = Math.cos(ang) * 4.5 * kk, ny = Math.sin(ang) * 4.5 * kk;
    tr(`M${cx - nx} ${PV - ny}L${tip[0]} ${tip[1]}L${cx + nx} ${PV + ny}Z`, { f: col, s: INK, sw: 2.4 });
    tr(`M${cx} ${PV}L${cx + (LF - 6 * k) * Math.sin(ang)} ${PV - (LF - 6 * k) * Math.cos(ang)}`, { s: 'rgba(255,255,255,.55)', sw: 1.1 });
    // ── brazos: guía inferior y astil superior ──
    const g30 = 26 * k;
    barraAcero(xL, yL + g30, xR, yR + g30, 5 * kk, [0.5]);
    barraAcero(xL, yL, xR, yR, 11 * kk, [0.25, 0.75]);
    // pivote de latón con arandela
    tr(E(cx, PV, 15 * kk, 15 * kk), { f: LATON(cx - 12, PV - 14, cx + 10, PV + 14), s: INK, sw: 3 });
    tr(E(cx, PV, 9 * kk, 9 * kk), { s: 'rgba(90,60,10,.6)', sw: 1.4 });
    tr(E(cx, PV, 4 * kk, 4 * kk), { f: '#7a5212', s: INK, sw: 1.4 });
    tr(E(cx - 6 * kk, PV - 7 * kk, 3.6 * kk, 2.2 * kk), { f: 'rgba(255,255,255,.75)' });
    // ── vástagos y platillos ──
    const pw = G.cw / 2 - 2, ph2 = 36 * kk;
    [[xL, yL], [xR, yR]].forEach(([x, y]) => {
        tr(R(x - 6 * kk, y - ph2 + 8, 12 * kk, ph2 + g30 - 4, 3), { f: ACERO_H(x - 6 * kk, x + 6 * kk), s: INK, sw: 2.8 });
        tr(R(x - 11 * kk, y - ph2 + 9, 22 * kk, 7 * kk, 2.5), { f: LATON(0, y - ph2 + 9, 0, y - ph2 + 16), s: INK, sw: 2 });
        [y, y + g30].forEach((yy, j) => { tr(E(x, yy, (j ? 5 : 7.5) * kk, (j ? 5 : 7.5) * kk), { f: LATON(x - 6, yy - 7, x + 6, yy + 7), s: INK, sw: 2.2 });
            tr(E(x - 2 * kk, yy - 2.4 * kk, 2 * kk, 1.3 * kk), { f: 'rgba(255,255,255,.7)' }); });
        // platillo: chapa con labio y canto inferior
        const yp = y - ph2;
        tr(`M${x - pw + 10} ${yp + 4}H${x + pw - 10}L${x + pw - 26} ${yp + 13}H${x - pw + 26}Z`, { f: lin(0, yp + 4, 0, yp + 13, [[0, '#6f8aa1'], [1, '#2f4558']]), s: INK, sw: 3 });
        tr(R(x - pw, yp - 3, 2 * pw, 8, 4), { f: lin(0, yp - 3, 0, yp + 5, [[0, '#f4f9fd'], [0.45, '#b9cbd9'], [1, '#6f8aa1']]), s: INK, sw: 3 });
        tr(`M${x - pw + 8} ${yp - 0.5}H${x + pw - 8}`, { s: 'rgba(255,255,255,.85)', sw: 1.4 });
    });
    cajaVidrio(xL, yL - ph2 - 3, G.cw, G.ch, () => o.izq(xL, yL - ph2 - 3 - G.ch / 2));
    cajaVidrio(xR, yR - ph2 - 3, G.cw, G.ch, () => o.der(xR, yR - ph2 - 3 - G.ch / 2));
    // lecturas encima de cada caja, con su nombre al lado
    const fsL = m ? 18 : 22, fsN = m ? 14 : 17;
    [[xL, yL, o.mI, i18n.t('Reactivos'), o.colI], [xR, yR, o.mD, i18n.t('Productos'), o.colD]].forEach(([x, y, mm, n, c]) => {
        const yt = y - ph2 - G.ch - (m ? 44 : 50);
        if (m) { T(x - G.cw / 2 + 4, yt - 6, n, { fs: fsN, w: 700, c: THEME.textDim }); lectura(x, yt, mm, c, fsL); }
        else { T(x - G.cw / 2, yt + 27, n, { fs: fsN, w: 700, c: THEME.textDim }); lectura(x + G.cw * 0.27, yt, mm, c, fsL); }
    });
    if (o.leyenda) T(G.x + (m ? 18 : 24), pie - (m ? 10 : 16), o.leyenda, { fs: m ? 12 : 15, c: THEME.textDim, sys: true });
}

// ═════════ MATRAZ CERRADO Y BALANZA ELECTRÓNICA ═════════
// Erlenmeyer de vidrio grueso con labio, graduación esmaltada y tapón de goma encajado.
// k: escala; polvo: [[color, n], …] sólidos en el fondo; gas: hay gas (velo blanco que se mueve despacio)
function matraz(cx, yb, k, o = {}) {
    const top = yb - 262 * k, nw = 27 * k, ctx = cx2(), yN = top + 34 * k, yH = top + 128 * k;
    if (OSC()) forma(E(cx, yb - 120 * k, 210 * k, 190 * k), { f: 'g:fondoFoco', bb: [cx - 210 * k, yb - 310 * k, 420 * k, 380 * k] });
    const lado = (s) => `V${top + 84 * k}C${cx - s * nw} ${top + 106 * k} ${cx - s * (nw + 9 * k)} ${top + 113 * k} ${cx - s * (nw + 19 * k)} ${yH}L${cx - s * 124 * k} ${yb - 30 * k}C${cx - s * 133 * k} ${yb - 15 * k} ${cx - s * 127 * k} ${yb} ${cx - s * 104 * k} ${yb}`;
    const dI = `M${cx - nw} ${yN}` + lado(1), dD = `M${cx + nw} ${yN}` + lado(-1);
    const d = dI + `H${cx + 104 * k}` + `C${cx + 127 * k} ${yb} ${cx + 133 * k} ${yb - 15 * k} ${cx + 124 * k} ${yb - 30 * k}L${cx + nw + 19 * k} ${yH}C${cx + nw + 9 * k} ${top + 113 * k} ${cx + nw} ${top + 106 * k} ${cx + nw} ${top + 84 * k}V${yN}`;
    // sombra en el plato
    tr(E(cx, yb + 2, 122 * k, 6 * k), { f: 'rgba(3,12,22,.45)' });
    // tapón de goma: la parte de abajo queda dentro del cuello, detrás del vidrio
    const t0 = top - 8 * k, t1 = top + 58 * k, ta = nw + 8 * k, tb = nw - 3 * k;
    const tap = `M${cx - ta} ${t0 + 5 * k}Q${cx - ta} ${t0} ${cx - ta + 5 * k} ${t0}H${cx + ta - 5 * k}Q${cx + ta} ${t0} ${cx + ta} ${t0 + 5 * k}L${cx + tb} ${t1 - 3 * k}Q${cx + tb} ${t1} ${cx + tb - 3 * k} ${t1}H${cx - tb + 3 * k}Q${cx - tb} ${t1} ${cx - tb} ${t1 - 3 * k}Z`;
    tr(tap, { f: lin(cx - ta, 0, cx + ta, 0, [[0, '#3e1210'], [0.22, '#a2473a'], [0.4, '#cf7c68'], [0.62, '#8f382c'], [1, '#3a100e']]), s: INK, sw: 3 });
    recortar(tap, () => {
        tr(R(cx - ta, t0, 2 * ta, 6 * k, 0), { f: 'rgba(255,214,200,.35)' });
        tr(R(cx - ta, t1 - 10 * k, 2 * ta, 10 * k, 0), { f: 'rgba(30,6,6,.35)' });
        for (let i = 0; i < 26; i++) { const a = (i * 7919) % 97 / 97, b = (i * 104729) % 89 / 89; tr(E(cx - ta + a * 2 * ta, t0 + b * (t1 - t0), 0.9 * k, 0.9 * k), { f: 'rgba(40,10,8,.28)' }); }
    });
    // vidrio: claro en los bordes (se ve el canto), oscuro en el centro
    tr(d + 'Z', { f: lin(cx - 130 * k, 0, cx + 130 * k, 0, [[0, 'rgba(150,200,238,.5)'], [0.1, 'rgba(40,78,110,.5)'], [0.3, 'rgba(14,38,60,.6)'], [0.82, 'rgba(12,34,54,.64)'], [0.94, 'rgba(60,104,140,.46)'], [1, 'rgba(130,184,226,.46)']]) });
    recortar(d + 'Z', () => {
        if (o.gas) {
            const t = MOV_REDUCIDO ? 0 : millis() / 1000;
            [[-46, -60, 78, 0.21, 0.13], [40, -36, 70, 0.17, 0.11], [-8, -128, 54, 0.26, 0.09], [10, -20, 96, 0.13, 0.1]].forEach(([dx, dy2, r, v, a], i) => {
                const x = cx + (dx + Math.sin(t * v + i * 1.7) * 16) * k, y = yb + (dy2 + Math.cos(t * v * 0.8 + i) * 10) * k;
                tr(E(x, y, r * k, r * k), { f: rad(x, y, 0, r * k, [[0, `rgba(255,255,255,${a})`], [1, 'rgba(255,255,255,0)']]) });
            });
        }
        if (o.polvo && o.polvo.length) {
            let sem = 7; const rr = () => { sem = (sem * 16807) % 2147483647; return (sem - 1) / 2147483646; };
            const total = o.polvo.reduce((a, [, n]) => a + n, 0), alto = Math.min(34, 6 + total * 1.6) * k;
            tr(`M${cx - 132 * k} ${yb}Q${cx} ${yb - alto * 1.25} ${cx + 132 * k} ${yb}Z`, { f: lin(0, yb - alto, 0, yb, [[0, '#3b4d61'], [1, '#1c2937']]) });
            o.polvo.forEach(([col, n]) => { for (let i = 0; i < Math.min(160, n * 9); i++) {
                const tt = rr() * 2 - 1, x = cx + tt * 112 * k, h = alto * (1 - tt * tt) * 1.1, y = yb - 7 * k - rr() * h, r = (1.5 + rr() * 2) * k;
                tr(E(x, y, r, r), { f: col, s: INK, sw: 0.8 });
                tr(E(x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.35), { f: 'rgba(255,255,255,.55)' }); } });
        }
        // grosor del vidrio: banda clara por dentro del contorno y fondo macizo
        tr(d, { s: 'rgba(196,228,250,.17)', sw: 15 * k });
        tr(R(cx - 140 * k, yb - 8 * k, 280 * k, 8 * k, 0), { f: lin(0, yb - 8 * k, 0, yb, [[0, 'rgba(216,239,255,.1)'], [1, 'rgba(216,239,255,.42)']]) });
        tr(`M${cx - 96 * k} ${yb - 8.5 * k}H${cx + 96 * k}`, { s: 'rgba(255,255,255,.35)', sw: 1.2 });
        // reflejos: ventana alargada en el lado izquierdo, franja suave en el derecho y brillo del cuello
        ctx.save();
        const gI = lin(cx - 110 * k, yH, cx - 60 * k, yb, [[0, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,.08)']]);
        ctx.fillStyle = gI; ctx.beginPath(); ctx.moveTo(cx - nw - 10 * k, yH + 4 * k); ctx.lineTo(cx - nw + 1 * k, yH + 8 * k); ctx.lineTo(cx - 86 * k, yb - 34 * k); ctx.quadraticCurveTo(cx - 98 * k, yb - 26 * k, cx - 106 * k, yb - 36 * k); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.moveTo(cx + nw + 6 * k, yH + 10 * k); ctx.lineTo(cx + 104 * k, yb - 30 * k); ctx.lineTo(cx + 94 * k, yb - 26 * k); ctx.lineTo(cx + nw, yH + 16 * k); ctx.closePath(); ctx.fill();
        ctx.restore();
        tr(`M${cx - nw + 8 * k} ${top + 62 * k}V${top + 96 * k}`, { s: 'rgba(255,255,255,.4)', sw: 4.5 * k });
        tr(`M${cx + nw - 7 * k} ${top + 64 * k}V${top + 90 * k}`, { s: 'rgba(255,255,255,.14)', sw: 2.5 * k });
        // graduación esmaltada
        const yG = (v) => yb - (18 + v * 0.62) * k;
        [50, 75, 100, 125, 150].forEach(v => { const may = v % 50 === 0;
            tr(`M${cx - 30 * k} ${yG(v)}h${(may ? 18 : 10) * k}`, { s: 'rgba(255,255,255,.72)', sw: 1.5 * k });
            if (may) T(cx - 35 * k, yG(v) + 4 * k, String(v), { fs: 11 * k, w: 600, a: 'end', c: '#ffffff', op: 0.72, fija: true }); });
        T(cx - 35 * k, yG(150) - 12 * k, 'mL', { fs: 10 * k, w: 600, a: 'end', c: '#ffffff', op: 0.6, fija: true });
    });
    // contorno: tinta y filo de vidrio
    tr(d, { s: INK, sw: 7.5 });
    tr(d, { s: lin(cx - 130 * k, top, cx + 130 * k, yb, [[0, '#f4fbff'], [0.5, '#b4daf3'], [1, '#e6f5ff']]), sw: 2.8 });
    // labio de la boca, redondeado
    const yL = yN - 5 * k;
    tr(R(cx - nw - 8 * k, yL, 2 * nw + 16 * k, 11 * k, 5.5 * k), { f: lin(0, yL, 0, yL + 11 * k, [[0, '#ffffff'], [0.45, '#bfe0f5'], [1, '#6fa5cc']]), s: INK, sw: 2.6 });
    tr(`M${cx - nw - 3 * k} ${yL + 3.2 * k}H${cx + nw + 3 * k}`, { s: 'rgba(255,255,255,.9)', sw: 1.4 });
}
// Balanza de precisión: plato de acero, carcasa clara, panel con nivel de burbuja, pantalla LCD y teclas
function balanzaElectronica(cx, y, k, txt) {
    const yc = y + 10, hc = 68 * k, a = 176 * k;
    tr(E(cx, yc + hc + 4, a * 1.1, 8 * k), { f: rad(cx, yc + hc + 4, 0, a * 1.1, [[0, 'rgba(3,12,22,.6)'], [1, 'rgba(3,12,22,0)']]) });
    // patas regulables
    [-1, 1].forEach(sg => { const fx = cx + sg * 138 * k;
        tr(R(fx - 9 * k, yc + hc - 3, 18 * k, 5 * k, 0), { f: ACERO_H(fx - 9 * k, fx + 9 * k), s: INK, sw: 1.8 });
        tr(R(fx - 16 * k, yc + hc + 1, 32 * k, 6 * k, 3), { f: '#18242f', s: INK, sw: 2 }); });
    // plato: disco de acero visto de canto, con faldón y vástago
    tr(R(cx - 15 * k, y, 30 * k, 12, 0), { f: ACERO_H(cx - 15 * k, cx + 15 * k), s: INK, sw: 2.4 });
    tr(`M${cx - 146 * k} ${y - 7}H${cx + 146 * k}L${cx + 130 * k} ${y + 1}H${cx - 130 * k}Z`, { f: lin(0, y - 7, 0, y + 1, [[0, '#7890a5'], [1, '#33495c']]), s: INK, sw: 2.8 });
    tr(R(cx - 152 * k, y - 15, 304 * k, 10, 5), { f: lin(0, y - 15, 0, y - 5, [[0, '#ffffff'], [0.3, '#dfe8ef'], [0.7, '#a9bccb'], [1, '#7c94a8']]), s: INK, sw: 3 });
    tr(`M${cx - 142 * k} ${y - 12}H${cx + 142 * k}`, { s: 'rgba(255,255,255,.95)', sw: 1.5 });
    recortar(R(cx - 152 * k, y - 15, 304 * k, 10, 5), () => { [[-110, 26], [-40, 70], [70, 40]].forEach(([dx, w]) => tr(R(cx + dx * k, y - 10, w * k, 5, 0), { f: 'rgba(255,255,255,.3)' })); });
    // carcasa de plástico claro: cuello, cuerpo y juntas
    tr(R(cx - 54 * k, yc - 4, 108 * k, 9, 4), { f: lin(0, yc - 4, 0, yc + 5, [[0, '#f4f7fa'], [1, '#aebdca']]), s: INK, sw: 2.4 });
    tr(R(cx - a, yc, 2 * a, hc, 15 * k), { f: lin(0, yc, 0, yc + hc, [[0, '#ffffff'], [0.1, '#eef2f6'], [0.8, '#c9d4de'], [1, '#93a6b6']]), s: INK, sw: 3.4 });
    recortar(R(cx - a, yc, 2 * a, hc, 15 * k), () => {
        tr(R(cx - a, yc + 1.5, 2 * a, 3.5 * k, 0), { f: 'rgba(255,255,255,.95)' });
        tr(R(cx - a, yc + hc - 8 * k, 2 * a, 8 * k, 0), { f: 'rgba(36,58,78,.25)' });
        tr(R(cx - a, yc, 7 * k, hc, 0), { f: 'rgba(255,255,255,.5)' });
        tr(R(cx + a - 9 * k, yc, 9 * k, hc, 0), { f: 'rgba(36,58,78,.2)' });
    });
    // panel de mandos hundido
    const px = cx - a + 14 * k, py = yc + 12 * k, pw = 2 * a - 28 * k, ph = hc - 24 * k, my = py + ph / 2;
    tr(R(px - 1.5, py - 1.5, pw + 3, ph + 3, 10 * k), { f: lin(0, py, 0, py + ph, [[0, '#8496a6'], [1, '#ffffff']]) });
    tr(R(px, py, pw, ph, 9 * k), { f: lin(0, py, 0, py + ph, [[0, '#2b3947'], [1, '#3f5062']]), s: INK, sw: 2 });
    // nivel de burbuja
    const nx = px + 24 * k, nr = 10 * k;
    tr(E(nx, my, nr + 2.5 * k, nr + 2.5 * k), { f: ACERO_H(nx - nr - 3, nx + nr + 3), s: INK, sw: 1.6 });
    tr(E(nx, my, nr, nr), { f: rad(nx - nr * 0.3, my - nr * 0.3, 0, nr * 1.4, [[0, '#e9ffa6'], [0.6, '#a7d63e'], [1, '#5e8a16']]), s: INK, sw: 1.4 });
    tr(E(nx, my, nr * 0.5, nr * 0.5), { s: 'rgba(20,40,10,.6)', sw: 1 });
    tr(E(nx + 0.6 * k, my - 0.4 * k, nr * 0.34, nr * 0.34), { f: 'rgba(255,255,255,.85)', s: 'rgba(20,40,10,.45)', sw: 0.8 });
    // pantalla LCD retroiluminada
    const lx = cx - 94 * k, lw = 172 * k, ly = py + 5 * k, lh = ph - 10 * k;
    tr(R(lx - 3, ly - 3, lw + 6, lh + 6, 7), { f: '#0a131b' });
    tr(R(lx, ly, lw, lh, 4.5), { f: lin(0, ly, 0, ly + lh, [[0, '#cfe0c2'], [0.5, '#dcead0'], [1, '#bccdb0']]) });
    recortar(R(lx, ly, lw, lh, 4.5), () => {
        tr(R(lx, ly, lw, 4 * k, 0), { f: 'rgba(20,36,24,.22)' });
        tr(R(lx, ly, 3 * k, lh, 0), { f: 'rgba(20,36,24,.14)' });
        tr(`M${lx + lw * 0.62} ${ly}h${lw * 0.2}l${-lh * 0.7} ${lh}h${-lw * 0.2}Z`, { f: 'rgba(255,255,255,.22)' });
    });
    T(lx + 8 * k, ly + lh * 0.42, '●', { fs: 7 * k, c: '#2c4433', op: 0.7, fija: true });
    T(lx + lw - 9 * k, ly + lh * 0.76, txt, { fs: k < 0.9 ? 19 : 23, w: 700, a: 'end', c: '#16261c', fija: true });
    // teclas de membrana: tara y encendido
    const kx = cx + 90 * k, kw = 36 * k, kh = ph - 14 * k;
    tr(R(kx, my - kh / 2 + 1.5, kw, kh, 6 * k), { f: 'rgba(3,12,22,.5)' });
    tr(R(kx, my - kh / 2, kw, kh, 6 * k), { f: lin(0, my - kh / 2, 0, my + kh / 2, [[0, '#f6f9fb'], [1, '#b9c6d2']]), s: INK, sw: 1.8 });
    T(kx + kw / 2, my + 4.5 * k, 'T', { fs: 13 * k, w: 700, a: 'middle', c: '#24323f', fija: true });
    const bx = cx + 148 * k, r = 10.5 * k;
    tr(E(bx, my + 1.5, r, r), { f: 'rgba(3,12,22,.5)' });
    tr(E(bx, my, r, r), { f: rad(bx - r * 0.3, my - r * 0.4, 0, r * 1.4, [[0, '#8fd6ff'], [1, '#1f6fb0']]), s: INK, sw: 1.8 });
    tr(`M${bx} ${my - r * 0.55}V${my - r * 0.05}`, { s: '#fff', sw: 1.6 * k });
    tr(`M${bx - r * 0.36} ${my - r * 0.3}A${r * 0.46} ${r * 0.46} 0 1 0 ${bx + r * 0.36} ${my - r * 0.3}`, { s: '#fff', sw: 1.6 * k });
}
// Modelo: fondo con viñeta y aro de lupa metálico con brillo de vidrio
function fondoModelo(cx, cy, r) {
    tr(E(cx + 4, cy + 7, r + 9, r + 9), { f: rad(cx + 4, cy + 7, r * 0.8, r + 14, [[0, 'rgba(3,12,22,.7)'], [1, 'rgba(3,12,22,0)']]) });
    tr(E(cx, cy, r, r), { f: rad(cx - r * 0.15, cy - r * 0.2, r * 0.1, r * 1.1, [[0, '#213a55'], [0.6, '#14263a'], [1, '#0a1420']]) });
}
function bordeModelo(cx, cy, r) {
    const ctx = cx2();
    // sombra interior del aro sobre el vidrio
    tr(E(cx, cy, r - 4, r - 4), { s: rad(cx, cy, r - 16, r, [[0, 'rgba(3,12,22,0)'], [1, 'rgba(3,12,22,.55)']]), sw: 14 });
    // reflejo curvo del vidrio
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r - 15, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r - 15, Math.PI * 0.12, Math.PI * 0.3); ctx.stroke(); ctx.restore();
    // aro: tinta, acero y filo de color
    tr(E(cx, cy, r + 1, r + 1), { s: INK, sw: 14 });
    tr(E(cx, cy, r + 1, r + 1), { s: lin(cx - r, cy - r, cx + r, cy + r, [[0, '#f2f8fc'], [0.3, '#8fa9be'], [0.55, '#3d566b'], [0.8, '#9fb7ca'], [1, '#2f4558']]), sw: 8.5 });
    tr(E(cx, cy, r - 3.6, r - 3.6), { s: THEME.accent, sw: 1.6, op: 0.85 });
}
function rotuloModelo(cx, y, w, fs = 16) {
    if (sombra()) rect_(cx - w / 2 + 2, y + 3, w, 40, 16, { f: INK });
    rect_(cx - w / 2, y, w, 40, 16, { f: OSC() ? '#0f2c45' : THEME.pillBg, s: THEME.accent, sw: 1.8 });
    T(cx, y + 26, i18n.t('Modelo: así imaginamos las moléculas'), { fs, w: 700, a: 'middle', c: THEME.text });
}
// Miniatura de una reacción (para la lista «Elegir»): una molécula de cada sustancia
function miniReaccion(rx, w, h) {
    const k = 2, cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); ctx.scale(k, k);
    const sp = (rx.r.concat(rx.p)).map(e => Array.isArray(e) ? e[0] : e), nR = rx.r.length;
    const ex = sp.map(extension), sep = 20, flw = 26;
    const total = (s) => ex.reduce((a, e) => a + e.w * s, 0) + sep * (sp.length - 2) + flw + 16;
    let s = Math.min(24, (h - 10) / Math.max(...ex.map(e => e.h)));
    if (total(s) > w) s *= (w - sep * (sp.length - 2) - flw - 16) / (total(s) - sep * (sp.length - 2) - flw - 16);
    const antes = CTX_FUERA; CTX_FUERA = ctx;
    try {
        let x = (w - total(s)) / 2;
        sp.forEach((f, i) => {
            if (i === nR) { flecha(x + 5, h / 2, x + flw + 3, h / 2, '#9fc3e0', 2, 7); x += flw + 8; }
            else if (i > 0) { T(x + sep / 2 - 4, h / 2 + 6, '+', { fs: 16, w: 700, a: 'middle', c: '#9fc3e0', fija: true }); x += sep; }
            const e = ex[i];
            molecula(f, x + e.w * s / 2 - e.cx * s, h / 2 - e.cy * s, s);
            x += e.w * s + (i === nR - 1 ? 8 : 0);
        });
    } finally { CTX_FUERA = antes; }
    return cv;
}

// ═════════ GRÁFICA EN PAPEL ═════════
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
