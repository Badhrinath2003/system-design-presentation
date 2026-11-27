/* Slide 6 · Circuit breaker — The problem: a slow dependency cascades */
SLIDES.push({
  topic: 'breaker',
  name: 'A failure in Payment Service is becoming an Order Service outage',
  intro: 'QuickCart is healthy. Order Service calls Payment, which answers in <b>~200 ms</b>. Threads free up right away.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The failure', 'A failure in <em>Payment</em> is becoming an <em>Order Service</em> outage')}
    <div style="position:absolute;inset:0;top:30px">${H.quickcart(false)}</div>

    <div style="position:absolute;left:916px;top:128px;width:316px" class="flex flex-col gap-3">
      <div class="card p-4">
        <div class="label">Payment latency</div>
        <div class="flex items-end gap-2 mt-1"><div class="text-[44px] leading-none font-black mono" id="lat" style="color:#4ade80">200</div><div class="pb-1 text-slate-400 text-sm" id="latu">ms</div></div>
        <div class="bar mt-2"><i id="latb" style="width:1%;background:#4ade80"></i></div>
      </div>
      <div class="card p-4">
        <div class="label">Order Service threads busy</div>
        <div class="flex items-end gap-2 mt-1"><div class="text-[44px] leading-none font-black mono" id="tb">0</div><div class="pb-1 text-slate-400 text-sm">/ 16</div></div>
        <div class="bar mt-2"><i id="tbb" style="background:#f59e0b"></i></div>
      </div>
      <div class="card p-4">
        <div class="label">Orders rejected</div>
        <div class="text-[44px] leading-none font-black mono text-rose-400 mt-1" id="rej">0</div>
        <div class="text-[11px] text-slate-500 mt-1">Order Service has no bug of its own</div>
      </div>
    </div>

    <div id="insight" class="card p-4 rv" style="position:absolute;left:48px;top:574px;width:840px;padding:12px 16px;border-color:rgba(56,189,248,.45)">
      <div class="flex items-center gap-4">
        <div class="text-3xl">💡</div>
        <div class="text-[14.5px] leading-snug">The problem isn’t only that Payment is slow. <b style="color:var(--breaker)">Order Service keeps calling it as if it will recover any second</b>,
        so every waiting call holds a thread until none are left.</div>
      </div>
    </div>
  `,
  init(el, S) {
    S.sim = poolSim(el, S, {
      hold: 450,
      onTick: busy => {
        $('#tb', el).textContent = busy; $('#tbb', el).style.width = (busy / 16 * 100) + '%';
        $('#tbb', el).style.background = busy >= 16 ? '#f43f5e' : '#f59e0b';
      },
      onStat: () => { $('#rej', el).textContent = S.sim.stats.rejected; },
    });
  },
  steps: [
    {
      cap: 'The payment gateway behind Payment Service slows down. Responses go from <b>200 ms to 20 seconds</b>.',
      run(el, S) {
        S.sim.hold = 6500;
        $('#pay', el).className = 'svc slow'; $('#payst', el).textContent = '~20 s ⏳';
        S.count($('#lat', el), 20, { from: .2, dur: 1400, fmt: v => { $('#latu', el).textContent = v < 1 ? 'ms' : 's'; return v < 1 ? Math.round(v * 1000) : v.toFixed(1); } });
        $('#lat', el).style.color = '#f59e0b';
        S.after(50, () => { $('#latb', el).style.width = '100%'; $('#latb', el).style.background = '#f59e0b'; });
      },
    },
    {
      cap: 'Each order now <b>holds a thread while it waits</b>. New orders keep arriving, so the pool fills up.',
      run(el, S) { S.sim.every = 250; },
    },
    {
      cap: 'Threads are exhausted. Order Service turns red and <b>rejects every order</b>, even ones that never needed Payment.',
      run(el, S) {
        S.after(400, () => {
          $('#cust', el).className = 'svc bad'; $('#custst', el).textContent = 'orders failing';
          $('#pay', el).className = 'svc bad';
        });
      },
    },
    {
      cap: 'One slow dependency turned into an outage of the whole order flow: a <b>cascading failure</b>.',
      run(el, S) { S.reveal('#insight'); $('#insight', el).classList.add('pop'); },
    },
  ],
});
