/* Slide 3 · Canary — The pattern: test with a slice of real traffic first */
SLIDES.push({
  topic: 'canary',
  name: 'What if we tested the release with production traffic first?',
  intro: 'Same fleet, same buggy v2.0. This time we only expose <b>one server</b> and <b>5% of traffic</b> to it.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · The pattern', 'What if we tested the release with <em>production traffic</em> first?')}
    ${H.fleet()}

    <!-- traffic split gauge -->
    <div class="card p-4" style="position:absolute;left:56px;top:440px;width:822px">
      <div class="flex justify-between items-center mb-2">
        <div class="label">Traffic split at the load balancer</div>
        <div class="text-[12px] mono"><span class="text-emerald-400" id="stP">100%</span> stable v1.0 · <span class="text-amber-300" id="caP">0%</span> canary v2.0</div>
      </div>
      <div class="flex h-6 rounded-lg overflow-hidden">
        <div id="stB" class="flex items-center justify-center text-[11px] font-bold text-emerald-950" style="width:100%;background:#22c55e;transition:width .9s">STABLE</div>
        <div id="caB" class="flex items-center justify-center text-[11px] font-bold text-amber-950" style="width:0;background:#fbbf24;transition:width .9s,background .4s"></div>
      </div>
    </div>

    <!-- monitoring dashboard -->
    <div id="mon" class="card p-4 rv" style="position:absolute;left:916px;top:132px;width:318px">
      <div class="flex items-center justify-between">
        <div class="label">Canary analysis</div>
        <div id="verdict" class="text-[11px] font-bold px-2 py-0.5 rounded bg-white/5 text-slate-400">OBSERVING</div>
      </div>
      <div class="grid grid-cols-2 gap-3 mt-3 text-[12px]">
        <div class="p-2 rounded-lg bg-white/5"><div class="text-slate-400">Error rate · stable</div><div class="text-xl font-extrabold mono text-emerald-400">0.2%</div></div>
        <div class="p-2 rounded-lg bg-white/5" id="erBox"><div class="text-slate-400">Error rate · canary</div><div class="text-xl font-extrabold mono" id="er">0.2%</div></div>
      </div>
      <svg viewBox="0 0 280 90" class="mt-3 w-full" style="height:90px">
        <line x1="0" y1="70" x2="280" y2="70" stroke="rgba(255,255,255,.08)"/>
        <line x1="0" y1="40" x2="280" y2="40" stroke="rgba(244,63,94,.35)" stroke-dasharray="4 4"/>
        <text x="276" y="36" text-anchor="end" font-size="9" fill="#fb7185">threshold</text>
        <polyline id="lnS" fill="none" stroke="#22c55e" stroke-width="2" points=""/>
        <polyline id="lnC" fill="none" stroke="#fbbf24" stroke-width="2.4" points=""/>
      </svg>
      <div class="flex gap-4 text-[11px] text-slate-400"><span><b style="color:#22c55e">━</b> stable</span><span><b style="color:#fbbf24">━</b> canary</span></div>
    </div>

    <div id="halt" class="card p-4 rv" style="position:absolute;left:916px;top:420px;width:318px;border-color:rgba(34,197,94,.5)">
      <div class="flex items-center gap-3">
        <div class="text-3xl">🛑</div>
        <div><div class="font-extrabold text-[15px]">Rollout halted · canary rolled back</div>
        <div class="text-[12px] text-slate-400">9 of 10 servers never received the bug</div></div>
      </div>
      <div class="mt-3 flex items-end gap-2"><div class="text-4xl font-black text-emerald-400" id="saved">0%</div><div class="text-[12px] text-slate-300 pb-1">of customers protected</div></div>
    </div>
  `,
  init(el, S) {
    const srv = H.srvs(el);
    S.share = 0; // fraction of traffic routed to canary s9
    S.tr = S.stream({
      from: '#cust', via: '#lb',
      pick: () => (Math.random() < S.share ? srv[9] : rnd(srv.slice(0, 9))),
      fail: t => t.id === 's9' && t.classList.contains('bad') && Math.random() < 0.5,
      color: (t, f) => f ? '#f43f5e' : t.id === 's9' && S.share > 0 ? '#fbbf24' : '#4ade80',
    });
    // live chart
    S.cs = []; S.cc = []; S.canErr = 0.2;
    const draw = () => {
      S.cs.push(70 - Math.random() * 5); S.cc.push(70 - S.canErr * 3 - Math.random() * 5);
      if (S.cs.length > 29) { S.cs.shift(); S.cc.shift(); }
      const pts = a => a.map((y, i) => `${i * 10},${Math.max(4, y)}`).join(' ');
      $('#lnS', el).setAttribute('points', pts(S.cs));
      $('#lnC', el).setAttribute('points', S.share || S.canErr > .2 ? pts(S.cc) : '');
    };
    S.every(220, draw);
  },
  steps: [
    {
      cap: 'Deploy v2.0 to <b>just one server</b>, the canary. The other nine stay on stable v1.0.',
      run(el, S) {
        const c = $('#s9', el);
        S.flow(S.pt('#lb', 0, -90), S.pt(c), { color: '#fbbf24', dur: 700 });
        S.after(600, () => { H.setVer(c, 'v2.0'); H.setCls(c, 'canary'); c.classList.add('pop'); });
      },
    },
    {
      cap: 'The load balancer sends only <b>5% of real traffic</b> to the canary. Watch the yellow requests.',
      run(el, S) {
        S.share = 0.12; // visually exaggerated so the yellow dots are noticeable
        $('#stB', el).style.width = '95%'; $('#stP', el).textContent = '95%';
        $('#caB', el).style.width = '5%'; $('#caP', el).textContent = '5%';
        $('#lbst', el).textContent = '95 / 5 split';
        S.reveal('#mon');
      },
    },
    {
      cap: 'Monitoring compares canary vs stable side by side. The canary’s <b>error rate spikes</b> above the threshold.',
      run(el, S) {
        H.setCls($('#s9', el), 'bad');
        $('#caB', el).style.background = '#f43f5e';
        S.count($('#er', el), 30, { from: 0.2, dur: 1800, fmt: v => v.toFixed(1) + '%' });
        $('#er', el).style.color = '#fb7185';
        $('#erBox', el).style.boxShadow = '0 0 0 1px rgba(244,63,94,.6)';
        const t0 = performance.now();
        S.every(100, () => { S.canErr = Math.min(16, (performance.now() - t0) / 110); });
        if (S.fast) S.canErr = 16;
        S.after(1600, () => {
          const v = $('#verdict', el); v.textContent = 'FAIL · BAD CANARY';
          v.className = 'text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300';
        });
      },
    },
    {
      cap: 'The rollout <b>stops automatically</b>. The canary rolls back, and the bug never reaches the other 95% of customers.',
      run(el, S) {
        S.share = 0;
        const c = $('#s9', el);
        S.after(300, () => { H.setVer(c, 'v1.0'); H.setCls(c, 'ok'); });
        $('#stB', el).style.width = '100%'; $('#stP', el).textContent = '100%';
        $('#caB', el).style.width = '0'; $('#caP', el).textContent = '0%';
        $('#lbst', el).textContent = 'canary drained';
        S.reveal('#halt'); $('#halt', el).classList.add('pop');
        S.count($('#saved', el), 95, { fmt: v => Math.round(v) + '%' });
      },
    },
  ],
});
