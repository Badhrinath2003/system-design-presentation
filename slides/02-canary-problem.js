/* Slide 2 · Canary — The problem: a bad release goes to 100% */
SLIDES.push({
  topic: 'canary',
  name: 'What happens when we deploy a bug to 100% of production?',
  intro: 'QuickCart · 10 production servers run <b>Order Service v1.0</b>. Every order succeeds. Press → to ship v2.0.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · The failure', 'What happens when we deploy a bug to <em>100%</em> of production?')}
    ${H.fleet()}

    <!-- right panel: pipeline + impact -->
    <div style="position:absolute;left:916px;top:132px;width:318px">
      <div class="card p-4">
        <div class="label mb-3">CI/CD pipeline</div>
        <div class="flex items-center gap-2 text-[12px] font-semibold">
          <span class="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Build ✓</span>
          <span class="text-slate-500">→</span>
          <span class="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Tests ✓</span>
          <span class="text-slate-500">→</span>
          <span id="dep" class="px-2 py-1 rounded-md bg-white/5 text-slate-400 border border-white/10">Deploy</span>
        </div>
        <div id="pkg" class="rv mt-4 flex items-center gap-3 p-3 rounded-xl" style="background:rgba(251,191,36,.08);border:1px dashed rgba(251,191,36,.5)">
          <div class="text-2xl">📦</div>
          <div>
            <div class="font-bold mono text-amber-300">order-service v2.0</div>
            <div class="text-[11px] text-slate-400">all tests passed · <span class="text-rose-300">hidden validation bug</span></div>
          </div>
        </div>
        <div id="target" class="rv mt-3 text-[12px] text-slate-300">Target: <b class="text-rose-300">all 10 servers at once</b></div>
      </div>

      <div id="impact" class="card p-4 mt-4 rv" style="border-color:rgba(244,63,94,.45)">
        <div class="label" style="color:#fda4af">Customer impact</div>
        <div class="flex items-end gap-2 mt-1">
          <div class="text-[64px] font-black leading-none text-rose-400" id="pct">0%</div>
          <div class="text-[13px] text-slate-300 pb-2 leading-tight">of orders<br/>failing</div>
        </div>
        <div class="bar mt-3"><i id="pbar" style="background:var(--bad)"></i></div>
        <div class="text-[12px] text-slate-400 mt-2">Affected: <b class="text-white">every customer</b>, every region</div>
      </div>
    </div>

    <!-- bottom strip: live order counters -->
    <div class="card" style="position:absolute;left:56px;top:440px;width:822px;padding:14px 18px;display:flex;gap:28px;align-items:center">
      <div><div class="label">Orders succeeded</div><div class="text-2xl font-extrabold text-emerald-400 mono" id="okc">0</div></div>
      <div><div class="label">Orders failed</div><div class="text-2xl font-extrabold text-rose-400 mono" id="badc">0</div></div>
      <div class="flex-1">
        <div class="label mb-2">Fleet version</div>
        <div class="flex gap-1" id="verstrip">${'<i style="flex:1;height:10px;border-radius:3px;background:#22c55e"></i>'.repeat(10)}</div>
      </div>
      <div class="text-right"><div class="label">Blast radius</div><div class="text-2xl font-extrabold mono" id="blast">0%</div></div>
    </div>
    <div class="note" style="position:absolute;left:56px;top:530px">Illustrative scenario · bug makes ~30% of requests on v2.0 fail.</div>
  `,
  init(el, S) {
    const srv = H.srvs(el);
    let ok = 0, bad = 0;
    S.tr = S.stream({
      from: '#cust', via: '#lb',
      pick: () => rnd(srv),
      fail: t => t.classList.contains('bad') && Math.random() < 0.3,
      color: (t, f) => f ? '#f43f5e' : '#4ade80',
    });
    // counters follow the same failure ratio
    const okc = $('#okc', el), badc = $('#badc', el);
    S.every(120, () => {
      const broken = srv.filter(s => s.classList.contains('bad')).length / 10;
      for (let i = 0; i < 9; i++) Math.random() < broken * 0.3 ? bad++ : ok++;
      okc.textContent = ok.toLocaleString(); badc.textContent = bad.toLocaleString();
    });
  },
  steps: [
    {
      cap: 'A new release, <b>v2.0</b>, passes build and every test. Nobody knows it has a validation bug.',
      run(el, S) { S.reveal('#pkg'); },
    },
    {
      cap: 'Without a controlled rollout, the pipeline pushes v2.0 to <b>all ten servers simultaneously</b>.',
      run(el, S) {
        S.reveal('#target');
        const dep = $('#dep', el);
        dep.className = 'px-2 py-1 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/50';
        dep.textContent = 'Deploying…';
        const from = S.pt('#pkg');
        H.srvs(el).forEach((s, i) => {
          S.flow(from, S.pt(s), { color: '#fbbf24', dur: 700 });
          S.after(650, () => {
            H.setVer(s, 'v2.0'); H.setCls(s, 'canary'); s.querySelector('.tag').textContent = 'v2.0';
            $$('#verstrip i', el)[i].style.background = '#fbbf24';
          });
        });
        S.after(800, () => { dep.textContent = 'Deployed 100%'; $('#blast', el).textContent = '100%'; $('#blast', el).style.color = '#fbbf24'; });
      },
    },
    {
      cap: 'Real customer traffic hits the bug. Every server turns red, and <b>orders start failing everywhere</b>.',
      run(el, S) {
        H.srvs(el).forEach((s, i) => S.after(i * 90, () => {
          H.setCls(s, 'bad'); $$('#verstrip i', el)[i].style.background = '#f43f5e';
        }));
        $('#blast', el).style.color = '#f43f5e';
        $('#lb', el).className = 'svc bad'; $('#lbst', el).textContent = 'routing to v2.0 only';
      },
    },
    {
      cap: 'Testing can’t cover every production condition. Ship to everyone at once, and <b>everyone</b> gets the bug.',
      run(el, S) {
        S.reveal('#impact');
        S.count($('#pct', el), 30, { fmt: v => Math.round(v) + '%' });
        S.after(50, () => $('#pbar', el).style.width = '30%');
        $('#impact', el).classList.add('pop');
      },
    },
  ],
});
