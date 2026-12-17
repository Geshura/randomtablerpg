const state = { game: 'warhammer', tables: [], lastResults: [] };
let gameLoadId = 0;
const $ = (selector) => document.querySelector(selector);
function removeLegacyPreviewLinks() {
  document.querySelectorAll('.preview-table-button, #preview-table-button, a, button').forEach(element => {
    if (element.matches('.preview-table-button, #preview-table-button') || /otwórz\s+widok\s+do\s+druku/i.test(element.textContent)) element.remove();
  });
}
removeLegacyPreviewLinks();
const tableSelect = $('#table-select');
const countInput = $('#draw-count');
const drawButton = $('#draw-button');

async function loadGame(game) {
  if (!['warhammer', 'cthulhu'].includes(game)) return;
  const loadId = ++gameLoadId;
  state.game = game;
  state.lastResults = [];
  renderResults();
  document.querySelectorAll('.game-link').forEach(button => button.classList.toggle('active', button.dataset.game === game));
  const gameData = await fetchGameData(game);
  // Ignore a slower request if the user has already selected another game.
  if (loadId !== gameLoadId) return;
  state.tables = gameData.tables;
  $('#crumb-game').textContent = gameData.game.toLocaleUpperCase('pl-PL');
  tableSelect.innerHTML = state.tables.map((table, index) => `<option value="${index}">${escapeHtml(table.title)}</option>`).join('');
  $('#data-count').textContent = `${state.tables.length} ${tableCountLabel(state.tables.length)}`;
  updateTableDescription();
  renderSelectedTable();
  updateCountLimit();
}

async function fetchGameData(game) {
  try {
    const response = await fetch('api/tables.php?game=' + encodeURIComponent(game));
    if (response.ok) return await response.json();
  } catch {}
  const response = await fetch('data/' + encodeURIComponent(game) + '.json');
  if (!response.ok) throw new Error('Nie uda\u0142o si\u0119 wczyta\u0107 danych gry.');
  return response.json();
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function tableCountLabel(count) {
  if (count === 1) return 'TABELA';
  const lastTwo = count % 100;
  const last = count % 10;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'TABELE' : 'TABEL';
}

function selectedTable() { return state.tables[Number(tableSelect.value)]; }
function entryLabel(entry, table) {
  const isLustriaProfession = /^lustria-[1-6]$/.test(table?.id || '');
  return isLustriaProfession && entry.description
    ? `${entry.name} (${entry.description})`
    : entry.name;
}
function updateTableDescription() {
  const table = selectedTable();
  if (!table) return;
  const isReference = table.type === 'reference';
  const isMatrix = table.type === 'matrix';
  const readOnly = isReference || isMatrix;
  const countLabel = isReference ? 'poziomy' : isMatrix ? 'wierszy' : 'wynik\u00f3w';
  $('#table-description').textContent = table.description + ' ' + String.fromCharCode(183) + ' ' + table.entries.length + ' ' + countLabel;
  $('#draw-controls').hidden = readOnly;
  $('#draw-unavailable').hidden = !readOnly;
  drawButton.disabled = false;
  $('.select-die').textContent = isReference ? 'INFO' : isMatrix ? 'TABELA' : 'D100';
  $('#draw-hint').textContent = readOnly ? 'Wybrana tabela jest materiałem referencyjnym.' : 'Wylosuj wynik z tabeli powyżej.';
  updateCountLimit();
}
function renderSelectedTable() {
  const table = selectedTable();
  if (!table) return;
  const matrix = table.type === 'matrix';
  const reference = table.type === 'reference';
  $('#selected-table-title').textContent = table.title;
  $('#selected-table-summary').textContent = `${table.description} · ${table.entries.length} ${matrix ? 'wierszy' : reference ? 'poziomów' : 'wyników'}`;
  const head = $('#live-table-head');
  const body = $('#live-table-body');
  if (matrix) {
    head.innerHTML = `<tr>${table.columns.map(label => `<th scope="col">${escapeHtml(label)}</th>`).join('')}</tr>`;
    body.innerHTML = table.entries.map(entry => `<tr>${[entry.class, ...entry.cells].map((cell, index) => `<td class="${index === 0 ? 'table-class' : index === 1 ? 'table-profession' : 'table-roll'}">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('');
  } else {
    head.innerHTML = `<tr><th scope="col">${reference ? 'Poziom' : 'Rzut'}</th><th scope="col">${reference ? 'Profesja' : 'Wynik'}</th><th scope="col">Opis</th></tr>`;
    body.innerHTML = table.entries.map((entry, index) => {
      const roll = reference ? entry.rank : rollLabel(entry, table, index);
      const inTitle = /^lustria-[1-6]$/.test(table.id || '') && entry.description;
      const description = inTitle ? '' : (entry.description || '—');
      const rolled = state.lastResults.some(result => result.entry === entry);
      return `<tr${rolled ? ' class="is-rolled"' : ''}><td class="table-roll">${escapeHtml(roll)}</td><td class="table-profession">${escapeHtml(entryLabel(entry, table))}</td><td>${escapeHtml(description).replace(/\n/g, '<br>')}</td></tr>`;
    }).join('');
  }
  const notes = $('#live-table-notes');
  notes.hidden = !table.notes?.length;
  notes.innerHTML = (table.notes || []).map(note => `<li>${escapeHtml(note)}</li>`).join('');
}

function updateCountLimit() {
  const table = selectedTable();
  if (!table) return;
  const limit = $('#unique-draw').checked ? table.entries.length : 10;
  countInput.max = Math.min(10, limit);
  if (Number(countInput.value) > Number(countInput.max)) countInput.value = countInput.max;
}

function rollNumber(value) {
  return String(value).trim() === '00' ? 100 : Number(value);
}

function rollRange(entry) {
  const value = String(entry.roll ?? '').trim();
  const openEnded = value.match(/^(\d+)\s*\+$/);
  if (openEnded) return [rollNumber(openEnded[1]), Infinity];
  const match = value.match(/^(\d+)(?:\s*[-\u2013\u2014]\s*(\d+))?$/);
  return match ? [rollNumber(match[1]), rollNumber(match[2] ?? match[1])] : null;
}

function rollWeights(entries) {
  const ranges = entries.map(rollRange);
  const min = Math.min(...ranges.map(range => range[0]));
  const max = Math.max(...ranges.map(range => range[1]));
  const coverage = Array(max - min + 1).fill(0);
  ranges.forEach(([first, last]) => {
    for (let roll = first; roll <= last; roll++) coverage[roll - min]++;
  });
  return ranges.map(([first, last]) => {
    let weight = 0;
    for (let roll = first; roll <= last; roll++) weight += 1 / coverage[roll - min];
    return weight;
  });
}

function pickEntry(entries, weighted) {
  if (!weighted) return entries[Math.floor(Math.random() * entries.length)];
  const weights = rollWeights(entries);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let ticket = Math.floor(Math.random() * total);
  for (let index = 0; index < entries.length; index++) {
    ticket -= weights[index];
    if (ticket < 0) return entries[index];
  }
  return entries.at(-1);
}

function drawEntries(entries, count, unique) {
  const weighted = entries.every(entry => rollRange(entry));
  if (unique) {
    const pool = [...entries];
    const result = [];
    for (let i = 0; i < Math.min(count, pool.length); i++) {
      const entry = pickEntry(pool, weighted);
      result.push(entry);
      pool.splice(pool.indexOf(entry), 1);
    }
    return result;
  }
  return Array.from({ length: count }, () => pickEntry(entries, weighted));
}

function rollLabel(entry, table, entryIndex) {
  if (entry.roll) return entry.roll;
  const min = Number(table.minRoll ?? 1), max = Number(table.maxRoll ?? table.entries.length);
  const range = max - min + 1;
  const first = min + Math.floor(entryIndex * range / table.entries.length);
  const last = min + Math.floor((entryIndex + 1) * range / table.entries.length) - 1;
  const pad = max >= 100 ? 2 : 1;
  return first === last ? String(first).padStart(pad, '0') : `${String(first).padStart(pad, '0')}–${String(last).padStart(pad, '0')}`;
}

function draw() {
  const table = selectedTable();
  if (!table?.entries?.length || table.type === 'reference' || table.type === 'matrix') return;
  const unique = $('#unique-draw').checked;
  const count = Math.max(1, Math.min(10, Number(countInput.value) || 1, unique ? table.entries.length : 10));
  countInput.value = count;
  state.lastResults = drawEntries(table.entries, count, unique).map(entry => ({ entry, roll: rollLabel(entry, table, table.entries.indexOf(entry)) }));
  renderSelectedTable();
  renderResults();
}

function renderResults() {
  const table = selectedTable();
  const hasResults = state.lastResults.length > 0;
  $('#clear-button').disabled = !hasResults;
  $('#results-subtitle').textContent = hasResults
    ? `Wylosowany ${state.lastResults.length === 1 ? 'wiersz' : 'wiersze'}: ${state.lastResults.map(({ entry, roll }) => `${roll} — ${entryLabel(entry, table)}`).join(' · ')}`
    : 'Po rzucie wylosowany wiersz zostanie wyróżniony w tabeli powyżej.';
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2200);
}

tableSelect.addEventListener('change', () => { state.lastResults = []; updateTableDescription(); renderSelectedTable(); renderResults(); });
drawButton.addEventListener('click', draw);
$('#minus-count').addEventListener('click', () => { countInput.value = Math.max(1, Number(countInput.value) - 1); });
$('#plus-count').addEventListener('click', () => { countInput.value = Math.min(Number(countInput.max), Number(countInput.value) + 1); });
countInput.addEventListener('change', () => { countInput.value = Math.max(1, Math.min(Number(countInput.max), Number(countInput.value) || 1)); });
$('#unique-draw').addEventListener('change', updateCountLimit);
$('#clear-button').addEventListener('click', () => { state.lastResults = []; renderSelectedTable(); renderResults(); });
$('#help-button').addEventListener('click', () => $('#about-dialog').showModal());
$('#toolbar-print-button').addEventListener('click', () => {
  const url = new URL('podglad.html', window.location.href);
  url.searchParams.set('game', state.game);
  url.searchParams.set('table', String(Number(tableSelect.value)));
  url.searchParams.set('print', '1');
  const printWindow = window.open(url.href, '_blank');
  if (!printWindow) window.location.assign(url.href);
});
$('#source-button').addEventListener('click', () => showToast('Dane tabel s\u0105 przechowywane w bazie SQLite.'));
loadGame(document.body.dataset.game || 'warhammer').catch(() => { $('#data-count').textContent = 'B\u0141\u0104D WCZYTYWANIA'; $('#table-description').textContent = 'Uruchom aplikacj\u0119 poleceniem python server.py.'; showToast('Nie uda\u0142o si\u0119 po\u0142\u0105czy\u0107 z baz\u0105 SQLite.'); });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
