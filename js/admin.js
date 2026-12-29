// Admin mode: edits are saved to this GitHub repo through the GitHub API
const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };
let cfg = LS.get('pf_cfg'), token = LS.get('pf_token'), draft = null, fails = 0, addAt = null;
const dlg = document.body.appendChild(document.createElement('dialog'));
const b64 = s => btoa(unescape(encodeURIComponent(s)));
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const enc = new TextEncoder();
async function hash(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 150000, hash: 'SHA-256' }, k, 256));
}

// --- GitHub API ---
async function gh(method, path, body) {
  const r = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}` + (method === 'GET' ? `?ref=${cfg.branch}` : ''),
    { method, cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify({ branch: cfg.branch, ...body }) });
  if (r.status === 404 && method === 'GET') return null;
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || 'GitHub error ' + r.status);
  return r.json();
}
async function put(path, content, msg) { const cur = await gh('GET', path); return gh('PUT', path, { message: msg, content, ...(cur && { sha: cur.sha }) }); }
const putJson = (path, obj, msg) => put(path, b64(JSON.stringify(obj, null, 2)), msg);
async function del(path) { const cur = await gh('GET', path); if (cur) await gh('DELETE', path, { message: 'Remove ' + path, sha: cur.sha }); }
const canPush = async () => (await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + token } }).then(r => r.json())).permissions?.push;
const saveList = (next, msg) => putJson('data/projects.json', { projects: next.map(({ k, ...r }) => r) }, msg);
const reindex = next => { items = next; items.forEach((p, k) => p.k = k); };

// --- Dialogs: setup, login, contacts ---
function ask(html, onSubmit) {
  dlg.innerHTML = `<form>${html}<p class="err" id="err"></p><div class="row"><button type="button" class="pill ghost" onclick="this.closest('dialog').close()">Cancel</button><button class="pill" id="ok">Continue</button></div></form>`;
  dlg.showModal();
  dlg.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const b = $('#ok'); b.disabled = true;
    try { await onSubmit(new FormData(e.target)); dlg.close(); } catch (x) { $('#err').textContent = x.message; }
    b.disabled = false;
  };
}
const guess = () => { const m = location.hostname.match(/^(.+)\.github\.io$/); return { owner: m ? m[1] : '', repo: m ? location.pathname.split('/')[1] || location.hostname : '', branch: 'main' }; };

function setup() {
  const g = cfg || guess();
  ask(`<h3>Set up admin</h3><p>No admin exists yet. Create a password and connect this repo.</p>
    <label>Password (8+ characters)<input name="pw" type="password" minlength="8" required></label>
    <label>Repeat password<input name="pw2" type="password" required></label>
    <label>GitHub username<input name="owner" value="${esc(g.owner)}" required></label>
    <label>Repository name<input name="repo" value="${esc(g.repo)}" required></label>
    <label>Branch<input name="branch" value="${esc(g.branch)}" required></label>
    <label>GitHub token<input name="tok" type="password" required></label>`, async f => {
    if (f.get('pw') !== f.get('pw2')) throw new Error('Passwords do not match.');
    cfg = { owner: f.get('owner').trim(), repo: f.get('repo').trim(), branch: f.get('branch').trim() }; token = f.get('tok').trim();
    if (!await canPush()) throw new Error('That token cannot write to this repo. Check the names and the token permissions.');
    if (await gh('GET', 'data/admin.json')) throw new Error('Admin is already set up. Close this and log in.');
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    await putJson('data/admin.json', { ...cfg, salt, hash: await hash(f.get('pw'), salt) }, 'Set up admin');
    LS.set('pf_cfg', cfg); LS.set('pf_token', token);
    await enter();
  });
}

function login(a) {
  cfg = { owner: a.owner, repo: a.repo, branch: a.branch };
  ask(`<h3>Admin login</h3><label>Password<input name="pw" type="password" required></label>${token ? '' : '<label>GitHub token (needed once per device)<input name="tok" type="password" required></label>'}`, async f => {
    if (await hash(f.get('pw'), a.salt) !== a.hash) { await new Promise(r => setTimeout(r, 800 * ++fails)); throw new Error('Wrong password.'); }
    if (!token) { token = f.get('tok').trim(); if (!await canPush()) { token = null; throw new Error('That token cannot write to this repo.'); } }
    LS.set('pf_cfg', cfg); LS.set('pf_token', token);
    await enter();
  });
}

const FIELDS = ['name', 'tagline', 'email', 'phone', 'upwork', 'facebook', 'instagram', 'linkedin'];
function contacts() {
  ask('<h3>Edit footer and details</h3>' + FIELDS.map(k => `<label>${k[0].toUpperCase() + k.slice(1)}<input name="${k}" value="${esc(site[k])}"></label>`).join(''), async f => {
    const n = { ...site }; FIELDS.forEach(k => n[k] = f.get(k).trim());
    await putJson('data/site.json', n, 'Update contacts'); site = n; drawSite();
  });
}

// --- Enter / exit ---
$('#edit-btn').onclick = async () => {
  if (adm) return exit();
  let a = null;
  try { const r = await fetch('data/admin.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) a = await r.json(); } catch {}
  if (!a && cfg && token) { try { const f = await gh('GET', 'data/admin.json'); if (f) a = JSON.parse(unb64(f.content)); } catch {} }
  a ? login(a) : setup();
};
async function enter() {
  try {
    const f = await gh('GET', 'data/projects.json'); if (f) await prepare(JSON.parse(unb64(f.content)).projects || []);
    const s = await gh('GET', 'data/site.json'); if (s) { site = JSON.parse(unb64(s.content)); drawSite(); }
    const ab = await gh('GET', 'data/about.json'); if (ab) about = JSON.parse(unb64(ab.content));
  } catch {}
  adm = true; editing = null; openId = null;
  editBtn(true);
  const b = Object.assign(document.createElement('button'), { id: 'contacts-btn', className: 'pill', textContent: 'Edit contacts', onclick: contacts });
  $('#edit-btn').before(b);
  drawAbout();
  render();
}
function exit() {
  if (confirm('Also forget the saved GitHub token on this device?\nOK = forget it, Cancel = keep it for next time.')) { localStorage.removeItem('pf_token'); token = null; }
  adm = false; editing = null; draft = null; editBtn(false); $('#contacts-btn')?.remove(); drawAbout(); render();
}

// --- Admin UI pieces used by app.js ---
const arrow = (p, d, ch) => `<button class="mini arr ${d}" data-act="mv" data-d="${d}" data-id="${esc(p.id)}" aria-label="Move ${d}">${ch}</button>`;
const acts = p => `<div class="acts"><button class="mini" data-act="del" data-id="${esc(p.id)}" aria-label="Delete ${esc(p.title)}">🗑</button><button class="mini" data-act="edit" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.title)}">✎</button></div>` + (flow() ? '' : arrow(p, 'up', '▲') + arrow(p, 'down', '▼') + arrow(p, 'left', '◀') + arrow(p, 'right', '▶'));
const plusAt = (c, r) => `<article class="tile plus" data-act="add" data-c="${c}" data-r="${r}" tabindex="0" role="button" aria-label="Add project here" style="grid-column:${c + 1};grid-row:${r + 1}">+</article>`;
function editor(p) {
  const id = p ? p.id : 'new';
  if (!draft || draft.id !== id) draft = { id, title: p ? p.title : '', desc: p ? p.description : '', images: p ? p.images.map(s => ({ path: s, url: src(s) })) : [], files: p ? (p.files || []).map(f => ({ ...f })) : [] };
  return `<article class="tile open editor" style="grid-column:1/-1;view-transition-name:t${p ? p.k : 'new'}"><div class="detail"><div class="media"><div class="thumbs big">${draft.images.map((m, i) => `<div class="th"><img src="${esc(m.url)}" alt=""><button class="mini" data-act="rmimg" data-i="${i}" aria-label="Remove image">✕</button></div>`).join('')}</div><label class="pill pick">Add images<input type="file" id="imgs" accept="image/*" multiple hidden></label></div><div class="info"><label>Title<input id="f-title" value="${esc(draft.title)}"></label><label>Description<textarea id="f-desc" rows="6">${esc(draft.desc)}</textarea></label><ul class="files">${draft.files.map((f, i) => `<li>${esc(f.name)} <button class="mini" data-act="rmfile" data-i="${i}" aria-label="Remove file">✕</button></li>`).join('')}</ul><label class="pill ghost pick">Attach files<input type="file" id="fls" multiple hidden></label><div class="row"><button class="pill ghost" data-act="cancel">Cancel</button><button class="pill" data-act="save">Save project</button></div></div></div></article>`;
}
const stash = () => { draft.title = $('#f-title')?.value ?? draft.title; draft.desc = $('#f-desc')?.value ?? draft.desc; };

// Images are resized (max 1800px, WebP) before upload to keep the repo light
const toB64 = f => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(f); });
async function prep(file) {
  const raw = await toB64(file), url0 = `data:${file.type};base64,${raw}`, [w0, h0] = await measure(url0);
  if (/svg|gif/.test(file.type)) return { url: url0, b64: raw, ext: file.type.includes('svg') ? 'svg' : 'gif', w: w0, h: h0 };
  const s = Math.min(1, 1800 / Math.max(w0, h0)), w = Math.round(w0 * s), h = Math.round(h0 * s), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), img = new Image();
  img.src = url0; await img.decode();
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  const url = c.toDataURL('image/webp', .88);
  return { url, b64: url.split(',')[1], ext: url.startsWith('data:image/webp') ? 'webp' : 'png', w, h };
}

async function save(btn) {
  stash();
  if (!draft.title.trim() || !draft.images.length) return alert('Add a title and at least one image.');
  const old = items.find(x => x.id === editing), t = Date.now(), st = s => btn.textContent = s;
  btn.disabled = true;
  try {
    const images = [], files = []; let i = 0;
    for (const m of draft.images) {
      if (m.path) { images.push(m.path); continue; }
      const path = `uploads/${t}-${++i}.${m.ext}`;
      st(`Uploading image ${i}…`); await put(path, m.b64, 'Add image'); pend[path] = m.url; images.push(path);
    }
    for (const f of draft.files) {
      if (f.path) { files.push({ name: f.name, path: f.path }); continue; }
      const path = `uploads/${t}-${f.name.replace(/[^\w.-]/g, '_')}`;
      st('Uploading file…'); await put(path, f.b64, 'Add file'); files.push({ name: f.name, path });
    }
    const first = draft.images[0], [w, h] = first.w ? [first.w, first.h] : await measure(first.url);
    const proj = { id: old ? old.id : 'p' + t, title: draft.title.trim(), description: draft.desc.trim(), images, files, w, h };
    if (old) { Object.assign(proj, { page: old.page, col: old.col, row: old.row }); if (!fits(proj, old.page, old.col, old.row, [old])) autoPlace(proj, old.page, 0, 0, [old]); } // keep its spot unless the new image no longer fits
    else if (addAt && fits(proj, page, addAt[0], addAt[1], [])) Object.assign(proj, { page, col: addAt[0], row: addAt[1] });
    else autoPlace(proj, addAt ? page : 0, 0, 0, []);
    const next = old ? items.map(x => x === old ? proj : x) : [proj, ...items];
    normalize(next); st('Saving…'); await saveList(next, 'Save project: ' + proj.title);
    if (old) for (const path of [...old.images, ...(old.files || []).map(f => f.path)]) if (!images.includes(path) && !files.some(f => f.path === path)) del(path).catch(() => {});
    reindex(next); page = proj.page; addAt = null; editing = null; draft = null; go(render);
  } catch (x) { alert('Save failed: ' + x.message); btn.disabled = false; st('Save project'); }
}

async function remove(p) {
  if (!confirm(`Delete "${p.title}"? This removes the project and its files from the site.`)) return;
  try {
    const next = items.filter(x => x !== p);
    normalize(next);
    await saveList(next, 'Delete project: ' + p.title);
    reindex(next); openId = null; render();
    for (const path of [...p.images, ...(p.files || []).map(f => f.path)]) del(path).catch(() => {});
  } catch (x) { alert('Delete failed: ' + x.message); }
}

grid.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || !adm) return;
  const a = b.dataset.act, p = items.find(x => x.id === b.dataset.id);
  if (a === 'add') { addAt = [+b.dataset.c, +b.dataset.r]; draft = null; editing = 'new'; openId = null; go(render); }
  else if (a === 'edit') { draft = null; editing = p.id; openId = null; go(render); }
  else if (a === 'del') remove(p);
  else if (a === 'mv') move(p, b.dataset.d);
  else if (a === 'cancel') { draft = null; editing = null; go(render); }
  else if (a === 'rmimg') { stash(); draft.images.splice(+b.dataset.i, 1); render(); }
  else if (a === 'rmfile') { stash(); draft.files.splice(+b.dataset.i, 1); render(); }
  else if (a === 'save') save(b);
});
grid.addEventListener('change', async e => {
  if (e.target.id === 'imgs') { stash(); for (const f of e.target.files) draft.images.push(await prep(f)); render(); }
  if (e.target.id === 'fls') { stash(); for (const f of e.target.files) draft.files.push({ name: f.name, b64: await toB64(f) }); render(); }
});

// --- Moving projects on the board ---
const tEl = Object.assign(document.body.appendChild(document.createElement('div')), { id: 'toast', hidden: true });
let tT, saveT = 0, dirty = false, saving = false;
const toast = (msg, ms = 2200) => { tEl.textContent = msg; tEl.hidden = false; clearTimeout(tT); if (ms) tT = setTimeout(() => tEl.hidden = true, ms); };
const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

async function flush() {
  if (saving) { saveT = setTimeout(flush, 800); return; }
  saving = true; dirty = false; toast('Saving layout…', 0);
  try { await saveList(items, 'Rearrange projects'); toast('Layout saved'); } catch (x) { dirty = true; toast('Layout save failed: ' + x.message, 6000); }
  saving = false;
}
const changed = () => { go(render); dirty = true; toast('Layout changed, saving…', 0); clearTimeout(saveT); saveT = setTimeout(flush, 1500); };

function move(p, d) {
  const c = p.col + D[d][0], r = p.row + D[d][1], [w, h] = dims(p);
  if (c < 0 || r < 0 || c + w > COLS || r + h > ROWS) return toast('That is the edge of the board');
  if (fits(p, p.page, c, r)) { p.col = c; p.row = r; return changed(); }
  const area = new Set(cellsOf(p, c, r)), hit = items.filter(q => q !== p && q.page === p.page && cellsOf(q, q.col, q.row).some(k => area.has(k)));
  if (hit.length === 1) { // swap places with the project in the way, if both fit
    const q = hit[0], pc = p.col, pr = p.row;
    if (fits(p, p.page, q.col, q.row, [p, q])) {
      const qc = q.col, qr = q.row; p.col = qc; p.row = qr;
      if (fits(q, q.page, pc, pr, [q])) { q.col = pc; q.row = pr; return changed(); }
      p.col = pc; p.row = pr;
    }
  }
  toast('Not enough room there');
}
addEventListener('beforeunload', e => { if (dirty || saving) e.preventDefault(); });

function editBtn(on) { const b = $('#edit-btn'); b.querySelector('.lbl').hidden = !on; b.setAttribute('aria-label', on ? 'Exit admin mode' : 'Admin login'); }
