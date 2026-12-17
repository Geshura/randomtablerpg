const params = new URLSearchParams(location.search);
const game = params.get('game');
const tableIndex = Number(params.get('table'));
const printWhenReady = params.get('print') === '1';
const gamePage = game === 'cthulhu' ? 'cthulhu7ed.html' : 'warhammer4ed.html';
const printTableWhenReady = () => { if (printWhenReady) setTimeout(() => window.print(), 180); };
const escapeHtml = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
function rollLabel(entry, table, index) {
  if (entry.roll) return entry.roll;
  const min = Number(table.minRoll ?? 1), max = Number(table.maxRoll ?? table.entries.length);
  const first = min + Math.floor(index * (max - min + 1) / table.entries.length);
  const last = min + Math.floor((index + 1) * (max - min + 1) / table.entries.length) - 1;
  const pad = max >= 100 ? 2 : 1;
  return first === last ? String(first).padStart(pad, '0') : String(first).padStart(pad, '0') + '\u2013' + String(last).padStart(pad, '0');
}
function entryLabel(entry, table) {
  return /^lustria-[1-6]$/.test(table?.id || '') && entry.description
    ? `${entry.name} (${entry.description})`
    : entry.name;
}
async function renderPreview() {
  const back = document.querySelector('#preview-back');
  back.href = gamePage;
  if (!['warhammer', 'cthulhu'].includes(game) || !Number.isInteger(tableIndex) || tableIndex < 0) throw new Error('invalid table');
  let gameData;
  try {
    const response = await fetch('api/tables.php?game=' + encodeURIComponent(game));
    if (response.ok) gameData = await response.json();
  } catch {}
  if (!gameData) {
    const response = await fetch('data/' + encodeURIComponent(game) + '.json');
    if (!response.ok) throw new Error('game data unavailable');
    gameData = await response.json();
  }
  const table = gameData.tables[tableIndex];
  if (!table) throw new Error('table not found');
  const reference = table.type === 'reference';
  const matrix = table.type === 'matrix';
  const countLabel = reference ? 'poziomy' : matrix ? 'wierszy' : 'wyników';
  document.title = table.title + ' \u2014 Podgl\u0105d tabeli';
  document.querySelector('#preview-title').textContent = table.title;
  document.querySelector('#preview-description').textContent = table.description + ' \u00b7 ' + table.entries.length + ' ' + countLabel;
  const head = document.querySelector('#table-preview-head');
  const body = document.querySelector('#table-preview-body');
  const notes = document.querySelector('#table-notes');
  if (matrix) {
    head.innerHTML = '<tr>' + table.columns.map(label => '<th scope="col">' + escapeHtml(label) + '</th>').join('') + '</tr>';
    body.innerHTML = table.entries.map(entry => '<tr>' + [entry.class, ...entry.cells].map((cell, index) => '<td class="' + (index === 0 ? 'preview-class' : index === 1 ? 'preview-name' : 'preview-roll') + '">' + escapeHtml(cell) + '</td>').join('') + '</tr>').join('');
    notes.hidden = !table.notes?.length;
    notes.innerHTML = (table.notes || []).map(note => '<li>' + escapeHtml(note) + '</li>').join('');
    document.querySelector('.table-preview-scroll').classList.add('matrix-preview');
    printTableWhenReady();
    return;
  }
  document.querySelector('.table-preview-scroll').classList.remove('matrix-preview');
  notes.hidden = true;
  document.querySelector('#preview-roll-heading').textContent = reference ? 'Poziom' : 'Rzut';
  body.innerHTML = table.entries.map((entry, index) => {
    const roll = reference ? entry.rank : rollLabel(entry, table, index);
    const categoryInName = /^lustria-[1-6]$/.test(table.id || '') && entry.description;
    const description = categoryInName ? '' : (entry.description || '\u2014');
    return '<tr><td class="preview-roll">' + escapeHtml(roll) + '</td><td class="preview-name">' + escapeHtml(entryLabel(entry, table)) + '</td><td>' + escapeHtml(description).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('');
  printTableWhenReady();
}
renderPreview().catch(() => {
  document.querySelector('#preview-title').textContent = 'Nie znaleziono tabeli';
  document.querySelector('#preview-error').hidden = false;
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
