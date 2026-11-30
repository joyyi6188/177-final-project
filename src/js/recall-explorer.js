// Q1/Q2 share the existing processed CSV and Q4's data request.
let recallRecordsPromise;
function loadRecallRecords() {
  if (!recallRecordsPromise) recallRecordsPromise = d3.csv('data/processed/recalls_clean.csv');
  return recallRecordsPromise;
}

async function showRecallSearchAndCompletion() {
  const $ = selector => document.querySelector(selector);
  const maker = $('#manufacturer'), query = $('#model-query'), type = $('#recall-type');
  const dialog = $('#recall-detail');
  let selectedYear = null, selectedComponent = null, page = 0;
  let appliedSearch = null;
  const fmt = value => Number(value).toLocaleString('en-US');
  const percent = value => `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
  function element(tag, text, parent, className) {
    const node = document.createElement(tag);
    if (text !== null) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  $('#close-detail').addEventListener('click', () => dialog.close());
  try {
    const records = await loadRecallRecords();
    const manufacturers = [...new Set(records.map(r => r.manufacturer))].sort();
    manufacturers.forEach(name => { const option = element('option', name, maker); option.value = name; });
    [maker, query, type].forEach(control => { control.disabled = false; });
    // Keep the existing select as filter state; the searchable picker is its UI.
    const makerInput = $('#manufacturer-search'), makerList = $('#manufacturer-options');
    const makerToggle = $('#manufacturer-toggle');
    function matchingManufacturerNames() {
      const words = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      return [...new Set(records.filter(record =>
        (!type.value || record.recall_type === type.value) &&
        words.every(word => record.model_search_text.includes(word))
      ).map(record => record.manufacturer))].sort();
    }
    let visibleMakers = [], activeMaker = -1;
    makerInput.disabled = false; makerToggle.disabled = false;
    $('#search-recalls').disabled = false;
    function closeMakers() {
      makerList.hidden = true; makerInput.setAttribute('aria-expanded', 'false');
      makerToggle.setAttribute('aria-expanded', 'false'); makerInput.removeAttribute('aria-activedescendant');
      makerInput.value = maker.value; $('#manufacturer-count').textContent = '';
    }
    function chooseMaker(name) {
      maker.value = name; closeMakers(); makerInput.focus();
      closeMakers();
      updateKeywordExamples();
      markPendingSearch();
    }
    function highlightMaker(index) {
      activeMaker = index;
      [...makerList.querySelectorAll('[role="option"]')].forEach((node, i) => node.classList.toggle('keyboard-active', i === index));
      const node = makerList.querySelectorAll('[role="option"]')[index];
      if (node) { makerInput.setAttribute('aria-activedescendant', node.id); node.scrollIntoView({block: 'nearest'}); }
    }
    function openMakers(term = '') {
      makerList.replaceChildren(); makerList.hidden = false;
      makerInput.setAttribute('aria-expanded', 'true'); makerToggle.setAttribute('aria-expanded', 'true');
      makerInput.removeAttribute('aria-activedescendant'); activeMaker = -1;
      const search = term.trim().toLocaleLowerCase();
      const compatible = matchingManufacturerNames();
      // Always provide an escape from a restrictive manufacturer selection.
      visibleMakers = ['', ...compatible.filter(name => name.toLocaleLowerCase().includes(search))];
      const note = element('p', query.value.trim() ? 'Companies with matching model text in vehicle recalls' : 'Companies with vehicle recall records', makerList, 'manufacturer-empty');
      note.setAttribute('role', 'status');
      visibleMakers.forEach((name, index) => {
        const option = element('div', name || 'All manufacturers', makerList, 'manufacturer-option');
        option.id = `manufacturer-option-${index}`; option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', String(name === maker.value));
        option.addEventListener('click', () => chooseMaker(name));
      });
      if (visibleMakers.length === 1) element('p', 'No listed companies match. Check the model spelling or manufacturer search.', makerList, 'manufacturer-empty');
      $('#manufacturer-count').textContent = `${fmt(visibleMakers.filter(Boolean).length)} matching companies`;
      makerList.scrollTop = 0;
    }
    makerInput.addEventListener('focus', () => { makerInput.select(); openMakers(); });
    makerInput.addEventListener('click', () => { if (makerList.hidden) openMakers(); });
    makerInput.addEventListener('input', () => openMakers(makerInput.value));
    makerToggle.addEventListener('click', () => {
      if (!makerList.hidden) closeMakers();
      else { makerInput.focus(); makerInput.select(); openMakers(); }
    });
    makerInput.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault(); if (makerList.hidden) openMakers();
        if (visibleMakers.length) highlightMaker(event.key === 'ArrowDown' ? Math.min(activeMaker + 1, visibleMakers.length - 1) : activeMaker < 0 ? visibleMakers.length - 1 : Math.max(0, activeMaker - 1));
      } else if (event.key === 'Enter' && !makerList.hidden) {
        event.preventDefault();
        if (activeMaker >= 0) chooseMaker(visibleMakers[activeMaker]);
        else if (visibleMakers.length === 1) chooseMaker(visibleMakers[0]);
      } else if (event.key === 'Escape' || event.key === 'Tab') closeMakers();
    });
    document.addEventListener('pointerdown', event => { if (!event.target.closest('.manufacturer-picker')) closeMakers(); });
    const modelOptions = $('#model-options'), modelToggle = $('#model-toggle');
    modelToggle.disabled = false;
    function closeModels() {
      modelOptions.hidden = true; query.setAttribute('aria-expanded', 'false'); modelToggle.setAttribute('aria-expanded', 'false');
    }
    function updateKeywordExamples(filter = '') {
      const host = $('#keyword-examples'); host.replaceChildren();
      const scope = records.filter(r => (!maker.value || r.manufacturer === maker.value) && (!type.value || r.recall_type === type.value));
      const terms = ['Camry', 'Corolla', 'Civic', 'Accord', 'F-150', 'Model 3', 'LYRIQ', 'RAV4'];
      function option(text,value) {
        const button = element('button', text, host); button.type = 'button';
        button.addEventListener('click', () => { query.value = value; markPendingSearch(); query.focus(); closeModels(); });
      }
      option('All models', '');
      const available = terms.filter(term => term.toLowerCase().includes(filter.toLowerCase()) && scope.some(r => r.model_search_text.includes(term.toLowerCase())));
      available.forEach(term => option(term,term));
      if (!available.length) {
        const message = filter.trim()
          ? 'No model suggestions match this text. Choose All models to clear it, then Search, or check the spelling.'
          : 'No model suggestions are listed for this manufacturer. Keep All models and click Search to view its vehicle recalls.';
        element('small', message, host);
      }
    }
    function openModels(filter = '') {
      updateKeywordExamples(filter); modelOptions.hidden = false; query.setAttribute('aria-expanded', 'true'); modelToggle.setAttribute('aria-expanded','true');
    }
    modelToggle.addEventListener('click', () => { if (modelOptions.hidden) openModels(); else closeModels(); });
    query.addEventListener('click', () => { if (modelOptions.hidden) openModels(); });
    query.addEventListener('input', () => openModels(query.value.trim()));
    query.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') { event.preventDefault(); if (modelOptions.hidden) openModels(); modelOptions.querySelector('button')?.focus(); }
      if (event.key === 'Escape') closeModels();
    });
    modelOptions.addEventListener('keydown', event => {
      if (event.key === 'Escape') { closeModels(); query.focus(); }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault(); const options = [...modelOptions.querySelectorAll('button')];
        const index = options.indexOf(document.activeElement);
        options[Math.max(0, Math.min(options.length-1,index+(event.key === 'ArrowDown' ? 1 : -1)))]?.focus();
      }
    });
    document.addEventListener('pointerdown', event => { if (!event.target.closest('.q12-model-picker')) closeModels(); });
    document.addEventListener('focusin', event => { if (!event.target.closest('.q12-model-picker')) closeModels(); });
    [maker, type].forEach(control => control.addEventListener('change', () => { updateKeywordExamples(); closeModels(); }));
    updateKeywordExamples();
    const years = d3.extent(records, r => +r.year);
    function keywordMatches() {
      const keywords = appliedSearch.keyword.toLocaleLowerCase().split(/\s+/).filter(Boolean);
      return records.filter(r => (!appliedSearch.type || r.recall_type === appliedSearch.type) && keywords.every(word => (r.model_search_text || `${r.subject} ${r.description}`.toLocaleLowerCase()).includes(word)));
    }
    function renderGuidance(acrossManufacturers, matched) {
      const root = $('#search-guidance'); root.replaceChildren(); root.hidden = true;
      if (!appliedSearch.keyword || matched.length) return;
      root.hidden = false;
      if (appliedSearch.manufacturer && acrossManufacturers.length) {
        element('strong', 'No records match this manufacturer and model combination.', root);
        element('p', `“${appliedSearch.keyword}” has ${fmt(acrossManufacturers.length)} matching vehicle recall campaigns under other manufacturers. This is a text search of this export, not a verified manufacturer–model directory.`, root);
        const names = [...new Set(acrossManufacturers.map(r => r.manufacturer))].sort();
        const actions = element('div', null, root, 'guidance-actions');
        function switchMaker(name) { maker.value = name; query.value = appliedSearch.keyword; type.value = appliedSearch.type; makerInput.value = name; makerInput.focus(); closeMakers(); updateKeywordExamples(); markPendingSearch(); }
        const all = element('button', 'Select all manufacturers', actions); all.type = 'button'; all.addEventListener('click', () => switchMaker(''));
        element('p', 'Manufacturers with matching records:', root);
        names.slice(0, 5).forEach(name => { const button = element('button', name, actions); button.type = 'button'; button.addEventListener('click', () => switchMaker(name)); });
        if (names.length > 5) element('p', `And ${names.length - 5} more; view all manufacturers to explore them.`, root);
      } else {
        element('strong', 'No vehicle recall records match this model name in this export.', root);
        element('p', 'Check the spelling (for example, Camry), try a shorter model name, or leave Model blank. No results do not establish that a model has no recalls.', root);
      }
    }
    function renderYears(rows) {
      $('#search-chart').replaceChildren();
      const container = d3.select('#search-chart');
      if (!rows.length) { container.append('p').attr('class', 'empty-state').text('No matching campaigns. Try another manufacturer or model.'); return; }
      const counts = d3.rollup(rows, group => group.length, r => +r.year);
      const data = d3.range(years[0], years[1] + 1).map(year => ({year, count: counts.get(year) || 0}));
      const width = 960, height = 235;
      const x = d3.scaleBand().domain(data.map(d => d.year)).range([50, 940]).padding(.2);
      const y = d3.scaleLinear().domain([0, d3.max(data, d => d.count) || 1]).nice().range([190, 25]);
      const svg = container.append('svg').attr('viewBox', `0 0 ${width} ${height}`).attr('role', 'group').attr('aria-label', 'Matching recall campaigns by report year. Select a year to filter results and completion rates.');
      svg.append('g').attr('transform', 'translate(0,190)').call(d3.axisBottom(x).tickValues(data.filter(d => d.year % 10 === 0 || d.year === years[1]).map(d => d.year)).tickFormat(String));
      svg.append('g').attr('transform', 'translate(50,0)').call(d3.axisLeft(y).tickValues(y.ticks(4).filter(Number.isInteger)).tickFormat(d3.format('d')));
      svg.append('text').attr('x', 50).attr('y', 14).text('Recall campaigns');
      svg.append('text').attr('x', 940).attr('y', 230).attr('text-anchor', 'end').text('Report year · 2026 is partial');
      svg.selectAll('.search-year').data(data).join('rect').attr('class', 'search-year').attr('x', d => x(d.year)).attr('y', d => y(d.count)).attr('width', x.bandwidth()).attr('height', d => Math.max(0,190-y(d.count))).attr('fill', d => selectedYear === d.year ? '#927013' : '#438077').attr('opacity', d => selectedYear !== null && selectedYear !== d.year ? .35 : 1).attr('tabindex', d => d.count ? 0 : -1).attr('role', 'button').attr('aria-label', d => `${d.year}: ${d.count} campaigns. Select year.`).attr('aria-pressed', d => selectedYear === d.year ? 'true' : 'false').on('click', (_, d) => chooseYear(d)).on('keydown', (event, d) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseYear(d); } }).append('title').text(d => `${d.year}: ${fmt(d.count)} campaigns`);
      function chooseYear(d) { if (!d.count) return; selectedYear = selectedYear === d.year ? null : d.year; page = 0; render(); }
    }
    function renderComponents(rows) {
      const root = $('#component-chart'); root.replaceChildren();
      if (!rows.length) return;
      const counts = [...d3.rollup(rows, group => group.length, r => r.component_group)]
        .sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]));
      const countMap = new Map(counts);
      const context = element('div', null, root, 'q12-car-context');
      element('strong', appliedSearch.keyword ? `Model search: ${appliedSearch.keyword}` : 'All models', context);
      const scope = [appliedSearch.manufacturer || 'All manufacturers', appliedSearch.type || 'All products'];
      if (selectedYear !== null) scope.push(`Report year ${selectedYear}`);
      element('span', scope.join(' · '), context);
      element('small', 'Generic vehicle schematic', context);
      const board = element('div', null, root, 'q12-active-systems');
      const diagram = element('div', null, board, 'q12-car-diagram');
      // Static SVG artwork; positions illustrate systems, not model-specific anatomy.
      diagram.innerHTML = `<svg viewBox="0 0 900 460" aria-hidden="true" class="q12-car-art">
        <defs><linearGradient id="q12-car-body" x2="0" y2="1"><stop stop-color="#f8faf7"/><stop offset="1" stop-color="#c7d5d0"/></linearGradient></defs>
        <ellipse cx="450" cy="355" rx="305" ry="15" fill="#b8c6c0" opacity=".45"/>
        <path d="M163 304v-48q0-21 27-29l105-27 61-66q14-15 40-15h132q23 0 43 17l85 68 68 17q27 7 30 36v47l-25 17H186z" fill="url(#q12-car-body)" stroke="#3a5750" stroke-width="4"/>
        <path d="m322 200 48-53q9-9 25-9h48v62zm138-62h65q15 0 27 11l61 51H460z" fill="#8aaca6" stroke="#3a5750" stroke-width="3"/>
        <path d="M449 206v108m-117-106-16 102m310-102 17 100M190 283h540" fill="none" stroke="#91a89e" stroke-width="2"/>
        <rect x="399" y="216" width="27" height="7" rx="3" fill="#3a5750"/><rect x="581" y="216" width="27" height="7" rx="3" fill="#3a5750"/>
        <g fill="#304a43" stroke="#e3ebe6" stroke-width="5"><circle cx="281" cy="312" r="45"/><circle cx="630" cy="312" r="45"/></g>
        <g fill="#a9beb3" stroke="#304a43" stroke-width="3"><circle cx="281" cy="312" r="23"/><circle cx="630" cy="312" r="23"/></g>
        <rect x="170" y="247" width="29" height="15" rx="5" fill="#e4bd41"/><rect x="721" y="247" width="24" height="15" rx="4" fill="#b4634d"/>
        <g fill="none" stroke="#8da79d" stroke-width="2" stroke-dasharray="4 4">
        <path d="M220 98v80l-32 65"/><path d="M360 79v37l-104 126"/><path d="M545 83v38l-31 54"/><path d="M724 102v56l-131 59"/>
        <path d="M205 407v-27l76-68"/><path d="M402 412v-34l-95-66"/><path d="M603 408v-37l-18-101"/><path d="M768 391v-39l-72-69"/>
        </g>
        <g fill="none" stroke="#8da79d" stroke-width="2" stroke-dasharray="4 4">
          <path d="M468 225v-48l-38-8"/><path d="M144 299h67l46-16"/><path d="M747 225v48l-75 26"/>
        </g>
        <circle cx="433" cy="173" r="14" fill="#d7b859" opacity=".65"/>
        <text x="160" y="185" fill="#637c72" font-size="13">FRONT</text>
      </svg>`;
      const legend = element('div', null, root, 'q12-system-dot-legend');
      element('span', '● Matching recalls · select', legend, 'q12-dot-active-key');
      element('span', '● No matching records', legend, 'q12-dot-empty-key');
      element('small', 'Hover or focus for system names · schematic locations', legend);
      const positions = [
        ['Visibility & Lighting',20,54,'Visibility & lights'], ['Engine',29,54,'Engine'],
        ['Steering',43,43,'Steering'], ['Seats & Restraints',57,48,'Seats & belts'], ['Airbags',48,38,'Airbags'],
        ['Brakes',32,69,'Brakes'], ['Tires & Wheels',70,69,'Tires & wheels'],
        ['Suspension',36,61,'Suspension'], ['Fuel System',65,59,'Fuel system'], ['Electrical',37,50,'Electrical'],
        ['Equipment',75,52,'Equipment'], ['Power Train',48,63,'Power train'],
        ['Vehicle Speed Control',43,53,'Speed control'], ['Hybrid Propulsion System',58,60,'Hybrid propulsion'],
        ['Communication',58,35,'Communication'],
        ['Driver Assistance & Stability',51,48,'Assistance & stability'], ['Structure',64,43,'Structure'],
        ['Latches/Locks/Linkages',59,54,'Latches & locks'], ['Trailer Hitches',83,62,'Trailer hitches'],
        ['Other / Unknown',76,61,'Other / unknown']
      ];
      function openComponent(name) {
        selectedComponent = name; page = 0; render();
        const validRate = record => record.completion_rate_status === 'reported' && record.completion_rate !== '' && Number.isFinite(+record.completion_rate) && +record.completion_rate >= 0 && +record.completion_rate <= 100;
        const campaigns = rows.filter(r => r.component_group === name).sort((a,b) => {
          if (validRate(a) !== validRate(b)) return validRate(a) ? -1 : 1;
          return (validRate(a) ? +a.completion_rate - +b.completion_rate : b.date.localeCompare(a.date)) || a.recall_id.localeCompare(b.recall_id);
        });
        const content = $('#detail-content'); content.replaceChildren();
        element('h2', name, content).id = 'detail-title';
        const reported = campaigns.filter(validRate).length;
        element('p', `${fmt(campaigns.length)} campaigns · ${fmt(reported)} with completion data`, content, 'detail-meta');
        const chartRoot = element('div', null, content, 'q12-simple-completion');
        const axis = element('div', null, chartRoot, 'q12-simple-axis');
        ['0%', '25%', '50%', '75%', '100%'].forEach(t => element('span', t, axis));
        const list = element('div', null, chartRoot, 'q12-simple-rows');
        campaigns.forEach(record => {
          const row = element('div', null, list, 'q12-simple-row');
          const heading = element('div', null, row, 'q12-simple-heading');
          element('span', record.subject, heading);
          if (record.recall_url && new URL(record.recall_url).hostname === 'www.nhtsa.gov') {
            const link = element('a', '↗', heading, 'q12-source-link'); link.href = record.recall_url; link.target = '_blank'; link.rel = 'noopener';
            link.setAttribute('aria-label', `Official recall ${record.recall_id}: ${record.subject}`); link.title = 'Official recall record';
          }
          element('small', record.date, row);
          const plot = element('div', null, row, 'q12-simple-plot');
          const track = element('div', null, plot, 'q12-simple-track');
          if (validRate(record)) {
            const fill = element('span', null, track, 'q12-completion-fill');
            fill.style.width = `${record.completion_rate}%`;
            const dot = element('i', null, track); dot.style.left = `${record.completion_rate}%`;
          } else {
            track.classList.add('q12-rate-unavailable');
          }
          const value = element('strong', validRate(record) ? percent(record.completion_rate) : record.completion_rate_status === 'missing' ? 'Not reported' : 'Invalid rate', plot);
          if (!validRate(record)) value.classList.add('q12-rate-unavailable-label');
        });
        element('p', 'Reported remedy completion · not this vehicle’s repair status.', content, 'q12-final-note');
        if (!dialog.open) dialog.showModal();
      }
      function componentButton(parent, name, label, className) {
        const count = countMap.get(name) || 0;
        const button = element('button', null, parent, className); button.type = 'button'; button.dataset.component = name;
        button.disabled = !count; button.setAttribute('aria-pressed', String(selectedComponent === name));
        button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-label', `${name}: ${count} matching campaigns. View completion charts.`);
        element('span', label, button); element('strong', fmt(count), button);
        button.addEventListener('click', () => openComponent(name));
        return button;
      }
      positions.forEach(([name,x,y,label]) => {
        const count = countMap.get(name) || 0;
        // An aria-disabled zero marker remains focusable so its category is
        // discoverable without a mouse, but activation does nothing.
        const button = element('button', null, diagram, 'q12-system-dot');
        button.type = 'button'; button.dataset.component = name;
        button.classList.toggle('has-records', count > 0);
        button.setAttribute('aria-disabled', String(!count));
        button.setAttribute('aria-pressed', String(selectedComponent === name));
        if (count) button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-label', `${label}: ${count} matching campaigns${count ? '. Open completion chart.' : '. No matching records.'}`);
        const tooltip = element('span', `${label} · ${fmt(count)}`, button, 'q12-system-dot-label');
        tooltip.setAttribute('aria-hidden', 'true');
        button.style.left = `${x}%`; button.style.top = `${y}%`;
        button.addEventListener('click', () => { if (count) openComponent(name); });
      });
    }
    function render() {
      if (!appliedSearch) return;
      if (makerList.hidden) makerInput.value = maker.value;
      const acrossManufacturers = keywordMatches();
      const matched = acrossManufacturers.filter(r => !appliedSearch.manufacturer || r.manufacturer === appliedSearch.manufacturer);
      renderGuidance(acrossManufacturers, matched);
      const filtered = matched.filter(r => selectedYear === null || +r.year === selectedYear).sort((a,b) => b.date.localeCompare(a.date) || a.recall_id.localeCompare(b.recall_id));
      $('#search-status').textContent = `${fmt(filtered.length)} matching campaigns${selectedYear === null ? '' : ` · report year ${selectedYear}`}`;
      $('#clear-search-year').hidden = selectedYear === null;
      if (selectedComponent && !filtered.some(r => r.component_group === selectedComponent)) selectedComponent = null;
      renderYears(matched); renderComponents(filtered);
    }
    function markPendingSearch() {
      const compatibility = $('#filter-compatibility');
      const incompatible = maker.value && !matchingManufacturerNames().includes(maker.value);
      compatibility.hidden = !incompatible;
      compatibility.textContent = incompatible ? 'No matching combination. Try All manufacturers.' : '';
      $('#search-recalls').classList.toggle('q12-search-pending', Boolean(appliedSearch));
    }
    const compatibility = element('p', '', $('#recall-filters').parentNode, 'q12-filter-compatibility');
    compatibility.id = 'filter-compatibility'; compatibility.hidden = true; compatibility.setAttribute('role', 'status');
    $('#recall-filters').after(compatibility);
    [maker, type].forEach(control => control.addEventListener('change', markPendingSearch));
    query.addEventListener('input', markPendingSearch);
    makerInput.addEventListener('input', markPendingSearch);
    $('#recall-filters').addEventListener('submit', event => {
      event.preventDefault();
      closeMakers(); closeModels();
      appliedSearch = { manufacturer: maker.value, keyword: query.value.trim(), type: type.value };
      selectedYear = null; selectedComponent = null; page = 0;
      $('#search-recalls').classList.remove('q12-search-pending');
      render();
    });
    $('#search-status').textContent = 'Choose filters, then Search.';
    $('#search-chart').textContent = 'Search to view recalls by year.';
    markPendingSearch();
    $('#clear-search-year').addEventListener('click', () => { selectedYear = null; page = 0; render(); });
    let mapResizeTimer;
    let mapWidth = 0;
    const mapObserver = new ResizeObserver(entries => {
      const width = Math.round(entries[0].contentRect.width);
      if (width === mapWidth) return;
      mapWidth = width; clearTimeout(mapResizeTimer);
      if (appliedSearch) mapResizeTimer = setTimeout(render, 120);
    });
    mapObserver.observe($('#component-chart'));
    render();
  } catch (error) {
    $('#search-status').textContent = 'Unable to load recall records. Serve this project with Live Server or python3 -m http.server 8000, then reload.';
    console.error('Recall explorer:', error);
  }
}
showRecallSearchAndCompletion();
