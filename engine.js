/* =========================================================
   Tiny slide engine
   - Each slide: { topic, name, html, init(el, S), steps: [{ cap, run(el, S) }] }
   - → / Space / click "Next" : next step, then next slide
   - ← : previous step (replays slide up to that step)
   - O : overview,  F : fullscreen,  R : replay current slide
   ========================================================= */
window.SLIDES = [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const S = {
  idx: 0, step: -1, el: null, timers: [], fast: false,

  /* ---- scheduling (auto-cancelled on slide change) ---- */
  after(ms, fn) { const t = setTimeout(fn, this.fast ? 0 : ms); this.timers.push(t); return t; },
  every(ms, fn) { const t = setInterval(fn, ms); this.timers.push(t); return t; },
  clear() { this.timers.forEach(t => { clearTimeout(t); clearInterval(t); }); this.timers = []; },

  /* ---- geometry: centre of an element relative to slide ---- */
  pt(target, dx = 0, dy = 0) {
    const e = typeof target === 'string' ? $(target, this.el) : target;
    const r = e.getBoundingClientRect(), b = this.el.getBoundingClientRect();
    const k = b.width / 1280; // undo stage scale
    return { x: (r.left - b.left + r.width / 2) / k + dx, y: (r.top - b.top + r.height / 2) / k + dy };
  },

  /* ---- a request particle travelling between points ---- */
  flow(from, to, { color = '#7dd3fc', dur = 900, fail = false, stopAt = 1, layer, onEnd } = {}) {
    if (this.fast) { onEnd && onEnd(); return; }
    const host = layer || this.el;
    const d = document.createElement('div');
    d.className = 'dot'; d.style.setProperty('--c', color);
    host.appendChild(d);
    const ex = from.x + (to.x - from.x) * stopAt, ey = from.y + (to.y - from.y) * stopAt;
    const a = d.animate(
      [{ left: from.x + 'px', top: from.y + 'px', opacity: 0 },
       { opacity: 1, offset: .12 },
       { left: ex + 'px', top: ey + 'px', opacity: 1 }],
      { duration: dur, easing: 'cubic-bezier(.45,.05,.55,.95)' });
    a.onfinish = () => {
      d.remove();
      if (fail) this.boom(ex, ey, host);
      onEnd && onEnd();
    };
  },
  boom(x, y, host = this.el, txt = '✕') {
    const b = document.createElement('div');
    b.className = 'burst'; b.textContent = txt;
    b.style.left = x + 'px'; b.style.top = y + 'px';
    host.appendChild(b);
    b.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.6) translateY(-10px)', opacity: 0 }],
      { duration: 700, easing: 'ease-out' }).onfinish = () => b.remove();
  },

  /* ---- number tween ---- */
  count(el, to, { dur = 1200, fmt = v => Math.round(v).toLocaleString(), from = 0 } = {}) {
    if (this.fast) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const tick = now => {
      const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1 && el.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },

  reveal(sel) { $$(sel, this.el).forEach(e => e.classList.add('on')); },

  /* ---- continuous request traffic: src -> (via) -> pick() ----
     returns a controller; mutate .pick / .fail / .color / .on at any time */
  stream({ from, via = null, pick, fail = () => false, color = () => '#7dd3fc', every = 260, dur = 650 }) {
    const c = { from, via, pick, fail, color, on: true, every };
    let acc = 0;
    this.every(30, () => {
      acc += 30; if (acc < c.every) return; acc = 0;
      if (!c.on || this.fast || document.hidden) return;
      const t = c.pick(); if (!t) return;
      const a = this.pt(c.from), tp = this.pt(t);
      const f = c.fail(t), col = c.color(t, f);
      if (c.via) {
        const v = this.pt(c.via);
        this.flow(a, v, { color: col, dur: dur * .6, onEnd: () => this.flow(v, tp, { color: col, dur, fail: f }) });
      } else this.flow(a, tp, { color: col, dur, fail: f });
    });
    return c;
  },
};
const rnd = a => a[Math.floor(Math.random() * a.length)];

/* Order Service thread-pool simulation (used by circuit-breaker slides).
   ctl.hold   : ms a payment call occupies a thread (animation time)
   ctl.fail   : payment call ends in error/timeout
   ctl.open   : breaker open → fail fast / fallback, no call to Payment
   ctl.probe  : (half-open) let exactly one call through, then call ctl.onProbe(ok)
   ctl.stats  : { ok, failed, rejected, short } */
function poolSim(el, S, opts = {}) {
  const N = 16, slots = Array(N).fill(0); // 0 = free, else release timestamp
  const ctl = Object.assign({ hold: 600, fail: false, open: false, every: 330, on: true, stats: { ok: 0, failed: 0, rejected: 0, short: 0 } }, opts);
  const dom = Array.from({ length: N }, (_, i) => $('#t' + i, el));
  const P = () => S.pt('#pay'), O = () => S.pt('#ord', 0, -40), C = () => S.pt('#cust');
  const via = () => $('#cb', el) ? S.pt('#cb', 0, -6) : null;
  const upd = () => {
    const now = performance.now(); let busy = 0;
    slots.forEach((t, i) => {
      if (t && t <= now) { slots[i] = 0; dom[i].className = 'slot'; }
      if (slots[i]) busy++;
    });
    $('#busy', el).textContent = busy;
    const ord = $('#ord', el), st = $('#ordst', el);
    if (busy >= N) { ord.className = 'svc bad'; st.textContent = 'threads exhausted'; }
    else if (busy >= N * .6) { ord.className = 'svc slow'; st.textContent = 'under pressure'; }
    else { ord.className = 'svc ok'; st.textContent = 'healthy'; }
    ctl.onTick && ctl.onTick(busy);
  };
  S.every(100, upd);
  // ambient calls to inventory / notification
  S.every(700, () => { if (ctl.on && !S.fast && !document.hidden) S.flow(S.pt('#ord', 115, 0), S.pt('#noti'), { color: '#4ade80', dur: 500 }); });
  let acc = 0;
  S.every(30, () => {
    acc += 30; if (acc < ctl.every) return; acc = 0;
    if (!ctl.on || S.fast || document.hidden) return;
    S.flow(C(), O(), {
      color: '#7dd3fc', dur: 500, onEnd: () => {
        const i = slots.findIndex(t => !t);
        if (i < 0) { ctl.stats.rejected++; S.boom(O().x - 60, O().y); ctl.onStat && ctl.onStat(); return; }
        const now = performance.now();
        const probe = ctl.probe; if (probe) ctl.probe = false;
        if (ctl.open && !probe) { // short-circuit: fail fast with fallback
          slots[i] = now + 160; dom[i].className = 'slot quick'; ctl.stats.short++;
          const D = S.pt('#inv'); S.flow(O(), D, { color: '#38bdf8', dur: 380, onEnd: () => S.flow(D, C(), { color: '#38bdf8', dur: 650 }) });
          ctl.onStat && ctl.onStat(); return;
        }
        slots[i] = now + ctl.hold;
        dom[i].className = 'slot busy';
        if (ctl.hold > 2000) S.after(900, () => { if (slots[i]) dom[i].className = 'slot stuck'; });
        const v = via(), go = (f) => S.flow(f, P(), {
          color: probe ? '#f59e0b' : '#a5b4fc', dur: Math.min(ctl.hold * .8, probe ? 1100 : 700), stopAt: ctl.hold > 2000 ? .9 : 1,
          onEnd: () => {
            if (ctl.fail) { S.boom(P().x - 50, P().y); ctl.stats.failed++; }
            else { ctl.stats.ok++; S.flow(P(), C(), { color: '#4ade80', dur: 700 }); }
            probe && ctl.onProbe && ctl.onProbe(!ctl.fail);
            ctl.onStat && ctl.onStat();
          },
        });
        v ? S.flow(O(), v, { color: '#a5b4fc', dur: 260, onEnd: () => go(v) }) : go(O());
      },
    });
  });
  return ctl;
}

/* ---------- reusable markup builders ---------- */
const H = {
  srv(id, ver = 'v1.0', cls = 'ok') {
    return `<div class="srv ${cls}" id="${id}"><span class="tag">CANARY</span>
      <div class="rack"><i></i><i></i><i></i><i></i></div><span class="ver">${ver}</span></div>`;
  },
  /* customers -> load balancer -> 10-server fleet (s0..s9) */
  fleet(label = 'Order Service · production fleet', cls = 'ok') {
    const servers = Array.from({ length: 10 }, (_, i) => H.srv('s' + i, 'v1.0', cls)).join('');
    return `
    <div class="svc ok" id="cust" style="left:56px;top:240px;width:130px"><div class="ico">👥</div><div class="nm">Customers</div><div class="st">placing orders</div></div>
    <div class="svc ok" id="lb" style="left:232px;top:240px;width:150px"><div class="ico">⚖️</div><div class="nm">Load balancer</div><div class="st" id="lbst">even split</div></div>
    <div class="label" style="position:absolute;left:420px;top:150px">${label}</div>
    <div id="grid" style="position:absolute;left:420px;top:176px;display:grid;grid-template-columns:repeat(5,74px);gap:40px 22px">${servers}</div>`;
  },
  /* Search flow: users -> Our service (worker pool) -> Primary source (fast) / Backup source / other apps.
     IDs (#cust #ord #pay #inv #noti) are kept so poolSim works unchanged: #pay = primary source. */
  quickcart(breaker = false) {
    const slots = Array.from({ length: 16 }, (_, i) => `<i id="t${i}" class="slot"></i>`).join('');
    return `
    <svg width="1280" height="720" style="position:absolute;inset:0;pointer-events:none">
      <path d="M190 330 H300" stroke="#334155" stroke-width="2"/>
      <path id="lnP" d="M530 330 C 610 330, 620 190, 720 190" stroke="#334155" stroke-width="2" fill="none"/>
      <path id="lnDB" d="M530 330 H720" stroke="#334155" stroke-width="2" stroke-dasharray="5 6"/>
      <path d="M530 330 C 610 330, 620 470, 720 470" stroke="#334155" stroke-width="2" fill="none"/>
    </svg>
    <div class="svc ok" id="cust" style="left:48px;top:282px;width:142px"><div class="ico">👥</div><div class="nm">Users</div><div class="st" id="custst">searching</div></div>
    <div class="svc ok" id="ord" style="left:300px;top:210px;width:230px">
      <div class="ico">🔎</div><div class="nm">Our service</div><div class="st" id="ordst">healthy</div>
      <div class="label mt-2" style="font-size:9.5px">workers</div>
      <div id="pool" style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-top:4px">${slots}</div>
      <div class="text-[11px] mono mt-1.5 text-slate-400"><span id="busy">0</span>/16 busy</div>
    </div>
    ${breaker ? `<div id="cb" class="cb closed" style="position:absolute;left:578px;top:226px"><div class="cbsw"><b></b></div><div class="cbl" id="cbl">CLOSED</div></div>` : ''}
    <div class="svc ok" id="pay" style="left:720px;top:142px"><div class="ico">⚡</div><div class="nm">Primary source</div><div class="st" id="payst">fast · ~50 ms</div></div>
    <div class="svc ok" id="inv" style="left:720px;top:282px"><div class="ico">🗄️</div><div class="nm">Backup source</div><div class="st" id="dbst">used when needed</div></div>
    <div class="svc ok" id="noti" style="left:720px;top:422px"><div class="ico">🧩</div><div class="nm">Other apps</div><div class="st">working fine</div></div>
    <div class="svc dim" id="gw" style="left:720px;top:40px;width:150px;padding:6px 10px;display:none"></div>`;
  },
  /* add a small CPU/load meter under each fleet server; returns setter(i, pct) */
  meters(el) {
    H.srvs(el).forEach(s => {
      const m = document.createElement('div');
      m.className = 'bar'; m.style.cssText = 'position:absolute;left:4px;right:4px;bottom:-14px;height:6px';
      m.innerHTML = '<i style="transition:width .6s,background .4s"></i>';
      s.appendChild(m);
    });
    return (i, p) => {
      const b = $('#s' + i + ' .bar > i', el); if (!b) return;
      b.style.width = Math.min(100, p) + '%';
      b.style.background = p > 85 ? '#f43f5e' : p > 65 ? '#f59e0b' : '#34d399';
    };
  },
  /* big friendly server cards (topic 3 story) */
  bigServers(n = 4) {
    return Array.from({ length: n }, (_, k) =>
      `<div class="bs" id="b${k + 1}"><div class="e"></div><div class="n">Server ${k + 1}</div><div class="s"></div></div>`).join('');
  },
  setBig(el, i, k) {
    const ST = {
      down: ['#475569', '💤', 'Down'], boot: ['#f59e0b', '⏳', 'Starting…'], cold: ['#7dd3fc', '🥶', 'Online · warming up'],
      warm: ['#34d399', '🙂', 'Handling it'], busy: ['#f59e0b', '😰', 'Getting busy'], hot: ['#fb923c', '🔥', 'Overloaded'],
      dead: ['#f43f5e', '💥', 'Down again'], ok: ['#22c55e', '✅', 'Healthy'],
    };
    const b = $('#b' + i, el), [c, e, s] = ST[k];
    b.className = 'bs ' + k; b.style.setProperty('--c', c);
    $('.e', b).textContent = e; $('.s', b).textContent = s;
    b.style.opacity = k === 'down' ? .55 : 1;
  },
  srvs(el) { return Array.from({ length: 10 }, (_, i) => $('#s' + i, el)); },
  setVer(s, v) { $('.ver', s).textContent = v; },
  setCls(s, c) { s.className = 'srv ' + c; },
  head(kicker, pill, title, sub = '') {
    return `<div class="kicker"><span class="pill">${pill}</span>${kicker}</div>
      <h1 class="title">${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}`;
  },
};

/* ---------- rendering ---------- */
function render(i, toStep = -1) {
  S.clear();
  S.idx = Math.max(0, Math.min(SLIDES.length - 1, i));
  const sd = SLIDES[S.idx];
  const stage = $('#stage');
  stage.dataset.topic = sd.topic;
  const host = $('#slides');
  host.innerHTML = `<section class="slide">${sd.html}</section>`;
  S.el = host.firstElementChild;
  if (toStep < 0) S.el.classList.add('enter');
  S.step = -1;
  sd.init && sd.init(S.el, S);

  // fast-forward to a given step (used by ←)
  if (toStep >= 0) {
    S.fast = true;
    for (let k = 0; k <= toStep; k++) { S.step = k; sd.steps[k].run && sd.steps[k].run(S.el, S); }
    S.fast = false;
  }
  chrome();
}

function chrome() {
  const sd = SLIDES[S.idx];
  const cap = $('#cap');
  const txt = S.step >= 0 ? sd.steps[S.step].cap : (sd.intro || 'Press → to start the animation');
  cap.innerHTML = txt; cap.classList.remove('flash'); void cap.offsetWidth; cap.classList.add('flash');
  $('#dots').innerHTML = sd.steps.map((_, k) => `<b class="${k <= S.step ? 'on' : ''}"></b>`).join('');
  $('#progress').style.width = ((S.idx + (S.step + 1) / (sd.steps.length + 1)) / SLIDES.length * 100) + '%';
  $('#slidenum').textContent = String(S.idx + 1).padStart(2, '0') + ' / ' + String(SLIDES.length).padStart(2, '0');
  $$('#rail span').forEach(s => s.classList.toggle('on', s.dataset.t === sd.topic));
  // presenter notes
  const N = window.NOTES && NOTES[S.idx], box = $('#notes');
  if (N && box) {
    const cur = S.step < 0 ? N.open : N.clicks[S.step];
    const nxt = S.step + 1 < N.clicks.length ? 'Next click: ' + N.clicks[S.step + 1] : 'Next: new slide';
    box.innerHTML = `<div class="h">Slide ${S.idx + 1} · ${N.title} · ${S.step < 0 ? 'on open' : 'click ' + (S.step + 1)} · ~${N.time}</div><div class="now">${cur}</div><div class="nx">${nxt.replace(/<[^>]+>/g, '')}</div>`;
  }
}

function next() {
  const sd = SLIDES[S.idx];
  if (S.step < sd.steps.length - 1) {
    S.step++;
    sd.steps[S.step].run && sd.steps[S.step].run(S.el, S);
    chrome();
  } else if (S.idx < SLIDES.length - 1) render(S.idx + 1);
}
function prev() {
  if (S.step >= 0) render(S.idx, S.step - 1);
  else if (S.idx > 0) render(S.idx - 1, SLIDES[S.idx - 1].steps.length - 1);
}

function fit() {
  const k = Math.min(innerWidth / 1320, innerHeight / 760);
  $('#stage').style.transform = `scale(${k})`;
}

function overview() {
  const ov = $('#overview');
  const col = { intro: 'var(--story)', outro: 'var(--story)', canary: 'var(--canary)', breaker: 'var(--breaker)', restore: 'var(--restore)' };
  ov.innerHTML = SLIDES.map((s, i) =>
    `<div data-i="${i}"><small style="color:${col[s.topic]}">${String(i + 1).padStart(2, '0')} · ${s.topic}</small>${s.name}</div>`).join('');
  ov.classList.toggle('on');
}

window.addEventListener('DOMContentLoaded', () => {
  fit(); addEventListener('resize', fit);
  if (location.search.includes('shot')) { // screenshot/QA mode: no CSS transitions
    const st = document.createElement('style');
    st.textContent = '*,*::before,*::after{transition:none!important;animation-duration:0s!important}';
    document.head.appendChild(st);
    // headless browsers may not advance Web Animations; finish them via timers instead
    Element.prototype.animate = function (kf, o) {
      const a = { onfinish: null }, d = typeof o === 'number' ? o : (o && o.duration) || 0;
      setTimeout(() => a.onfinish && a.onfinish(), d); return a;
    };
  }
  // deep link: index.html#7 (slide 7) or #7.2 (slide 7, step 2)
  const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/);
  if (m) {
    const si = Math.min(SLIDES.length, +m[1]) - 1;
    const st = m[2] ? Math.min(SLIDES[si].steps.length, +m[2]) - 1 : -1;
    render(si, -1);
    // play steps live (not fast-forwarded) so the frame shows real state
    for (let k = 0; k <= st; k++) setTimeout(next, 300 + k * 2200);
  } else render(0);
  $('#btnNext').onclick = next;
  $('#btnPrev').onclick = prev;
  $('#btnReplay').onclick = () => render(S.idx);
  $$('#rail span').forEach(s => s.onclick = () => render(SLIDES.findIndex(x => x.topic === s.dataset.t)));
  $('#overview').onclick = e => { const d = e.target.closest('[data-i]'); if (d) { render(+d.dataset.i); } $('#overview').classList.remove('on'); };
  addEventListener('keydown', e => {
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'o' || e.key === 'O') overview();
    else if (e.key === 'n' || e.key === 'N') $('#notes').classList.toggle('on');
    else if (e.key === 'r' || e.key === 'R') render(S.idx);
    else if (e.key === 'f' || e.key === 'F') { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p && p.catch && p.catch(() => {}); } catch (x) {} }
    else if (e.key === 'Escape') $('#overview').classList.remove('on');
  });
});
