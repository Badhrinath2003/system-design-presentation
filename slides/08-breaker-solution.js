/* Slide 8 · Circuit breaker — The idea: stop calling the primary source, use the backup instead */
SLIDES.push({
  topic: 'breaker',
  name: 'Primary source keeps failing? Stop calling it. Use the backup.',
  intro: 'Same setup, but now a <b>circuit breaker</b> sits in front of the primary source and watches every call.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The pattern', 'Primary source keeps failing? <em>Stop calling it. Use the backup.</em>')}
    <div style="position:absolute;inset:0;top:30px">${H.quickcart(true)}</div>

    <div style="position:absolute;left:916px;top:128px;width:316px" class="flex flex-col gap-3">
      <div class="card p-4">
        <div class="flex justify-between items-center"><div class="label">Failed calls, last 10</div><div class="mono text-[12px] text-slate-400 whitespace-nowrap">opens at 5</div></div>
        <div class="flex gap-1.5 mt-3" id="fails">${'<i style="flex:1;height:22px;border-radius:5px;background:#1f2a44;transition:.3s"></i>'.repeat(5)}</div>
        <div class="text-[11.5px] mt-2 text-slate-400" id="failtxt">0 / 5 failures observed</div>
      </div>
      <div class="card p-4">
        <div class="label mb-2">Call outcomes</div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div><div class="mono text-2xl font-extrabold text-emerald-400" id="cOk">0</div><div class="text-[10.5px] text-slate-400">succeeded</div></div>
          <div><div class="mono text-2xl font-extrabold text-rose-400" id="cF">0</div><div class="text-[10.5px] text-slate-400">timed out</div></div>
          <div><div class="mono text-2xl font-extrabold" style="color:var(--breaker)" id="cS">0</div><div class="text-[10.5px] text-slate-400">from backup</div></div>
        </div>
      </div>
      <div id="fbk" class="card p-4 rv" style="border-color:rgba(56,189,248,.5)">
        <div class="label" style="color:var(--breaker)">Backup path</div>
        <div class="mt-2 text-[14px] p-2 rounded-lg bg-white/5">Our service → <b class="text-sky-300">Backup source</b><br/><span class="text-slate-400 text-[12px]">same answer, a bit slower</span></div>
        <div class="text-[11px] text-slate-400 mt-2">Users still get answers. Workers stay free.</div>
      </div>
    </div>

    <div id="cool" class="rv" style="position:absolute;left:560px;top:176px;width:132px;text-align:center">
      <div class="text-[10.5px] font-bold text-slate-400 tracking-wider">COOLDOWN</div>
      <div class="bar mt-1"><i id="coolb" style="background:#f43f5e"></i></div>
    </div>
  `,
  init(el, S) {
    const fails = $$('#fails i', el);
    const cb = $('#cb', el), cbl = $('#cbl', el);
    S.set = st => { cb.className = 'cb ' + st; cbl.textContent = { closed: 'CLOSED', open: 'OPEN', half: 'HALF-OPEN' }[st]; };
    S.sim = poolSim(el, S, {
      hold: 450,
      onStat: () => {
        const s = S.sim.stats;
        $('#cOk', el).textContent = s.ok; $('#cF', el).textContent = s.failed; $('#cS', el).textContent = s.short;
        const n = Math.min(5, S.sim.stats.failed - (S.failBase || 0));
        fails.forEach((f, i) => f.style.background = i < n ? '#f43f5e' : '#1f2a44');
        $('#failtxt', el).textContent = `${n} / 5 failures observed`;
        if (n >= 5 && S.waitTrip) { S.waitTrip = false; S.trip(); }
      },
    });
    S.trip = () => {
      S.sim.open = true; S.set('open');
      $('#pay', el).style.opacity = .55; $('#inv', el).style.borderColor = '#38bdf8'; $('#inv', el).style.boxShadow = '0 0 26px rgba(56,189,248,.45)'; $('#dbst', el).textContent = 'answering now'; $('#lnDB', el).setAttribute('stroke', '#38bdf8'); $('#lnDB', el).removeAttribute('stroke-dasharray');
      $('#lnP', el).setAttribute('stroke-dasharray', '4 6');
    };
  },
  steps: [
    {
      cap: 'The breaker sits in front of the primary source. While it’s <b>closed</b>, calls go through, and it counts failures.',
      run(el, S) { S.sim.every = 360; },
    },
    {
      cap: 'The primary source starts failing. When <b>half of the last 10 calls</b> fail, the breaker opens.',
      run(el, S) {
        S.failBase = S.sim.stats.failed;
        S.sim.hold = 1800; S.sim.fail = true;
        $('#pay', el).className = 'svc bad'; $('#payst', el).textContent = 'failing ✕';
        S.waitTrip = true;
        if (S.fast) { S.waitTrip = false; S.trip(); }
      },
    },
    {
      cap: 'Limit hit, so the breaker <b>opens</b>. We stop calling the primary source, and use the <b>backup source</b> instead.',
      run(el, S) {
        if (!S.sim.open) { S.waitTrip = false; S.trip(); }
        S.reveal('#fbk'); $('#fbk', el).classList.add('pop');
      },
    },
    {
      cap: 'Users still get results, and the primary source gets a break. After a short wait, the breaker <b>tests it</b> again.',
      run(el, S) {
        S.reveal('#cool');
        S.after(60, () => { const b = $('#coolb', el); b.style.transition = 'width 6s linear'; b.style.width = '100%'; });
      },
    },
  ],
});
