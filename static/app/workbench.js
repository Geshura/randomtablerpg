const state = { game: 'warhammer', tables: [], lastResults: [] };
const PREFERENCES_KEY = 'randomtablerpg-workbench';
const LEGACY_PREFERENCES_KEY = 'kosc-i-los-workbench';
const TABLE_ID_RENAMES = {
  occupations: 'zawody',
  professions: 'profesje',
  'street-encounters': 'zaczepki-na-ulicy',
  'lustria-professions-by-culture': 'profesje-lustria',
  'lustria-1': 'lustria-ludzie-ze-starego-swiata',
  'lustria-2': 'lustria-norsmeni',
  'lustria-3': 'lustria-krasnoludy',
  'lustria-4': 'lustria-niziolki',
  'lustria-5': 'lustria-wysokie-elfy',
  'lustria-6': 'lustria-lesne-elfy',
  'lustria-ref-1': 'lustria-sciezka-rozwoju-tlumaczka',
  'lustria-ref-2': 'lustria-sciezka-rozwoju-wyrocznia',
  'lustria-ref-3': 'lustria-sciezka-rozwoju-mistrz-przetrwania',
  'lustria-ref-4': 'lustria-sciezka-rozwoju-pionier',
  'handbook-hit-location': 'miejsce-trafienia',
  'handbook-critical-head': 'rany-krytyczne-glowy',
  'handbook-critical-arms': 'rany-krytyczne-rak',
  'handbook-critical-torso': 'rany-krytyczne-korpusu',
  'handbook-critical-legs': 'rany-krytyczne-nog',
  'handbook-mental-corruption': 'zepsucie-psychiczne',
  'handbook-physical-corruption': 'zepsucie-fizyczne',
  'handbook-divine-wrath': 'gniew-bogow',
  'handbook-minor-manifestation': 'manifestacja-mniejsza',
  'handbook-major-manifestation': 'manifestacja-wieksza',
};
function readPreferences() {
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY) || localStorage.getItem(LEGACY_PREFERENCES_KEY);
    if (stored && !localStorage.getItem(PREFERENCES_KEY)) localStorage.setItem(PREFERENCES_KEY, stored);
    const saved = JSON.parse(stored || '{}');
    if (!saved || typeof saved !== 'object') return {};
    for (const game of Object.values(saved.games || {})) {
      if (TABLE_ID_RENAMES[game.tableId]) game.tableId = TABLE_ID_RENAMES[game.tableId];
      const tables = game.tables || {};
      for (const [oldId, newId] of Object.entries(TABLE_ID_RENAMES)) {
        if (tables[oldId] && !tables[newId]) tables[newId] = tables[oldId];
        delete tables[oldId];
      }
    }
    return saved;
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
    sinPoints: Math.max(0, Math.trunc(Number($('#sin-points').value) || 0)),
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
function removeLegacyPreviewLinks() {
  document.querySelectorAll('.preview-table-button, #preview-table-button, a, button').forEach(element => {
    if (element.matches('.preview-table-button, #preview-table-button') || /otwórz\s+widok\s+do\s+druku/i.test(element.textContent)) element.remove();
  });
}
removeLegacyPreviewLinks();
const tableSelect = $('#table-select');
const tableSearch = $('#table-search');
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
    const resolvedUrlTable = TABLE_ID_RENAMES[urlTable] || urlTable;
    const urlIndex = state.tables.findIndex((table, index) => table.id === resolvedUrlTable || String(index) === urlTable);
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
    $('#sin-points').value = String(Math.max(0, Math.trunc(Number(savedTableSettings.sinPoints) || 0)));
  }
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
const STATUS_DETAILS = {
  'Krwawienie': ['🩸', 'Bohater krwawi. Otrzymuje 1 Ranę pod koniec każdej Rundy, niezależnie od innych modyfikatorów. Testy Odporności przeciw Ropiejącym Ranom, Pomniejszym Infekcjom i Zatruciu Krwi są obarczone karą −10. Przy Żywotności 0 postać przestaje otrzymywać Rany, pada nieprzytomna i co rundę wykonuje rzut na śmierć z wykrwawienia: 10% za każdy poziom Krwawienia. Dublet zmniejsza Krwawienie o 1 poziom. Test Leczenia usuwa 1 poziom oraz dodatkowy poziom za każdy PS; zaklęcia i modlitwy leczące Rany również usuwają poziomy. Po usunięciu wszystkich poziomów postać otrzymuje 1 poziom Zmęczenia.'],
  'Oszołomienie': ['✴', 'Postać potężnie oberwała w głowę lub jest zdezorientowana. Nie może podejmować Akcji, ale może przemieszczać się z połową swojej Szybkości. Może bronić się w Testach Przeciwstawnych, ale nie przy pomocy Języka (Magicznego). We wszystkich Testach otrzymuje karę −10. Atakujący ją w walce wręcz zyskuje +1 do Przewagi przed rzutem. Pod koniec każdej Rundy wykonuje Wymagający (+0) Test Odporności. Sukces zmniejsza Oszołomienie o 1 poziom, a każdy PS zmniejsza je o kolejny poziom. Po usunięciu wszystkich poziomów postać otrzymuje 1 poziom Zmęczenia, jeśli dotychczas go nie miała.'],
  'Oślepienie': ['◉', 'Nagły rozbłysk światła lub coś, co dostało się postaci do oczu, utrudnia jej widzenie. Wszystkie Testy wykorzystujące wzrok są obarczone karą −10. Atakujący Oślepioną postać zyskują premię +10 do trafienia. Oślepienie mija samoistnie: 1 poziom na koniec co drugiej Rundy.'],
  'Ogłuszenie': ['♫', 'Głośny huk, cios w głowę… nieważne. Postać nie jest w stanie słyszeć. Wszystkie Testy wykorzystujące słuch są obarczone karą −10. Atakujący postać z flanki lub od tyłu zyskują premię +10 do trafienia; premia ta nie zwiększa się wraz z poziomami Ogłuszenia. Ogłuszenie mija samoistnie: pod koniec każdej Rundy postać traci 1 poziom.'],
  'Panika': ['⚑', 'Przerażona postać musi w swojej Turze wykorzystać Ruch i Akcję, by jak najszybciej uciec i znaleźć kryjówkę poza zasięgiem wzroku wroga. Później może używać Ruchu i Akcji wyłącznie, by lepiej się ukryć. Otrzymuje karę −10 do Testów niezwiązanych z ucieczką lub ukrywaniem. Nie może wykonywać Testów usuwających Panikę, gdy jest Związana Walką. W innym przypadku pod koniec Rundy może wykonać Test Opanowania; sukces usuwa 1 poziom, a każdy PS kolejny. Pełna Runda spędzona w ukryciu, poza zasięgiem wzroku wroga, usuwa 1 poziom. Po usunięciu wszystkich poziomów postać otrzymuje 1 poziom Zmęczenia.'],
  'Pochwycenie': ['⛓', 'Postać została unieruchomiona przez liny, sieć, przeciwnika lub inne źródło. W swojej Turze nie może wykonać Ruchu, a Akcje wymagające poruszania się (w tym Zapasy) są obarczone karą −10. W ramach Akcji może wykonać przeciwstawny Test Siły przeciwko źródłu Pochwycenia. Zwycięstwo usuwa 1 poziom Pochwycenia, a każdy PS usuwa dodatkowy poziom.'],
  'Podpalenie': ['🔥', 'Postać płonie. Pod koniec każdej Rundy otrzymuje 1k10 Ran pomniejszonych o Bonus z Wytrzymałości i Punkty Pancerza na najgorzej chronionym miejscu ciała; zawsze otrzymuje co najmniej 1 Ranę. Każdy dodatkowy poziom Podpalenia dodaje +1 do Obrażeń. Udany Test Atletyki usuwa 1 poziom, a każdy PS usuwa kolejny. Trudność Testu zależy od okoliczności i otoczenia.'],
  'Zatrucie': ['☠', 'Postać została otruta lub wstrzyknięto jej jad. Trudność Testów usuwających Zatrucie zależy od trucizny. Pod koniec każdej Rundy otrzymuje 1 Ranę, niezależnie od innych modyfikatorów, oraz karę −10 do wszystkich Testów. Jeśli Żywotność spadnie do 0, nie można wyleczyć Ran, dopóki Zatrucie nie zostanie usunięte. Jeśli postać straci przytomność z powodu Zatrucia, po liczbie Rund równej jej Bonusowi z Wytrzymałości wykonuje Test Odporności; porażka oznacza śmierć. Pod koniec każdej Rundy może wykonać Test Odporności: sukces usuwa 1 poziom Zatrucia, a każdy PS usuwa kolejny. Test Leczenia działa tak samo. Po usunięciu wszystkich poziomów postać otrzymuje 1 poziom Zmęczenia.'],
  'Zaskoczenie': ['!', 'Postać została zaatakowana znienacka lub była nieprzygotowana. W swojej Turze nie może wykonać Akcji ani Ruchu i nie może bronić się w Testach Przeciwstawnych. Atakujący ją wręcz zyskują premię +20 do trafienia. Zaskoczenie nie ma poziomów. Mija pod koniec Rundy lub po pierwszym ataku wyprowadzonym w stronę postaci.'],
  'Powalenie': ['⬇', 'Postać pada na ziemię. W swojej Turze może wykorzystać Ruch, by wstać albo odczołgać się na odległość do połowy swojej Szybkości; jeśli jej Żywotność spadła do 0, może się tylko czołgać. Testy związane z poruszaniem się są obarczone karą −20, a atakujący postać wręcz zyskują premię +20 do trafienia. Powalenie nie ma poziomów i można je usunąć jedynie, wstając.'],
  'Utrata Przytomności': ['☾', 'Stan obejmuje nokaut, sen, magię i inne przyczyny utraty świadomości. Postać nie może nic zrobić w swojej Turze i nie zdaje sobie sprawy z tego, co dzieje się wokół niej. Przy ataku wręcz na nieprzytomny cel atakujący może ustalić wynik rzutu, jak po wydaniu Punktu Bohatera na efekt „Nie zawiodę”; według decyzji MG atak wręcz może też zabić cel. Ataki dystansowe działają podobnie, jeśli strzelec atakuje z bliska. Stan nie ma poziomów. Odzyskanie przytomności zależy od przyczyny. Wydanie Punktu Determinacji usuwa stan tylko do końca Rundy, jeśli jego przyczyna nadal występuje. Po odzyskaniu przytomności postać automatycznie otrzymuje stany Powalenie i Zmęczenie.'],
  'Zmęczenie': ['〰', 'Postać jest zmęczona lub zestresowana; zalecany jest odpoczynek. Wszystkie Testy otrzymują karę −10. Zmęczenie usuwa się zazwyczaj przez odpoczynek, zaklęcie lub boską interwencję. Jeśli wynika z przeciążenia, zmianę warunków — na przykład zmniejszenie ciężaru — można wykorzystać do usunięcia tego stanu.'],
};
function withStateBadges(escapedText) {
  return escapedText.replace(/Krwawienia|Krwawienie|Oszołomienia|Oszołomienie|Oślepienia|Oślepienie|Ogłuszenia|Ogłuszenie|Pochwycenia|Pochwycenie|Pochwycon[ayęe]?|Podpalenia|Podpalenie|Zatruciem|Zatrucia|Zatrucie|Paniki|Panikę|Panika|Powaleniem|Powalenie|Powalony|Zaskoczenie|Zaskoczona|Zaskoczony|Zaskoczeniu|Utrat(?:a|ę) Przytomności|Zmęczenia|Zmęczenie/g, match => {
    const key = match.startsWith('Krwaw') ? 'Krwawienie' : match.startsWith('Oszołom') ? 'Oszołomienie' : match.startsWith('Oślepi') ? 'Oślepienie' : match.startsWith('Ogłusz') ? 'Ogłuszenie' : match.startsWith('Pochwyc') ? 'Pochwycenie' : match.startsWith('Pochwycon') ? 'Pochwycenie' : match.startsWith('Podpal') ? 'Podpalenie' : match.startsWith('Zatruc') ? 'Zatrucie' : match.startsWith('Panik') ? 'Panika' : match.startsWith('Powal') ? 'Powalenie' : match.startsWith('Zaskocz') ? 'Zaskoczenie' : match.startsWith('Utrat') ? 'Utrata Przytomności' : 'Zmęczenie';
    const [icon, description] = STATUS_DETAILS[key];
    return `<span class="condition-badge" tabindex="0" role="note" aria-label="Stan: ${key}. ${description}" data-tooltip="${escapeHtml(description)}"><span aria-hidden="true">${icon}</span>${key}</span>`;
  });
}
function installConditionTooltips() {
  const tooltip = document.createElement('div');
  tooltip.className = 'condition-tooltip';
  tooltip.id = 'condition-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  const heading = document.createElement('div');
  heading.className = 'condition-tooltip-heading';
  const icon = document.createElement('span');
  icon.className = 'condition-tooltip-icon';
  icon.setAttribute('aria-hidden', 'true');
  const title = document.createElement('span');
  title.className = 'condition-tooltip-title';
  title.innerHTML = '<small>STAN POSTACI</small><strong></strong>';
  heading.append(icon, title);
  const copy = document.createElement('div');
  copy.className = 'condition-tooltip-copy';
  tooltip.append(heading, copy);
  document.body.append(tooltip);
  let activeBadge = null;
  const placeTooltip = () => {
    if (!activeBadge || tooltip.hidden) return;
    const rect = activeBadge.getBoundingClientRect();
    const tipRect = tooltip.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - tipRect.width - 12));
    const below = rect.bottom + tipRect.height + 12 <= window.innerHeight;
    const top = below ? rect.bottom + 8 : Math.max(12, rect.top - tipRect.height - 8);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  };
  const showTooltip = badge => {
    activeBadge = badge;
    icon.textContent = badge.querySelector('[aria-hidden="true"]')?.textContent || '•';
    title.querySelector('strong').textContent = badge.textContent.replace(icon.textContent, '').trim();
    copy.textContent = badge.dataset.tooltip || badge.getAttribute('aria-label') || '';
    badge.setAttribute('aria-describedby', tooltip.id);
    tooltip.hidden = false;
    placeTooltip();
  };
  const hideTooltip = badge => {
    if (!activeBadge || (badge && badge !== activeBadge)) return;
    activeBadge.removeAttribute('aria-describedby');
    activeBadge = null;
    tooltip.hidden = true;
  };
  document.addEventListener('pointerover', event => {
    const badge = event.target.closest?.('.condition-badge');
    if (badge) showTooltip(badge);
  });
  document.addEventListener('pointerout', event => {
    const badge = event.target.closest?.('.condition-badge');
    if (badge && !event.relatedTarget?.closest?.('.condition-badge')) hideTooltip(badge);
  });
  document.addEventListener('focusin', event => {
    const badge = event.target.closest?.('.condition-badge');
    if (badge) showTooltip(badge);
  });
  document.addEventListener('focusout', event => {
    const badge = event.target.closest?.('.condition-badge');
    if (badge && !badge.matches(':hover')) hideTooltip(badge);
  });
  window.addEventListener('scroll', placeTooltip, true);
  window.addEventListener('resize', placeTooltip);
}
installConditionTooltips();
const HIT_LOCATION_LINKS = [
  [/Głowa/i, 'rany-krytyczne-glowy'], [/ramię/i, 'rany-krytyczne-rak'], [/Korpus/i, 'rany-krytyczne-korpusu'], [/nog[aię]/i, 'rany-krytyczne-nog'],
];
function hitLocationLink(table, cell, index) {
  if (table.id !== 'miejsce-trafienia' || index !== 1) return withStateBadges(escapeHtml(cell));
  const target = HIT_LOCATION_LINKS.find(([pattern]) => pattern.test(String(cell)))?.[1];
  if (!target) return escapeHtml(cell);
  return `<a class="hit-location-link" href="/wfrp4ed/?table=${target}">${escapeHtml(cell)} <span aria-hidden="true">↗</span></a>`;
}
function normalizeSearchText(value) {
  return String(value ?? '').toLocaleLowerCase('pl-PL').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
}

function tableCountLabel(count) {
  if (count === 1) return 'TABELA';
  const lastTwo = count % 100;
  const last = count % 10;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'TABELE' : 'TABEL';
}

function polishCountNoun(count, singular, few, many) {
  if (count === 1) return singular;
  const lastTwo = count % 100;
  const last = count % 10;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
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
  const isReference = table.type === 'reference' || table.type === 'reference-matrix';
  const isMatrix = table.type === 'matrix';
  const isRollMatrix = table.type === 'roll-matrix';
  const isDivineWrath = table.id === 'gniew-bogow';
  const readOnly = isReference;
  $('.draw-panel').classList.toggle('is-matrix', isMatrix);
  $('.draw-panel').classList.toggle('is-roll-matrix', isRollMatrix);
  $('#sin-points-control').hidden = !isDivineWrath;
  $('#draw-controls').hidden = readOnly;
  $('#draw-unavailable').hidden = !readOnly;
  $('#matrix-column-picker').hidden = !isMatrix;
  $('#draw-hint').hidden = isMatrix;
  $('.count-control').hidden = isReference;
  $('.unique-control').hidden = isMatrix || isRollMatrix || isReference;
  $('.draw-label').textContent = isMatrix || isRollMatrix ? 'RZUĆ k100' : 'RZUĆ KOŚĆMI';
  drawButton.disabled = false;
  $('#draw-hint').textContent = isReference
    ? 'Wybrana tabela jest materiałem referencyjnym.'
    : isMatrix
      ? 'Każdy rzut k100 wskaże odpowiadający wiersz w każdej zaznaczonej rasie.'
      : isRollMatrix
        ? isDivineWrath
          ? 'Rzut k100 zostanie zwiększony o 10 za każdy Punkt Grzechu.'
          : 'Rzuć k100, aby wylosować wynik z tabeli.'
      : 'Wylosuj wynik z tabeli powyżej.';
  if (isMatrix) renderMatrixColumnOptions(table);
  updateCountLimit();
}

function renderTableNav() {
  const nav = $('#table-nav');
  nav.replaceChildren();
  const query = normalizeSearchText(tableSearch.value.trim());
  const filteredTables = state.tables.filter(table => {
    const searchable = normalizeSearchText(`${table.title} ${table.id} ${table.description || ''}`);
    return query.split(/\s+/).every(term => searchable.includes(term));
  });
  $('#sidebar-table-count').textContent = query ? `${filteredTables.length}/${state.tables.length}` : String(state.tables.length);
  $('#table-nav-empty').hidden = filteredTables.length > 0;
  [...filteredTables]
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
  const matrixLayout = matrix || table.type === 'reference-matrix' || table.type === 'roll-matrix';
  const reference = table.type === 'reference' || table.type === 'reference-matrix';
  const twoColumnReference = reference && table.columns?.length === 2;
  $('#selected-table-title').textContent = table.title;
  const countNoun = matrixLayout
    ? polishCountNoun(table.entries.length, 'wiersz', 'wiersze', 'wierszy')
      : twoColumnReference
        ? polishCountNoun(table.entries.length, 'wiersz', 'wiersze', 'wierszy')
        : reference
      ? polishCountNoun(table.entries.length, 'poziom', 'poziomy', 'poziomów')
      : polishCountNoun(table.entries.length, 'wynik', 'wyniki', 'wyników');
  $('#selected-table-summary').textContent = `${table.description} · ${table.entries.length} ${countNoun}`;
  const head = $('#live-table-head');
  const body = $('#live-table-body');
  $('.live-table').classList.toggle('is-roll-matrix', table.type === 'roll-matrix');
  $('.live-table').classList.toggle('is-critical-wounds', table.type === 'roll-matrix' && table.columns?.length === 4 && table.id.startsWith('rany-krytyczne-'));
  $('.live-table-scroll').classList.toggle('is-roll-matrix', table.type === 'roll-matrix');
  if (matrixLayout) {
    head.innerHTML = `<tr>${table.columns.map(label => `<th scope="col">${escapeHtml(label)}</th>`).join('')}</tr>`;
    body.innerHTML = table.entries.map(entry => {
      const entryIndex = table.entries.indexOf(entry);
      const rowResults = resultsForEntry(table, entryIndex);
      const rowClasses = rowResults.map(result => `roll-color-${result.colorIndex % 5 + 1}`).join(' ');
      return `<tr data-entry-index="${entryIndex}"${rowResults.length ? ` class="is-rolled ${rowClasses}"` : ''}>${[entry.class, ...entry.cells].map((cell, index) => {
        const rolled = rowResults.filter(result => result.columnIndex === index);
        const colorClasses = rolled.map(result => `roll-color-${result.colorIndex % 5 + 1}`).join(' ');
        const baseClass = table.type === 'roll-matrix'
          ? (index === 0 ? 'table-roll' : index === 1 ? 'table-profession' : `table-detail table-detail-${index}`)
          : (index === 0 ? 'table-class' : index === 1 ? 'table-profession' : 'table-roll');
        const className = `${baseClass}${rolled.length ? ` is-rolled-cell ${colorClasses}` : ''}`;
        return `<td data-column-index="${index}" class="${className}">${hitLocationLink(table, cell, index)}</td>`;
      }).join('')}</tr>`;
    }).join('');
  } else if (twoColumnReference) {
    head.innerHTML = `<tr>${table.columns.map(label => `<th scope="col">${escapeHtml(label)}</th>`).join('')}</tr>`;
    body.innerHTML = table.entries.map((entry, index) => `<tr data-entry-index="${index}"><td class="table-roll">${escapeHtml(entry.rank)}</td><td class="table-profession">${hitLocationLink(table, entry.name, 1)}</td></tr>`).join('');
  } else {
    head.innerHTML = `<tr><th scope="col">${reference ? 'Poziom' : 'Rzut'}</th><th scope="col">${reference ? 'Profesja' : 'Wynik'}</th><th scope="col">Opis</th></tr>`;
    body.innerHTML = table.entries.map((entry, index) => {
      const roll = reference ? entry.rank : rollLabel(entry, table, index);
      const inTitle = /^lustria-[1-6]$/.test(table.id || '') && entry.description;
      const description = inTitle ? '' : (entry.description || '—');
      const rolled = resultsForEntry(table, index);
      const colorClasses = rolled.map(result => `roll-color-${result.colorIndex % 5 + 1}`).join(' ');
      return `<tr data-entry-index="${index}"${rolled.length ? ` class="is-rolled ${colorClasses}"` : ''}><td class="table-roll">${escapeHtml(roll)}</td><td class="table-profession">${escapeHtml(entryLabel(entry, table))}</td><td>${withStateBadges(escapeHtml(description)).replace(/\n/g, '<br>')}</td></tr>`;
    }).join('');
  }
  const notes = $('#live-table-notes');
  notes.hidden = !table.notes?.length;
  notes.innerHTML = (table.notes || []).map(note => `<li>${escapeHtml(note)}</li>`).join('');
}
function resultEntryIndex(result, table = selectedTable()) {
  if (Number.isInteger(result.entryIndex)) return result.entryIndex;
  return table?.entries?.indexOf(result.entry) ?? -1;
}
function resultsForEntry(table, entryIndex) {
  return state.lastResults.filter(result => resultEntryIndex(result, table) === entryIndex);
}
function createDrawResult(table, entry, details = {}) {
  const entryIndex = table.entries.indexOf(entry);
  return { entry, entryIndex, roll: details.roll ?? rollLabel(entry, table, entryIndex), ...details };
}
function updateCountLimit() {
  const table = selectedTable();
  if (!table) return;
  const limit = table.type === 'matrix' || table.type === 'roll-matrix' || !$('#unique-draw').checked ? 5 : Math.min(5, table.entries.length);
  countInput.min = '1';
  countInput.max = String(Math.max(1, limit));
  const value = Math.max(1, Math.min(Number(countInput.max), Number.parseInt(countInput.value, 10) || 1));
  countInput.value = String(value);
  $('#minus-count').disabled = value <= 1;
  $('#plus-count').disabled = value >= Number(countInput.max);
}

function changeDrawCount(delta) {
  updateCountLimit();
  countInput.value = String(Math.max(1, Math.min(Number(countInput.max), Number(countInput.value) + delta)));
  updateCountLimit();
  savePreferences();
}

function rollNumber(value) {
  return String(value).trim() === '00' ? 100 : Number(value);
}

function rollRange(entry) {
  const value = String(entry.roll ?? '').trim();
  const openEnded = value.match(/^(\d+)\s*\+$/);
  if (openEnded) return [rollNumber(openEnded[1]), Infinity];
  const match = value.match(/^(\d+)(?:\s*[-\u2013\u2014]\s*(\d+))?$/);
  if (!match) return null;
  return [rollNumber(match[1]), rollNumber(match[2] ?? match[1])];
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
  return match ? [rollNumber(match[1]), rollNumber(match[2] ?? match[1])] : null;
}

function draw() {
  const table = selectedTable();
  if (!table?.entries?.length || table.type === 'reference') return;
  if (table.type === 'matrix') {
    const selectedColumns = [...document.querySelectorAll('input[name="matrix-column"]:checked')];
    if (!selectedColumns.length) {
      showToast('Wybierz co najmniej jedną rasę.');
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
        return [createDrawResult(table, entry, { roll: String(roll).padStart(2, '0'), column: table.columns[columnIndex], columnIndex, colorIndex: rollIndex, rollIndex })];
      });
    }).flat();
    if (state.lastResults.length < count * selectedColumns.length) {
      showToast('Dla części wyników nie znaleziono pasującego wiersza.');
    }
    renderSelectedTable();
    renderResults();
    return;
  }
  if (table.type === 'roll-matrix') {
    const count = Math.max(1, Math.min(5, Number(countInput.value) || 1));
    countInput.value = String(count);
    const sinPoints = table.id === 'gniew-bogow' ? Math.max(0, Math.trunc(Number($('#sin-points').value) || 0)) : 0;
    if (table.id === 'gniew-bogow') $('#sin-points').value = String(sinPoints);
    state.lastResults = Array.from({ length: count }, (_, colorIndex) => {
      const baseValue = Math.floor(Math.random() * 100) + 1;
      const value = baseValue + sinPoints * 10;
      const entry = table.entries.find(candidate => {
        const range = rollRange(candidate);
        return range && range[0] <= value && value <= range[1];
      });
      return entry ? createDrawResult(table, entry, { roll: value === 100 ? '00' : String(value).padStart(2, '0'), baseRoll: baseValue === 100 ? '00' : String(baseValue).padStart(2, '0'), sinPoints, colorIndex }) : null;
    }).filter(Boolean);
    renderSelectedTable();
    renderResults();
    return;
  }
  const unique = $('#unique-draw').checked;
  const count = Math.max(1, Math.min(5, Number(countInput.value) || 1, unique ? table.entries.length : 5));
  countInput.value = count;
  state.lastResults = drawEntries(table.entries, count, unique).map((entry, colorIndex) => createDrawResult(table, entry, { colorIndex }));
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
    const detailLabel = table.type === 'roll-matrix' ? 'Rzut k100' : 'Wyrzucony wiersz';
    const detail = result.sinPoints
      ? `Rzut ${escapeHtml(result.baseRoll)} + ${result.sinPoints} × 10 Punktów Grzechu = ${escapeHtml(result.roll)}`
      : detailLabel;
    return `<article class="result-card roll-color-${color}" tabindex="0" role="button" data-entry-index="${resultEntryIndex(result, table)}" aria-label="Pokaż wynik ${index + 1} w tabeli"><span class="result-index">${String(index + 1).padStart(2, '0')}</span><span class="result-detail"><strong>${escapeHtml(entryLabel(result.entry, table))}</strong><small>${detail}</small></span><span class="result-roll">${escapeHtml(result.roll)}</span></article>`;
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
  $('#sin-points').value = String(Math.max(0, Math.trunc(Number(saved?.sinPoints) || 0)));
  $('#unique-draw').checked = saved?.unique !== false;
  updateTableDescription(); renderSelectedTable(); renderResults(); syncTableUrl(selectedTable()); savePreferences();
});
tableSearch.addEventListener('input', renderTableNav);
$('#matrix-column-options').addEventListener('change', () => { state.lastResults = []; renderSelectedTable(); renderResults(); savePreferences(); });
drawButton.addEventListener('click', draw);
$('#minus-count').addEventListener('click', () => changeDrawCount(-1));
$('#plus-count').addEventListener('click', () => changeDrawCount(1));
countInput.addEventListener('change', () => { updateCountLimit(); savePreferences(); });
$('#sin-points').addEventListener('change', () => { $('#sin-points').value = String(Math.max(0, Math.trunc(Number($('#sin-points').value) || 0))); savePreferences(); });
$('#unique-draw').addEventListener('change', () => { updateCountLimit(); savePreferences(); });
const clearDialog = $('#clear-confirm-dialog');
$('#clear-button').addEventListener('click', () => {
  if (state.lastResults.length) clearDialog.showModal();
});
$('#cancel-clear-button').addEventListener('click', () => clearDialog.close());
$('#confirm-clear-button').addEventListener('click', () => {
  state.lastResults = [];
  clearDialog.close();
  renderSelectedTable();
  renderResults();
});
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
$('#toolbar-print-button').addEventListener('click', () => {
  const table = selectedTable();
  if (!table) return;
  const previewPath = $('#toolbar-print-button').dataset.previewUrl;
  const url = new URL(previewPath?.startsWith('/') ? previewPath : '/preview/', window.location.href);
  url.searchParams.set('game', state.game);
  url.searchParams.set('table', table.id || String(Number(tableSelect.value)));
  url.searchParams.set('print', '1');
  window.location.assign(url.href);
});
loadGame(document.body.dataset.game || 'warhammer').catch(() => { $('#sidebar-table-count').textContent = '!'; showToast('Nie uda\u0142o si\u0119 pobra\u0107 danych. Sprawd\u017a serwer Django.'); });
