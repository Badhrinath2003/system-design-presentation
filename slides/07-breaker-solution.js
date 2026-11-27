/* Slide 7 · Circuit breaker — The pattern: stop calling a failing dependency */
SLIDES.push({
  topic: 'breaker',
  name: 'Stop calling a dependency that is clearly failing',
  intro: 'Same QuickCart, but now a <b>circuit breaker</b> sits between Order Service and Payment, watching every call.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The pattern', 'Stop calling a dependency that is <em>clearly failing</em>')}
    <div style="position:absolute;inset:0;top:30px">${H.quickcart(true)}</div>

    <div style="position:absolute;left:916px;top:128px;width:316px" class="flex flex-col gap-3">
      <div class="card p-4">
        <div class="flex justify-between items-center"><div class="label">Failures · last 10 s</div><div class="mono text-[12px] text-slate-400">threshold 5</div></div>
        <div class="flex gap-1.5 mt-3" id="fails">${'<i style="flex:1;height:22px;border-radius:5px;background:#1f2a44;transition:.3s"></i>'.repeat(5)}</div>
        <div class="text-[11.5px] mt-2 text-slate-400" id="failtxt">0 / 5 failures observed</div>
      </div>
      <div class="card p-4">
        <div class="label mb-2">Call outcomes</div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div><div class="mono text-2xl font-extrabold text-emerald-400" id="cOk">0</div><div class="text-[10.5px] text-slate-400">succeeded</div></div>
          <div><div class="mono text-2xl font-extrabold text-rose-400" id="cF">0</div><div class="text-[10.5px] text-slate-400">timed out</div></div>
          <div><div class="mono text-2xl font-extrabold" style="color:var(--breaker)" id="cS">0</div><div class="text-[10.5px] text-slate-400">fast fallback</div></div>
        </div>
      </div>
      <div id="fbk" class="card p-4 rv" style="border-color:rgba(56,189,248,.5)">
        <div class="label" style="color:var(--breaker)">Fallback response</div>
        <div class="mt-2 text-[13px] p-2 rounded-lg bg-white/5 mono">202 · Order received,<br/>payment <b class="text-amber-300">pending</b> ⏳</div>
        <div class="text-[11px] text-slate-400 mt-2">Returned in ms, not 20 s. Threads stay free.</div>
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
      $('#pay', el).style.opacity = .55;
      $('#lnP', el).setAttribute('stroke-dasharray', '4 6');
    };
  },
  steps: [
    {
      cap: 'Calls flow through normally while the breaker is <b>closed</b>. It counts failures and timeouts.',
      run(el, S) { S.sim.every = 360; },
    },
    {
      cap: 'Payment starts timing out. Each failure is counted. <b>5 failures in 10 s</b> is our threshold.',
      run(el, S) {
        S.failBase = S.sim.stats.failed;
        S.sim.hold = 1800; S.sim.fail = true;
        $('#pay', el).className = 'svc bad'; $('#payst', el).textContent = 'timeouts ✕';
        S.waitTrip = true;
        if (S.fast) { S.waitTrip = false; S.trip(); }
      },
    },
    {
      cap: 'Threshold crossed, so the breaker <b>opens</b>. Requests stop going to Payment and get a <b>fast fallback</b> instead.',
      run(el, S) {
        if (!S.sim.open) { S.waitTrip = false; S.trip(); }
        S.reveal('#fbk'); $('#fbk', el).classList.add('pop');
      },
    },
    {
      cap: 'Order Service stays healthy, and Payment gets breathing room. After a <b>cooldown</b>, the breaker will test recovery.',
      run(el, S) {
        S.reveal('#cool');
        S.after(60, () => { const b = $('#coolb', el); b.style.transition = 'width 6s linear'; b.style.width = '100%'; });
      },
    },
  ],
});
