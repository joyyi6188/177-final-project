// Q1/Q2 share the existing processed CSV and Q4's data request.
let recallRecordsPromise;
function loadRecallRecords() {
  if (!recallRecordsPromise) recallRecordsPromise = d3.csv('data/processed/recalls_clean.csv');
  return recallRecordsPromise;
}

// Reviewed model names, keyed to the recall that explicitly identifies them.
function collectModelSuggestions(records) {
  const modelsByRecall = new Map([
    ["10V436000", ["Passport"]],
    ["14V263000", ["Leaf"]],
    ["14V384000", ["3W"]],
    ["15V323000", ["Outback"]],
    ["15V555000", ["S60"]],
    ["15V834000", ["3X", "Open Range", "Highlander"]],
    ["16V147000", ["Tucson"]],
    ["16V340000", ["Yaris"]],
    ["16V507000", ["Impala"]],
    ["17V210000", ["Fiesta"]],
    ["17V720000", ["i3"]],
    ["18V141000", ["Taurus"]],
    ["18V240000", ["Titan"]],
    ["18V363000", ["Optima"]],
    ["18V426000", ["CX-5"]],
    ["18V452000", ["Versa"]],
    ["18V455000", ["Forester"]],
    ["18V508000", ["Ascent"]],
    ["18V554000", ["XC40"]],
    ["18V656000", ["Sorento"]],
    ["18V717000", ["CX-9"]],
    ["18V771000", ["Forte"]],
    ["18V772000", ["BRZ"]],
    ["18V773000", ["Legacy"]],
    ["18V777000", ["HR-V"]],
    ["18V800000", ["XC90"]],
    ["18V844000", ["Cayenne"]],
    ["18V883000", ["Sequoia"]],
    ["19V046000", ["XC60"]],
    ["19V544000", ["Prius"]],
    ["19V679000", ["Passat"]],
    ["19V719000", ["Model 3"]],
    ["19V738000", ["X3"]],
    ["19V807000", ["Maxima"]],
    ["19V904000", ["Fusion"]],
    ["20V072000", ["Flex"]],
    ["20V389000", ["Soul"]],
    ["20V393000", ["Elantra"]],
    ["20V575000", ["F-150"]],
    ["20V734000", ["Avalon"]],
    ["20V770000", ["Fit"]],
    ["20V785000", ["Beetle"]],
    ["21V001000", ["V60"]],
    ["21V035000", ["Model S"]],
    ["21V138000", ["Altima"]],
    ["21V201000", ["911"]],
    ["21V263000", ["Crosstrek"]],
    ["21V264000", ["Impreza"]],
    ["21V402000", ["Murano"]],
    ["21V554000", ["X1"]],
    ["21V811000", ["Ranger"]],
    ["22V111000", ["Pathfinder"]],
    ["22V239000", ["Highlander"]],
    ["22V471000", ["A4"]],
    ["22V648000", ["Expedition"]],
    ["22V656000", ["Macan"]],
    ["22V670000", ["X7"]],
    ["22V807000", ["Atlas"]],
    ["22V815000", ["Tiguan"]],
    ["22V823000", ["Golf"]],
    ["22V903000", ["CT4"]],
    ["23V374000", ["Rogue"]],
    ["23V485000", ["RAV4"]],
    ["23V680000", ["4Runner"]],
    ["23V840000", ["Taycan"]],
    ["23V858000", ["Insight"]],
    ["23V869000", ["Terrain"]],
    ["23V905000", ["Focus"]],
    ["24V110000", ["Jetta", "A3"]],
    ["24V243000", ["25GN", "25PH", "3XGN", "3XPH"]],
    ["24V345000", ["X5"]],
    ["24V422000", ["Sportage"]],
    ["24V459000", ["XT5"]],
    ["24V482000", ["RX 350"]],
    ["24V513000", ["3 Series Sportswagon", "3 Series Sedan"]],
    ["24V573000", ["Challenger"]],
    ["24V583000", ["Sonata"]],
    ["24V684000", ["Maverick"]],
    ["24V703000", ["Colorado"]],
    ["24V763000", ["Civic"]],
    ["24V812000", ["Bolt EV"]],
    ["24V918000", ["Renegade"]],
    ["25V020000", ["Explorer"]],
    ["25V040000", ["Corolla"]],
    ["25V059000", ["Camry"]],
    ["25V080000", ["Q5"]],
    ["25V175000", ["Camaro"]],
    ["25V202000", ["4 Series Convertible", "4 Series Coupe", "4 Series Gran Coupe"]],
    ["25V336000", ["MX-5"]],
    ["25V373000", ["IONIQ 5"]],
    ["25V552000", ["Journey"]],
    ["25V595000", ["Venza", "Crown"]],
    ["25V674000", ["Dart"]],
    ["25V704000", ["Equinox"]],
    ["25V764000", ["Cruze"]],
    ["25V777000", ["Q7"]],
    ["25V858000", ["CR-V"]],
    ["25V877000", ["Sienna", "Odyssey"]],
    ["26V054000", ["Accord"]],
    ["26V056000", ["Supra"]],
    ["26V085000", ["Tahoe"]],
    ["26V091000", ["Escape"]],
    ["26V124000", ["Bronco", "Edge"]],
    ["26V125000", ["A6"]],
    ["26V135000", ["Telluride"]],
    ["26V169000", ["Palisade"]],
    ["26V179000", ["Tundra"]],
    ["26V212000", ["Malibu"]],
    ["26V213000", ["Corvette"]],
    ["26V218000", ["Santa Fe"]],
    ["26V240000", ["e-tron"]],
    ["26V242000", ["Frontier"]],
    ["26V304000", ["Suburban", "Yukon"]],
    ["26V332000", ["Ridgeline"]],
    ["26V365000", ["Pilot"]],
    ["26V372000", ["Mustang"]],
    ["26V410000", ["Sentra"]],
    ["26V462000", ["Transit"]],
    ["26V494000", ["Escalade"]],
    ["26V531000", ["Wrangler", "Compass", "Gladiator", "Charger"]],
    ["26V559000", ["Cherokee"]],
    ["26V562000", ["Grand Cherokee"]],
    ["26V571000", ["Tacoma"]],
    ["26V590000", ["Q3"]],
    ["26V611000", ["Silverado", "Sierra"]],
    ["26V673000", ["Land Cruiser"]],
    ["26V696000", ["Traverse", "Acadia"]],
    ["26V701000", ["Durango"]],
    ["26V717000", ["Blazer", "LYRIQ"]],
    ["26V718000", ["Express", "Savana"]],
  ]);
  const names = new Set();
  for (const record of records) {
    if (record.recall_type !== 'Vehicle') continue;
    const models = modelsByRecall.get(record.recall_id);
    if (!models) continue;
    const description = record.description.toLowerCase();
    for (const model of models) {
      if (description.includes(model.toLowerCase())) names.add(model);
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, 'en', {numeric: true, sensitivity: 'base'}));
}

async function showRecallSearchAndCompletion() {
  const $ = selector => document.querySelector(selector);
  const query = $('#model-query'), type = $('#recall-type');
  const manufactureYear = $('#manufacture-year');
  // The opening sentence typically lists the affected vehicles and model years.
  function descriptionIncludesYear(description, year) {
    const opening = (description || '').split(/\.\s+(?=[A-Z])/)[0];
    const pattern = /\b((?:19|20)\d{2})(?:\s*[-–—]\s*((?:19|20)\d{2}))?\b/g;
    for (const match of opening.matchAll(pattern)) {
      const start = Number(match[1]), end = Number(match[2] || match[1]);
      if (year >= start && year <= end) return true;
    }
    return false;
  }
  function earliestMentionedYear(description, model) {
    const opening = (description || '').split(/\.\s+(?=[A-Z])/)[0];
    const index = opening.toLowerCase().indexOf(model.toLowerCase());
    if (index < 0) return null;
    const years = [...opening.slice(0, index).matchAll(/\b((?:19|20)\d{2})(?:\s*[-–—]\s*((?:19|20)\d{2}))?\b/g)];
    return years.length ? Number(years[years.length - 1][1]) : null;
  }
  const dialog = $('#recall-detail');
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
    query.disabled = false;
    manufactureYear.disabled = false;
    const modelOptions = $('#model-options'), modelToggle = $('#model-toggle');
    modelToggle.disabled = false;
    function closeModels() {
      modelOptions.hidden = true; query.setAttribute('aria-expanded', 'false'); modelToggle.setAttribute('aria-expanded', 'false');
    }
    const terms = collectModelSuggestions(records);
    function updateKeywordExamples(filter = '') {
      const host = $('#keyword-examples'); host.replaceChildren();
      function option(text,value) {
        const button = element('button', text, host); button.type = 'button';
        button.addEventListener('click', () => { query.value = value; updateManufactureYears(); query.focus(); closeModels(); $('#recall-filters').requestSubmit(); });
      }
      const available = terms.filter(term => term.toLowerCase().includes(filter.toLowerCase()));
      available.forEach(term => option(term,term));
      if (!available.length) {
        const message = filter.trim()
          ? 'No model suggestions match this text. Clear the field or check the spelling.'
          : 'No listed models. Leave blank to search all vehicle recalls.';
        element('small', message, host);
      }
    }
    function openModels(filter = '') {
      updateKeywordExamples(filter); modelOptions.scrollTop = 0; modelOptions.hidden = false; query.setAttribute('aria-expanded', 'true'); modelToggle.setAttribute('aria-expanded','true');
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
    [type].forEach(control => control.addEventListener('change', () => { updateKeywordExamples(); closeModels(); }));
    updateKeywordExamples();
    const [firstYear, lastYear] = d3.extent(records, r => +r.year);
    function updateManufactureYears() {
      const selected = manufactureYear.value;
      const keywords = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const available = new Set();
      for (const record of records) {
        if (record.recall_type !== type.value || !keywords.every(word => (record.model_search_text || `${record.subject} ${record.description}`.toLowerCase()).includes(word))) continue;
        const opening = (record.description || '').split(/\.\s+(?=[A-Z])/)[0];
        for (const match of opening.matchAll(/\b((?:19|20)\d{2})(?:\s*[-–—]\s*((?:19|20)\d{2}))?\b/g)) {
          const start = Math.max(firstYear, Number(match[1]));
          const end = Math.min(lastYear, Number(match[2] || match[1]));
          for (let year = start; year <= end; year++) available.add(year);
        }
      }
      manufactureYear.replaceChildren(new Option('Any year', ''));
      [...available].sort((a, b) => a - b).forEach(year => manufactureYear.add(new Option(String(year), String(year))));
      if (available.has(Number(selected))) manufactureYear.value = selected;
    }
    updateManufactureYears();
    const lastDate = d3.max(records, r => r.date);
    if (!lastDate) throw new Error('The recall dataset has no report dates.');
    const endDate = new Date(lastDate + 'T00:00:00Z');
    const dateLabel = options => endDate.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
    const recallLabel = count => `${fmt(count)} ${count === 1 ? 'recall' : 'recalls'}`;
    const timeline = $('#q12-timeline');
    const slider = $('#q12-year-slider');
    const play = $('#q12-play');
    const nextMatch = $('#q12-next-match');
    const allYears = $('#q12-all-years');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const svg = $('.q12-road-art');
    const box = svg.viewBox.baseVal;
    const center = box.x + box.width / 2;
    const yearSpacing = 80; // SVG units of road traveled per report year.
    const millisecondsPerYear = 1000;
    const wheels = d3.select(svg).selectAll('.q12-wheel');
    const emptyGroups = new Map();
    let result = null;
    let visibleGroups = emptyGroups;
    let currentYear = null;
    let position = firstYear;
    let animation = null;

    slider.min = firstYear;
    slider.max = lastYear;
    slider.value = firstYear;
    slider.disabled = play.disabled = firstYear === lastYear;
    $('#q12-first-year').textContent = firstYear;
    $('#q12-last-year').textContent = dateLabel({ month: 'short', year: 'numeric' });
    $('#q12-last-year').title = `Records through ${lastDate}`;

    const years = d3.range(firstYear, lastYear + 1);
    const road = d3.select('#q12-road-years');
    const rollingRoad = road.append('g');
    const ticks = rollingRoad.selectAll('g').data(years).join('g')
      .attr('transform', year => `translate(${(year - firstYear) * yearSpacing} 0)`);
    ticks.append('path').attr('d', year => year === lastYear ? 'M0 359v9' : 'M0 359v9m20-9v4m20-4v4m20-4v4');
    ticks.append('text').attr('y', 387).text(String);
    const overviewRoad = road.append('g');
    const overviewX = d3.scaleLinear().domain([firstYear, lastYear]).range([box.x + 24, box.x + box.width - 24]);
    const milestones = years.filter(year => year === firstYear || year === lastYear ||
      (year % 10 === 0 && year - firstYear >= 5 && lastYear - year >= 5));
    const overviewTicks = overviewRoad.selectAll('g').data(milestones).join('g')
      .attr('transform', year => `translate(${overviewX(year)} 0)`);
    overviewTicks.append('path').attr('d', 'M0 359v9');
    overviewTicks.append('text').attr('y', 387).text(String);

    const overviewBars = overviewRoad.selectAll('rect').data(years).join('rect')
      .attr('class', 'q12-annual-bar').attr('y', 394);
    const overviewWidth = Math.min(34, (box.width - 48) / Math.max(1, years.length - 1) * .72);
    overviewBars.attr('width', overviewWidth).attr('x', year => overviewX(year) - overviewWidth / 2);
    const yearTooltip = $('#q12-year-tooltip');
    function showYearTooltip(event, year) {
      const groups = result?.byYear.get(year);
      if (!groups) return;
      yearTooltip.replaceChildren();
      [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
        .forEach(([name, rows]) => element('div', `${name}: ${fmt(rows.length)}`, yearTooltip));
      const sceneRect = $('.q12-road-scene').getBoundingClientRect();
      const barRect = event.currentTarget.getBoundingClientRect();
      yearTooltip.hidden = false;
      const width = yearTooltip.offsetWidth;
      yearTooltip.style.left = `${Math.max(width / 2, Math.min(sceneRect.width - width / 2, barRect.left + barRect.width / 2 - sceneRect.left))}px`;
      yearTooltip.style.top = `${barRect.top - sceneRect.top - 8}px`;
    }
    overviewBars.attr('tabindex', 0).attr('role', 'img').attr('aria-describedby', 'q12-year-tooltip')
      .on('pointerenter', showYearTooltip).on('pointerleave', () => { yearTooltip.hidden = true; })
      .on('focus', showYearTooltip).on('blur', () => { yearTooltip.hidden = true; });
    const history = ticks.append('g').attr('class', 'q12-history');
    const historyBars = history.append('rect').attr('class', 'q12-annual-bar')
      .attr('x', -17).attr('width', 34).attr('y', 394);
    const totalsText = history.append('text').attr('class', 'q12-total-label');

    function drawAnnualTotals(byYear) {
      const totals = years.map(year => d3.sum((byYear.get(year) ?? emptyGroups).values(), rows => rows.length));
      const total = year => totals[year - firstYear];
      const scale = d3.scaleLinear().domain([0, d3.max(totals) || 1]).range([0, 64]);
      const height = year => scale(total(year));
      historyBars.attr('height', height);
      overviewBars.attr('height', height).attr('aria-label', year => `${year}: ${recallLabel(total(year))}`);
      totalsText.attr('y', year => 410 + height(year)).text(year => fmt(total(year)));
    }

    // Each outline is drawn relative to its recall dot on the right-facing cutaway.
    // Side profile: the reclined back is on the left, with the cushion extending toward the headlights.
    const seatProfile = 'M-24-62q-1-4 3-5l7-1q4 0 5 4l1 7-14 2z M-22-50q-1-5 4-6l5-1q5 0 6 5l9 29 19-2q9-1 10 6l1 5q0 4-5 4H-5q-4 0-5-4z M-4-10v5h28';
    const parts = [
      ['Visibility & Lighting', 718, 246, 'M-22-30q-20 10 0 21h9q7-10 0-21z M-20-26q4 6 0 13 M-5-29l21-7m-20 16h23m-24 8 21 7'],
      ['Engine', 639, 248, 'M-28-32h9l5-6H6v5h9v9h6v14h-9l-5 5h-24l-7-9h-4z M-11-43H3m-7 0v5m-28 11v13 M-16-26h19m-15 5H3'],
      ['Steering', 548, 189, 'M-11-13a18 18 0 1 1 0-36 18 18 0 1 1 0 36z M-11-17a14 14 0 1 0 0-28 14 14 0 1 0 0 28z M-25-34l10 2h8l10-2-1 5-9 2-2 10h-4l-2-10-9-2z'],
      ['Seats & Restraints', 387, 240, seatProfile],
      ['Airbags', 535, 209, 'M-4-8l-9-4c-12 6-24 2-29-7-6-12-1-25 9-29 10-5 22-1 27 8 4 7 4 15 1 21l6 5z'],
      ['Brakes', 599, 298, 'M-19 0a19 19 0 1 0 38 0 19 19 0 1 0-38 0z M-6 0a6 6 0 1 1 12 0 6 6 0 1 1-12 0z M-12-8l2-3m-2 17 2 3m11 5 3-1'],
      ['Tires & Wheels', 247, 330, 'M-9-6a12 12 0 1 1 0-24 12 12 0 0 1 0 24z M-9-12a6 6 0 1 1 0-12 6 6 0 0 1 0 12z'],
      ['Suspension', 576, 281, 'M-13-40v7l10 3-20 5 20 5-20 5 20 5-10 3v6 M-19-40h12m-12 39h12'],
      ['Fuel System', 315, 271, 'M-28-26h25l8 6v13q0 3-4 3h-25q-4 0-4-4z M-4-26v-6l10-5 2 5-8 4v5 M-12-22q-7 9-6 12 2 5 7 3 6-2-1-15z'],
      ['Electrical', 683, 267, 'M-30-34h36v22h-36z M-25-34v-5h7v5m11 0v-5h7v5 M-24-24h7m-3-4v8m15-4h7 M6-26h5q6 0 6 6v7h8'],
      ['Equipment', 254, 228, 'M-26-44h29q4 0 4 4v25q0 4-4 4h-29q-4 0-4-4v-25q0-4 4-4z M-22-19l11-12q-2-8 7-10l-3 7 4 3 6-4q0 9-10 9l-10 12z'],
      ['Power Train', 468, 290, 'M-24-19h6v9h-6z M-18-16H0m0-5h6v10H0z'],
      ['Vehicle Speed Control', 513, 250, 'M-8-32l6 6-8 19-9-4z M-15-15l6 2m-4-7 6 2'],
      ['Hybrid Propulsion System', 378, 276, 'M-24-23H1v17h-25z M1-18h4v7H1 M-9-22l-7 9h7l-4 6'],
      ['Communication', 378, 161, 'M-12-6v-13m-6 4q-5-5 0-10m12 0q5 5 0 10m-16 4q-9-9 0-18m20 0q9 9 0 18'],
      ['Driver Assistance & Stability', 665, 202, 'M-30-12l6-31m33 31L3-43 M-19-23l2-10 4-6h8l4 6 2 10z M-16-32h13 M-14-18q-7 4-1 7t-1 7m11-14q-7 4-1 7t-1 7'],
      ['Structure', 358, 302, 'M-41-21 22-21 35-13-28-13z M-41-13 22-13 35-5-28-5z M-23-19l12 11m6-11L7-8m5-11L24-8'],
      ['Latches/Locks/Linkages', 349, 246, 'M-19-17H0v13h-19z M-16-17v-6a6 6 0 0 1 12 0v6'],
      ['Trailer Hitches', 153, 285, 'M5-9h-17q-7 0-7-6v-4m0 0a4 4 0 1 1 0-8 4 4 0 0 1 0 8z'],
      ['Other / Unknown', 216, 281, 'M-16-24q0-7 7-7t7 6q0 4-5 7l-2 3m0 4v1']
    ].map(([name, x, y, outline]) => ({ name, x, y, outline }));
    const partPositions = {
      'Visibility & Lighting': [723, 258], 'Engine': [656, 250],
      'Steering': [540, 207], 'Seats & Restraints': [390, 211],
      'Airbags': [495, 215], 'Brakes': [619, 322],
      'Tires & Wheels': [279, 340], 'Suspension': [570, 320],
      'Fuel System': [223, 270], 'Electrical': [701, 285],
      'Equipment': [298, 205], 'Power Train': [470, 315],
      'Vehicle Speed Control': [557, 252], 'Hybrid Propulsion System': [410, 300],
      'Communication': [371, 155], 'Driver Assistance & Stability': [676, 190],
      'Structure': [353, 328], 'Latches/Locks/Linkages': [323, 258],
      'Trailer Hitches': [160, 312], 'Other / Unknown': [218, 218]
    };
    parts.forEach(part => { [part.x, part.y] = partPositions[part.name]; });
    const iconTransform = part => `translate(${part.x} ${part.y}) scale(.94)`;
    const outlines = d3.select('#q12-system-outlines').selectAll('g').data(parts).join('g')
      .attr('transform', iconTransform)
      .style('color', part => ({ Airbags: '#88350f', Brakes: '#842e20', 'Tires & Wheels': '#49357c' }[part.name] ?? '#163e39'));
    outlines.append('path').attr('d', part => part.outline);
    outlines.filter(part => part.name === 'Equipment').select('path').attr('class', 'q12-equipment-icon');
    outlines.filter(part => part.name === 'Fuel System').select('path').attr('class', 'q12-fuel-icon');
    outlines.filter(part => part.name === 'Seats & Restraints')
      .append('path').attr('class', 'q12-seat-belt')
      .attr('d', 'M-16-52l3-1 19 27-3 2z M1-24l6-4 3 5-6 4z');
    outlines.filter(part => part.name === 'Brakes').append('path')
      .attr('class', 'q12-brake-caliper').attr('d', 'M7-19q14 2 15 17l-7 1q-1-9-10-11z');
    // A seated occupant and angled steering wheel give the inflated bag context.
    const airbag = outlines.filter(part => part.name === 'Airbags');
    airbag.select('path').attr('class', 'q12-inflated-bag');
    airbag.append('path').attr('class', 'q12-occupant')
      .attr('d', 'M-56-37a8 8 0 1 0 0-16 8 8 0 1 0 0 16z M-57-33q6-2 9 5l6 14h12v7h-18q-4-1-6-6l-6-12q-3-5 3-8z');
    airbag.append('path').attr('d', 'M-7-4l13-19m-6 10 13 6');
    const markers = d3.select('#q12-system-markers').selectAll('g').data(parts).join('g')
      .attr('class', 'q12-system-marker').attr('role', 'button').attr('tabindex', 0)
      .attr('transform', iconTransform);
    markers.append('title').text(part => part.name);
    markers.filter(part => part.name === 'Airbags').append('rect')
      .attr('x', -65).attr('y', -55).attr('width', 80).attr('height', 55).attr('fill', 'transparent');
    markers.append('path').attr('class', 'q12-marker-hit').attr('d', part => part.outline);

    const countBadges = markers.append('g').attr('class', 'q12-recall-badge');
    countBadges.append('rect').attr('y', -1).attr('height', 16).attr('rx', 8);
    countBadges.append('text').attr('y', 11).attr('text-anchor', 'middle');

    function countFor(part) {
      return visibleGroups.get(part.name)?.length ?? 0;
    }
    function hasAdvisory(part) {
      return (visibleGroups.get(part.name) ?? []).some(record =>
        [record.do_not_drive, record.park_outside].some(value => value === 'true' || value === true));
    }
    function openComponent(name) {
      pause();
      const validRate = record => record.completion_rate_status === 'reported' && record.completion_rate !== '' && Number.isFinite(+record.completion_rate) && +record.completion_rate >= 0 && +record.completion_rate <= 100;
      const campaigns = [...visibleGroups.get(name)].sort((a,b) => {
        if (validRate(a) !== validRate(b)) return validRate(a) ? -1 : 1;
        return (validRate(a) ? +a.completion_rate - +b.completion_rate : b.date.localeCompare(a.date)) || a.recall_id.localeCompare(b.recall_id);
      });
      const content = $('#detail-content'); content.replaceChildren();
      element('h2', name, content).id = 'detail-title';
      const reported = campaigns.filter(validRate).length;
      element('p', `${currentYear ?? 'All years'} · ${recallLabel(campaigns.length)} · ${fmt(reported)} with completion data`, content, 'detail-meta');
      const chartRoot = element('div', null, content, 'q12-simple-completion');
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
        const activeAdvisories = [['Do Not Drive', record.do_not_drive], ['Park Outside', record.park_outside]]
          .filter(([, value]) => value === 'true' || value === true);
        if (activeAdvisories.length) {
          const advisories = element('div', null, row, 'q12-detail-advisories');
          activeAdvisories.forEach(([label]) => element('span', label, advisories, 'is-active'));
        }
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
    markers.on('focus', () => { pause(); })
      .on('pointerdown', (_, part) => { if (countFor(part)) pause(); })
      .on('click', (_, part) => { if (countFor(part)) openComponent(part.name); })
      .on('keydown', (event, part) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (countFor(part)) openComponent(part.name);
        }
      });

    function nextMatchingYear() {
      return result.years.find(year => year >= result.startYear && (currentYear === null || year > currentYear));
    }
    function showCounts(year) {
      currentYear = year;
      const overview = year === null;
      visibleGroups = overview ? result.byComponent : result.byYear.get(year) ?? emptyGroups;
      const peak = overview ? result.overviewPeak : result.annualPeak;
      const count = d3.sum(visibleGroups.values(), rows => rows.length);
      slider.setAttribute('aria-valuetext', `${year ?? 'All years'}, ${recallLabel(count)}`);
      allYears.setAttribute('aria-pressed', String(overview));
      nextMatch.disabled = nextMatchingYear() === undefined;
      rollingRoad.attr('display', overview ? 'none' : null);
      overviewRoad.attr('display', overview ? null : 'none');
      $('#q12-road-pointer').style.display = overview ? 'none' : '';
      ticks.classed('q12-current-tick', tick => tick === year);
      history.attr('display', tick => !overview && tick <= year ? null : 'none');
      outlines.classed('is-visible', part => countFor(part) > 0);
      countBadges.each(function(part) {
        const label = fmt(countFor(part));
        const width = Math.max(18, label.length * 8 + 8);
        const badge = d3.select(this);
        badge.select('rect').attr('x', -width / 2).attr('width', width);
        badge.select('text').text(label);
      });
      countBadges.classed('has-advisory', hasAdvisory);
      markers.attr('display', part => countFor(part) ? null : 'none')
        .attr('tabindex', part => countFor(part) ? 0 : -1)
        .attr('aria-disabled', part => String(!countFor(part)))
        .attr('aria-haspopup', part => countFor(part) ? 'dialog' : null)
        .attr('aria-label', part => `${part.name}, ${year ?? 'all years'}, ${recallLabel(countFor(part))}${hasAdvisory(part) ? ', includes Do Not Drive or Park Outside advisory' : ''}`);
    }
    function moveTo(value) {
      const year = value;
      position = result.displayYears.indexOf(year);
      if (position < 0) return;
      const distance = position * yearSpacing;
      rollingRoad.attr('transform', `translate(${center - distance} 0)`);
      // The tire travels the same distance as the road (radius 45 in the artwork).
      const angle = reducedMotion.matches ? 0 : distance * 180 / (Math.PI * 45);
      wheels.attr('transform', `rotate(${angle})`);
      if (currentYear !== year) {
        slider.value = position;
        showCounts(year);
      }
    }
    function pause() {
      cancelAnimationFrame(animation);
      animation = null;
      play.textContent = result && position === result.displayYears.length - 1 && currentYear !== null ? 'Replay' : 'Play';
    }
    function startPlayback() {
      if (!result || result.displayYears.length < 2 || document.hidden) return;
      if (currentYear === null || position >= result.displayYears.length - 1) moveTo(result.displayYears[0]);
      let previous = performance.now();
      let elapsed = 0;
      play.textContent = 'Pause';
      function tick(now) {
        elapsed += Math.max(0, now - previous);
        previous = now;
        if (elapsed >= millisecondsPerYear) { elapsed = 0; moveTo(result.displayYears[position + 1]); }
        if (position >= result.displayYears.length - 1) pause();
        else animation = requestAnimationFrame(tick);
      }
      animation = requestAnimationFrame(tick);
    }
    function seek(year) {
      moveTo(year);
      pause();
    }
    play.addEventListener('click', () => {
      if (animation === null) startPlayback();
      else pause();
    });
    slider.addEventListener('pointerdown', () => seek(result.displayYears[slider.valueAsNumber]));
    slider.addEventListener('input', () => seek(result.displayYears[slider.valueAsNumber]));
    nextMatch.addEventListener('click', () => seek(nextMatchingYear()));
    allYears.addEventListener('click', () => {
      showCounts(null);
      pause();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    window.addEventListener('pagehide', pause);
    reducedMotion.addEventListener('change', pause);

    let searchTimer;
    query.addEventListener('input', () => {
      updateManufactureYears();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => $('#recall-filters').requestSubmit(), 300);
    });
    manufactureYear.addEventListener('change', () => {
      clearTimeout(searchTimer);
      $('#recall-filters').requestSubmit();
    });
    $('#recall-filters').addEventListener('submit', event => {
      event.preventDefault();
      pause();
      yearTooltip.hidden = true;
      const model = query.value.trim();
      const selectedYear = manufactureYear.value ? Number(manufactureYear.value) : null;
      slider.min = selectedYear ?? firstYear;
      $('#q12-first-year').textContent = slider.min;
      const keywords = model.toLowerCase().split(/\s+/).filter(Boolean);
      const modelRecords = records.filter(r => r.recall_type === type.value &&
        keywords.every(word => (r.model_search_text || `${r.subject} ${r.description}`.toLowerCase()).includes(word)));
      const mentionedYears = model ? modelRecords.map(r => earliestMentionedYear(r.description, model)).filter(year => year !== null) : [];
      const earliestYear = mentionedYears.length ? Math.min(...mentionedYears) : null;
      const matched = modelRecords.filter(r => selectedYear === null || descriptionIncludesYear(r.description, selectedYear));
      $('#model-result-title').textContent = `${selectedYear ? `${selectedYear} ` : ''}${model || 'All models'}`;
      timeline.hidden = !matched.length;
      currentYear = null;
      if (!matched.length) {
        result = null;
        $('#search-status').textContent = 'No matching vehicle recalls. Try another model or year.';
        return;
      }
      // Group once on Search. Playback only reads the selected year's campaigns.
      const byYear = d3.group(matched, r => +r.year, r => r.component_group);
      const byComponent = d3.group(matched, r => r.component_group);
      const largestGroup = groups => d3.max(groups.values(), rows => rows.length);
      result = {
        byYear, byComponent, years: [...byYear.keys()].sort((a, b) => a - b),
        startYear: selectedYear ?? Math.max(firstYear, Math.min(lastYear, earliestYear ?? Math.min(...byYear.keys()))),
        annualPeak: d3.max(byYear.values(), largestGroup), overviewPeak: largestGroup(byComponent)
      };
      result.displayYears = result.years;
      result.startYear = result.displayYears[0];
      slider.min = 0;
      slider.max = result.displayYears.length - 1;
      slider.disabled = play.disabled = result.displayYears.length < 2;
      $('#q12-first-year').textContent = result.startYear;
      $('#q12-last-year').textContent = result.displayYears[result.displayYears.length - 1];
      ticks.attr('display', year => result.displayYears.includes(year) ? null : 'none')
        .attr('transform', year => `translate(${result.displayYears.indexOf(year) * yearSpacing} 0)`);
      overviewTicks.attr('display', 'none');
      const graphX = d3.scalePoint().domain(result.years).range([box.x + 35, box.x + box.width - 35]).padding(.5);
      const barWidth = Math.min(34, (box.width - 70) / Math.max(1, result.years.length) * .7);
      overviewBars.attr('display', year => result.years.includes(year) ? null : 'none')
        .attr('width', barWidth).attr('x', year => result.years.includes(year) ? graphX(year) - barWidth / 2 : 0);
      // Keep horizontal labels legible while retaining a bar for every report year.
      const labelStride = Math.max(1, Math.ceil(58 / graphX.step()));
      const labelYears = result.years.filter((_, index) => index % labelStride === 0);
      overviewRoad.selectAll('.q12-report-year-label').data(labelYears).join('text')
        .attr('class', 'q12-report-year-label').attr('x', year => graphX(year)).attr('y', 378)
        .attr('text-anchor', 'middle')
        .text(String);
      $('#search-status').textContent = `${recallLabel(matched.length)} in total · First reported in ${result.years[0]}`;
      drawAnnualTotals(byYear);
      showCounts(null);
    });
    $('#search-status').textContent = 'Choose or type a model to see recalls.';
  } catch (error) {
    $('#search-status').textContent = 'Unable to load recall records. Serve this project with Live Server or python3 -m http.server 8000, then reload.';
    console.error('Recall explorer:', error);
  }
}
showRecallSearchAndCompletion();
