'use strict';

// ─── Config ───────────────────────────────────────────────────────────────────
const API_URL = 'https://restcountries.com/v3.1/all?fields=name,capital,region,subregion,population,area,flags,languages,currencies,borders,timezones,cca3,cca2,tld,continents,maps,coatOfArms,fifa';

// ─── State ────────────────────────────────────────────────────────────────────
let allCountries  = [];
let filtered      = [];
let currentRegion = '';
let currentSort   = 'name';
let currentView   = 'grid';
let searchQuery   = '';

// ─── DOM Refs ─────────────────────────────────────────────────────────────────
const countryGrid   = document.getElementById('countryGrid');
const searchInput   = document.getElementById('searchInput');
const searchClear   = document.getElementById('searchClear');
const regionFilter  = document.getElementById('regionFilter');
const sortFilter    = document.getElementById('sortFilter');
const resultsCount  = document.getElementById('resultsCount');
const regionPills   = document.getElementById('regionPills');
const emptyState    = document.getElementById('emptyState');
const statTotal     = document.getElementById('statTotal');
const statRegion    = document.getElementById('statRegion');
const modalOverlay  = document.getElementById('modalOverlay');
const modalClose    = document.getElementById('modalClose');
const themeToggle   = document.getElementById('themeToggle');

// ─── Formatting ───────────────────────────────────────────────────────────────
function formatNum(n) {
  if (!n && n !== 0) return '—';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toLocaleString();
}

function formatArea(n) {
  if (!n) return '—';
  return n.toLocaleString() + ' km²';
}

// ─── Theme Toggle ─────────────────────────────────────────────────────────────
const savedTheme = localStorage.getItem('atlas_theme');
if (savedTheme === 'dark') document.body.classList.add('dark');

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('atlas_theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

// ─── Fetch Data ───────────────────────────────────────────────────────────────
async function fetchCountries() {
  try {
    const res  = await fetch(API_URL);
    if (!res.ok) throw new Error('API error');
    allCountries = await res.json();

    statTotal.textContent = allCountries.length + ' countries';
    buildRegionPills();
    applyFilters();
  } catch (err) {
    countryGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:4rem;font-family:var(--font-mono);color:var(--muted);">
        Failed to load countries. Check your internet connection.
      </div>`;
    console.error(err);
  }
}

// ─── Region Pills ─────────────────────────────────────────────────────────────
function buildRegionPills() {
  const regions = [...new Set(allCountries.map(c => c.region).filter(Boolean))].sort();
  regionPills.innerHTML = '';

  regions.forEach(r => {
    const pill = document.createElement('button');
    pill.className = 'region-pill';
    pill.textContent = r;
    pill.addEventListener('click', () => {
      if (currentRegion === r) {
        currentRegion = '';
        pill.classList.remove('active');
        regionFilter.value = '';
        statRegion.textContent = 'All regions';
      } else {
        currentRegion = r;
        document.querySelectorAll('.region-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        regionFilter.value = r;
        statRegion.textContent = r;
      }
      applyFilters();
    });
    regionPills.appendChild(pill);
  });
}

// ─── Filter & Sort ────────────────────────────────────────────────────────────
function applyFilters() {
  let result = [...allCountries];

  // Search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    result = result.filter(c => {
      const name     = c.name?.common?.toLowerCase() || '';
      const official = c.name?.official?.toLowerCase() || '';
      const capital  = (c.capital || []).join(' ').toLowerCase();
      const langs    = Object.values(c.languages || {}).join(' ').toLowerCase();
      return name.includes(q) || official.includes(q) || capital.includes(q) || langs.includes(q);
    });
  }

  // Region
  if (currentRegion) {
    result = result.filter(c => c.region === currentRegion);
  }

  // Sort
  if (currentSort === 'name') {
    result.sort((a, b) => a.name.common.localeCompare(b.name.common));
  } else if (currentSort === 'name-desc') {
    result.sort((a, b) => b.name.common.localeCompare(a.name.common));
  } else if (currentSort === 'population') {
    result.sort((a, b) => (b.population || 0) - (a.population || 0));
  } else if (currentSort === 'area') {
    result.sort((a, b) => (b.area || 0) - (a.area || 0));
  }

  filtered = result;
  renderCards();
}

// ─── Render Cards ─────────────────────────────────────────────────────────────
function renderCards() {
  countryGrid.innerHTML = '';
  emptyState.style.display = 'none';

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
    resultsCount.textContent = '0 results';
    return;
  }

  resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'country' : 'countries'}`;

  filtered.forEach((country, idx) => {
    const card = document.createElement('div');
    card.className = `country-card${currentView === 'list' ? ' list-card' : ''}`;
    card.style.animationDelay = `${Math.min(idx * 20, 400)}ms`;

    const flagUrl   = country.flags?.svg || country.flags?.png || '';
    const flagEmoji = getFlagEmoji(country.cca2);
    const capital   = country.capital?.[0] || '—';
    const pop       = formatNum(country.population);
    const region    = country.region || '—';

    const flagHTML = flagUrl
      ? `<img class="card-flag" src="${flagUrl}" alt="${country.name.common} flag" loading="lazy"/>`
      : `<div class="card-flag-emoji">${flagEmoji}</div>`;

    card.innerHTML = `
      ${flagHTML}
      <div class="card-body">
        <div class="card-name">${country.name.common}</div>
        <div class="card-capital">🏛 ${capital}</div>
        <div class="card-meta">
          <span class="card-region">${region}</span>
          <span class="card-pop">👥 ${pop}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => openModal(country));
    countryGrid.appendChild(card);
  });
}

function getFlagEmoji(cca2) {
  if (!cca2) return '🏳️';
  return [...cca2.toUpperCase()].map(c =>
    String.fromCodePoint(c.charCodeAt(0) + 127397)
  ).join('');
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function openModal(country) {
  const flagUrl   = country.flags?.svg || country.flags?.png || '';
  const flagEmoji = getFlagEmoji(country.cca2);

  // Flag
  const flagEl = document.getElementById('modalFlag');
  flagEl.innerHTML = flagUrl
    ? `<img src="${flagUrl}" alt="${country.name.common} flag"/>`
    : `<div class="modal-flag-emoji">${flagEmoji}</div>`;

  document.getElementById('modalName').textContent    = country.name.common;
  document.getElementById('modalNative').textContent  =
    Object.values(country.name.nativeName || {})[0]?.common || country.name.official || '';
  document.getElementById('modalRegionBadge').textContent =
    [country.region, country.subregion].filter(Boolean).join(' › ');

  // Stats
  const stats = [
    { label: 'Population', value: (country.population || 0).toLocaleString() },
    { label: 'Area',       value: formatArea(country.area) },
    { label: 'Capital',    value: country.capital?.[0] || '—' },
    { label: 'Continent',  value: country.continents?.[0] || country.region || '—' },
    { label: 'TLD',        value: country.tld?.[0] || '—' },
    { label: 'FIFA Code',  value: country.fifa || '—' },
  ];

  document.getElementById('modalStatsGrid').innerHTML = stats.map(s => `
    <div class="stat-block">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.value}</div>
    </div>
  `).join('');

  // Languages
  const langs = Object.values(country.languages || {});
  document.getElementById('modalLanguages').innerHTML = langs.length
    ? langs.map(l => `<span class="modal-tag">${l}</span>`).join('')
    : '<span class="modal-tag">—</span>';

  // Currencies
  const currencies = Object.values(country.currencies || {});
  document.getElementById('modalCurrencies').innerHTML = currencies.length
    ? currencies.map(c => `<span class="modal-tag">${c.name}${c.symbol ? ' (' + c.symbol + ')' : ''}</span>`).join('')
    : '<span class="modal-tag">—</span>';

  // Borders
  const borders = country.borders || [];
  const borderSection = document.getElementById('borderSection');
  if (borders.length) {
    borderSection.style.display = 'flex';
    document.getElementById('modalBorders').innerHTML = borders.map(code => {
      const bc = allCountries.find(c => c.cca3 === code);
      const name = bc?.name?.common || code;
      return `<span class="modal-tag border-tag" data-cca3="${code}">${name}</span>`;
    }).join('');
    document.querySelectorAll('.border-tag').forEach(tag => {
      tag.addEventListener('click', () => {
        const bc = allCountries.find(c => c.cca3 === tag.dataset.cca3);
        if (bc) openModal(bc);
      });
    });
  } else {
    borderSection.style.display = 'none';
  }

  // Timezones
  const tz = country.timezones || [];
  document.getElementById('modalTimezones').innerHTML = tz.length
    ? tz.slice(0, 6).map(t => `<span class="modal-tag">${t}</span>`).join('') +
      (tz.length > 6 ? `<span class="modal-tag">+${tz.length - 6} more</span>` : '')
    : '<span class="modal-tag">—</span>';

  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

// ─── Event Listeners ──────────────────────────────────────────────────────────
modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

searchInput.addEventListener('input', e => {
  searchQuery = e.target.value;
  searchClear.style.display = searchQuery ? 'block' : 'none';
  applyFilters();
});

searchClear.addEventListener('click', () => {
  searchInput.value = '';
  searchQuery = '';
  searchClear.style.display = 'none';
  applyFilters();
});

regionFilter.addEventListener('change', e => {
  currentRegion = e.target.value;
  statRegion.textContent = currentRegion || 'All regions';
  document.querySelectorAll('.region-pill').forEach(p => {
    p.classList.toggle('active', p.textContent === currentRegion);
  });
  applyFilters();
});

sortFilter.addEventListener('change', e => {
  currentSort = e.target.value;
  applyFilters();
});

document.getElementById('viewGrid').addEventListener('click', () => {
  currentView = 'grid';
  countryGrid.classList.remove('list-view');
  document.getElementById('viewGrid').classList.add('active');
  document.getElementById('viewList').classList.remove('active');
  renderCards();
});

document.getElementById('viewList').addEventListener('click', () => {
  currentView = 'list';
  countryGrid.classList.add('list-view');
  document.getElementById('viewList').classList.add('active');
  document.getElementById('viewGrid').classList.remove('active');
  renderCards();
});

// ─── Init ─────────────────────────────────────────────────────────────────────
fetchCountries();
