// ═══════════════════════════════════════════════════════════════════
//  ESCENA «AJUSTE DE REACCIONES» (plantilla v1.1)
//  Tres modos: Ajustar (balanza de Roberval con las cajas de reactivos y
//  productos), Proporciones (Proust) y Reactivo limitante (matraz cerrado
//  sobre una balanza electrónica y modelo de las moléculas).
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Datos químicos: js/datos.js. Dibujos del boceto: js/dibujo.js.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const S = {
    modo: 'ajustar',                 // ajustar | proust | limitante
    reac: { ajustar: 'propano', proust: 'agua', limitante: 'agua' },
    mol: false,                      // 1 dibujo = mol (masas en g)
    recuento: true,                  // recuento a la vista
    revelado: false,                 // «Comprobar» con el recuento oculto
    coefs: [],
    foco: -1,                        // ficha con el foco del teclado
    lento: false,                    // paso a paso (Ajustar)
    anim: null,                      // { p, obj } progreso de la reacción 0..3
    pista: null, pistaUsada: false,  // pista actual; si se pidió en esta reacción
    sinPista: true,
    bocadillo: null,                 // candado de un subíndice { i, de, a, nombre, t0 }
    tagAj: '', tagAjT0: 0, selloAj: null,
    // reactor
    lentoR: false, Rc: null, zoom: false, selloR: null, tagR: '', tagRT0: 0,
    log: { },                        // experimentos de Proust por reacción
    tm: 0,
};

const TEMA_PROPIO = {
    pizarra:   { linea: '#2d6996', fila1: 'rgba(18,52,86,.7)', fila2: 'rgba(24,63,99,.7)', tagNeutro: '#9fc4e0' },
    dia:       { linea: '#a9c6de', fila1: 'rgba(211,226,239,.7)', fila2: 'rgba(233,242,250,.9)', tagNeutro: '#9fc4e0' },
    marca:     { linea: '#cbd5e1', fila1: '#eef2f7', fila2: '#f8fafc', tagNeutro: '#cbd5e1' },
    contraste: { linea: '#ffff00', fila1: '#111', fila2: '#000', tagNeutro: '#ffffff' },
};
const esReactor = () => S.modo !== 'ajustar';
const lista = () => S.modo === 'ajustar' ? BALANCE_REACTIONS : S.modo === 'proust' ? PROUST_REACTIONS : LIMIT_REACTIONS;
const reaccion = () => lista().find(r => r.id === S.reac[S.modo]) || lista()[0];
const uMasa = () => S.mol ? 'g' : 'u';
const n2 = (v) => i18n.num(v, 2);
const minus = (s) => String(s).replace('-', '−');
const nombreMin = (t) => t.charAt(0).toLowerCase() + t.slice(1);

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H, antesW = CV_W;
    // móvil girado en «Ajustar»: la composición del móvil en vertical, repartida en pestañas (ecuación en dos filas)
    LAY = movil || ajustarGirado() ? retMovil() : retEscritorio();
    S._eqK = undefined;   // la ecuación vuelve a medirse (estrecha o no) en el siguiente fotograma
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H || antesW !== CV_W;
}
const ajustarGirado = () => !esReactor() && typeof esApaisadoBajo === 'function' && esApaisadoBajo();
function retEscritorio() {
    if (!esReactor()) return { W: 1330, H: 680, movil: false,
        EQ: { x: 0, y: 0, w: 1330, h: 132 },
        BAL: { x: 0, y: 148, w: 880, h: 532, cx: 440, PV: 574, BRZ: 228, cw: 372, ch: 262, k: 1.25 },
        PAN: { x: 896, y: 148, w: 434, h: 532, hC: 392 }, PASOS: { x: 896, y: 540, w: 434, h: 140 } };
    return { W: 1330, H: 680, movil: false,
        MAT: { x: 0, y: 0, w: 420, h: 540, cx: 210, yb: 318, k: 1 },
        MOD: { cx: 662, cy: 240, r: 182, yRot: 452, wRot: 372 },
        PAN: { x: 902, y: 0, w: 428, h: 540 }, TIRA: { x: 0, y: 552, w: 1330, h: 128 } };
}
function retMovil() {
    if (!esReactor()) {
        const EQ = { x: 0, y: 0, w: 370, h: 330, movil: true }, yB = EQ.h + 12;
        const BAL = { x: 0, y: yB, w: 370, h: 360, cx: 185, PV: yB + 282, BRZ: 92, cw: 172, ch: 118, k: 0.43, movil: true };
        const PAN = { x: 0, y: yB + 372, w: 370, h: 340 }, TIRA = { x: 0, y: PAN.y + PAN.h + 12, w: 370, h: 244 };
        return { W: 370, H: TIRA.y + TIRA.h + 8, movil: true, EQ, BAL, PAN, TIRA };
    }
    const MAT = { x: 0, y: 0, w: 370, h: 490, cx: 185, yb: 260, k: 0.8, movil: true };
    const MOD = { cx: 185, cy: 666, r: 150, yRot: 832, wRot: 330 };
    const PAN = { x: 0, y: 920, w: 370, h: S.modo === 'proust' ? 420 : 500 };
    const TIRA = { x: 0, y: PAN.y + PAN.h + 12, w: 370, h: S.modo === 'proust' ? 292 : 250 };
    return { W: 370, H: TIRA.y + TIRA.h + 8, movil: true, MAT, MOD, PAN, TIRA };
}
function colocarMandos() {
    if (!LAY) return;
    const m = LAY.movil, W = CV_W, H = CV_H;
    if (!esReactor()) {
        const B = LAY.BAL, T_ = LAY.TIRA, P_ = LAY.PAN;
        colocarSobreLienzo($('mandos-escala'), m ? { x: 205, y: B.y + 10, w: 150 } : { x: 628, y: B.y + 11, w: 238 }, W, H);
        ubicarBotones();
        if (m) {
            colocarSobreLienzo($('mandos-tira-ver'), { x: 16, y: T_.y + 42, w: 338 }, W, H);
            colocarSobreLienzo($('mandos-tira-pista'), { x: 16, y: T_.y + 184, w: 338 }, W, H);
        }
        colocarSobreLienzo($('btn-todo1'), m ? { x: 16, y: LAY.EQ.h - 92, w: 156 } : { x: 16, y: 41, w: 126 }, W, H);
        colocarSobreLienzo($('btn-comprobar'), m ? { x: 22, y: P_.y + P_.h - 62, w: 180 } : { x: P_.x + 22, y: P_.y + P_.hC - 66, w: 200 }, W, H);
        colocarFichas();
    } else {
        const M = LAY.MAT, P_ = LAY.PAN, T_ = LAY.TIRA;
        colocarSobreLienzo($('mandos-matraz'), m ? { x: 16, y: 384, w: 338 } : { x: 24, y: 446, w: 372 }, W, H);
        colocarSobreLienzo($('mandos-rend'), { x: P_.x + 22, y: S.yRend || (P_.y + 360), w: P_.w - 44 }, W, H);
        const gw = m ? T_.w : Math.round(T_.w * 0.56);
        colocarSobreLienzo($('btn-ampliar'), S.zoom ? (m ? { x: 370 - 52, y: 12 } : { x: 1330 - 70, y: 22 }) : { x: T_.x + gw - 44, y: T_.y + 8 }, W, H);
    }
}

// En escritorio los botones de la reacción van en la franja de mandos (una sola fila); en el móvil, sobre la tira dibujada
function ubicarBotones() {
    const m = LAY.movil, barra = $('acciones-ajuste'), ver = $('mandos-tira-ver'), pis = $('mandos-tira-pista');
    const enBarra = $('btn-ver').parentNode === barra;
    if (!m && !enBarra) barra.append($('btn-ver'), $('btn-atras'), $('btn-adelante'), $('btn-lento'), $('btn-pista'));
    else if (m && enBarra) { ver.append($('btn-ver'), $('btn-atras'), $('btn-adelante'), $('btn-lento')); pis.append($('btn-pista')); }
    ver.hidden = !m; pis.hidden = !m;
}

// ═════════ AJUSTAR: ESTADO ═════════
const especies = () => { const r = reaccion(); return r.r.concat(r.p); };
function estadoAjuste() {
    const rx = reaccion(), nR = rx.r.length, c = S.coefs;
    const R_ = atomCount(rx.r, c.slice(0, nR)), P_ = atomCount(rx.p, c.slice(nR));
    const els = elementsOf(rx.r.concat(rx.p));
    const ajustada = els.every(e => (R_[e] || 0) === (P_[e] || 0));
    let mR = 0, mP = 0, aR = 0, aP = 0;
    rx.r.forEach((f, i) => mR += c[i] * molarMass(f));
    rx.p.forEach((f, i) => mP += c[nR + i] * molarMass(f));
    els.forEach(e => { aR += R_[e] || 0; aP += P_[e] || 0; });
    const g = gcdList(c);
    return { R: R_, P: P_, els, ajustada, mR, mP, aR, aP, nR,
        molR: c.slice(0, nR).reduce((a, v) => a + v, 0), molP: c.slice(nR).reduce((a, v) => a + v, 0),
        divisor: ajustada && g > 1 ? g : 1 };
}
const contarVisible = () => S.recuento || S.revelado;
function cambiarCoef(i, v) {
    v = Math.max(1, Math.min(MAX_COEF, v));
    if (v === S.coefs[i]) return;
    S.coefs[i] = v;
    alCambiarAjuste();
}
function alCambiarAjuste() {
    S.anim = null; S.revelado = false; S.pista = null; S.bocadillo = null;
    $('btn-pista').disabled = false; $('btn-pista').title = '';
    S._lado = null;
    comprobarRetosAjuste(false);
    actualizarUI();
}
function todoAUno() { S.coefs = especies().map(() => 1); alCambiarAjuste(); }

// Pista: el elemento por el que seguir y por qué, nunca el número
function textoPista() {
    const rx = reaccion(), st = estadoAjuste(), sp = especies();
    const occ = (e, lado) => lado.filter(f => composition(f)[e]).length;
    const puro = (e) => sp.find(f => Object.keys(composition(f)).length === 1 && composition(f)[e]);
    const unb = st.els.filter(e => (st.R[e] || 0) !== (st.P[e] || 0));
    if (!unb.length) return st.divisor > 1 ? i18n.t('Ya está ajustada, pero todos los coeficientes se pueden dividir entre el mismo número: escríbelos lo más pequeños posible.') : i18n.t('Ya está ajustada. Pulsa «Ver la reacción» para ver cómo se reordenan los átomos.');
    const pen = (e) => occ(e, rx.r) + occ(e, rx.p) + (e === 'H' ? 1 : 0) + (e === 'O' ? 2 : 0) + (puro(e) ? 0.5 : 0);
    const e = unb.slice().sort((a, b) => pen(a) - pen(b))[0];
    const algunoBien = st.els.length > unb.length;
    let t;
    const n = occ(e, rx.r) + occ(e, rx.p), fp = puro(e);
    if (unb.length === 1 && fp) {
        // ¿hace falta duplicar? el elemento libre va de dos en dos
        const ladoP = rx.p.includes(fp) ? 'p' : 'r', sub = composition(fp)[e];
        const nR = rx.r.length, c = S.coefs;
        const resto = (ladoP === 'r' ? rx.r : rx.p).reduce((a, f, i) => f === fp ? a : a + (composition(f)[e] || 0) * c[(ladoP === 'r' ? 0 : nR) + i], 0);
        const otro = ladoP === 'r' ? (st.P[e] || 0) : (st.R[e] || 0);
        if (sub > 1 && (otro - resto) % sub !== 0) t = i18n.t('Te falta un número impar de {e} y el {f} los lleva de {s} en {s}: duplica todos los coeficientes y sigue.', { e, f: fU(fp), s: sub });
        else t = i18n.t('Ahora el {e}: cambia el coeficiente del {f}. Como solo lleva {e}, no descuadra nada más.', { e, f: fU(fp) });
    } else if (n === 2) t = i18n.t(algunoBien ? 'Ahora el {e}: está en una sola sustancia a cada lado. Iguala sus átomos con esos dos coeficientes.' : 'Empieza por el {e}: está en una sola sustancia a cada lado. Iguala sus átomos con esos dos coeficientes.', { e });
    else if (fp) t = i18n.t('Sigue con el {e} usando el {f}: como solo lleva {e}, no descuadra nada más.', { e, f: fU(fp) });
    else t = i18n.t('El {e} está en varias sustancias: cuenta sus átomos en cada una (subíndice por coeficiente) y cambia un coeficiente cada vez.', { e });
    if (e !== 'O' && unb.includes('O') && occ('O', rx.r) + occ('O', rx.p) > 2) t += ' ' + i18n.t('Deja el O para el final: está en {n} sustancias.', { n: occ('O', rx.r) + occ('O', rx.p) });
    return t;
}
// Lector de pantalla: título y frase, sin claves internas (anunciar lee «tag. txt»).
// Se vacía el último anuncio para que una pista repetida también se lea.
function decir(titulo, txt) { ultimoAnuncio = ''; anunciar({ tag: titulo, txt }); }
function pedirPista() {
    if (!S.recuento && !S.revelado) { S.pista = { txt: i18n.t('Con el recuento oculto no hay pistas: pulsa «Comprobar» o enciende «Recuento a la vista».'), t0: millis() }; return; }
    S.pista = { txt: textoPista(), t0: millis() };
    S.pistaUsada = true; S.sinPista = false;
    $('btn-pista').disabled = true; $('btn-pista').title = i18n.t('Cambia algo y te doy otra');
    decir(i18n.t('Pista'), S.pista.txt);
}
// Candado: la sustancia que saldría al tocar un subíndice
function tocarSubindice(i) {
    const f = especies()[i], tr = [];
    f.replace(/([A-Z][a-z]?)(\d*)/g, (m, e, n) => tr.push([e, n ? +n : 1]));
    const cand = tr.map((_, k) => tr.map(([e, n], j) => e + ((j === k ? n + 1 : n) > 1 ? (j === k ? n + 1 : n) : '')).join(''));
    const conocida = cand.find(c => OTRA_SUSTANCIA[c]);
    const a = conocida || cand[cand.length - 1];
    S.bocadillo = { i, de: f, a, nombre: conocida ? i18n.t(OTRA_SUSTANCIA[a]) : null, t0: millis() };
    decir(i18n.t('Subíndices bloqueados'), (S.bocadillo.nombre ? i18n.t('Eso ya es {n}: otra sustancia.', { n: S.bocadillo.nombre }) : i18n.t('Esa sustancia no existe.')) + ' ' + i18n.t('Para ajustar, cambia solo el coeficiente.'));
}
function comprobar() {
    S.revelado = true;
    const st = estadoAjuste(), id = reaccion().id;
    if (!S.recuento) { if (st.ajustada && st.divisor === 1) avanceReto('oculto', id, 3); else reiniciarAvance('oculto'); }
    actualizarUI();
}
function comprobarRetosAjuste() {
    const st = estadoAjuste(), rx = reaccion();
    if (!st.ajustada || st.divisor > 1) return;
    if (rx.group === 'Combustiones' && contarVisible()) avanceReto('combustiones', rx.id, 4);
    if (rx.id === 'ostwald' && S.sinPista && contarVisible()) RETOS_ESCENA.hecho('ostwald');
}

// Colocación de las moléculas en las cajas: misma escala a los dos lados
function filaCaja(sp, coefs, s, W, H) {
    const cols = [];
    let total = 0;
    for (let j = 0; j < sp.length; j++) {
        const n = coefs[j], ex = extension(sp[j]), ew = (ex.w + 0.4) * s, eh = (ex.h + 0.4) * s;
        let best = null;
        for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c); if (r * eh <= H) { best = { c, r, w: c * ew }; break; } }
        if (!best) return null;
        cols.push(Object.assign(best, { ew, eh, f: sp[j], n, j }));
        total += best.w;
    }
    total += (sp.length - 1) * 14;
    return total <= W ? { cols, total } : null;
}
function escalaCaja(sp, coefs, W, H, smax) {
    let lo = 3, hi = smax;
    if (filaCaja(sp, coefs, hi, W, H)) return hi;
    for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (filaCaja(sp, coefs, mid, W, H)) lo = mid; else hi = mid; }
    return lo;
}
function disposicionCajas() {
    const B = LAY.BAL, rx = reaccion(), nR = rx.r.length, key = rx.id + S.coefs.join(',') + B.cw;
    if (S._lado && S._lado.key === key) return S._lado;
    const W = B.cw - 30, H = B.ch - 22, smax = LAY.movil ? 22 : 40;
    const cR = S.coefs.slice(0, nR), cP = S.coefs.slice(nR);
    const s = Math.min(escalaCaja(rx.r, cR, W, H, smax), escalaCaja(rx.p, cP, W, H, smax));
    const lado = (sp, coefs, off) => {
        const F = filaCaja(sp, coefs, s, W, H), mols = [], divs = [];
        const extra = (W - F.total) / F.cols.length;
        let x = -W / 2;
        F.cols.forEach((c, k) => {
            const cw = c.w + extra, x0 = x + extra / 2;
            for (let q = 0; q < c.n; q++) {
                const row = Math.floor(q / c.c), enFila = row === c.r - 1 ? c.n - row * c.c : c.c, col = q % c.c;
                const ex = extension(c.f);
                const mx = x0 + (col - (enFila - 1) / 2) * c.ew + c.w / 2 - ex.cx * s;
                const my = (row - (c.r - 1) / 2) * c.eh - ex.cy * s;
                mols.push({ f: c.f, j: off + c.j, x: mx, y: my, k: q });
            }
            x += cw + 14;
            if (k < F.cols.length - 1) divs.push(x - 7);
        });
        return { mols, divs };
    };
    S._lado = { key, s, I: lado(rx.r, cR, 0), D: lado(rx.p, cP, nR) };
    S._lado.pares = emparejar(S._lado);
    return S._lado;
}
// Cada átomo de los reactivos va a un hueco del mismo elemento en los productos
function emparejar(L) {
    const fuentes = {}, huecos = {}, pares = [];
    L.I.mols.forEach((m, mi) => atomosDe(m.f, m.x, m.y, L.s).forEach(([e, x, y, i]) => (fuentes[e] = fuentes[e] || []).push({ mi, i, x, y })));
    L.D.mols.forEach((m, mi) => atomosDe(m.f, m.x, m.y, L.s).forEach(([e, x, y, i]) => (huecos[e] = huecos[e] || []).push({ mi, i, x, y })));
    const sobran = [], faltan = [];
    Object.keys(Object.assign({}, fuentes, huecos)).forEach(e => {
        const a = (fuentes[e] || []).slice().sort((p, q) => p.y - q.y || p.x - q.x), b = (huecos[e] || []).slice().sort((p, q) => p.y - q.y || p.x - q.x);
        for (let k = 0; k < Math.max(a.length, b.length); k++) {
            if (a[k] && b[k]) pares.push({ e, de: a[k], a: b[k], d: (pares.length % 7) * 0.035 });
            else if (a[k]) sobran.push(Object.assign({ e }, a[k]));
            else faltan.push(Object.assign({ e }, b[k]));
        }
    });
    return { lista: pares, sobran, faltan };
}

// ═════════ AJUSTAR: ANIMACIÓN DE LA REACCIÓN ═════════
// p va de 0 a 3: 0-1 se rompen los enlaces · 1-2 átomos sueltos · 2-3 se unen de otra manera
const DUR_FASE = [0.7, 0.5, 1.3];
function verReaccion() {
    if (S.lento) { avanzarPaso(1); return; }
    S.anim = { p: 0, obj: 3 };
    S.bocadillo = null; S.revelado = true;
    actualizarUI();
}
function avanzarPaso(d) {
    if (!S.anim) S.anim = { p: 0, obj: 0 };
    S.revelado = true;
    S.anim.obj = Math.max(0, Math.min(3, Math.round(S.anim.obj) + d));
    if (S.anim.obj === 0 && d < 0) S.anim.fin = true;
    actualizarUI();
}
function moverAnim(dt) {
    const A = S.anim; if (!A) return;
    if (MOV_REDUCIDO) A.p = A.obj;
    const fase = Math.min(2, Math.floor(A.p + (A.obj > A.p ? 0 : -1e-6)));
    const v = 1 / (DUR_FASE[Math.max(0, fase)] * (S.lento ? 1.25 : 1));
    if (A.p < A.obj) A.p = Math.min(A.obj, A.p + v * dt);
    else if (A.p > A.obj) A.p = Math.max(A.obj, A.p - v * dt * 1.6);
    if (A.fin && A.p <= 0) S.anim = null;
}
const pasoActual = () => S.anim ? Math.min(3, Math.ceil(S.anim.p - 1e-6)) : 0;
const suave = (t) => t * t * (3 - 2 * t);

// ═════════ AJUSTAR: DIBUJO ═════════
function dibujarAjustar() {
    const rx = reaccion(), st = estadoAjuste(), m = LAY.movil, ver = contarVisible();
    LAY.EQ.estrecha = st.ajustada && st.divisor === 1 && ver;
    const L = medirEcuacion(rx, S.coefs, LAY.EQ);
    if (S._eqK !== LAY.EQ.estrecha) { S._eqK = LAY.EQ.estrecha; colocarFichas(); }
    dibujarEcuacion(rx, S.coefs, LAY.EQ, L, { ajustada: st.ajustada && st.divisor === 1 && ver, foco: S.foco });
    // balanza
    const B = LAY.BAL, D = disposicionCajas(), A = S.anim, p = A ? A.p : 0;
    const objetivo = ver ? constrain((st.mR - st.mP) / (0.12 * Math.max(st.mR, st.mP)), -1, 1) : 0;
    S.incl = S.incl == null ? objetivo : S.incl + (objetivo - S.incl) * Math.min(1, deltaTime / 180);
    const col = !ver ? CO.headEdge : st.ajustada ? CO.cam : CO.ERR;
    const txtM = (v) => ver ? n2(v) + ' ' + uMasa() : '? ' + uMasa();
    const ion = rx.r.concat(rx.p).some(f => IONICAS.includes(f));
    const pares = D.pares;
    const partidos = new Set(), llegados = new Set();
    if (A && p > 2) pares.lista.forEach(q => { const t = tVuelo(q, p); if (t > 0) partidos.add(q.de.mi + ':' + q.de.i); if (t >= 1) llegados.add(q.a.mi + ':' + q.a.i); });
    const dibIzq = (cx, cy) => {
        D.I.divs.forEach(x => forma(`M${cx + x} ${cy - B.ch / 2 + 14}V${cy + B.ch / 2 - 14}`, { s: '#5f86a8', sw: 1.4, dash: [4, 6], op: 0.6 }));
        D.I.mols.forEach((mo, mi) => {
            if (!A || p <= 0) { molecula(mo.f, cx + mo.x, cy + mo.y, D.s); return; }
            const f1 = Math.min(1, p), sep = 1 + 0.38 * suave(f1);
            if (p >= 2) molecula(mo.f, cx + mo.x, cy + mo.y, D.s, { fantasma: true });
            if (p < 1) molecula(mo.f, cx + mo.x, cy + mo.y, D.s, { enl: 1 - suave(f1), sep, soloEnlaces: true });
            const tiembla = p > 1 && p < 2.2 ? 1.2 * Math.sin(S.tm * 14 + mi * 1.7) : 0;
            atomosDe(mo.f, cx + mo.x, cy + mo.y, D.s, 0, sep).forEach(([e, x, y, i]) => {
                if (partidos.has(mi + ':' + i)) return;
                const sobra = p > 2.4 && pares.sobran.some(q => q.mi === mi && q.i === i);
                if (sobra) forma(E(x, y, ELEMENTS[e].r * D.s + 7, ELEMENTS[e].r * D.s + 7), { s: CO.ERR, sw: 2.2, dash: [5, 4] });
                atomo(e, x + tiembla, y - tiembla * 0.6, ELEMENTS[e].r * D.s, { letra: conLetra(D.s) });
            });
        });
    };
    const dibDer = (cx, cy) => {
        D.D.divs.forEach(x => forma(`M${cx + x} ${cy - B.ch / 2 + 14}V${cy + B.ch / 2 - 14}`, { s: '#5f86a8', sw: 1.4, dash: [4, 6], op: 0.6 }));
        D.D.mols.forEach((mo, mi) => {
            if (!A || p <= 0) { molecula(mo.f, cx + mo.x, cy + mo.y, D.s); return; }
            const n = SPECIES[mo.f].length, hechos = SPECIES[mo.f].filter((_, i) => llegados.has(mi + ':' + i)).length;
            if (hechos === n && p >= 2.95) { molecula(mo.f, cx + mo.x, cy + mo.y, D.s, { enl: Math.min(1, (p - 2.95) * 20) }); return; }
            const huecos = SPECIES[mo.f].map((_, i) => i).filter(i => !llegados.has(mi + ':' + i));
            const falta = p > 2.6 && pares.faltan.some(q => q.mi === mi);
            atomosDe(mo.f, cx + mo.x, cy + mo.y, D.s).forEach(([e, x, y, i]) => {
                if (huecos.includes(i)) forma(E(x, y, ELEMENTS[e].r * D.s, ELEMENTS[e].r * D.s), { f: EC[e].c, fo: 0.1, s: falta && pares.faltan.some(q => q.mi === mi && q.i === i) ? CO.ERR : EC[e].c, sw: 2, dash: [4, 4], op: 0.85 });
                else atomo(e, x, y, ELEMENTS[e].r * D.s, { letra: conLetra(D.s) });
            });
        });
    };
    dibujarBalanza(B, S.incl, { nota: i18n.t('La balanza pesa lo que dice tu ecuación; en la realidad la masa siempre se conserva.'), izq: dibIzq, der: dibDer, mI: txtM(st.mR), mD: txtM(st.mP), colI: col, colD: col,
        leyenda: ion ? i18n.t('▭ unidad fórmula: en realidad forman una red') : null });
    // átomos en vuelo (fuera de las cajas)
    if (A && p > 2) {
        const dyI = S.incl * 14 * B.k, ph2 = 36 * Math.max(B.k, 0.6);
        const cI = [B.cx - B.BRZ, B.PV + dyI - ph2 - B.ch / 2], cD = [B.cx + B.BRZ, B.PV - dyI - ph2 - B.ch / 2];
        pares.lista.forEach((q, k) => {
            const t = tVuelo(q, p); if (t <= 0 || t >= 1) return;
            const x1 = cI[0] + q.de.x * 1.38, y1 = cI[1] + q.de.y * 1.38, x2 = cD[0] + q.a.x, y2 = cD[1] + q.a.y;
            // arco bajo, por delante de las cajas, con una estela corta que se desvanece (sin líneas de puntos)
            const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - (m ? 34 : 60) - (k % 3) * (m ? 6 : 14);
            const pos = (u) => { const tt = suave(constrain(u, 0, 1)); return [(1 - tt) ** 2 * x1 + 2 * (1 - tt) * tt * mx + tt * tt * x2, (1 - tt) ** 2 * y1 + 2 * (1 - tt) * tt * my + tt * tt * y2]; };
            const Rr = ELEMENTS[q.e].r * D.s, [bx, by] = pos(t);
            if (!MOV_REDUCIDO) [0.09, 0.06, 0.03].forEach((d, j) => { const [ex, ey] = pos(t - d); circ_(ex, ey, Rr * (0.55 + j * 0.15), { f: EC[q.e].c, op: 0.1 + j * 0.07 }); });
            if (S.lento) circ_(bx, by, Rr + 10, { f: 'g:brillo' });
            atomo(q.e, bx, by, Rr, { letra: conLetra(D.s) });
        });
    }
    dibujarPanelAjuste(st);
    if (m) dibujarTira();
    // sello del momento clave
    if (st.ajustada && st.divisor === 1 && ver) {
        if (!S.selloAj) S.selloAj = { t0: millis() };
        const tit = i18n.t('¡AJUSTADA!'), sub = i18n.t('{n} átomos antes y {n} después', { n: st.aR });
        if (m) selloPapel(56, LAY.BAL.y + LAY.BAL.h - 84, tit, sub, S.selloAj.t0, true);
        else selloPapel(1000, 24, tit, sub, S.selloAj.t0, false);
    } else S.selloAj = null;
    $('mandos-escala').classList.toggle('tapado', !!S.bocadillo);
    if (S.bocadillo) {
        const b = S.bocadillo, it = L.items.find(x => x.i === b.i);
        if (millis() - b.t0 > 6500 || !it) S.bocadillo = null;
        else bocadilloSubindice(b, it.fx + it.fw / 2, it.yC + L.chipH + (m ? 30 : 34), m);
    }
}
function tVuelo(q, p) { return constrain(((p - 2) - q.d) / (1 - 0.24), 0, 1); }

function mensajeAjuste(st) {
    const ver = contarVisible(), A = S.anim;
    if (!ver) return { k: 'oculto', tag: i18n.t('¿AJUSTADA?'), col: THEME.tagNeutro, msg: i18n.t('El recuento está oculto. Cuenta tú los átomos de cada lado y pulsa «Comprobar».') };
    if (A && A.p > 0) {
        const n = pasoActual(), D = S._lado;
        if (n <= 1) return { k: 'p1', tag: st.ajustada ? i18n.t('AJUSTADA') : i18n.t('SIN AJUSTAR'), col: st.ajustada ? CO.cam : CO.ERR, tag2: i18n.t('paso {n} de 3', { n: 1 }), msg: i18n.t('Se rompen los enlaces de los reactivos. Los átomos se separan, pero siguen ahí: no desaparece ninguno.') };
        if (n === 2) return { k: 'p2', tag: st.ajustada ? i18n.t('AJUSTADA') : i18n.t('SIN AJUSTAR'), col: st.ajustada ? CO.cam : CO.ERR, tag2: i18n.t('paso {n} de 3', { n: 2 }), msg: i18n.t('Los átomos quedan sueltos un instante: son los mismos {n} átomos que había en los reactivos.', { n: st.aR }) };
        if (st.ajustada) return { k: 'p3ok', tag: i18n.t('AJUSTADA'), col: CO.cam, tag2: i18n.t('paso {n} de 3', { n: 3 }), msg: i18n.t('Cada átomo encuentra su hueco: no sobra ni falta ninguno. Las moléculas cambian ({a} → {b}), los átomos no: por eso la masa se conserva.', { a: st.molR, b: st.molP }) };
        const cnt = (l) => { const c = {}; l.forEach(q => c[q.e] = (c[q.e] || 0) + 1); return Object.keys(c).map(e => c[e] + ' ' + e).join(', '); };
        const partes = [];
        if (D.pares.sobran.length) partes.push(i18n.t('sobran {a}', { a: cnt(D.pares.sobran) }));
        if (D.pares.faltan.length) partes.push(i18n.t('faltan {a}', { a: cnt(D.pares.faltan) }));
        return { k: 'p3no', tag: i18n.t('SIN AJUSTAR'), col: CO.ERR, tag2: i18n.t('paso {n} de 3', { n: 3 }), msg: i18n.t('No cuadra: {p}. Los átomos no se crean ni se destruyen, así que la ecuación está mal escrita.', { p: partes.join(' y ') }) };
    }
    if (st.ajustada && st.divisor > 1) return { k: 'simp', tag: i18n.t('SE PUEDE SIMPLIFICAR'), col: CO.cam, msg: i18n.t('Los átomos cuadran, pero todos los coeficientes se pueden dividir entre {n}. Se escriben los más pequeños posibles.', { n: st.divisor }) };
    if (st.ajustada) return { k: 'ok', tag: i18n.t('AJUSTADA'), col: CO.cam, tag2: nombreMin(i18n.t(reaccion().name)), msg: i18n.t('{n} átomos a cada lado: no sobra ni falta ninguno. Las moléculas cambian ({a} → {b}), los átomos no: por eso la masa se conserva.', { n: st.aR, a: st.molR, b: st.molP }) };
    const e = st.els.find(x => (st.R[x] || 0) !== (st.P[x] || 0)), a = st.R[e] || 0, b = st.P[e] || 0;
    const frase = a > b ? i18n.t('Hay {a} {e} en los reactivos y solo {b} en los productos.', { a, b, e }) : i18n.t('Hay {a} {e} en los reactivos y {b} en los productos.', { a, b, e });
    return { k: 'no-' + e + a + b, tag: i18n.t('SIN AJUSTAR'), col: CO.ERR, tag2: nombreMin(i18n.t(reaccion().name)), msg: frase + ' ' + i18n.t('Cambia los coeficientes hasta que cada elemento tenga los mismos átomos.') };
}
function dibujarPanelAjuste(st) {
    const P0 = LAY.PAN, m = LAY.movil, e = mensajeAjuste(st), ver = contarVisible(), P_ = m ? P0 : Object.assign({}, P0, { h: P0.hC });
    const kAn = e.k.split('-')[0];
    if (kAn !== S.tagAj) { S.tagAj = kAn; S.tagAjT0 = millis(); decir(e.tag, e.msg); }
    tarjetaE(P0.x, P0.y, P0.w, P0.h, m ? 22 : 24, THEME.panelBg);
    if (!m) dibujarTira();
    const px = P_.x + 22, xr = P_.x + P_.w - 22, an = P_.w - 44;
    const tw = tagPanel(px, P_.y + 16, e.tag, e.col, S.tagAjT0, m ? 15.5 : 17);
    if (e.tag2) { const t2 = partir(e.tag2, an - tw - 14, { fs: 15, w: 600, sys: true })[0]; T(xr, P_.y + 40, t2, { fs: 15, w: 600, c: THEME.textDim, a: 'end', sys: true }); }
    const fsM = m ? 16 : 18, lead = m ? 22 : 25;
    let lin, colM = THEME.text;
    if (S.pista) { lin = partir('💡 ' + S.pista.txt, an, { fs: fsM, w: 500 }); colM = OSC() ? CO.cam : '#7a5400'; }
    else lin = partir(e.msg, an, { fs: fsM, w: 500 });
    lin = lin.slice(0, 4);
    lin.forEach((t, i) => T(px, P_.y + (m ? 82 : 86) + i * lead, t, { fs: fsM, w: 500, c: colM }));
    let y = P_.y + (m ? 82 : 86) + Math.max(3, lin.length) * lead - 4;
    forma(`M${px} ${y}H${xr}`, { s: THEME.linea, sw: 1.4 });
    // recuento de átomos: barras a cada lado de un eje
    y += 26;
    const cx = P_.x + P_.w / 2 + (m ? 12 : 20);
    T(px, y, i18n.t('Átomos'), { fs: 15, w: 700, c: THEME.textDim });
    T(cx - 12, y, i18n.t('reactivos'), { fs: 15, w: 600, c: THEME.textDim, a: 'end', sys: true });
    T(cx + 12, y, i18n.t('productos'), { fs: 15, w: 600, c: THEME.textDim, sys: true });
    y += 10;
    const pie = P_.y + P_.h - (m ? 18 : 20), alto = pie - (m ? 46 : 30) - y, n = st.els.length, fila = Math.min(44, alto / n);
    const mx0 = Math.max(...st.els.map(x => Math.max(st.R[x] || 0, st.P[x] || 0))), max = m ? 64 : 98, esc = Math.min(14, max / mx0);
    const y0 = y;
    st.els.forEach(el => {
        const a = st.R[el] || 0, b = st.P[el] || 0, ok = a === b, c = ok ? CO.OK : CO.ERR, yc = y + fila / 2;
        atomo(el, px + 14, yc, m ? 12 : 14, { letra: true });
        T(px + (m ? 34 : 38), yc + 7, el, { fs: 19, w: 700, c: THEME.text });
        if (ver) {
            const wa = Math.min(max, a * esc), wb = Math.min(max, b * esc), hb = Math.min(22, fila - 12);
            rect_(cx - 6 - wa, yc - hb / 2, wa, hb, 6, { f: EC[el].c, s: INK, sw: 2 });
            rect_(cx + 6, yc - hb / 2, wb, hb, 6, { f: EC[el].c, s: INK, sw: 2 });
            T(cx - 12 - wa, yc + 7, String(a), { fs: 19, w: 700, a: 'end', c: THEME.text });
            T(cx + 12 + wb, yc + 7, String(b), { fs: 19, w: 700, c: THEME.text });
            circ_(xr - 14, yc, 14, { f: ok ? (OSC() ? '#0f3b31' : '#d9f7ea') : (OSC() ? '#3e2414' : '#ffe6d6'), s: OSC() ? c : (ok ? '#0a6b4c' : '#a3450b'), sw: 2.2 });
            T(xr - 14, yc + 6.5, ok ? '✓' : '≠', { fs: 17, w: 700, a: 'middle', c: OSC() ? c : (ok ? '#0a6b4c' : '#a3450b'), fija: true });
        } else {
            T(cx - 12, yc + 7, '?', { fs: 19, w: 700, a: 'end', c: THEME.textDim });
            T(cx + 12, yc + 7, '?', { fs: 19, w: 700, c: THEME.textDim });
        }
        y += fila;
    });
    forma(`M${cx} ${y0 + 4}V${y - 6}`, { s: CO.headEdge, sw: 2, dash: [3, 4] });
    if (!ver) return;
    const pieTxt = st.ajustada ? i18n.t('Masa: {a} → {b} (ley de Lavoisier)', { a: n2(st.mR) + ' ' + uMasa(), b: n2(st.mP) + ' ' + uMasa() })
        : i18n.t('Moléculas: {a} → {b} · átomos: {c} → {d}', { a: st.molR, b: st.molP, c: st.aR, d: st.aP });
    const lp = partir(pieTxt, an, { fs: m ? 14 : 16, w: 600, sys: true }).slice(0, 2);
    lp.forEach((t, i) => T(px, pie - (lp.length - 1 - i) * 19, t, { fs: m ? 14 : 16, w: 600, c: THEME.textDim, sys: true }));
}
function dibujarTira() {
    const m = LAY.movil, G = m ? LAY.TIRA : LAY.PASOS;
    if (m) tarjetaE(G.x, G.y, G.w, G.h, 22);
    else forma(`M${G.x + 22} ${G.y}H${G.x + G.w - 22}`, { s: THEME.linea, sw: 1.4 });
    T(G.x + (m ? 18 : 22), G.y + (m ? 28 : 30), i18n.t('La reacción, paso a paso'), { fs: m ? 16 : 17, w: 700, c: THEME.title || THEME.text });
    const p = S.anim ? S.anim.p : null;
    const pasos = [[i18n.t('Se rompen'), i18n.t('los enlaces')], [i18n.t('Los átomos'), i18n.t('quedan sueltos')], [i18n.t('Se unen de'), i18n.t('otra manera')]];
    const x0 = m ? G.x + 62 : G.x + 74, dx = m ? 123 : (G.w - 148) / 2, yS = m ? G.y + 114 : G.y + 66, fs = m ? 13 : 15;
    forma(`M${x0} ${yS}H${x0 + 2 * dx}`, { s: THEME.border, sw: 4, lc: 'round' });
    if (p) forma(`M${x0} ${yS}H${x0 + Math.min(2, Math.max(0, p - 1)) * dx}`, { s: CO.cam, sw: 4, lc: 'round' });
    pasos.forEach(([a, b], i) => {
        const x = x0 + i * dx, act = p != null && p > i, cur = p != null && Math.ceil(p - 1e-6) === i + 1;
        if (cur) circ_(x, yS, 27, { f: 'g:brillo' });
        circ_(x, yS, cur ? 19 : 16, { f: act ? CO.cam : THEME.hundido, s: act ? INK : THEME.border, sw: 2.5 });
        T(x, yS + 6, String(i + 1), { fs: 17, w: 700, a: 'middle', c: act ? INK : THEME.textDim, fija: true });
        T(x, yS + (m ? 36 : 40), a, { fs, w: 700, a: 'middle', c: act ? THEME.text : THEME.textDim });
        T(x, yS + (m ? 52 : 59), b, { fs, w: 600, a: 'middle', c: act ? THEME.text : THEME.textDim });
    });
}

// ═════════ REACTOR (PROUST Y LIMITANTE) ═════════
// Las moléculas del modelo se guardan en unidades del radio del círculo (r = 1).
function nuevoReactor() {
    const rx = reaccion(), sl = [$('sl-r1'), $('sl-r2')];
    const n0 = rx.r.map(([, nu], i) => +sl[i].value * nu);
    S.Rc = { n0, inic: 0, hechos: 0, estado: 'quieto', t: 0, vuelos: [], parts: [], rend: S.modo === 'limitante' ? +$('sl-rend').value : 100, apuntado: false };
    S.selloR = null;
    sembrar();
}
function escalaModelo() {
    const rx = reaccion(), Rc = S.Rc;
    const atomos = rx.r.reduce((a, [f], i) => a + Rc.n0[i] * SPECIES[f].length, 0);
    return constrain(1 / Math.sqrt(atomos * 1.5 + 4), 0.05, 0.19);
}
function sembrar() {
    const rx = reaccion(), Rc = S.Rc, s = escalaModelo();
    Rc.s = s;
    let sem = 3 + Rc.n0[0] * 7 + Rc.n0[1] * 13;
    const rr = () => { sem = (sem * 16807) % 2147483647; return (sem - 1) / 2147483646; };
    const parts = [];
    rx.r.forEach(([f], i) => { for (let k = 0; k < Rc.n0[i]; k++) parts.push({ f, x: 0, y: 0, vx: (rr() - 0.5) * 0.004, vy: (rr() - 0.5) * 0.004, rot: rr() * 6.28, vr: (rr() - 0.5) * 0.02, sol: SOLIDOS.includes(f) }); });
    // gases repartidos en una rejilla con algo de desorden
    const gases = parts.filter(q => !q.sol), n = gases.length, cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.1)));
    const orden = gases.map((q, i) => [q, rr()]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
    orden.forEach((q, i) => { const c = i % cols, r = Math.floor(i / cols), rows = Math.ceil(n / cols);
        q.x = ((c + 0.5) / cols - 0.5) * 1.25 + (rr() - 0.5) * 0.08; q.y = ((r + 0.5) / rows - 0.5) * 1.25 + (rr() - 0.5) * 0.08; });
    Rc.parts = parts;
    apilarSolidos();
}
// Los sólidos quedan juntos en el fondo del círculo
function apilarSolidos() {
    const Rc = S.Rc, s = Rc.s, sol = Rc.parts.filter(q => q.sol);
    if (!sol.length) return;
    const dx = 2.3 * s * 1.15, dy = 1.4 * s * 1.15;
    let fila = 0, i = 0;
    while (i < sol.length && fila < 20) {
        const y = 0.88 - 1.2 * s - fila * dy, half = Math.sqrt(Math.max(0, 0.86 * 0.86 - y * y)) - 1.2 * s;
        const n = Math.max(1, Math.floor(2 * half / dx) + 1);
        for (let k = 0; k < n && i < sol.length; k++, i++) { const q = sol[i]; q.tx = (k - (n - 1) / 2) * dx + (fila % 2 ? dx / 4 : 0); q.ty = y; q.rot = 0; q.vr = 0; if (q.x === 0 && q.y === 0) { q.x = q.tx; q.y = q.ty; } }
        fila++;
    }
}
function extentMax() { const rx = reaccion(), Rc = S.Rc; return Math.min(...rx.r.map(([, nu], i) => Math.floor(Rc.n0[i] / nu))); }
function extentObj() { const e = extentMax(); return S.modo === 'limitante' ? Math.round(e * S.Rc.rend / 100) : e; }
function limitante() { const rx = reaccion(), q = rx.r.map(([, nu], i) => S.Rc.n0[i] / nu); return q[0] === q[1] ? 2 : q[0] < q[1] ? 0 : 1; }
function cantidades() {
    const rx = reaccion(), Rc = S.Rc;
    return rx.r.map(([, nu], i) => Rc.n0[i] - nu * Rc.inic).concat(rx.p.map(([, nu]) => nu * Rc.hechos));
}
function reaccionar() {
    const Rc = S.Rc;
    if (Rc.estado === 'hecho') { nuevoReactor(); }
    const R2 = S.Rc;
    if (extentObj() === 0) { R2.estado = 'hecho'; alTerminar(); actualizarUI(); return; }
    if (S.lentoR) { if (R2.inic < extentObj()) { R2.estado = 'paso'; empezarGrupo(); } }
    else R2.estado = 'marcha';
    R2.t = 0;
    actualizarUI();
}
function empezarGrupo() {
    const rx = reaccion(), Rc = S.Rc, s = Rc.s;
    const libres = (f) => Rc.parts.filter(q => q.f === f && !q.ocup);
    const sem = libres(rx.r[0][0]); if (!sem.length) return false;
    const base = sem[Math.floor((Rc.inic * 7919) % sem.length)], elegidos = [];
    for (const [f, nu] of rx.r) {
        const cand = libres(f).filter(q => !elegidos.includes(q)).sort((a, b) => Math.hypot(a.x - base.x, a.y - base.y) - Math.hypot(b.x - base.x, b.y - base.y));
        if (cand.length < nu) return false;
        elegidos.push(...cand.slice(0, nu));
    }
    let cx = 0, cy = 0; elegidos.forEach(q => { cx += q.x; cy += q.y; }); cx /= elegidos.length; cy /= elegidos.length;
    const prods = []; rx.p.forEach(([f, nu]) => { for (let k = 0; k < nu; k++) prods.push(f); });
    const maxR = Math.max(...prods.map(f => extension(f).r)), ring = prods.length > 1 ? maxR * s * 1.5 / Math.sin(Math.PI / prods.length) : 0;
    const lim = 0.92 - (maxR + 0.3) * s - ring, d = Math.hypot(cx, cy);
    if (d > lim) { cx *= lim / d; cy *= lim / d; }
    const a0 = (Rc.inic * 2.4) % 6.28;
    const destinos = prods.map((f, k) => ({ f, x: cx + Math.cos(a0 + k * 6.283 / prods.length) * ring, y: cy + Math.sin(a0 + k * 6.283 / prods.length) * ring, rot: a0 + k, sol: SOLIDOS.includes(f) }));
    const fuentes = []; elegidos.forEach(q => atomosDe(q.f, q.x, q.y, s, q.rot).forEach(a => fuentes.push(a)));
    const dest = []; destinos.forEach(pq => atomosDe(pq.f, pq.x, pq.y, s, pq.rot).forEach(a => dest.push(a)));
    const usados = new Set(), pares = dest.map(([e, x, y]) => { const k = fuentes.findIndex((f, j) => f[0] === e && !usados.has(j)); usados.add(k); return { e, x1: fuentes[k][1], y1: fuentes[k][2], x2: x, y2: y }; });
    Rc.parts = Rc.parts.filter(q => !elegidos.includes(q));
    Rc.vuelos.push({ pares, destinos, t: 0, dur: S.lentoR ? 1.5 : 0.75 });
    Rc.inic++;
    return true;
}
function moverReactor(dt) {
    const Rc = S.Rc; if (!Rc) return;
    const s = Rc.s, quieto = MOV_REDUCIDO;
    // gases: deriva suave dentro del círculo
    Rc.parts.forEach(q => {
        if (q.sol) { if (q.tx != null) { q.x += (q.tx - q.x) * Math.min(1, dt * 4); q.y += (q.ty - q.y) * Math.min(1, dt * 4); } return; }
        if (quieto) return;
        q.vx += (Math.random() - 0.5) * 0.0009; q.vy += (Math.random() - 0.5) * 0.0009;
        const v = Math.hypot(q.vx, q.vy), vmax = 0.0045; if (v > vmax) { q.vx *= vmax / v; q.vy *= vmax / v; }
        q.x += q.vx * dt * 60; q.y += q.vy * dt * 60; q.rot += q.vr * dt * 60;
        const lim = 0.94 - extension(q.f).r * s, d = Math.hypot(q.x, q.y);
        if (d > lim) { const nx = q.x / d, ny = q.y / d, pv = q.vx * nx + q.vy * ny; q.x = nx * lim; q.y = ny * lim; if (pv > 0) { q.vx -= 2 * pv * nx; q.vy -= 2 * pv * ny; } }
    });
    const g = Rc.parts.filter(q => !q.sol);
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
        const a = g[i], b = g[j], dx = b.x - a.x, dy = b.y - a.y, min = (extension(a.f).r + extension(b.f).r) * s * 0.92, d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), k = (min - d) * 0.08 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
    }
    // reacciones en marcha
    if (Rc.estado === 'marcha') {
        Rc.t -= dt;
        if (Rc.inic < extentObj() && Rc.t <= 0) { if (empezarGrupo()) Rc.t = 0.2; else Rc.t = 0.1; }
    }
    Rc.vuelos.forEach(v => { v.t += dt / v.dur; });
    const fin = Rc.vuelos.filter(v => v.t >= 1);
    fin.forEach(v => { v.destinos.forEach(pq => Rc.parts.push({ f: pq.f, x: pq.x, y: pq.y, vx: (Math.random() - 0.5) * 0.003, vy: (Math.random() - 0.5) * 0.003, rot: pq.rot, vr: (Math.random() - 0.5) * 0.02, sol: pq.sol })); Rc.hechos++; });
    if (fin.length) { Rc.vuelos = Rc.vuelos.filter(v => v.t < 1); apilarSolidos(); }
    if ((Rc.estado === 'marcha' || Rc.estado === 'paso' || Rc.estado === 'espera') && !Rc.vuelos.length) {
        if (Rc.hechos >= extentObj() && Rc.inic >= extentObj()) { Rc.estado = 'hecho'; alTerminar(); actualizarUI(); }
        else if (Rc.estado === 'paso') { Rc.estado = 'espera'; actualizarUI(); }
    }
}
function alTerminar() {
    const rx = reaccion(), Rc = S.Rc;
    if (Rc.apuntado) return;
    Rc.apuntado = true;
    const L = limitante(), r100 = S.modo !== 'limitante' || Rc.rend === 100;
    if (S.modo === 'limitante') {
        S.selloR = r100 ? { t0: millis() } : null;
        if (L === 2 && r100) avanceReto('sinsobras', rx.id, 3);
    }
    if (S.modo === 'proust') {
        const a = cantidades(), [fp] = rx.p[0], nP = a[rx.r.length], comp = composition(fp);
        const e = { n0: Rc.n0.slice(), mX: nP * comp[rx.x] * ELEMENTS[rx.x].mass, mY: nP * comp[rx.y] * ELEMENTS[rx.y].mass, mP: nP * molarMass(fp), sobra: a.slice(0, rx.r.length) };
        const log = S.log[rx.id] = S.log[rx.id] || [];
        log.push(e); if (log.length > 8) log.shift();
        const distintos = new Set(log.map(x => x.n0.join('-'))).size;
        if (distintos >= 2) S.selloR = { t0: millis(), dist: distintos };
        const clave = rx.id + ':' + Rc.n0.join('-');
        const d = RETOS_ESCENA.datos;
        if (!d.hechos.proust) { d.prog = d.prog || {}; if ((d.prog.proust || []).some(k => !k.startsWith(rx.id + ':'))) d.prog.proust = []; }
        avanceReto('proust', clave, 4);
    }
    { const mr = mensajeReactor(); decir(mr.tag, mr.msg); }
}

function mensajeReactor() {
    const rx = reaccion(), Rc = S.Rc, [A, B] = rx.r.map(([f]) => fU(f)), [nuA, nuB] = rx.r.map(([, nu]) => nu);
    const ecu = ecuacionTexto(rx);
    if (S.modo === 'proust') {
        const [fp] = rx.p[0], comp = composition(fp), ratio = comp[rx.y] * ELEMENTS[rx.y].mass / (comp[rx.x] * ELEMENTS[rx.x].mass);
        const log = S.log[rx.id] || [], ult = log[log.length - 1];
        if (Rc.estado !== 'hecho' || !ult) return { k: 'pq', tag: i18n.t('LEY DE PROUST'), col: CO.cyan, msg: i18n.t('El {p} se forma siempre con la misma proporción en masa. Cambia las cantidades, pulsa «Reaccionar» y compara los experimentos.', { p: fU(fp) }) };
        const sob = ult.sobra.map((n, i) => n > 0 ? n + ' ' + fU(rx.r[i][0]) : '').filter(Boolean).join(' y ');
        return { k: 'ph' + log.length, tag: i18n.t('LEY DE PROUST'), col: CO.cyan, msg: i18n.t('Se han combinado {a} de {x} con {b} de {y}: {y}/{x} = {r}, como siempre.', { a: n2(ult.mX) + ' ' + uMasa(), b: n2(ult.mY) + ' ' + uMasa(), x: rx.x, y: rx.y, r: n2(ratio) }) + ' ' + (sob ? i18n.t('Sobra {s}: no reacciona y no cambia la proporción.', { s: sob }) : i18n.t('No sobra nada.')) };
    }
    const por = nuB === 1 ? i18n.t('Por cada {b} hacen falta {a}.', { a: nuA + ' ' + A, b: B })
        : nuA === 1 ? i18n.t('Por cada {b} hacen falta {a}.', { a: nuB + ' ' + B, b: A })
        : i18n.t('La ecuación pide {a} por cada {b}.', { a: nuA + ' ' + A, b: nuB + ' ' + B });
    if (Rc.estado === 'quieto') return { k: 'lq', tag: i18n.t('ANTES DE REACCIONAR'), col: CO.cyan, msg: i18n.t('Hay {a} y {b}.', { a: Rc.n0[0] + ' ' + A, b: Rc.n0[1] + ' ' + B }) + ' ' + por + ' ' + i18n.t('¿Cuál se acabará antes? Pulsa «Reaccionar».') };
    if (Rc.estado !== 'hecho') return { k: 'lm', tag: i18n.t('REACCIONANDO'), col: CO.cyan, msg: i18n.t('Cada vez reaccionan {e}: los átomos se separan y se unen de otra manera.', { e: ecu.r }) };
    const L = limitante(), ext = extentObj(), am = cantidades();
    if (Rc.rend < 100) return { k: 'lr', tag: i18n.t('RENDIMIENTO {r} %', { r: Rc.rend }), col: CO.cam, msg: i18n.t('Solo se forma esa parte del producto teórico. El resto de los reactivos queda sin reaccionar en el matraz, y la masa total no cambia.') };
    if (L === 2) return { k: 'l2', tag: i18n.t('NO SOBRA NADA'), col: CO.OK, msg: por + ' ' + i18n.t('Con {a} y {b} están en la proporción justa: se gastan los dos a la vez.', { a: Rc.n0[0] + ' ' + A, b: Rc.n0[1] + ' ' + B }) };
    const fL = L === 0 ? A : B, fO = L === 0 ? B : A, nL = Rc.n0[L], usado = rx.r[1 - L][1] * ext, sobra = am[1 - L];
    return { k: 'l' + L, tag: i18n.t('REACTIVO LIMITANTE: {f}', { f: fL }), col: CO.cam,
        msg: por + ' ' + i18n.t('Con {n} solo reaccionan {u}: el {f} se acaba antes y decide cuánto producto se forma.', { n: nL + ' ' + fL, u: usado + ' ' + fO, f: fL }) + ' ' + i18n.t(sobra === 1 ? 'Sobra {s}.' : 'Sobran {s}.', { s: sobra + ' ' + fO }) };
}
function ecuacionTexto(rx) {
    const t = (l) => l.map(([f, nu]) => (nu > 1 ? nu + ' ' : '') + fU(f)).join(' + ');
    return { r: t(rx.r), p: t(rx.p), todo: t(rx.r) + ' → ' + t(rx.p) };
}

function dibujarReactor() {
    const rx = reaccion(), Rc = S.Rc, m = LAY.movil, M = LAY.MAT, MO = LAY.MOD;
    const am = cantidades(), sp = rx.r.concat(rx.p).map(e => e[0]);
    // matraz cerrado sobre la balanza electrónica
    tarjetaE(M.x, M.y, M.w, M.h, m ? 22 : 24);
    T(M.x + (m ? 18 : 24), M.y + (m ? 30 : 34), i18n.t('Matraz cerrado'), { fs: m ? 16 : 18, w: 700, c: THEME.title || THEME.text });
    T(M.x + M.w - (m ? 18 : 24), M.y + (m ? 30 : 34), i18n.t('nada entra ni sale'), { fs: 15, c: THEME.textDim, a: 'end', sys: true });
    const gas = sp.some((f, i) => !SOLIDOS.includes(f) && am[i] > 0), polvo = [];
    sp.forEach((f, i) => { if (SOLIDOS.includes(f) && am[i] > 0) polvo.push([colorPolvo(f), am[i]]); });
    Rc.vuelos.forEach(v => v.destinos.forEach(d => { if (d.sol) polvo.push([colorPolvo(d.f), 0.5]); }));
    matraz(M.cx, M.yb, M.k, { gas, polvo });
    const total = rx.r.reduce((a, [f], i) => a + Rc.n0[i] * molarMass(f), 0);
    balanzaElectronica(M.cx, M.yb + 14, M.k, n2(total) + ' ' + uMasa());
    // lupa hacia el modelo
    const lx = M.cx + 46 * M.k, ly = M.yb - 84 * M.k, lr = 34 * M.k;
    if (!m) {
        const a1 = Math.atan2(MO.cy - ly, MO.cx - lx), R2 = MO.r + 4, q = (r, a, x0, y0) => `${x0 + r * Math.cos(a)} ${y0 + r * Math.sin(a)}`;
        tr(`M${q(lr, a1 - 1.45, lx, ly)}L${q(R2, a1 - 1.5, MO.cx, MO.cy)}L${q(R2, a1 + 1.5, MO.cx, MO.cy)}L${q(lr, a1 + 1.45, lx, ly)}Z`,
            { f: lin(lx, ly, MO.cx - MO.r, MO.cy, [[0, 'rgba(0,200,255,.2)'], [1, 'rgba(0,200,255,.03)']]) });
    }
    tr(E(lx, ly, lr, lr), { f: 'rgba(0,200,255,.1)', s: INK, sw: 5.5 });
    tr(E(lx, ly, lr, lr), { s: THEME.accent, sw: 2.6 });
    tr(`M${lx - lr * 0.62} ${ly - lr * 0.3}A${lr * 0.7} ${lr * 0.7} 0 0 1 ${lx - lr * 0.2} ${ly - lr * 0.66}`, { s: 'rgba(255,255,255,.6)', sw: 2.2 });
    const ley = gas ? i18n.t('velo blanco = gas: en realidad es invisible') : i18n.t('los sólidos quedan en el fondo, en polvo');
    { const lx0 = M.x + (m ? 18 : 24), ly0 = m ? 370 : 434;
      if (gas) tr(R(lx0, ly0 - 12, 14, 14, 3.5), { f: 'rgba(255,255,255,.3)', s: THEME.textDim, sw: 1.3 });
      else { tr(R(lx0, ly0 - 12, 14, 14, 3.5), { f: '#2a3a4c', s: THEME.textDim, sw: 1.3 }); [[4, -4], [9, -7], [8, -2]].forEach(([a, b]) => tr(E(lx0 + a, ly0 + b, 1.6, 1.6), { f: '#d0d6de' })); }
      T(lx0 + 21, ly0, ley, { fs: m ? 12.5 : 15, c: THEME.textDim, sys: true }); }
    // modelo
    const r = MO.r, s = Rc.s * r;
    fondoModelo(MO.cx, MO.cy, r);
    recortar(E(MO.cx, MO.cy, r - 3, r - 3), () => {
        const hecho = Rc.estado === 'hecho';
        Rc.parts.forEach(q => {
            const x = MO.cx + q.x * r, y = MO.cy + q.y * r;
            const sobra = hecho && rx.r.some(([f]) => f === q.f);
            if (sobra) forma(E(x, y, extension(q.f).r * s + 8, extension(q.f).r * s + 8), { s: CO.ERR, sw: 2, dash: [5, 5], op: 0.85 });
            molecula(q.f, x, y, s, { rot: q.rot });
        });
        Rc.vuelos.forEach(v => {
            const t = suave(Math.min(1, v.t));
            v.pares.forEach(pq => {
                const x1 = MO.cx + pq.x1 * r, y1 = MO.cy + pq.y1 * r, x2 = MO.cx + pq.x2 * r, y2 = MO.cy + pq.y2 * r;
                const sep = Math.sin(Math.PI * t) * 0.18, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t - sep * r * 0.25;
                if (S.lentoR) circ_(x, y, ELEMENTS[pq.e].r * s + 8, { f: 'g:brillo' });
                atomo(pq.e, x, y, ELEMENTS[pq.e].r * s, { letra: conLetra(s) });
            });
        });
    });
    bordeModelo(MO.cx, MO.cy, r);
    rotuloModelo(MO.cx, MO.yRot, MO.wRot, m ? 14 : 16);
    const ion = sp.some(f => IONICAS.includes(f)), sobra = Rc.estado === 'hecho' && am.slice(0, rx.r.length).some(n => n > 0);
    const nota = sobra ? i18n.t('sobra: no tiene con quién reaccionar') : ion ? i18n.t('unidad fórmula: en realidad forman una red') : '';
    if (nota) {
        const fsN = m ? 12.5 : 15, wN = anchoT(nota, { fs: fsN, sys: true }) + (sobra ? 26 : 0), x0 = MO.cx - wN / 2;
        if (sobra) tr(E(x0 + 8, MO.yRot + 59, 8, 8), { s: CO.ERR, sw: 2, dash: [4, 3.4] });
        T(x0 + (sobra ? 26 : 0), MO.yRot + 64, nota, { fs: fsN, c: THEME.textDim, sys: true });
    }
    if (S.modo === 'limitante') { dibujarPanelLimitante(am); dibujarTiraAntesDespues(am); }
    else { dibujarPanelProust(); dibujarTiraProust(); }
    // sello
    if (S.selloR) {
        let tit, sub;
        if (S.modo === 'limitante') {
            const L = limitante(), [A, B] = rx.r.map(([f]) => fU(f));
            if (L === 2) { tit = i18n.t('¡NO SOBRA NADA!'); sub = i18n.t('proporción justa: {e}', { e: ecuacionTexto(rx).r }); }
            else { const fL = L === 0 ? A : B, fO = L === 0 ? B : A, nL = Rc.n0[L], nO = Rc.n0[1 - L];
                tit = i18n.t('¡SE AGOTÓ EL {f}!', { f: fL }); sub = nL > nO ? i18n.t('y eso que había más {a} que {b}', { a: fL, b: fO }) : nL === nO ? i18n.t('y eso que había lo mismo de los dos') : i18n.t('es el reactivo limitante'); }
        } else {
            if (millis() - S.selloR.t0 > 5000) { S.selloR = null; if (S.zoom) dibujarGraficaAmpliada(); return; }
            const [fp] = rx.p[0], comp = composition(fp), ratio = comp[rx.y] * ELEMENTS[rx.y].mass / (comp[rx.x] * ELEMENTS[rx.x].mass);
            tit = i18n.t('¡SIEMPRE {r}!', { r: n2(ratio) }); sub = i18n.t('{n} experimentos, una sola recta', { n: S.selloR.dist });
        }
        if (m) selloPapel(52, MO.cy - MO.r + 2, tit, sub, S.selloR.t0, true);
        else selloPapel(520, 8, tit, sub, S.selloR.t0, false);
    }
    if (S.zoom && S.modo === 'proust') dibujarGraficaAmpliada();
}
function colorPolvo(f) { return { Fe: '#8e98a3', S: '#f2d22b', Mg: '#c9d3dc', C: '#3a3f46', Na: '#d9dde3', Al: '#c7cfd8', FeS: '#4a4a4a', MgO: '#f4f6f8', CaO: '#f1f1ea', NaCl: '#ffffff', Fe2O3: '#a5452b', Al2O3: '#f4f6f8' }[f] || '#d0d6de'; }

function panelReactorCabecera(e, P_) {
    const m = LAY.movil, kAn = e.k;
    if (kAn !== S.tagR) { S.tagR = kAn; S.tagRT0 = millis(); }
    tarjetaE(P_.x, P_.y, P_.w, P_.h, m ? 22 : 24, THEME.panelBg);
    const px = P_.x + 22, an = P_.w - 44;
    const tw = tagPanel(px, P_.y + 16, e.tag, e.col, S.tagRT0, m ? 15.5 : 17);
    if (e.tag2 && tw + ancho(e.tag2, 15, 600, true) + 20 < an) T(P_.x + P_.w - 22, P_.y + 40, e.tag2, { fs: 15, w: 600, c: THEME.textDim, a: 'end', sys: true });
    const fsM = m ? 16 : 18, lead = m ? 22 : 25, lin = partir(e.msg, an, { fs: fsM, w: 500 }).slice(0, 5);
    lin.forEach((t, i) => T(px, P_.y + (m ? 82 : 86) + i * lead, t, { fs: fsM, w: 500, c: THEME.text }));
    const y = P_.y + (m ? 82 : 86) + Math.max(4, lin.length) * lead - 6;
    forma(`M${px} ${y}H${P_.x + P_.w - 22}`, { s: THEME.linea, sw: 1.4 });
    return y;
}
function dibujarPanelLimitante(am) {
    const P_ = LAY.PAN, m = LAY.movil, rx = reaccion(), Rc = S.Rc, e = mensajeReactor();
    e.tag2 = ecuacionTexto(rx).todo;
    let y = panelReactorCabecera(e, P_);
    const px = P_.x + 22, xr = P_.x + P_.w - 22, an = P_.w - 44, hecho = Rc.estado === 'hecho', quieto = Rc.estado === 'quieto';
    const cols = [px, px + an * 0.22, px + an * 0.43, px + an * 0.63, px + an * 0.8];
    y += 30;
    ['', i18n.t('Inicial'), i18n.t('Cambio'), i18n.t('Final'), i18n.t('Masa')].forEach((h, i) => T(cols[i], y, h, { fs: 15, w: 700, c: THEME.textDim, sys: true }));
    const sp = rx.r.concat(rx.p), filas = sp.length, alto = m ? 32 : Math.min(38, 140 / filas);
    y += 10;
    const ini = Rc.n0.concat(rx.p.map(() => 0)), L = limitante();
    sp.forEach(([f], j) => {
        const yy = y + j * alto;
        rect_(px - 8, yy, an + 16, alto - 4, 8, { f: j % 2 ? THEME.fila2 : THEME.fila1 });
        const yb = yy + alto * 0.62;
        formula(cols[0], yb, f, letraLegible(18), THEME.text, { w: 700 });
        const fin = am[j], camb = fin - ini[j];
        const ver = !quieto;
        T(cols[1], yb, String(ini[j]), { fs: 18, w: 600, c: THEME.text });
        T(cols[2], yb, ver ? (camb > 0 ? '+' + camb : minus(camb)) : '?', { fs: 18, w: 600, c: ver ? THEME.text : THEME.textDim });
        const colF = !hecho ? THEME.text : j < rx.r.length ? (fin === 0 ? (OSC() ? CO.cam : '#9a4708') : THEME.text) : (OSC() ? CO.OK : '#0a6b4c');
        T(cols[3], yb, ver ? String(fin) : '?', { fs: 18, w: 700, c: colF });
        T(cols[4], yb, hecho ? n2(fin * molarMass(f)) : '—', { fs: m ? 16 : 18, w: 600, c: THEME.text });
    });
    y += filas * alto + 6;
    // rendimiento (deslizador HTML encima)
    const yR = y + 4;
    if (S.yRend !== yR) { S.yRend = yR; colocarMandos(); }
    y = yR + (m ? 64 : 62);
    const ext = extentObj(), extM = extentMax(), prod = (k) => rx.p.map(([f, nu]) => nu * k + ' ' + fU(f)).join(' + ');
    const tTeo = i18n.t('Teórico: {t} · real: {r}', { t: prod(extM), r: hecho ? prod(ext) : '?' }), fsTeo = m ? 14 : 16;
    if (anchoT(tTeo, { fs: fsTeo, w: 600, sys: true }) <= an - 14) T(px, y, tTeo, { fs: fsTeo, w: 600, c: THEME.text, sys: true });
    else { T(px, y, i18n.t('Teórico: {t}', { t: prod(extM) }), { fs: fsTeo, w: 600, c: THEME.text, sys: true }); T(px, y + 21, i18n.t('Real: {r}', { r: hecho ? prod(ext) : '?' }), { fs: fsTeo, w: 600, c: THEME.text, sys: true }); y += 21; }
    const total = rx.r.reduce((a, [f], i) => a + Rc.n0[i] * molarMass(f), 0);
    T(px, y + (m ? 24 : 26), i18n.t('Masa total: {m} antes y después', { m: n2(total) + ' ' + uMasa() }), { fs: m ? 14 : 16, w: 600, c: OSC() ? CO.OK : '#0a6b4c', sys: true });
    const l3 = partir(i18n.t('Lo que no reacciona no desaparece: queda en el matraz y la balanza lo sigue pesando.'), an, { fs: 15, sys: true });
    l3.slice(0, 2).forEach((t, i) => T(px, y + (m ? 54 : 60) + i * 20, t, { fs: 15, c: THEME.textDim, sys: true }));
}
function dibujarTiraAntesDespues(am) {
    const G = LAY.TIRA, m = LAY.movil, rx = reaccion(), Rc = S.Rc;
    papelE(G.x, G.y, G.w, G.h);
    T(G.x + 18, G.y + 26, S.mol ? i18n.t('Antes y después (mol)') : i18n.t('Antes y después (moléculas)'), { fs: 15, w: 700, c: THEME.paperInk });
    const sp = rx.r.concat(rx.p), n = sp.length, ini = Rc.n0.concat(rx.p.map(() => 0));
    const colW = m ? G.w - 36 : (G.w - 36) / n, filaH = m ? (G.h - 44) / n : 0;
    sp.forEach(([f], i) => {
        const x = m ? G.x + 18 : G.x + 18 + i * colW, y = m ? G.y + 40 + i * filaH : G.y + 44;
        const fs = letraLegible(m ? 17 : 22), lab = m ? 52 : 60, cajas = colW - lab - (m ? 80 : 92);
        formula(x, y + (m ? filaH * 0.55 : 40), f, fs, THEME.paperInk, { w: 700 });
        const tx = x + lab;
        T(tx, y + (m ? filaH * 0.38 : 18), i18n.t('antes'), { fs: m ? 12 : 15, c: THEME.paperInk, sys: true });
        T(tx, y + (m ? filaH * 0.82 : 54), i18n.t('después'), { fs: m ? 12 : 15, c: THEME.paperInk, sys: true });
        const mx = Math.max(6, ...ini.map((v, j) => Math.max(v, am[j])));
        const bw = Math.min(40, (cajas - 6) / mx), gap = Math.min(6, bw * 0.15), bh = m ? Math.min(18, filaH * 0.32) : 26;
        const ox = tx + (m ? 70 : 84), ex = extension(f), sM = Math.min((bw - gap - 5) / ex.w, (bh - 5) / ex.h);
        // muchas moléculas: una barra con el número (las cajitas serían demasiado pequeñas)
        if (mx > 10) {
            const wB = cajas - 40, colB = ['#7f8c9b', '#f05252', '#3a9be0', '#34c38f'][i % 4];
            [[y + (m ? filaH * 0.38 - bh + 2 : 0), ini[i]], [y + (m ? filaH * 0.82 - bh + 2 : 36), Rc.estado !== 'quieto' ? am[i] : null]].forEach(([yy, v]) => {
                tr(R(ox, yy, wB, bh, 7), { f: 'rgba(36,50,63,.05)', s: THEME.paperInk, sw: 1.1, dash: [3, 3], op: 0.45 });
                if (v) tr(R(ox, yy, Math.max(10, wB * v / mx), bh, 7), { f: lin(0, yy, 0, yy + bh, [[0, mezcla(colB, '#ffffff', 0.25)], [1, colB]]), s: THEME.paperInk, sw: 1.4 });
                T(ox + wB + 8, yy + bh * 0.78, v == null ? '?' : String(v), { fs: m ? 13 : 16, w: 700, c: THEME.paperInk, sys: true });
            });
            if (!m && i < n - 1) forma(`M${x + colW - 14} ${G.y + 44}V${G.y + 108}`, { s: THEME.paperGrid, sw: 2 });
            return;
        }
        for (let k = 0; k < mx; k++) {
            const bx = ox + k * bw;
            [[y + (m ? filaH * 0.38 - bh + 2 : 0), k < ini[i]], [y + (m ? filaH * 0.82 - bh + 2 : 36), k < am[i] && Rc.estado !== 'quieto']].forEach(([yy, on]) => {
                const rr2 = Math.min(7, bw / 4);
                if (on) {
                    tr(R(bx, yy, bw - gap, bh, rr2), { f: lin(0, yy, 0, yy + bh, [[0, '#17324d'], [1, '#0d2238']]), s: THEME.paperInk, sw: 1.4 });
                    if (sM >= 2.5) molecula(f, bx + (bw - gap) / 2 - ex.cx * sM, yy + bh / 2 - ex.cy * sM, sM);
                    else tr(R(bx + 2, yy + 2, bw - gap - 4, bh - 4, Math.max(1, rr2 - 2)), { f: EC[SPECIES[f][0][0]] ? mezcla(EC[SPECIES[f][0][0]].c, '#17324d', 0.25) : '#8fa9be' });
                } else tr(R(bx, yy, bw - gap, bh, rr2), { f: 'rgba(36,50,63,.05)', s: THEME.paperInk, sw: 1.1, dash: [3, 3], op: 0.4 });
            });
        }
        if (!m && i < n - 1) forma(`M${x + colW - 14} ${G.y + 44}V${G.y + 108}`, { s: THEME.paperGrid, sw: 2 });
    });
}

// ── Proust: panel, gráfica y tabla ──
function datosProust() {
    const rx = reaccion(), [fp] = rx.p[0], comp = composition(fp);
    const mXf = comp[rx.x] * ELEMENTS[rx.x].mass, mYf = comp[rx.y] * ELEMENTS[rx.y].mass;
    return { rx, fp, ratio: mYf / mXf, pX: 100 * mXf / (mXf + mYf), log: S.log[rx.id] || [] };
}
function dibujarPanelProust() {
    const P_ = LAY.PAN, m = LAY.movil, D = datosProust(), e = mensajeReactor();
    e.tag2 = ecuacionTexto(D.rx).todo;
    let y = panelReactorCabecera(e, P_);
    const px = P_.x + 22, an = P_.w - 44;
    const libre = P_.y + P_.h - y, k = Math.min(1.25, Math.max(0.85, libre / 250));
    y += 44 * k;
    const txt = `m(${D.rx.y}) / m(${D.rx.x}) = ${n2(D.ratio)}`;
    T(px, y, txt, { fs: m ? 24 : 30, w: 700, c: OSC() ? CO.cam : '#7a5400' });
    y += 38 * k;
    T(px, y, i18n.t('Composición centesimal del {p}', { p: fU(D.fp) }), { fs: 15, w: 600, c: THEME.textDim, sys: true });
    y += 12;
    const wX = Math.max(18, an * D.pX / 100), cX = EC[D.rx.x].c, cY = EC[D.rx.y].c, hB = m ? 30 : 34;
    if (sombra()) rect_(px + 2, y + 3, an, hB, 9, { f: INK });
    rect_(px, y, an, hB, 9, { f: cY, s: INK, sw: 2 });
    rect_(px, y, wX, hB, 9, { f: cX, s: INK, sw: 2 });
    const tX = i18n.num(D.pX, 1) + ' % ' + D.rx.x, tY = i18n.num(100 - D.pX, 1) + ' % ' + D.rx.y;
    const fondoClaro = ['H', 'Mg', 'Ca', 'S', 'Cl'].includes(D.rx.y);
    T(px + wX + 10, y + hB * 0.68, tY, { fs: 16, w: 700, c: fondoClaro ? INK : '#fff', fija: true });
    T(px, y + hB + 24, tX, { fs: 16, w: 700, c: THEME.text });
    const l3 = partir(i18n.t('Pongas lo que pongas, el compuesto se forma con la misma proporción. Lo que sobra queda en el matraz sin reaccionar.'), an, { fs: 15, sys: true }).slice(0, 3);
    const yl = P_.y + P_.h - 22 - (l3.length - 1) * 20;
    l3.forEach((t, i) => T(px, yl + i * 20, t, { fs: 15, c: THEME.textDim, sys: true }));
}
function graficaProust(x, y, w, h, D, big) {
    const L = x + (big ? 70 : 56), Rr = x + w - (big ? 24 : 84), Tp = y + (big ? 56 : 34), B = y + h - (big ? 40 : 26);
    let maxX = 1; D.log.forEach(e => { maxX = Math.max(maxX, e.mX); });
    maxX = niceMax(maxX * 1.1); const maxY = niceMax(maxX * D.ratio * 1.02);
    const X = (v) => L + v / maxX * (Rr - L), Y = (v) => B - v / maxY * (B - Tp);
    const fs = big ? 15 : 15;
    for (let k = 0; k <= 4; k++) {
        const gx = L + (Rr - L) * k / 4, gy = B - (B - Tp) * k / 4;
        forma(`M${gx} ${Tp}V${B}`, { s: THEME.paperGrid, sw: 1 });
        forma(`M${L} ${gy}H${Rr}`, { s: THEME.paperGrid, sw: 1 });
        if (k % 2 === 0 || big) { T(gx, B + 17, i18n.num(maxX * k / 4, maxX < 10 ? 1 : 0), { fs, a: 'middle', c: THEME.paperInk, sys: true }); T(L - 6, gy + 5, i18n.num(maxY * k / 4, maxY < 10 ? 1 : 0), { fs, a: 'end', c: THEME.paperInk, sys: true }); }
    }
    forma(`M${L} ${B}H${Rr}M${L} ${B}V${Tp}`, { s: THEME.paperLine, sw: 1.8 });
    if (big) T(Rr, B - 8, `m(${D.rx.x}) (${uMasa()})`, { fs, w: 700, a: 'end', c: THEME.paperInk, sys: true });
    else T(Rr + 8, B + 5, `m(${D.rx.x})`, { fs, w: 700, c: THEME.paperInk, sys: true });
    T(L + 6, Tp - (big ? 12 : 6), `m(${D.rx.y}) (${uMasa()})`, { fs, w: 700, c: THEME.paperInk, sys: true });
    if (D.log.length) {
        forma(`M${X(0)} ${Y(0)}L${X(maxX)} ${Y(maxX * D.ratio)}`, { s: THEME.pen, sw: 2.4, dash: [7, 5], op: 0.85 });
        D.log.forEach((e, i) => { const ult = i === D.log.length - 1;
            circ_(X(e.mX), Y(e.mY), ult ? 8 : 6, { f: ult ? CO.cam : '#3a9be0', s: INK, sw: 2 }); });
    } else T((L + Rr) / 2, (Tp + B) / 2 + 5, i18n.t('cada experimento será un punto'), { fs: 15, a: 'middle', c: THEME.paperInk, op: 0.7, sys: true });
}
function tablaProust(x, y, w, filas, D, fs = 15) {
    const rx = D.rx, cols = [0, 0.1, 0.27, 0.44, 0.62, 0.82].map(f => x + f * w), u = uMasa();
    const cab = ['#', fU(rx.r[0][0]) + ' (' + u + ')', fU(rx.r[1][0]) + ' (' + u + ')', fU(D.fp) + ' (' + u + ')', i18n.t('Sobra'), `${rx.y}/${rx.x}`];
    cab.forEach((h, i) => T(cols[i], y, h, { fs, w: 700, c: THEME.paperInk, sys: true }));
    forma(`M${x} ${y + 7}H${x + w}`, { s: THEME.paperLine, sw: 1.2, op: 0.6 });
    const vis = D.log.slice(-filas), lead = fs + 7;
    if (!vis.length) T(x, y + lead + 4, i18n.t('Pulsa «Reaccionar»: cada experimento se anota aquí.'), { fs, c: THEME.paperInk, op: 0.75, sys: true });
    vis.forEach((e, k) => {
        const yy = y + (k + 1) * lead + 4, idx = D.log.length - vis.length + k + 1;
        const sob = e.sobra.map((n, i) => n > 0 ? n + ' ' + fU(rx.r[i][0]) : '').filter(Boolean).join(', ') || i18n.t('nada');
        [String(idx), n2(e.n0[0] * molarMass(rx.r[0][0])), n2(e.n0[1] * molarMass(rx.r[1][0])), n2(e.mP), sob, n2(e.mY / e.mX)].forEach((v, i) =>
            T(cols[i], yy, v, { fs, w: i === 5 ? 700 : 500, c: i === 5 ? THEME.paperChange : THEME.paperInk, sys: true }));
    });
}
function dibujarTiraProust() {
    const G = LAY.TIRA, m = LAY.movil, D = datosProust();
    papelE(G.x, G.y, G.w, G.h);
    if (m) {
        T(G.x + 16, G.y + 24, i18n.t('Masa que se combina'), { fs: 14, w: 700, c: THEME.paperInk });
        graficaProust(G.x, G.y + 24, G.w, 170, D, false);
        tablaProust(G.x + 12, G.y + 206, G.w - 24, 3, D, 12);
        return;
    }
    const gw = Math.round(G.w * 0.56);
    T(G.x + 18, G.y + 26, i18n.t('Masa que se combina'), { fs: 15, w: 700, c: THEME.paperInk });
    partir(i18n.t('Cada punto es un experimento: todos caen en la misma recta.'), 190, { fs: 15, sys: true }).slice(0, 3).forEach((t, i) => T(G.x + 18, G.y + 56 + i * 20, t, { fs: 15, c: THEME.paperInk, sys: true }));
    graficaProust(G.x + 196, G.y, gw - 196 - 8, G.h, D, false);
    forma(`M${G.x + gw} ${G.y + 14}V${G.y + G.h - 14}`, { s: THEME.paperGrid, sw: 2 });
    tablaProust(G.x + gw + 18, G.y + 26, G.w - gw - 36, 4, D, 14);
}
function dibujarGraficaAmpliada() {
    const D = datosProust(), m = LAY.movil;
    forma(R(0, 0, CV_W, CV_H, 0), { f: '#04111c', op: 0.6 });
    const x = m ? 8 : 60, y = m ? 8 : 12, w = CV_W - 2 * x, h = m ? 640 : 656;
    papelE(x, y, w, h);
    T(x + 22, y + 34, i18n.t('Ley de Proust: masa de {y} frente a masa de {x} que se combinan', { x: D.rx.x, y: D.rx.y }), { fs: m ? 15 : 18, w: 700, c: THEME.paperInk });
    if (m) { graficaProust(x, y + 30, w, 380, D, true); tablaProust(x + 14, y + 450, w - 28, 8, D, 12); }
    else { graficaProust(x + 10, y + 30, w * 0.6, h - 40, D, true); tablaProust(x + w * 0.62 + 10, y + 90, w * 0.36, 8, D, 15); }
}

// ═════════ FRASE DE LA FILA DE CONTEXTO ═════════
let fraseHecha = '';
function escribirFrase() {
    let a, b;
    const rx = reaccion();
    if (S.modo === 'ajustar') {
        const st = estadoAjuste(), n = S.anim && S.anim.p > 0 ? pasoActual() : 0;
        b = i18n.t('la balanza pesa lo que dice tu ecuación; en la realidad la masa se conserva');
        if (n === 1) { a = i18n.t('Paso 1: se rompen los enlaces de los reactivos'); b = i18n.t('los átomos se separan, pero siguen ahí'); }
        else if (n === 2) { a = i18n.t('Paso 2: los átomos quedan sueltos'); b = i18n.t('son los mismos átomos, cada uno con su color y su símbolo'); }
        else if (n === 3) { a = i18n.t('Paso 3: los átomos sueltos se unen de otra manera y forman {p}', { p: rx.p.map(fU).join(' y ') }); b = i18n.t('mismos átomos, colocados de otra forma: ni aparecen ni desaparecen'); }
        else if (!contarVisible()) a = i18n.t('Ajusta sin ver el recuento y pulsa «Comprobar»');
        else if (st.ajustada && st.divisor === 1) a = i18n.t('¡Ajustada! Pulsa «Ver la reacción» para ver cómo se reordenan los átomos');
        else a = i18n.t('Ajusta la {r}: toca ▲ ▼ en los coeficientes', { r: nombreMin(i18n.t(rx.name)) });
    } else if (S.modo === 'limitante') {
        a = S.lentoR ? i18n.t('Pulsa «Un grupo»: reacciona un grupo cada vez') : i18n.t('Elige las cantidades y pulsa «Reaccionar»');
        b = i18n.t('en la ecuación ajustada: {e}', { e: ecuacionTexto(rx).todo });
    } else {
        a = i18n.t('Cambia las cantidades y pulsa «Reaccionar»');
        b = i18n.t('en la ecuación ajustada: {e}', { e: ecuacionTexto(rx).todo });
    }
    const h = `<strong>${a}</strong><br><em>${b}</em>`;
    if (h !== fraseHecha) { $('frase').innerHTML = h; fraseHecha = h; }
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { Promise.all([document.fonts.load('600 16px Fredoka'), document.fonts.load('700 16px Fredoka')]).then(borrarSprites, () => {}); }
    S.coefs = especies().map(() => 1);
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: arriba, la ecuación química con un coeficiente que se puede cambiar delante de cada sustancia. Debajo, una balanza con una caja de vidrio en cada platillo: los reactivos a la izquierda y los productos a la derecha, dibujados como moléculas. A la derecha, el recuento de átomos de cada elemento. En los otros modos, un matraz cerrado sobre una balanza y un círculo con el modelo de las moléculas. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    iniciarEventos();
    aplicarUrl();
    if (!S.Rc && esReactor()) nuevoReactor();
    actualizarUI();
    fitCanvas();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
let temaAntes = '';
function draw() {
    // un fallo en un fotograma no debe parar la escena: se anota una vez y se sigue dibujando
    try { dibujarFotograma(); } catch (e) { if (!S._errorVisto) { S._errorVisto = true; console.error(e); } }
}
function dibujarFotograma() {
    actualizarTema(TEMA_PROPIO);
    const t = temaActual(); if (t !== temaAntes) { temaAntes = t; borrarSprites(); }
    vigilarRendimiento();
    clear();
    const dt = Math.min(0.1, deltaTime / 1000);
    S.tm += dt;
    if (S.modo === 'ajustar') { moverAnim(dt); dibujarAjustar(); }
    else { moverReactor(dt); dibujarReactor(); }
    escribirFrase();
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => { const on = activo(b); b.setAttribute(attr, String(on)); b.classList.toggle('active', on); }); }
function actualizarUI() {
    const b = document.body.classList, rx = reaccion();
    ['ajustar', 'proust', 'limitante'].forEach(k => b.toggle('modo-' + k, k === S.modo));
    b.toggle('modo-reactor', esReactor());
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-escala]', x => (x.dataset.escala === 'mol') === S.mol);
    $('nombre-reaccion').textContent = i18n.t(rx.name);
    const sw = $('sw-recuento'); sw.setAttribute('aria-checked', String(S.recuento));
    if (S.modo === 'ajustar') {
        $('btn-comprobar').hidden = S.recuento || S.revelado;
        const lento = S.lento, bl = $('btn-lento');
        bl.setAttribute('aria-pressed', String(lento)); bl.classList.toggle('active', lento);
        bl.querySelector('.txt-lento').textContent = lento && LAY && LAY.movil ? i18n.t('sí') : i18n.t('Paso a paso');
        $('btn-ver').hidden = lento; $('btn-atras').hidden = !lento; $('btn-adelante').hidden = !lento;
        const obj = S.anim ? S.anim.obj : 0;
        $('btn-atras').disabled = obj <= 0; $('btn-adelante').disabled = obj >= 3;
        actualizarFichas();
    } else {
        const Rc = S.Rc, sl = [$('sl-r1'), $('sl-r2')];
        rx.r.forEach(([f, nu], i) => {
            const max = Math.min(12, Math.floor(24 / nu));
            if (+sl[i].max !== max) sl[i].max = max;
            $('lab-r' + (i + 1)).textContent = fU(f);
            $('val-r' + (i + 1)).textContent = S.mol ? i18n.num(+sl[i].value * nu) + ' mol' : String(+sl[i].value * nu);
            sl[i].setAttribute('aria-valuetext', (+sl[i].value * nu) + ' ' + fU(f));
            pintarRelleno(sl[i]);
        });
        pintarRelleno($('sl-rend'));
        $('val-rend').textContent = $('sl-rend').value + ' %';
        const bl = $('btn-lento-r');
        bl.setAttribute('aria-pressed', String(S.lentoR)); bl.classList.toggle('active', S.lentoR);
        bl.querySelector('.txt-lento').textContent = S.lentoR ? i18n.t('Paso a paso: sí') : i18n.t('Paso a paso');
        const tr = $('btn-reaccionar').querySelector('.txt-reaccionar');
        tr.textContent = Rc && Rc.estado === 'hecho' ? i18n.t('Otra vez') : S.lentoR ? i18n.t('Un grupo') : i18n.t('Reaccionar');
        $('btn-reaccionar').disabled = !!Rc && (Rc.estado === 'marcha' || Rc.estado === 'paso');
        $('btn-ampliar').textContent = S.zoom ? '✕' : '⤢';
        $('btn-ampliar').setAttribute('aria-label', S.zoom ? i18n.t('Cerrar la gráfica ampliada') : i18n.t('Ampliar la gráfica'));
    }
}
// Fichas (botones HTML invisibles sobre la ecuación dibujada)
function crearFichas() {
    const cont = $('fichas'); cont.innerHTML = '';
    especies().forEach((f, i) => {
        const nom = i18n.t(NOMBRE_SUST[f] || f);
        const sube = document.createElement('button'); sube.type = 'button'; sube.className = 'ficha-flecha'; sube.dataset.i = i; sube.dataset.d = 1; sube.tabIndex = -1; sube.setAttribute('aria-label', i18n.t('Subir el coeficiente de {n}', { n: nom }));
        const ficha = document.createElement('button'); ficha.type = 'button'; ficha.className = 'ficha'; ficha.dataset.i = i; ficha.setAttribute('role', 'spinbutton'); ficha.setAttribute('aria-valuemin', '1'); ficha.setAttribute('aria-valuemax', String(MAX_COEF));
        const baja = document.createElement('button'); baja.type = 'button'; baja.className = 'ficha-flecha'; baja.dataset.i = i; baja.dataset.d = -1; baja.tabIndex = -1; baja.setAttribute('aria-label', i18n.t('Bajar el coeficiente de {n}', { n: nom }));
        const sub = document.createElement('button'); sub.type = 'button'; sub.className = 'ficha-sub'; sub.dataset.i = i; sub.setAttribute('aria-label', i18n.t('Subíndices de {f} (bloqueados)', { f: fU(f) }));
        [sube, baja].forEach(x => x.addEventListener('click', () => { cambiarCoef(i, S.coefs[i] + (+x.dataset.d)); ficha.focus(); }));
        ficha.addEventListener('click', () => cambiarCoef(i, S.coefs[i] + 1));
        ficha.addEventListener('focus', () => { S.foco = i; });
        ficha.addEventListener('blur', () => { S.foco = -1; });
        ficha.addEventListener('keydown', (e) => {
            const d = { ArrowUp: 1, ArrowDown: -1, '+': 1, '-': -1 }[e.key];
            if (d) { e.preventDefault(); cambiarCoef(i, S.coefs[i] + d); }
            else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const fs = [...cont.querySelectorAll('.ficha')]; const k = (i + (e.key === 'ArrowRight' ? 1 : -1) + fs.length) % fs.length; fs[k].focus(); }
            else if (e.key === 'Enter' || e.key === ' ') e.preventDefault();
        });
        sub.addEventListener('click', () => tocarSubindice(i));
        cont.append(sube, ficha, baja, sub);
    });
    colocarFichas(); actualizarFichas();
}
function colocarFichas() {
    if (!LAY || esReactor() || !LAY.EQ) return;
    const rx = reaccion(), L = medirEcuacion(rx, S.coefs, LAY.EQ), m = LAY.movil, cont = $('fichas');
    if (!cont.children.length) return;
    L.items.forEach(it => {
        const i = it.i, cw = L.chipW, ch = L.chipH, yC = it.y + (m ? 26 : 35);
        const [sube, ficha, baja, sub] = [...cont.querySelectorAll(`[data-i="${i}"]`)];
        if (!sube) return;
        colocarSobreLienzo(sube, { x: it.x - 4, y: it.y, w: cw + 8 }, CV_W, CV_H); sube.style.height = `calc(var(--u) * ${yC - it.y})`;
        colocarSobreLienzo(ficha, { x: it.x, y: yC, w: cw }, CV_W, CV_H); ficha.style.height = `calc(var(--u) * ${ch})`;
        colocarSobreLienzo(baja, { x: it.x - 4, y: yC + ch, w: cw + 8 }, CV_W, CV_H); baja.style.height = `calc(var(--u) * ${m ? 26 : 34})`;
        const fx = it.x + cw + (m ? 8 : 16) * it.esc, fw = anchoFormulaCache(it.f, L.fs) * it.esc;
        colocarSobreLienzo(sub, { x: fx - 4, y: yC - 4, w: fw + 8 }, CV_W, CV_H); sub.style.height = `calc(var(--u) * ${ch + 8})`;
    });
}
function anchoFormulaCache(f, fs) { try { return anchoF(f, fs); } catch (e) { return fs * f.length * 0.5; } }
function actualizarFichas() {
    const cont = $('fichas');
    especies().forEach((f, i) => {
        const ficha = cont.querySelector(`.ficha[data-i="${i}"]`); if (!ficha) return;
        const nom = i18n.t(NOMBRE_SUST[f] || f);
        ficha.setAttribute('aria-valuenow', String(S.coefs[i]));
        ficha.setAttribute('aria-label', i18n.t('Coeficiente de {n} ({f}): {c}', { n: nom, f: fU(f), c: S.coefs[i] }));
    });
}

function cambiarModo(m) {
    if (m === S.modo) return;
    S.modo = m; S.zoom = false; S.anim = null; S.yRend = null;
    if (esReactor()) {
        // el máximo de cada deslizador depende de la reacción: se fija antes de llenar el matraz
        reaccion().r.forEach(([, nu], i) => { const sl = $('sl-r' + (i + 1)); sl.max = Math.min(12, Math.floor(24 / nu)); if (+sl.value > +sl.max) sl.value = sl.max; });
        nuevoReactor();
    } else {
        S.coefs = especies().map(() => 1); S._lado = null; S.selloAj = null; S.incl = null;
        S.revelado = false; S.pista = null; S.bocadillo = null;
        $('btn-pista').disabled = false; $('btn-pista').title = '';
        crearFichas();
    }
    rehacerComposicion();
    actualizarUI(); colocarSello();
}
function elegirReaccion(id, coefs) {
    S.reac[S.modo] = id; S.anim = null; S.zoom = false;
    if (S.modo === 'ajustar') {
        S.coefs = coefs && coefs.length === especies().length ? coefs : especies().map(() => 1);
        S.sinPista = true; S.selloAj = null; S._lado = null; S.incl = null;
        crearFichas(); alCambiarAjuste();
    } else {
        const def = S.modo === 'limitante' ? [3, 4] : [2, 4];
        reaccion().r.forEach(([, nu], i) => { const sl = $('sl-r' + (i + 1)); sl.max = Math.min(12, Math.floor(24 / nu)); sl.value = Math.min(def[i], +sl.max); });
        nuevoReactor();
    }
    rehacerComposicion();
    actualizarUI();
}
function vecinaReaccion(d) { const l = lista(), i = l.indexOf(reaccion()); elegirReaccion(l[(i + d + l.length) % l.length].id); }
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function pintarListaReacciones() {
    const cont = $('lista-reacciones'), l = lista(), grupos = {};
    l.forEach(r => { const g = r.group || (S.modo === 'proust' ? 'Compuestos' : 'Reacciones'); (grupos[g] = grupos[g] || []).push(r); });
    cont.innerHTML = '';
    Object.keys(grupos).forEach(g => {
        const h = document.createElement('h3'); h.textContent = i18n.t(g); cont.appendChild(h);
        const fila = document.createElement('div'); fila.className = 'tarjetas-r';
        grupos[g].forEach(r => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'tarjeta-r' + (r.id === reaccion().id ? ' activa' : '');
            const ec = S.modo === 'ajustar' ? r.r.map(fU).join(' + ') + ' → ' + r.p.map(fU).join(' + ') : ecuacionTexto(r).todo;
            b.innerHTML = `<strong></strong><small></small>`;
            b.insertBefore(miniReaccion(r, 200, 62), b.firstChild);
            b.querySelector('strong').textContent = i18n.t(r.name); b.querySelector('small').textContent = ec;
            b.addEventListener('click', () => { elegirReaccion(r.id); $('panel-elegir').hidden = true; $('btn-elegir').setAttribute('aria-expanded', 'false'); $('btn-elegir').focus(); });
            fila.appendChild(b);
        });
        cont.appendChild(fila);
    });
}

function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(bt => bt.addEventListener('click', () => cambiarModo(bt.dataset.modo)));
    document.querySelectorAll('[data-escala]').forEach(bt => bt.addEventListener('click', () => { S.mol = bt.dataset.escala === 'mol'; actualizarUI(); }));
    $('btn-r-ant').addEventListener('click', () => vecinaReaccion(-1));
    $('btn-r-sig').addEventListener('click', () => vecinaReaccion(1));
    const pe = iniciarPopover('btn-elegir', 'panel-elegir');
    $('btn-elegir').addEventListener('click', () => { pintarListaReacciones(); if (!$('panel-elegir').hidden) { const a = $('panel-elegir').querySelector('.tarjeta-r.activa'); if (a) { a.scrollIntoView({ block: 'nearest' }); a.focus({ preventScroll: true }); } } });
    $('sw-recuento').addEventListener('click', () => { S.recuento = !S.recuento; S.revelado = false; S.pista = null; S.anim = null; $('btn-pista').disabled = false; $('btn-pista').title = ''; actualizarUI(); });
    $('btn-comprobar').addEventListener('click', comprobar);
    // el cartel de los subíndices se cierra al tocar fuera o con Escape
    document.addEventListener('pointerdown', (e) => { if (S.bocadillo && !(e.target.closest && e.target.closest('.ficha-sub'))) S.bocadillo = null; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') S.bocadillo = null; });
    $('btn-ver').addEventListener('click', verReaccion);
    $('btn-adelante').addEventListener('click', () => avanzarPaso(1));
    $('btn-atras').addEventListener('click', () => avanzarPaso(-1));
    $('btn-lento').addEventListener('click', () => { S.lento = !S.lento; if (S.lento) S.anim = { p: 0, obj: 0 }; else S.anim = null; actualizarUI(); });
    $('btn-pista').addEventListener('click', pedirPista);
    $('btn-todo1').addEventListener('click', todoAUno);
    // reactor
    ['sl-r1', 'sl-r2'].forEach(id => $(id).addEventListener('input', () => { nuevoReactor(); actualizarUI(); }));
    $('sl-rend').addEventListener('input', () => { S.Rc.rend = +$('sl-rend').value; if (S.Rc.estado !== 'quieto') nuevoReactor(); actualizarUI(); });
    $('btn-reaccionar').addEventListener('click', reaccionar);
    $('btn-reiniciar').addEventListener('click', () => { nuevoReactor(); actualizarUI(); });
    $('btn-lento-r').addEventListener('click', () => { S.lentoR = !S.lentoR; if (S.Rc.estado === 'marcha') S.Rc.estado = 'espera'; actualizarUI(); });
    $('btn-borrar-exp').addEventListener('click', () => { S.log[reaccion().id] = []; S.selloR = null; });
    $('btn-ampliar').addEventListener('click', () => { S.zoom = !S.zoom; colocarMandos(); actualizarUI(); });
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(bt => bt.addEventListener('click', (e) => { e.stopPropagation(); $(bt.dataset.reenvia).click(); }));
    iniciarEnlaceClase({ ruta: 'ajuste-reaccion', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('En una ficha: ↑ ↓ cambian el coeficiente y ← → pasan a la ficha vecina'), i18n.t('V: ver la reacción · P: una pista'), i18n.t('«.» y «,»: paso adelante o atrás (paso a paso)')]);
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.zoom) { S.zoom = false; colocarMandos(); actualizarUI(); return; }
        if (e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"]')) return;
        const k = e.key.toLowerCase();
        if (S.modo === 'ajustar') {
            if (k === 'v') { e.preventDefault(); verReaccion(); }
            else if (k === 'p' && !$('btn-pista').disabled) { e.preventDefault(); pedirPista(); }
            else if (k === 'r') { e.preventDefault(); todoAUno(); }
            else if (k === '.' && S.lento) { e.preventDefault(); avanzarPaso(1); }
            else if (k === ',' && S.lento) { e.preventDefault(); avanzarPaso(-1); }
        } else if (k === 'r' && !e.target.closest('button')) { e.preventDefault(); nuevoReactor(); actualizarUI(); }
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(g => {
        g.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...g.querySelectorAll('.carril-btn')].filter(x => x.offsetParent && !x.disabled), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(bt => bt.addEventListener('click', () => { if (S.temaDeUrl) return; try { localStorage.setItem('sim-ajuste-tema', bt.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(bt => bt.classList.toggle('active', bt.dataset.theme === clave));
    crearFichas();
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
// Se mantienen los de antes (modo, reaccion, escala, recuento, reactivo1, reactivo2,
// rendimiento) y se añaden coef=1,5,3,4, paso=1 y retos=1.
function parametrosClase(p) {
    p.set('modo', { ajustar: 'ajuste', proust: 'proust', limitante: 'limitante' }[S.modo]);
    p.set('reaccion', reaccion().id);
    if (S.mol) p.set('escala', 'mol');
    if (S.modo === 'ajustar') {
        if (!S.recuento) p.set('recuento', '0');
        if (S.coefs.some(c => c !== 1)) p.set('coef', S.coefs.join(','));
        if (S.lento) p.set('paso', '1');
    } else {
        const rx = reaccion();
        p.set('reactivo1', String(+$('sl-r1').value * rx.r[0][1]));
        p.set('reactivo2', String(+$('sl-r2').value * rx.r[1][1]));
        if (S.modo === 'limitante' && +$('sl-rend').value !== 100) p.set('rendimiento', $('sl-rend').value);
        if (S.lentoR) p.set('paso', '1');
    }
}
function notaClase(partes) {
    const rx = reaccion();
    partes.push(i18n.t(rx.name));
    if (S.modo === 'ajustar') { if (S.coefs.some(c => c !== 1)) partes.push(i18n.t('con los coeficientes {c}', { c: S.coefs.join(', ') })); if (!S.recuento) partes.push(i18n.t('con el recuento oculto')); }
    else partes.push(i18n.t('con {a} y {b}', { a: +$('sl-r1').value * rx.r[0][1] + ' ' + fU(rx.r[0][0]), b: +$('sl-r2').value * rx.r[1][1] + ' ' + fU(rx.r[1][0]) }));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    let modo = null, reac = null, coef = null, r1 = null, r2 = null, rend = null, paso = false, retos = false;
    aplicarParametrosUrl({
        tema:        (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) { S.temaDeUrl = true; b.click(); S.temaDeUrl = false; } },
        modo:        (v) => { modo = { ajuste: 'ajustar', ajustar: 'ajustar', lavoisier: 'ajustar', balance: 'ajustar', proust: 'proust', limitante: 'limitante', limit: 'limitante' }[v] || null; },
        reaccion:    (v) => { reac = v; },
        escala:      (v) => { S.mol = v === 'mol'; },
        recuento:    (v) => { S.recuento = si(v); },
        coef:        (v) => { coef = v.split(/[,;\s]+/).map(x => parseInt(x, 10)).filter(x => isFinite(x)).map(x => Math.max(1, Math.min(MAX_COEF, x))); },
        reactivo1:   (v) => { r1 = parseFloat(v.replace(',', '.')); },
        reactivo2:   (v) => { r2 = parseFloat(v.replace(',', '.')); },
        rendimiento: (v) => { rend = parseFloat(v.replace(',', '.')); },
        paso:        (v) => { paso = si(v); },
        retos:       (v) => { retos = si(v); },
    });
    if (modo && modo !== S.modo) { S.modo = modo; if (!esReactor()) { S.coefs = especies().map(() => 1); crearFichas(); } }
    const l = lista();
    if (reac && l.some(r => r.id === reac)) elegirReaccion(reac, coef);
    else if (coef && S.modo === 'ajustar' && coef.length === especies().length) { S.coefs = coef; alCambiarAjuste(); }
    else if (esReactor()) elegirReaccion(reaccion().id);
    if (esReactor()) {
        const rx = reaccion();
        [[r1, 'sl-r1', 0], [r2, 'sl-r2', 1]].forEach(([v, id, i]) => { if (v != null && isFinite(v)) $(id).value = String(Math.round(v / rx.r[i][1])); });
        if (rend != null && isFinite(rend)) $('sl-rend').value = String(rend);
        S.lentoR = paso;
        nuevoReactor();
    } else if (paso) { S.lento = true; S.anim = { p: 0, obj: 0 }; }
    rehacerComposicion();
    if (retos) abrirRetos();
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
window.VISTAS_APAISADO = () => esReactor() ? [
    { nombre: 'Experimento', x: 0, y: 0, w: 890, h: 546 },
    { nombre: 'Explicación', x: 894, y: 0, w: 436, h: 546 },
    { nombre: 'Tabla', x: 0, y: 546, w: 1330, h: 134, partir: 748 },
] : LAY && LAY.movil ? [
    { nombre: 'Ecuación', x: 0, y: 0, w: 370, h: LAY.EQ.h },
    { nombre: 'Balanza', x: 0, y: LAY.BAL.y - 6, w: 370, h: LAY.BAL.h + 12 },
    { nombre: 'Explicación', x: 0, y: LAY.PAN.y - 6, w: 370, h: LAY.PAN.h + 12 },
    { nombre: 'Pasos', x: 0, y: LAY.TIRA.y - 6, w: 370, h: LAY.TIRA.h + 12 },
] : null;
