const PER = 10, G = 12;
const SHAPES = [[1,1],[2,1],[1,2],[3,2],[2,3],[3,1]]; // [cols, rows] a tile can take
const $ = s => document.querySelector(s), grid = $('#grid');
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
let items = [], page = 0, openId = null, cols = 4, cell = 200, adm = false, editing = null, site = {}, about = {};
const pend = {}; // images saved this session but not yet live on Pages
const src = s => pend[s] || s;

const go = fn => document.startViewTransition && !reduce ? document.startViewTransition(fn) : fn();
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const measure = src => new Promise(r => {
  const i = new Image();
  i.onload = () => r([i.naturalWidth || 1, i.naturalHeight || 1]);
  i.onerror = () => r([1, 1]);
  i.src = src;
});

// Pick the tile shape whose aspect ratio is closest to the image's
const shape = p => {
  const r = p.w / p.h, d = s => Math.abs(Math.log(r * s[1] / s[0]));
  return SHAPES.filter(s => s[0] <= cols).sort((a, b) => d(a) - d(b))[0];
};

const tile = p => {
  const [w, h] = shape(p);
  return `<article class="tile" data-id="${esc(p.id)}" tabindex="0" role="button" aria-label="Open ${esc(p.title)}" style="grid-column:span ${w};grid-row:span ${h};view-transition-name:t${p.k}"><img src="${esc(src(p.images[0]))}" alt="${esc(p.title)}" loading="lazy"><div class="cap">${esc(p.title)}</div>${adm ? acts(p) : ''}</article>`;
};

const openTile = p => {
  const thumbs = p.images.length > 1 ? `<div class="thumbs">${p.images.map((s, i) => `<img src="${esc(src(s))}" alt="" data-src="${esc(src(s))}" class="${i ? '' : 'on'}">`).join('')}</div>` : '';
  const files = (p.files || []).length ? `<ul class="files">${p.files.map(f => `<li><a href="${esc(f.path)}" download>${esc(f.name)}</a></li>`).join('')}</ul>` : '';
  return `<article class="tile open" data-id="${esc(p.id)}" style="view-transition-name:t${p.k}"><button class="close" aria-label="Close project">×</button>${adm ? acts(p) : ''}<div class="detail"><div class="media"><img id="main" src="${esc(src(p.images[0]))}" alt="${esc(p.title)}">${thumbs}</div><div class="info"><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p>${files}</div></div></article>`;
};

// Expanded tile grows to fit its content
function fit() {
  const o = grid.querySelector('.open');
  if (!o) return;
  o.style.gridRow = 'span ' + Math.ceil((o.querySelector('.detail').offsetHeight + G) / (cell + G));
  o.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', fit, { once: true }));
}

function render() {
  cols = innerWidth < 640 ? 2 : innerWidth < 1000 ? 3 : 4;
  cell = (grid.clientWidth - G * (cols - 1)) / cols;
  grid.style.setProperty('--cols', cols);
  grid.style.setProperty('--cell', cell + 'px');
  const pages = Math.max(1, Math.ceil(items.length / PER));
  page = Math.min(page, pages - 1);
  const list = items.slice(page * PER, page * PER + PER);
  const head = adm && page === 0 ? (editing === 'new' ? editor() : plus()) : '';
  grid.innerHTML = head + (list.length ? list.map(p => p.id === editing ? editor(p) : p.id === openId ? openTile(p) : tile(p)).join('') : adm ? '' : '<p class="empty">Still working on some stuff</p>');
  fit();
  $('#pager').hidden = items.length <= PER;
  $('#pg').textContent = `${page + 1} / ${pages}`;
  $('#prev').disabled = page === 0;
  $('#next').disabled = page >= pages - 1;
}

const setOpen = id => {
  const prev = openId;
  go(() => {
    openId = id;
    render();
    history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); // shareable link to one project
    const o = grid.querySelector('.open');
    o?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    (o ? o.querySelector('.close') : grid.querySelector(`[data-id="${prev}"]`))?.focus({ preventScroll: true });
  });
};
const turn = d => { openId = null; history.replaceState(null, '', location.pathname + location.search); page += d; go(render); grid.scrollIntoView(); };

grid.addEventListener('click', e => {
  const t = e.target.closest('.tile');
  if (!t || e.target.closest('[data-act],.editor')) return;
  if (e.target.closest('.close')) return setOpen(null);
  const th = e.target.closest('.thumbs img');
  if (th) {
    const m = $('#main');
    m.src = th.dataset.src;
    m.onload = fit;
    t.querySelectorAll('.thumbs img').forEach(i => i.classList.toggle('on', i === th));
    return;
  }
  if (!t.classList.contains('open')) setOpen(t.dataset.id);
});
grid.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.tile:not(.open)')) e.target.click(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && openId) setOpen(null); });
$('#prev').onclick = () => turn(-1);
$('#next').onclick = () => turn(1);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(render, 120); });

function drawSite() {
  drawAbout();
  document.title = `${site.name} | Creative Portfolio`;
  const L = [['Email', site.email && 'mailto:' + site.email, site.email], ['Phone', site.phone && 'tel:' + site.phone.replace(/\s/g, ''), site.phone],
    ['Upwork', site.upwork], ['Facebook', site.facebook], ['Instagram', site.instagram], ['LinkedIn', site.linkedin]].filter(l => l[1]);
  $('#links').innerHTML = L.map(([n, u, t]) => `<a href="${esc(u)}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(t || n)}</a>`).join('');
}

async function prepare(list) {
  items = list.filter(p => p.images && p.images.length);
  await Promise.all(items.map(async (p, k) => {
    p.k = k;
    if (!p.w || !p.h) { const [w, h] = await measure(src(p.images[0])); p.w = w; p.h = h; }
  }));
}

(async () => {
  try {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.json());
    const [s0, data, a0] = await Promise.all([get('data/site.json'), get('data/projects.json'), get('data/about.json').catch(() => ({}))]);
    about = a0 || {};
    site = s0;
    drawSite();
    await prepare(data.projects || []);
    const di = items.findIndex(p => p.id === location.hash.slice(1));
    if (di >= 0) { openId = items[di].id; page = Math.floor(di / PER); }
    render();
  } catch {
    grid.innerHTML = '<p class="empty">Could not load projects. Open the site from GitHub Pages or a local server, not by double-clicking index.html.</p>';
  }
})();
