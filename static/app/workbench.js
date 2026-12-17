const state = { game: 'warhammer', tables: [], lastResults: [] };
const PREFERENCES_KEY = 'kosc-i-los-workbench';
function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch { return {}; }
}
let preferences = readPreferences();
function tablePreferenceKey(table, index = Number(tableSelect?.value)) {
  return String(table?.id || index);
}
function syncTableUrl(table) {
  if (!table) return;
  const url = new URL(window.location.href);
  url.searchParams.set('table', table.id || String(Number(tableSelect.value)));
  window.history.replaceState({}, '', url);
}
function savePreferences() {
  const table = selectedTable();
  if (!table) return;
  const gamePreferences = preferences.games?.[state.game] || {};
  const key = tablePreferenceKey(table);
  const tables = gamePreferences.tables || {};
  tables[key] = {
    drawCount: Math.max(1, Math.min(5, Number(countInput.value) || 1)),
    unique: $('#unique-draw').checked,
    columns: [...document.querySelectorAll('input[name="matrix-column"]:checked')].map(input => input.value),
  };
  preferences = {
    ...preferences,
    games: {
      ...(preferences.games || {}),
      [state.game]: { ...gamePreferences, tableId: table.id || null, tableIndex: Number(tableSelect.value), tables },
    },
  };
  try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)); } catch {}
}
let gameLoadId = 0;
const $ = (selector) => document.querySelector(selector);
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
  const gamePreferences = preferences.games?.[game];
  const urlTable = new URL(window.location.href).searchParams.get('table');
  if (urlTable !== null) {
    const urlIndex = state.tables.findIndex((table, index) => table.id === urlTable || String(index) === urlTable);
    if (urlIndex >= 0) tableSelect.value = String(urlIndex);
  } else if (gamePreferences) {
    const restoredIndex = gamePreferences.tableId
      ? state.tables.findIndex(table => table.id === gamePreferences.tableId)
      : -1;
    const fallbackIndex = Number.isInteger(Number(gamePreferences.tableIndex)) ? Number(gamePreferences.tableIndex) : 0;
    const selectedIndex = restoredIndex >= 0 ? restoredIndex : fallbackIndex;
    if (selectedIndex >= 0 && selectedIndex < state.tables.length) tableSelect.value = String(selectedIndex);
  }
  const selected = selectedTable();
  renderTableNav();
  const savedTableSettings = gamePreferences?.tables?.[tablePreferenceKey(selected)];
  countInput.max = '5';
  if (savedTableSettings) {
    countInput.value = String(Math.max(1, Math.min(5, Number(savedTableSettings.drawCount) || 1)));
    $('#unique-draw').checked = savedTableSettings.unique !== false;
  }
  $('#sidebar-table-count').textContent = String(state.tables.length);
  updateTableDescription();
  renderSelectedTable();
  updateCountLimit();
  syncTableUrl(selectedTable());
  savePreferences();
}

async function fetchGameData(game) {
  const response = await fetch('/api/tables/' + encodeURIComponent(game) + '/');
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
  const readOnly = isReference;
  $('.draw-panel').classList.toggle('is-matrix', isMatrix);
  $('#draw-controls').hidden = readOnly;
  $('#draw-unavailable').hidden = !readOnly;
  $('#matrix-column-picker').hidden = !isMatrix;
  $('.count-control').hidden = isReference;
  $('.unique-control').hidden = isMatrix || isReference;
  $('.draw-label').textContent = isMatrix ? 'RZUĆ k100' : 'RZUĆ KOŚĆMI';
  drawButton.disabled = false;
  $('#draw-hint').textContent = isReference
    ? 'Wybrana tabela jest materiałem referencyjnym.'
    : isMatrix
      ? 'Każdy rzut k100 wskaże odpowiadający wiersz w każdej zaznaczonej kulturze.'
      : 'Wylosuj wynik z tabeli powyżej.';
  if (isMatrix) renderMatrixColumnOptions(table);
  updateCountLimit();
}

function renderTableNav() {
  const nav = $('#table-nav');
  nav.replaceChildren();
  [...state.tables]
    .sort((a, b) => a.title.localeCompare(b.title, 'pl', { sensitivity: 'base' }))
    .forEach(table => {
    const index = state.tables.indexOf(table);
    const link = document.createElement('a');
    const url = new URL(window.location.href);
    url.searchParams.set('table', table.id || String(index));
    link.href = url.href;
    link.className = 'table-nav-link';
    link.dataset.tableIndex = String(index);
    link.textContent = table.title;
    link.title = table.title;
    nav.append(link);
    });
  updateTableNavSelection();
}

function updateTableNavSelection() {
  document.querySelectorAll('.table-nav-link').forEach(button => {
    const selected = button.dataset.tableIndex === tableSelect.value;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

function renderMatrixColumnOptions(table) {
  const options = $('#matrix-column-options');
  options.replaceChildren();
  table.columns.slice(2).forEach((name, offset) => {
    const label = document.createElement('label');
    label.className = 'matrix-column-option';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'matrix-column';
    input.value = String(offset + 2);
    const savedColumns = preferences.games?.[state.game]?.tables?.[tablePreferenceKey(table)]?.columns;
    input.checked = Array.isArray(savedColumns) ? savedColumns.includes(input.value) : true;
    const text = document.createElement('span');
    text.textContent = name;
    label.append(input, text);
    options.append(label);
  });
}
function renderSelectedTable() {
  const table = selectedTable();
  if (!table) return;
  updateTableNavSelection();
  const matrix = table.type === 'matrix';
  const reference = table.type === 'reference';
  $('#selected-table-title').textContent = table.title;
  $('#selected-table-summary').textContent = `${table.description} · ${table.entries.length} ${matrix ? 'wierszy' : reference ? 'poziomów' : 'wyników'}`;
  const head = $('#live-table-head');
  const body = $('#live-table-body');
  if (matrix) {
    head.innerHTML = `<tr>${table.columns.map(label => `<th scope="col">${escapeHtml(label)}</th>`).join('')}</tr>`;
    body.innerHTML = table.entries.map(entry => {
      return `<tr data-entry-index="${table.entries.indexOf(entry)}">${[entry.class, ...entry.cells].map((cell, index) => {
        const rolled = state.lastResults.filter(result => result.entry === entry && result.columnIndex === index);
        const colorClasses = rolled.map(result => `roll-color-${result.colorIndex % 5 + 1}`).join(' ');
        const className = `${index === 0 ? 'table-class' : index === 1 ? 'table-profession' : 'table-roll'}${rolled.length ? ` is-rolled-cell ${colorClasses}` : ''}`;
        return `<td data-column-index="${index}" class="${className}">${escapeHtml(cell)}</td>`;
      }).join('')}</tr>`;
    }).join('');
  } else {
    head.innerHTML = `<tr><th scope="col">${reference ? 'Poziom' : 'Rzut'}</th><th scope="col">${reference ? 'Profesja' : 'Wynik'}</th><th scope="col">Opis</th></tr>`;
    body.innerHTML = table.entries.map((entry, index) => {
      const roll = reference ? entry.rank : rollLabel(entry, table, index);
      const inTitle = /^lustria-[1-6]$/.test(table.id || '') && entry.description;
      const description = inTitle ? '' : (entry.description || '—');
      const rolled = state.lastResults.filter(result => result.entry === entry);
      const colorClasses = rolled.map(result => `roll-color-${result.colorIndex % 5 + 1}`).join(' ');
      return `<tr data-entry-index="${index}"${rolled.length ? ` class="is-rolled ${colorClasses}"` : ''}><td class="table-roll">${escapeHtml(roll)}</td><td class="table-profession">${escapeHtml(entryLabel(entry, table))}</td><td>${escapeHtml(description).replace(/\n/g, '<br>')}</td></tr>`;
    }).join('');
  }
  const notes = $('#live-table-notes');
  notes.hidden = !table.notes?.length;
  notes.innerHTML = (table.notes || []).map(note => `<li>${escapeHtml(note)}</li>`).join('');
  const previewUrl = new URL('/preview/', window.location.origin);
  previewUrl.searchParams.set('game', state.game);
  previewUrl.searchParams.set('table', table.id || String(Number(tableSelect.value)));
  $('#preview-table-button').href = previewUrl.href;
}
function updateCountLimit() {
  const table = selectedTable();
  if (!table) return;
  const limit = $('#unique-draw').checked ? table.entries.length : 5;
  countInput.max = Math.min(5, limit);
  if (Number(countInput.value) > Number(countInput.max)) countInput.value = countInput.max;
}

function rollRange(entry) {
  const match = String(entry.roll ?? '').match(/^(\d+)(?:\s*[-–—]\s*(\d+))?$/);
  return match ? [Number(match[1]), Number(match[2] ?? match[1])] : null;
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

function matrixCellRange(value) {
  const match = String(value ?? '').match(/^(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?/);
  return match ? [Number(match[1]), Number(match[2] ?? match[1])] : null;
}

function draw() {
  const table = selectedTable();
  if (!table?.entries?.length || table.type === 'reference') return;
  if (table.type === 'matrix') {
    const selectedColumns = [...document.querySelectorAll('input[name="matrix-column"]:checked')];
    if (!selectedColumns.length) {
      showToast('Wybierz co najmniej jedną kulturę.');
      return;
    }
    const count = Math.max(1, Math.min(5, Number(countInput.value) || 1));
    countInput.value = String(count);
    state.lastResults = Array.from({ length: count }, (_, rollIndex) => {
      const roll = Math.floor(Math.random() * 100) + 1;
      return selectedColumns.flatMap(input => {
        const columnIndex = Number(input.value);
        const matches = table.entries.filter(entry => {
          const range = matrixCellRange(entry.cells?.[columnIndex - 1]);
          return range && range[0] <= roll && roll <= range[1];
        });
        if (!matches.length) return [];
        const entry = matches[Math.floor(Math.random() * matches.length)];
        return [{ entry, roll: String(roll).padStart(2, '0'), column: table.columns[columnIndex], columnIndex, colorIndex: rollIndex, rollIndex }];
      });
    }).flat();
    if (state.lastResults.length < count * selectedColumns.length) {
      showToast('Dla części wyników nie znaleziono pasującego wiersza.');
    }
    renderSelectedTable();
    renderResults();
    return;
  }
  const unique = $('#unique-draw').checked;
  const count = Math.max(1, Math.min(5, Number(countInput.value) || 1, unique ? table.entries.length : 5));
  countInput.value = count;
  state.lastResults = drawEntries(table.entries, count, unique).map((entry, colorIndex) => ({ entry, roll: rollLabel(entry, table, table.entries.indexOf(entry)), colorIndex }));
  renderSelectedTable();
  renderResults();
}

function renderResults() {
  const table = selectedTable();
  const hasResults = state.lastResults.length > 0;
  const isMatrix = table?.type === 'matrix';
  $('#clear-button').disabled = !hasResults;
  $('#results-subtitle').hidden = hasResults;
  $('#results-subtitle').textContent = 'Wyniki losowania pojawią się tutaj i zostaną zaznaczone w tabeli.';
  if (isMatrix) {
    const rolls = [...new Set(state.lastResults.map(result => result.rollIndex))];
    $('#result-cards').innerHTML = rolls.map(rollIndex => {
      const results = state.lastResults.filter(result => result.rollIndex === rollIndex);
      const first = results[0];
      const color = first.colorIndex % 5 + 1;
      const outcomes = results.map(result => `<span class="matrix-outcome"><small>${escapeHtml(result.column)}</small><strong>${escapeHtml(entryLabel(result.entry, table))}</strong></span>`).join('');
      return `<article class="result-card roll-color-${color} matrix-result-card" tabindex="0" role="button" data-roll-index="${rollIndex}" aria-label="Pokaż rzut ${rollIndex + 1} w tabeli"><span class="result-index">${String(rollIndex + 1).padStart(2, '0')}</span><span class="result-detail"><strong>Rzut k100</strong><small>Wynik ${escapeHtml(first.roll)} · każda zaznaczona kolumna</small><span class="matrix-outcomes">${outcomes}</span></span><span class="result-roll">${escapeHtml(first.roll)}</span></article>`;
    }).join('');
    return;
  }
  $('#result-cards').innerHTML = state.lastResults.map((result, index) => {
    const color = result.colorIndex % 5 + 1;
    return `<article class="result-card roll-color-${color}" tabindex="0" role="button" data-entry-index="${table.entries.indexOf(result.entry)}" aria-label="Pokaż wynik ${index + 1} w tabeli"><span class="result-index">${String(index + 1).padStart(2, '0')}</span><span class="result-detail"><strong>${escapeHtml(entryLabel(result.entry, table))}</strong><small>Wyrzucony wiersz</small></span><span class="result-roll">${escapeHtml(result.roll)}</span></article>`;
  }).join('');
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2200);
}

tableSelect.addEventListener('change', () => {
  state.lastResults = [];
  const saved = preferences.games?.[state.game]?.tables?.[tablePreferenceKey(selectedTable())];
  countInput.value = String(Math.max(1, Math.min(5, Number(saved?.drawCount) || 1)));
  $('#unique-draw').checked = saved?.unique !== false;
  updateTableDescription(); renderSelectedTable(); renderResults(); syncTableUrl(selectedTable()); savePreferences();
});
$('#matrix-column-options').addEventListener('change', () => { state.lastResults = []; renderSelectedTable(); renderResults(); savePreferences(); });
drawButton.addEventListener('click', draw);
$('#minus-count').addEventListener('click', () => { countInput.value = Math.max(1, Number(countInput.value) - 1); savePreferences(); });
$('#plus-count').addEventListener('click', () => { countInput.value = Math.min(Number(countInput.max), Number(countInput.value) + 1); savePreferences(); });
countInput.addEventListener('change', () => { countInput.value = Math.max(1, Math.min(Number(countInput.max), Number(countInput.value) || 1)); savePreferences(); });
$('#unique-draw').addEventListener('change', () => { updateCountLimit(); savePreferences(); });
$('#clear-button').addEventListener('click', () => { state.lastResults = []; renderSelectedTable(); renderResults(); });
function navigateToResult(card) {
  let target;
  if (card.hasAttribute('data-roll-index')) {
    const result = state.lastResults.find(item => item.rollIndex === Number(card.dataset.rollIndex));
    if (result) target = $('#live-table-body').querySelector(`tr[data-entry-index="${selectedTable().entries.indexOf(result.entry)}"] td[data-column-index="${result.columnIndex}"]`);
  } else {
    target = $('#live-table-body').querySelector(`tr[data-entry-index="${card.dataset.entryIndex}"]`);
  }
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}
$('#result-cards').addEventListener('click', event => {
  const card = event.target.closest('.result-card');
  if (card) navigateToResult(card);
});
$('#result-cards').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const card = event.target.closest('.result-card');
  if (!card) return;
  event.preventDefault();
  navigateToResult(card);
});
$('#help-button').addEventListener('click', () => $('#about-dialog').showModal());
$('#preview-table-button').addEventListener('click', event => {
  event.preventDefault();
  const url = new URL('/preview/', window.location.origin);
  url.searchParams.set('game', state.game);
  url.searchParams.set('table', selectedTable()?.id || String(Number(tableSelect.value)));
  window.location.assign(url.href);
});
loadGame(document.body.dataset.game || 'warhammer').catch(() => { $('#sidebar-table-count').textContent = '!'; showToast('Nie uda\u0142o si\u0119 pobra\u0107 danych. Sprawd\u017a serwer Django.'); });
