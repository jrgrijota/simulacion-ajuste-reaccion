// RETOS de la escena (ocultos tras «★ Retos», sin puntos ni tiempo).
// Lo común está en js/retos-comun.js (crearRetos). Aquí solo van los retos y su avance.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-ajuste-retos',
    retos: [
        { id: 'combustiones', txt: 'Ajusta las cuatro combustiones.', n: 4 },
        { id: 'oculto', txt: 'Ajusta tres reacciones seguidas con el recuento oculto.', n: 3, pista: 'Apaga «Recuento a la vista» y pulsa «Comprobar» al terminar.' },
        { id: 'ostwald', txt: 'Ajusta la oxidación del amoniaco sin pedir pistas.' },
        { id: 'sinsobras', txt: 'En el reactivo limitante, consigue que no sobre nada en tres reacciones distintas.', n: 3 },
        { id: 'proust', txt: 'En Proust, haz cuatro experimentos con cantidades distintas y comprueba que todos caen en la misma recta.', n: 4 },
    ],
    progreso: (r, d) => d.hechos[r.id] ? 1 : Math.min(1, (((d.prog || {})[r.id]) || []).length / (r.n || 1)),
});
// Apunta un avance (clave distinta cada vez) y da el reto por hecho al llegar a n
function avanceReto(id, clave, n) {
    const d = RETOS_ESCENA.datos;
    if (d.hechos[id]) return;
    d.prog = d.prog || {};
    const l = d.prog[id] = d.prog[id] || [];
    if (l.includes(clave)) return;
    l.push(clave);
    if (l.length >= n) d.hechos[id] = true;
    RETOS_ESCENA.guardar();
}
function reiniciarAvance(id) {
    const d = RETOS_ESCENA.datos;
    if (d.hechos[id] || !d.prog || !d.prog[id] || !d.prog[id].length) return;
    d.prog[id] = [];
    RETOS_ESCENA.guardar();
}
