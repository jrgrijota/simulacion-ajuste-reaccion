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
function sprite(e, R) {
    const key = e + '|' + (Math.round(R * 4) / 4) + '|' + (THEME.fun ? 1 : 0);
    let s = _SPR.get(key);
    if (s) return s;
    const k = 3, pad = 5, size = Math.ceil((R + pad) * 2);
    const cv = document.createElement('canvas'); cv.width = size * k; cv.height = size * k;
    const ctx = cv.getContext('2d'); ctx.scale(k, k);
    const antes = CTX_FUERA; CTX_FUERA = ctx;
    try {
        const c = R + pad - 1.5, v = EC[e] || EC.C;
        circ_(c + 1.5, c + 2.5, R, { f: INK, op: 0.45 });
        const g = ctx.createRadialGradient(c - R * 0.28, c - R * 0.36, 0, c - R * 0.28, c - R * 0.36, R * 1.5);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.22, v.c); g.addColorStop(1, v.k);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = R > 9 ? 2.4 : 1.6; ctx.strokeStyle = INK; ctx.stroke();
        if (R >= 10.5) T(c, c + R * 0.34, e, { fs: Math.round(R * (e.length > 1 ? 0.8 : 0.95)), w: 700, a: 'middle', c: v.t, fija: true });
    } finally { CTX_FUERA = antes; }
    s = { cv, size, o: R + pad - 1.5 };
    if (_SPR.size > 400) _SPR.clear();
    _SPR.set(key, s);
    return s;
}
function atomo(e, x, y, R, o = {}) {
    if (o.hueco) { forma(E(x, y, R, R), { f: (EC[e] || EC.C).c, fo: 0.12, s: o.col || (EC[e] || EC.C).c, sw: 2, dash: [4, 4], op: 0.85 }); return; }
    if (o.fantasma) { forma(E(x, y, R, R), { s: '#8fb3d1', sw: 1.4, dash: [3, 4], op: 0.55 }); return; }
    const s = sprite(e, R);
    cx2().drawImage(s.cv, x - s.o, y - s.o, s.size, s.size);
}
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
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
            const d = Math.hypot(SPECIES[f][i][1] - SPECIES[f][j][1], SPECIES[f][i][2] - SPECIES[f][j][2]);
            if (d >= 1.05) continue;
            const hue = o.huecos && (o.huecos.includes(i) || o.huecos.includes(j));
            const p = `M${a[i][1]} ${a[i][2]}L${a[j][1]} ${a[j][2]}`;
            forma(p, { s: INK, sw: s * 0.3, lc: 'round', op: enl * (hue ? 0.35 : 1) });
            forma(p, { s: '#c9d6e2', sw: s * 0.14, lc: 'round', op: enl * (hue ? 0.35 : 1) });
        }
    }
    if (o.soloEnlaces) return;
    a.slice().sort((p, q) => (p[0] === 'H') - (q[0] === 'H')).forEach(([e, x, y, i]) =>
        atomo(e, x, y, ELEMENTS[e].r * s, { hueco: o.hueco || (o.huecos && o.huecos.includes(i)) }));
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
        const libre = m ? G.w - 20 : 980;
        if (total > libre) esc = libre / total;
        const cx = m ? G.x + G.w / 2 : G.x + 510;
        let x = cx - total * esc / 2;
        if (G.estrecha && !m) x = Math.max(G.x + 14, G.x + 982 - total * esc);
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
        else T(fx, yC + ch + 23, nom, { fs: 15, c: THEME.textDim, sys: true });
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
    T(x + 32, G.y + 46, i18n.t('Los subíndices no se tocan:'), { fs: 16, w: 700, c: THEME.text });
    T(x + 32, G.y + 70, i18n.t('dicen qué sustancia es.'), { fs: 16, w: 600, c: THEME.textDim });
    T(x + 32, G.y + 96, i18n.t('Toca uno y verás por qué.'), { fs: 15, c: THEME.accent, sys: true });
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
function cajaVidrio(cx, yb, w, h, contenido) {
    const x = cx - w / 2, y = yb - h;
    rect_(x, y, w, h, 10, { f: '#0c2236', fo: 0.78 });
    recortar(R(x + 3, y + 3, w - 6, h - 6, 8), contenido);
    rect_(x, y, w, h, 10, { f: 'g:vidrio', s: INK, sw: 7 });
    rect_(x, y, w, h, 10, { s: '#d8efff', sw: 2.6, so: 0.85 });
    rect_(x + 10, y + 10, 10, h - 20, 5, { f: '#fff', op: 0.18 });
    rect_(x + 26, y + 10, 4, h - 40, 2, { f: '#fff', op: 0.12 });
}
function lectura(x, y, txt, col, fs = 22) {
    const w = ancho(txt, fs) + 34, h = fs + 18;
    if (sombra()) rect_(x - w / 2 + 2, y + 3, w, h, 10, { f: INK });
    rect_(x - w / 2, y, w, h, 10, { f: CO.headBg, s: col || CO.headEdge, sw: 2.2 });
    T(x, y + h * 0.7, txt, { fs, w: 700, a: 'middle', c: '#fff', fija: fs < 18 });
}
function dibujarBalanza(G, incl, o) {
    const m = G.movil, k = G.k, cx = G.cx, PV = G.PV, BRZ = G.BRZ;
    tarjetaE(G.x, G.y, G.w, G.h, m ? 22 : 24);
    if (THEME.foco !== 0) forma(E(cx, G.y + G.h * 0.59, G.w * 0.49, G.h * 0.48), { f: 'g:fondoFoco', bb: [cx - G.w * 0.49, G.y + G.h * 0.11, G.w * 0.98, G.h * 0.96], op: OSC() ? 1 : 0.35 });
    T(G.x + (m ? 18 : 24), G.y + (m ? 30 : 32), i18n.t('Balanza de la ecuación'), { fs: m ? 15 : 18, w: 700, c: THEME.title || THEME.text });
    if (!m) {
        const mw = 316, mx = G.x + 436 - mw / 2, my = G.y + 11;
        if (sombra()) rect_(mx + 2, my + 2, mw, 32, 16, { f: INK });
        rect_(mx, my, mw, 32, 16, { f: OSC() ? '#0f2c45' : THEME.pillBg, s: THEME.accent, sw: 1.6 });
        T(G.x + 436, my + 22, i18n.t('Modelo: así imaginamos las moléculas'), { fs: 15.5, w: 700, a: 'middle', c: THEME.text });
    } else T(G.x + 18, G.y + 68, i18n.t('Modelo: así imaginamos las moléculas'), { fs: 12, w: 600, c: THEME.textDim, sys: true });
    const dy = incl * 14 * k, yL = PV + dy, yR = PV - dy, xL = cx - BRZ, xR = cx + BRZ, pie = G.y + G.h;
    // pie y columna
    const pb = 122 * k, pt = 96 * k, ph = 34 * k;
    forma(`M${cx - pb} ${pie - 14}H${cx + pb}L${cx + pt} ${pie - 14 - ph}H${cx - pt}Z`, { f: 'g:madera', s: INK, sw: 4, lj: 'round', bb: [cx - pb, pie - 14 - ph, 2 * pb, ph] });
    forma(`M${cx - pt - 14 * k} ${pie - 14 - ph + 4}H${cx + pt + 14 * k}`, { s: '#c98a5c', sw: 2, op: 0.6 });
    rect_(cx - 16 * k, PV - 6, 32 * k, pie - 14 - ph - PV + 6, 0, { f: 'g:metalV', s: INK, sw: 3.5 });
    // brazo inferior (guía) y brazo superior (fiel)
    const g30 = 30 * k;
    forma(`M${xL} ${yL + g30}L${xR} ${yR + g30}`, { s: INK, sw: 9, lc: 'round' });
    forma(`M${xL} ${yL + g30}L${xR} ${yR + g30}`, { s: '#46627a', sw: 4, lc: 'round' });
    forma(`M${xL} ${yL}L${xR} ${yR}`, { s: INK, sw: 16, lc: 'round' });
    forma(`M${xL} ${yL}L${xR} ${yR}`, { s: '#5d7a92', sw: 10, lc: 'round' });
    forma(`M${xL + 8} ${yL - 2.5}L${xR - 8} ${yR - 2.5}`, { s: '#dbe7f1', sw: 2, op: 0.7, lc: 'round' });
    // fiel: aguja corta sobre el pivote con su escala
    const LF = 120 * k, ang = -incl * 12 * Math.PI / 180;
    forma(`M${cx - LF * Math.sin(0.42)} ${PV - LF * Math.cos(0.42)}A${LF} ${LF} 0 0 1 ${cx + LF * Math.sin(0.42)} ${PV - LF * Math.cos(0.42)}`, { s: CO.headEdge, sw: 2.5 });
    for (let i = -2; i <= 2; i++) { const a = i * 0.2, r2 = i === 0 ? LF + 16 * k : LF + 10 * k;
        forma(`M${cx + LF * Math.sin(a)} ${PV - LF * Math.cos(a)}L${cx + r2 * Math.sin(a)} ${PV - r2 * Math.cos(a)}`, { s: i === 0 ? CO.cam : CO.headEdge, sw: i === 0 ? 3.5 : 2, lc: 'round' }); }
    const tx = cx + (LF - 8) * Math.sin(ang), ty = PV - (LF - 8) * Math.cos(ang);
    forma(`M${cx} ${PV}L${tx} ${ty}`, { s: INK, sw: 7, lc: 'round' });
    forma(`M${cx} ${PV}L${tx} ${ty}`, { s: Math.abs(incl) > 0.02 ? CO.ERR : CO.cam, sw: 3.5, lc: 'round' });
    circ_(cx, PV, 13 * Math.max(k, 0.7), { f: 'g:laton', s: INK, sw: 3 });
    circ_(cx - 4 * k, PV - 4 * k, 3.5 * k, { f: '#fff', op: 0.6 });
    const pw = G.cw / 2 - 5, ph2 = 36 * Math.max(k, 0.6);
    [[xL, yL], [xR, yR]].forEach(([x, y]) => {
        rect_(x - 7, y - ph2 + 6, 14, ph2 + g30 + 2, 4, { f: 'g:metalV', s: INK, sw: 3 });
        circ_(x, y, 7, { f: 'g:laton', s: INK, sw: 2.5 });
        forma(`M${x - pw} ${y - ph2}h${2 * pw}l-14 10h${-2 * pw + 28}z`, { f: 'g:platillo', s: INK, sw: 3.5, lj: 'round', bb: [x - pw, y - ph2, 2 * pw, 10] });
    });
    cajaVidrio(xL, yL - ph2, G.cw, G.ch, () => o.izq(xL, yL - ph2 - G.ch / 2));
    cajaVidrio(xR, yR - ph2, G.cw, G.ch, () => o.der(xR, yR - ph2 - G.ch / 2));
    // lecturas encima de cada caja, con su nombre al lado
    const fsL = m ? 18 : 22, fsN = m ? 14 : 17;
    [[xL, yL, o.mI, i18n.t('Reactivos'), o.colI], [xR, yR, o.mD, i18n.t('Productos'), o.colD]].forEach(([x, y, mm, n, c]) => {
        const yt = y - ph2 - G.ch - (m ? 44 : 50);
        if (m) { T(x - G.cw / 2 + 4, yt - 6, n, { fs: fsN, w: 700, c: THEME.textDim }); lectura(x, yt, mm, c, fsL); }
        else { T(x - G.cw / 2, yt + 27, n, { fs: fsN, w: 700, c: THEME.textDim }); lectura(x + 95, yt, mm, c, fsL); }
    });
    if (o.leyenda) T(G.x + (m ? 18 : 24), pie - (m ? 10 : 16), o.leyenda, { fs: m ? 12 : 15, c: THEME.textDim, sys: true });
}

// ═════════ MATRAZ CERRADO Y BALANZA ELECTRÓNICA ═════════
// k: escala; polvo: [[color, n], …] sólidos en el fondo; gas: hay gas (velo blanco)
function matraz(cx, yb, k, o = {}) {
    const top = yb - 262 * k, nw = 34 * k;
    if (OSC()) forma(E(cx, yb - 120 * k, 210 * k, 190 * k), { f: 'g:fondoFoco', bb: [cx - 210 * k, yb - 310 * k, 420 * k, 380 * k] });
    const d = `M${cx - nw} ${top + 30 * k}V${top + 92 * k}L${cx - 128 * k} ${yb - 16 * k}Q${cx - 134 * k} ${yb} ${cx - 112 * k} ${yb}H${cx + 112 * k}Q${cx + 134 * k} ${yb} ${cx + 128 * k} ${yb - 16 * k}L${cx + nw} ${top + 92 * k}V${top + 30 * k}`;
    forma(d + 'Z', { f: '#0c2236', fo: 0.55 });
    if (o.gas) forma(d + 'Z', { f: '#ffffff', fo: 0.09 });
    if (o.polvo && o.polvo.length) recortar(d + 'Z', () => {
        let sem = 7; const rr = () => { sem = (sem * 16807) % 2147483647; return (sem - 1) / 2147483646; };
        const total = o.polvo.reduce((a, [, n]) => a + n, 0), alto = Math.min(34, 6 + total * 1.6) * k;
        forma(`M${cx - 132 * k} ${yb}Q${cx} ${yb - alto * 1.25} ${cx + 132 * k} ${yb}Z`, { f: '#2a3a4c', op: 0.9 });
        o.polvo.forEach(([col, n]) => { for (let i = 0; i < Math.min(160, n * 9); i++) {
            const t = rr() * 2 - 1, x = cx + t * 118 * k, h = alto * (1 - t * t) * 1.1, y = yb - 3 - rr() * h;
            circ_(x, y, (1.4 + rr() * 1.8) * k, { f: col, s: INK, sw: 0.8 }); } });
    });
    forma(d, { s: INK, sw: 7, lj: 'round' });
    forma(d, { s: '#d8efff', sw: 2.8, lj: 'round' });
    forma(`M${cx - nw - 6} ${top + 30 * k}H${cx + nw + 6}`, { s: INK, sw: 9, lc: 'round' });
    forma(`M${cx - nw - 6} ${top + 30 * k}H${cx + nw + 6}`, { s: '#d8efff', sw: 3, lc: 'round' });
    forma(`M${cx - nw + 12 * k} ${top + 100 * k}L${cx - 104 * k} ${yb - 30 * k}`, { s: '#fff', sw: 8 * k, op: 0.22, lc: 'round' });
    forma(`M${cx - nw + 8 * k} ${top + 40 * k}V${top + 88 * k}`, { s: '#fff', sw: 5 * k, op: 0.25, lc: 'round' });
    // tapón de goma
    forma(`M${cx - nw - 4} ${top - 6 * k}H${cx + nw + 4}L${cx + nw - 4} ${top + 44 * k}H${cx - nw + 4}Z`, { f: 'g:tapon', s: INK, sw: 3.5, lj: 'round', bb: [cx - nw - 4, top - 6 * k, 2 * nw + 8, 50 * k] });
    forma(`M${cx - nw} ${top + 4 * k}H${cx + nw}`, { s: '#d98a73', sw: 2, op: 0.6 });
}
function balanzaElectronica(cx, y, k, txt) {
    rect_(cx - 150 * k, y - 14, 300 * k, 16, 5, { f: 'g:platillo', s: INK, sw: 3.5 });
    rect_(cx - 24 * k, y + 2, 48 * k, 10, 0, { f: '#46627a', s: INK, sw: 2.5 });
    forma(`M${cx - 168 * k} ${y + 12}H${cx + 168 * k}L${cx + 178 * k} ${y + 12 + 66 * k}H${cx - 178 * k}Z`, { f: 'g:balE', s: INK, sw: 4, lj: 'round', bb: [cx - 178 * k, y + 12, 356 * k, 66 * k] });
    rect_(cx - 100 * k, y + 12 + 12 * k, 200 * k, 42 * k, 8, { f: CO.headBg, s: CO.headEdge, sw: 2.2 });
    T(cx + 84 * k, y + 12 + 43 * k, txt, { fs: k < 0.9 ? 20 : 24, w: 700, a: 'end', c: '#9dffd6', fija: true });
    circ_(cx - 140 * k, y + 12 + 33 * k, 9 * k, { f: '#46627a', s: INK, sw: 2 });
    circ_(cx + 140 * k, y + 12 + 33 * k, 9 * k, { f: '#3a9be0', s: INK, sw: 2 });
}
function fondoModelo(cx, cy, r) {
    if (sombra()) circ_(cx + 4, cy + 6, r + 5, { f: INK, op: 0.55 });
    circ_(cx, cy, r, { f: 'g:modBg' });
}
function bordeModelo(cx, cy, r) {
    circ_(cx, cy, r, { s: INK, sw: 9 });
    forma(E(cx, cy, r + 7, r + 7), { s: THEME.accent, sw: 1.6, dash: [6, 6], op: 0.7 });
}
function rotuloModelo(cx, y, w, fs = 16) {
    if (sombra()) rect_(cx - w / 2 + 2, y + 3, w, 40, 16, { f: INK });
    rect_(cx - w / 2, y, w, 40, 16, { f: OSC() ? '#0f2c45' : THEME.pillBg, s: THEME.accent, sw: 1.8 });
    T(cx, y + 26, i18n.t('Modelo: así imaginamos las moléculas'), { fs, w: 700, a: 'middle', c: THEME.text });
}

// ═════════ GRÁFICA EN PAPEL ═════════
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
