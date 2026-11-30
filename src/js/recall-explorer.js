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
  let selectedYear = null, page = 0;
  const pageSize = 8;
  const fmt = value => Number(value).toLocaleString('en-US');
  const percent = value => `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
  function element(tag, text, parent, className) {
    const node = document.createElement(tag);
    if (text !== null) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  function showDetails(record) {
    const content = $('#detail-content'); content.replaceChildren();
    element('h2', record.subject, content).id = 'detail-title';
    element('p', `${record.recall_id} · ${record.manufacturer} · ${record.date}`, content, 'detail-meta');
    element('p', `${record.component_group} · ${record.recall_type} · ${fmt(record.affected_units)} potentially affected units`, content);
    const rate = record.completion_rate_status === 'reported' ? percent(record.completion_rate) : record.completion_rate_status === 'invalid' ? 'Invalid reported value' : 'Not reported';
    element('p', `Reported completion: ${rate}`, content);
    for (const [heading, value] of [['Recall description', record.description], ['Potential consequence', record.consequence], ['Corrective action', record.corrective_action]]) {
      element('h3', heading, content); element('p', value || 'Not provided in this export.', content);
    }
    if (record.advisory_group !== 'Neither') element('p', `Safety advisory: ${record.advisory_group}`, content, 'advisory-badge');
    if (record.recall_url && new URL(record.recall_url).hostname === 'www.nhtsa.gov') {
      const link = element('a', 'View the official recall record', content); link.href = record.recall_url; link.target = '_blank'; link.rel = 'noopener';
    }
    if (!dialog.open) dialog.showModal();
  }
  $('#close-detail').addEventListener('click', () => dialog.close());
  try {
    const records = await loadRecallRecords();
    const manufacturers = [...new Set(records.map(r => r.manufacturer))].sort();
    manufacturers.forEach(name => { const option = element('option', name, maker); option.value = name; });
    [maker, query, type].forEach(control => { control.disabled = false; });
    const years = d3.extent(records, r => +r.year);
    function baseMatches() {
      const keywords = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      return records.filter(r => (!maker.value || r.manufacturer === maker.value) && (!type.value || r.recall_type === type.value) && keywords.every(word => (r.model_search_text || `${r.subject} ${r.description}`.toLocaleLowerCase()).includes(word)));
    }
    function renderYears(rows) {
      const container = d3.select('#search-chart'); container.selectAll('*').remove();
      if (!rows.length) { container.append('p').attr('class', 'empty-state').text('No matching campaigns. Try another manufacturer or keyword.'); return; }
      const counts = d3.rollup(rows, group => group.length, r => +r.year);
      const data = d3.range(years[0], years[1] + 1).map(year => ({year, count: counts.get(year) || 0}));
      const width = 960, height = 235;
      const x = d3.scaleBand().domain(data.map(d => d.year)).range([50, 940]).padding(.2);
      const y = d3.scaleLinear().domain([0, d3.max(data, d => d.count) || 1]).nice().range([190, 25]);
      const svg = container.append('svg').attr('viewBox', `0 0 ${width} ${height}`).attr('role', 'group').attr('aria-label', 'Matching recall campaigns by report year. Select a year to filter results and completion rates.');
      svg.append('g').attr('transform', 'translate(0,190)').call(d3.axisBottom(x).tickValues(data.filter(d => d.year % 10 === 0 || d.year === years[1]).map(d => d.year)).tickFormat(String));
      svg.append('g').attr('transform', 'translate(50,0)').call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('d')));
      svg.append('text').attr('x', 50).attr('y', 14).text('Recall campaigns');
      svg.append('text').attr('x', 940).attr('y', 230).attr('text-anchor', 'end').text('Report year · 2026 is partial');
      svg.selectAll('.search-year').data(data).join('rect').attr('class', 'search-year').attr('x', d => x(d.year)).attr('y', d => y(d.count)).attr('width', x.bandwidth()).attr('height', d => Math.max(0,190-y(d.count))).attr('fill', d => selectedYear === d.year ? '#927013' : '#438077').attr('opacity', d => selectedYear !== null && selectedYear !== d.year ? .35 : 1).attr('tabindex', d => d.count ? 0 : -1).attr('role', 'button').attr('aria-label', d => `${d.year}: ${d.count} campaigns. Select year.`).attr('aria-pressed', d => selectedYear === d.year ? 'true' : 'false').on('click', (_, d) => chooseYear(d)).on('keydown', (event, d) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseYear(d); } }).append('title').text(d => `${d.year}: ${fmt(d.count)} campaigns`);
      function chooseYear(d) { if (!d.count) return; selectedYear = selectedYear === d.year ? null : d.year; page = 0; render(); }
    }
    function renderResults(rows) {
      page = Math.min(page, Math.max(0, Math.ceil(rows.length / pageSize)-1));
      const root = $('#recall-results'); root.replaceChildren();
      $('#result-page').textContent = rows.length ? `${page * pageSize + 1}–${Math.min((page+1)*pageSize, rows.length)} of ${fmt(rows.length)}` : '0 campaigns';
      $('#previous-results').disabled = page === 0; $('#next-results').disabled = (page+1)*pageSize >= rows.length;
      if (!rows.length) { element('p', 'No campaigns match the current selection.', root, 'empty-state'); return; }
      const table = element('table', null, root); element('caption', 'Select a campaign to read its description, consequence, and corrective action.', table);
      const head = element('tr', null, element('thead', null, table));
      ['Report date', 'Recall campaign', 'Manufacturer', 'Component'].forEach(text => { element('th', text, head).scope = 'col'; });
      const body = element('tbody', null, table);
      rows.slice(page * pageSize, (page+1)*pageSize).forEach(record => {
        const tr = element('tr', null, body); element('td', record.date, tr);
        const cell = element('td', null, tr); const button = element('button', record.subject, cell, 'recall-link'); button.type = 'button'; button.addEventListener('click', () => showDetails(record));
        element('small', record.recall_id, cell); element('td', record.manufacturer, tr); element('td', record.component_group, tr);
      });
    }
    function renderCompletion(rows) {
      const valid = rows.filter(r => r.completion_rate_status === 'reported' && r.completion_rate !== '' && Number.isFinite(+r.completion_rate) && +r.completion_rate >= 0 && +r.completion_rate <= 100);
      const missing = rows.filter(r => r.completion_rate_status === 'missing').length;
      const invalid = rows.length - valid.length - missing;
      const ranking = valid.sort((a,b) => +a.completion_rate - +b.completion_rate || a.recall_id.localeCompare(b.recall_id)).slice(0, +$('#completion-limit').value);
      $('#completion-status').textContent = `${fmt(valid.length)} campaigns with valid reported rates · ${fmt(missing)} not reported · ${fmt(invalid)} invalid${selectedYear === null ? '' : ` · report year ${selectedYear}`}`;
      const root = $('#completion-chart'); root.replaceChildren();
      if (!ranking.length) { element('p', 'No valid reported completion rates for this selection. Change the filters or clear the selected year.', root, 'empty-state'); return; }
      const axis = element('div', null, root, 'completion-axis'); element('span', 'Campaign · report date', axis); const ticks = element('div', null, axis); ['0%', '25%', '50%', '75%', '100%'].forEach(t => element('span', t, ticks));
      ranking.forEach(record => {
        const button = element('button', null, root, 'completion-row'); button.type = 'button'; button.setAttribute('aria-label', `${record.recall_id}, ${record.subject}, ${percent(record.completion_rate)}. Open details.`);
        const label = element('span', null, button, 'completion-label'); element('strong', record.subject, label); element('small', `${record.manufacturer} · ${record.date} · ${record.recall_id}`, label);
        const plot = element('span', null, button, 'completion-plot'); plot.style.setProperty('--rate', `${record.completion_rate}%`); element('span', null, plot, 'completion-stem'); element('span', null, plot, 'completion-dot'); element('span', percent(record.completion_rate), button, 'completion-value');
        button.addEventListener('click', () => showDetails(record));
      });
    }
    function render() {
      const matched = baseMatches();
      const filtered = matched.filter(r => selectedYear === null || +r.year === selectedYear).sort((a,b) => b.date.localeCompare(a.date) || a.recall_id.localeCompare(b.recall_id));
      $('#search-status').textContent = `${fmt(filtered.length)} matching campaigns${selectedYear === null ? '' : ` · report year ${selectedYear}`} · select a bar to filter by year`;
      $('#clear-search-year').hidden = selectedYear === null;
      renderYears(matched); renderResults(filtered); renderCompletion(filtered);
    }
    let debounce;
    [maker, type].forEach(control => control.addEventListener('change', () => { page = 0; render(); }));
    query.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(() => { page = 0; render(); }, 180); });
    $('#recall-filters').addEventListener('submit', event => event.preventDefault());
    $('#recall-filters').addEventListener('reset', event => { event.preventDefault(); clearTimeout(debounce); maker.value = ''; query.value = ''; type.value = 'Vehicle'; selectedYear = null; page = 0; render(); });
    $('#clear-search-year').addEventListener('click', () => { selectedYear = null; page = 0; render(); });
    $('#completion-limit').addEventListener('change', render);
    $('#previous-results').addEventListener('click', () => { page--; render(); });
    $('#next-results').addEventListener('click', () => { page++; render(); });
    render();
  } catch (error) {
    $('#search-status').textContent = 'Unable to load recall records. Serve this project with Live Server or python3 -m http.server 8000, then reload.';
    $('#completion-status').textContent = 'Completion data could not be loaded.';
    console.error('Recall explorer:', error);
  }
}
showRecallSearchAndCompletion();
