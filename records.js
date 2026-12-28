'use strict';

// Tabla de records local. Se pinta en cada elemento .records-slot.
const Records = (() => {
  const KEY = 'tetris-records';
  const MAX_SCORES = 5;
  const NAME_MAX = 12;
  const FOCUS_DELAY = 600;

  let pending = null;  // { score, name }: puntuación del top aún sin guardar
  let highlight = -1;  // fila de la última partida, ya guardada

  const toCount = v => (Number.isInteger(v) && v > 0 ? v : 0);
  const cleanName = name => name.trim().slice(0, NAME_MAX).trim() || 'Anónimo';

  function load() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    const scores = Array.isArray(data?.scores) ? data.scores : [];
    return {
      scores: scores
        .filter(s => s && typeof s.name === 'string' && toCount(s.score))
        .map(s => ({ name: cleanName(s.name), score: s.score }))
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_SCORES),
      bestCombo: toCount(data?.bestCombo),
      maxLines: toCount(data?.maxLines),
    };
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  // Inserta en orden (los empates quedan detrás); devuelve la posición o -1
  function insert(scores, entry) {
    let i = scores.findIndex(s => entry.score > s.score);
    if (i < 0) i = scores.length;
    scores.splice(i, 0, entry);
    scores.splice(MAX_SCORES);
    return i < MAX_SCORES ? i : -1;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildForm(onName) {
    const form = el('form', 'records-form');
    const input = el('input');
    input.type = 'text';
    input.maxLength = NAME_MAX;
    input.placeholder = 'Tu nombre';
    input.value = pending.name;
    input.setAttribute('aria-label', 'Nombre del jugador');
    input.addEventListener('keydown', e => {
      e.stopPropagation(); // no mover ni pausar al escribir
      if (e.repeat && e.key.length === 1) e.preventDefault(); // tecla de juego aún pulsada
    });
    input.addEventListener('input', () => {
      pending.name = input.value;
      onName(cleanName(input.value));
    });
    form.append(input, el('button', 'records-btn', 'Guardar'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      commit();
      render();
    });
    return form;
  }

  function renderSlot(slot, data) {
    const isOverlay = slot.id === 'overlay-records';
    const scores = data.scores.map(s => ({ ...s }));
    let marked = isOverlay ? highlight : -1;
    if (isOverlay && pending) {
      marked = insert(scores, { name: cleanName(pending.name), score: pending.score });
    }

    slot.textContent = '';
    slot.append(el('p', 'records-title', 'RECORDS'));

    let markedName = null;
    let table;
    if (scores.length) {
      table = el('table', 'records-table');
      scores.forEach((s, i) => {
        const row = table.insertRow();
        const name = el('td', 'records-name', s.name);
        if (i === marked) {
          row.className = 'records-new';
          markedName = name;
        }
        row.append(el('td', '', `${i + 1}.`), name, el('td', 'records-points', s.score.toLocaleString()));
      });
    } else {
      table = el('p', 'records-empty', 'Sin records todavía');
    }

    if (isOverlay && pending) {
      slot.append(
        el('p', 'records-msg', `¡Entras en el top ${MAX_SCORES}!`),
        buildForm(name => { if (markedName) markedName.textContent = name; }),
      );
    }

    const reset = el('button', 'records-btn records-reset', 'Resetear records');
    reset.type = 'button';
    reset.addEventListener('click', () => {
      if (!confirm('¿Borrar todos los records?')) return;
      highlight = -1; // la puntuación pendiente de esta partida se conserva
      try { localStorage.removeItem(KEY); } catch (e) {}
      render();
    });

    slot.append(
      table,
      el('p', 'records-stats', `Mejor combo: ${data.bestCombo} · Máx. líneas: ${data.maxLines}`),
      reset,
    );
  }

  function render() {
    const data = load();
    document.querySelectorAll('.records-slot').forEach(slot => renderSlot(slot, data));
  }

  // Guarda la puntuación pendiente con el nombre escrito (una sola vez)
  function commit() {
    if (!pending) return;
    const data = load();
    highlight = insert(data.scores, { name: cleanName(pending.name), score: pending.score });
    pending = null;
    save(data);
  }

  // Llamar al terminar la partida, con el overlay ya visible
  function gameOver(score, lines, combo) {
    const data = load();
    data.bestCombo = Math.max(data.bestCombo, combo);
    data.maxLines = Math.max(data.maxLines, lines);
    save(data);

    const last = data.scores[MAX_SCORES - 1];
    pending = score > 0 && (!last || score > last.score) ? { score, name: '' } : null;
    highlight = -1;

    const slot = document.getElementById('overlay-records');
    slot.classList.remove('hidden');
    render();
    // con retardo: las últimas pulsaciones de juego no deben escribirse en el nombre
    const input = slot.querySelector('input');
    if (input) setTimeout(() => input.focus(), FOCUS_DELAY);
  }

  // Llamar al empezar otra partida
  function close() {
    commit();
    highlight = -1;
    document.getElementById('overlay-records').classList.add('hidden');
    render();
  }

  // no perder el record al recargar o cerrar; repintar por si la página vuelve de la bfcache
  window.addEventListener('pagehide', () => {
    commit();
    render();
  });
  render();

  return { gameOver, close };
})();
