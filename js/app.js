const G = 12, COLS = 4, ROWS = 5; // each page is a 4 x 5 board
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

// Board layout: shape comes from the image's aspect ratio (square 1x1, vertical 2 wide x 3 tall, horizontal 3 wide x 2 tall)
const dims = p => { const r = p.w / p.h; return r < .9 ? [2, 3] : r > 1.1 ? [3, 2] : [1, 1]; };
const placed = p => p.col != null && p.row != null && p.page != null;
const flow = () => !!(openId || editing); // while a project is open or being edited, the board reflows
const cellsOf = (p, c, r) => { const [w, h] = dims(p), o = []; for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) o.push(x + ',' + y); return o; };
const taken = (pg, skip = []) => { const s = new Set(); items.forEach(q => { if (placed(q) && q.page === pg && !skip.includes(q)) cellsOf(q, q.col, q.row).forEach(k => s.add(k)); }); return s; };
const fits = (p, pg, c, r, skip = [p], used = taken(pg, skip)) => { const [w, h] = dims(p); return c >= 0 && r >= 0 && c + w <= COLS && r + h <= ROWS && cellsOf(p, c, r).every(k => !used.has(k)); };
function autoPlace(p, from = 0, c0 = 0, r0 = 0, skip = [p]) { // first free spot, scanning left to right, top to bottom; adds a page if needed
  for (let pg = from; ; pg++) {
    const used = taken(pg, skip);
    for (let r = pg === from ? r0 : 0; r < ROWS; r++) for (let c = pg === from && r === r0 ? c0 : 0; c < COLS; c++)
      if (fits(p, pg, c, r, skip, used)) { Object.assign(p, { page: pg, col: c, row: r }); return; }
  }
}
function normalize(list = items) { // close gaps in page numbers
  const pgs = [...new Set(list.filter(placed).map(p => p.page))].sort((a, b) => a - b);
  list.forEach(p => { if (placed(p)) p.page = pgs.indexOf(p.page); });
}
const freeCells = () => { const used = taken(page), o = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!used.has(c + ',' + r)) o.push([c, r]); return o; };

const tile = p => {
  const [w, h] = dims(p), pos = flow() ? `grid-column:span ${w};grid-row:span ${h}` : `grid-column:${p.col + 1}/span ${w};grid-row:${p.row + 1}/span ${h}`;
  const files = (p.files || []).length ? `<ul class="files">${p.files.map(f => `<li><a href="${esc(f.path)}" download>${esc(f.name)}</a></li>`).join('')}</ul>` : '';
  const nav = p.images.length > 1 ? '<button class="nav l" data-d="-1" aria-label="Previous image">‹</button><button class="nav r" data-d="1" aria-label="Next image">›</button>' : '';
  return `<article class="tile card" data-id="${esc(p.id)}" data-i="0" tabindex="0" aria-label="${esc(p.title)}" style="${pos};view-transition-name:t${p.k}"><img class="pic" src="${esc(src(p.images[0]))}" alt="${esc(p.title)}" loading="lazy">${nav}<div class="panel"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>${files}</div>${adm ? acts(p) : ''}</article>`;
};

// Expanded tile grows to fit its content
function fit() {
  const o = grid.querySelector('.open');
  if (!o) return;
  o.style.gridRow = 'span ' + Math.ceil((o.querySelector('.detail').offsetHeight + G) / (cell + G));
  o.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', fit, { once: true }));
}

function render() {
  cell = (grid.clientWidth - G * (COLS - 1)) / COLS;
  grid.style.setProperty('--cols', COLS);
  grid.style.setProperty('--cell', cell + 'px');
  const pages = Math.max(1, ...items.filter(placed).map(p => p.page + 1));
  page = Math.min(page, pages - 1);
  const fl = flow(), list = items.filter(p => p.page === page);
  grid.classList.toggle('flow', fl);
  grid.classList.toggle('adm', adm);
  const html = (editing === 'new' ? editor() : '') + list.map(p => p.id === editing ? editor(p) : tile(p)).join('') + (adm && !fl ? freeCells().map(([c, r]) => plusAt(c, r)).join('') : '');
  grid.innerHTML = html || '<p class="empty">Still working on some stuff</p>';
  fit();
  $('#pager').hidden = pages <= 1;
  $('#pg').textContent = `${page + 1} / ${pages}`;
  $('#prev').disabled = page === 0;
  $('#next').disabled = page >= pages - 1;
}

const turn = d => { page += d; go(render); grid.scrollIntoView(); };

// Project cards: carousel buttons, tap to show the panel on touch screens, and a trading-card tilt toward the mouse
grid.addEventListener('click', e => {
  const t = e.target.closest('.card');
  if (!t || e.target.closest('[data-act],a')) return;
  const nav = e.target.closest('.nav');
  if (nav) {
    const p = items.find(x => x.id === t.dataset.id), n = p.images.length;
    t.dataset.i = (+t.dataset.i + +nav.dataset.d + n) % n;
    t.querySelector('.pic').src = src(p.images[t.dataset.i]);
    return;
  }
  if (matchMedia('(hover:none)').matches) {
    const on = t.classList.contains('on');
    grid.querySelectorAll('.card.on').forEach(c => c.classList.remove('on'));
    t.classList.toggle('on', !on);
  }
});
const MAX = 9; // max tilt in degrees
grid.addEventListener('pointermove', e => {
  const t = e.target.closest('.card');
  if (!t || reduce || e.pointerType !== 'mouse') return;
  const g = grid.getBoundingClientRect(), x = (e.clientX - g.left - t.offsetLeft) / t.offsetWidth, y = (e.clientY - g.top - t.offsetTop) / t.offsetHeight;
  t.style.setProperty('--p', Math.max(t.offsetWidth, t.offsetHeight) * 2.8 + 'px'); // perspective grows with the card, so every size tilts the same
  t.style.setProperty('--ry', (x - .5) * 2 * MAX + 'deg');
  t.style.setProperty('--rx', (.5 - y) * 2 * MAX + 'deg');
  t.style.setProperty('--mx', x * 100 + '%');
  t.style.setProperty('--my', y * 100 + '%');
});
grid.addEventListener('pointerout', e => {
  const t = e.target.closest('.card');
  if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); }
});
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
  items.filter(p => !placed(p)).forEach(p => autoPlace(p)); // projects without a saved position take the first free spot
  normalize();
}

(async () => {
  try {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.json());
    const [s0, data, a0] = await Promise.all([get('data/site.json'), get('data/projects.json'), get('data/about.json').catch(() => ({}))]);
    about = a0 || {};
    site = s0;
    drawSite();
    await prepare(data.projects || []);
    render();
  } catch {
    grid.innerHTML = '<p class="empty">Could not load projects. Open the site from GitHub Pages or a local server, not by double-clicking index.html.</p>';
  }
})();
