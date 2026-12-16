// About me hero: text, hover effect (gravity glow + warping grid), and admin editing
const LBL = { header: 'Header', subheader: 'Subheader', body: 'Body' };

function drawAbout() {
  const h = (about.header || '').trim() || site.name || '', s = (about.subheader || '').trim() || site.tagline || '', b = (about.body || '').trim();
  $('#name').textContent = h;
  $('#tagline').textContent = s;
  $('#about-body').textContent = b || (adm ? 'Add your story…' : '');
  $('#about-body').classList.toggle('ghost', !b);
  $('#sub-wrap').hidden = !s && !adm;
  $('#body-wrap').hidden = !b && !adm;
  $('#hero').classList.toggle('adm', adm);
  document.querySelectorAll('.pen').forEach(x => x.hidden = !adm);
}

function editAbout(k) {
  const fb = k === 'header' ? site.name : k === 'subheader' ? site.tagline : '', val = esc(about[k] || '');
  const field = k === 'body' ? `<textarea name="v" rows="9" placeholder="Your story…">${val}</textarea>` : `<input name="v" value="${val}" placeholder="${esc(fb)}">`;
  ask(`<h3>Edit ${LBL[k].toLowerCase()}</h3><label>${LBL[k]}${field}</label><p>${k === 'body' ? 'Leave empty to hide the body.' : 'Leave empty to use the original: ' + esc(fb)}</p>`, async f => {
    const n = { ...about, [k]: f.get('v').trim() };
    await putJson('data/about.json', n, 'Update about: ' + k);
    about = n; drawAbout();
  });
}
document.addEventListener('click', e => { const b = e.target.closest('.pen'); if (b && adm) editAbout(b.dataset.about); });
$('#cue').onclick = () => $('main').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });

// Hover effect: the faint white grid is pulled toward the cursor like gravity and becomes more visible near it
(() => {
  const hero = $('#hero'), cv = $('#fx'), ctx = cv.getContext('2d');
  const S = 48, R = 220, PULL = 40, STEP = 12;
  const m = { x: 0, y: 0, a: 0 }, t = { x: 0, y: 0, a: 0 };
  let W = 0, H = 0, raf = 0;

  const warp = (x, y) => {
    const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy);
    if (!m.a || d > R || d < 1) return [x, y];
    const k = Math.min(m.a * PULL * (1 - d / R) ** 2, d * .9) / d;
    return [x + dx * k, y + dy * k];
  };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const ox = (W / 2) % S, oy = (H / 2) % S; // grid is anchored to the center, where the text sits
    ctx.lineWidth = 1; ctx.beginPath();
    for (let x = ox; x <= W + S; x += S) for (let y = 0; y <= H; y += STEP) { const [px, py] = warp(x, y); y ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    for (let y = oy; y <= H + S; y += S) for (let x = 0; x <= W; x += STEP) { const [px, py] = warp(x, y); x ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.stroke(); // faint white grid
    if (m.a > .01) { // lines become more visible around the cursor
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, R * 1.5);
      g.addColorStop(0, `rgba(255,255,255,${.75 * m.a})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.stroke();
    }
  }
  function tick() {
    m.x += (t.x - m.x) * .14; m.y += (t.y - m.y) * .14; m.a += (t.a - m.a) * .08;
    if (!t.a && m.a < .01) m.a = 0;
    draw();
    raf = Math.abs(t.x - m.x) > .3 || Math.abs(t.y - m.y) > .3 || Math.abs(t.a - m.a) > .01 ? requestAnimationFrame(tick) : 0;
  }
  const move = e => {
    const r = hero.getBoundingClientRect();
    t.x = e.clientX - r.left; t.y = e.clientY - r.top; t.a = 1;
    if (m.a < .02) { m.x = t.x; m.y = t.y; }
    if (!raf && !reduce) raf = requestAnimationFrame(tick);
  };
  hero.addEventListener('pointermove', move);
  hero.addEventListener('pointerdown', move);
  hero.addEventListener('pointerleave', () => { t.a = 0; if (!raf && !reduce) raf = requestAnimationFrame(tick); });
  new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }).observe(hero);
})();
