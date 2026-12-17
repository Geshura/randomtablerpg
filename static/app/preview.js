const params = new URLSearchParams(location.search);
const game = params.get('game');
const legacyTableIds = {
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
const requestedTableId = params.get('table');
const tableId = legacyTableIds[requestedTableId] || requestedTableId;
document.querySelector('#print-button')?.addEventListener('click', () => window.print());
const printWhenReady = params.get('print') === '1';
function printAfterRender() {
  if (!printWhenReady) return;
  Promise.resolve(document.fonts?.ready).then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    .then(() => window.print());
}
const gamePage = game === 'cthulhu' ? '/zewcthulhu7ed/' : '/wfrp4ed/';
const escapeHtml = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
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
    return '<span class="condition-badge" tabindex="0" role="note" aria-label="Stan: ' + key + '. ' + description + '" data-tooltip="' + escapeHtml(description) + '"><span aria-hidden="true">' + icon + '</span>' + key + '</span>';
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
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${below ? rect.bottom + 8 : Math.max(12, rect.top - tipRect.height - 8)}px`;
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
function renderHitLocation(table, cell, index) {
  if (table.id !== 'miejsce-trafienia' || index !== 1) return withStateBadges(escapeHtml(cell));
  const target = /głowa/i.test(cell) ? 'rany-krytyczne-glowy' : /ramię/i.test(cell) ? 'rany-krytyczne-rak' : /korpus/i.test(cell) ? 'rany-krytyczne-korpusu' : /nog[aię]/i.test(cell) ? 'rany-krytyczne-nog' : null;
  return target ? '<a class="hit-location-link" href="/wfrp4ed/?table=' + target + '">' + escapeHtml(cell) + ' <span aria-hidden="true">↗</span></a>' : escapeHtml(cell);
}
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
function polishCountNoun(count, singular, few, many) {
  if (count === 1) return singular;
  const lastTwo = count % 100;
  const last = count % 10;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}
async function renderPreview() {
  const back = document.querySelector('#preview-back');
  back.href = gamePage;
  if (!['warhammer', 'cthulhu'].includes(game) || !tableId) throw new Error('invalid table');
  const response = await fetch('/api/tables/' + encodeURIComponent(game) + '/');
  if (!response.ok) throw new Error('game data unavailable');
  const gameData = await response.json();
  const table = gameData.tables.find(candidate => candidate.id === tableId)
    || (/^\d+$/.test(tableId) ? gameData.tables[Number(tableId)] : null);
  if (!table) throw new Error('table not found');
  if (requestedTableId !== table.id) {
    params.set('table', table.id);
    history.replaceState({}, '', `${location.pathname}?${params.toString()}`);
  }
  const reference = table.type === 'reference' || table.type === 'reference-matrix';
  const matrix = table.type === 'matrix' || table.type === 'reference-matrix' || table.type === 'roll-matrix';
  const twoColumnReference = reference && table.columns?.length === 2;
  const countLabel = table.type === 'matrix'
    ? polishCountNoun(table.entries.length, 'wiersz', 'wiersze', 'wierszy')
    : table.type === 'reference-matrix' || table.type === 'roll-matrix'
      ? polishCountNoun(table.entries.length, 'wynik', 'wyniki', 'wyników')
    : twoColumnReference
      ? polishCountNoun(table.entries.length, 'wiersz', 'wiersze', 'wierszy')
    : reference
      ? polishCountNoun(table.entries.length, 'poziom', 'poziomy', 'poziomów')
      : polishCountNoun(table.entries.length, 'wynik', 'wyniki', 'wyników');
  document.title = table.title + ' \u2014 Podgl\u0105d tabeli';
  document.querySelector('#preview-title').textContent = table.title;
  document.querySelector('#preview-description').textContent = table.description + ' \u00b7 ' + table.entries.length + ' ' + countLabel;
  const head = document.querySelector('#table-preview-head');
  const body = document.querySelector('#table-preview-body');
  const notes = document.querySelector('#table-notes');
  if (matrix) {
    head.innerHTML = '<tr>' + table.columns.map(label => '<th scope="col">' + escapeHtml(label) + '</th>').join('') + '</tr>';
    body.innerHTML = table.entries.map(entry => '<tr>' + [entry.class, ...entry.cells].map((cell, index) => {
      const cellClass = table.type === 'roll-matrix'
        ? (index === 0 ? 'preview-roll' : index === 1 ? 'preview-name' : 'preview-detail preview-detail-' + index)
        : (index === 0 ? 'preview-class' : index === 1 ? 'preview-name' : 'preview-roll');
      return '<td class="' + cellClass + '">' + renderHitLocation(table, cell, index) + '</td>';
    }).join('') + '</tr>').join('');
    notes.hidden = !table.notes?.length;
    notes.innerHTML = (table.notes || []).map(note => '<li>' + escapeHtml(note) + '</li>').join('');
    document.querySelector('.table-preview-scroll').classList.add('matrix-preview');
    document.querySelector('.table-preview-scroll').classList.toggle('roll-matrix-preview', table.type === 'roll-matrix');
    document.querySelector('.table-preview').classList.toggle('roll-matrix-preview', table.type === 'roll-matrix');
    const criticalWounds = table.type === 'roll-matrix' && table.columns?.length === 4 && table.id.startsWith('rany-krytyczne-');
    document.querySelector('.table-preview-scroll').classList.toggle('critical-wounds-preview', criticalWounds);
    document.querySelector('.table-preview').classList.toggle('critical-wounds-preview', criticalWounds);
    printAfterRender();
    return;
  }
  document.querySelector('.table-preview-scroll').classList.remove('matrix-preview');
  notes.hidden = true;
  if (twoColumnReference) {
    head.innerHTML = '<tr>' + table.columns.map(label => '<th scope="col">' + escapeHtml(label) + '</th>').join('') + '</tr>';
    body.innerHTML = table.entries.map(entry => '<tr><td class="preview-roll">' + escapeHtml(entry.rank) + '</td><td class="preview-name">' + renderHitLocation(table, entry.name, 1) + '</td></tr>').join('');
    printAfterRender();
    return;
  }
  document.querySelector('#preview-roll-heading').textContent = reference ? 'Poziom' : 'Rzut';
  body.innerHTML = table.entries.map((entry, index) => {
    const roll = reference ? entry.rank : rollLabel(entry, table, index);
    const categoryInName = /^lustria-[1-6]$/.test(table.id || '') && entry.description;
    const description = categoryInName ? '' : (entry.description || '\u2014');
    return '<tr><td class="preview-roll">' + escapeHtml(roll) + '</td><td class="preview-name">' + escapeHtml(entryLabel(entry, table)) + '</td><td>' + withStateBadges(escapeHtml(description)).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('');
  printAfterRender();
}
renderPreview().catch(() => {
  document.querySelector('#preview-title').textContent = 'Nie znaleziono tabeli';
  document.querySelector('#preview-error').hidden = false;
});
