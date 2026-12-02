/* Slide 7 · Circuit breaker — The problem: the primary source gets slow and our service freezes */
SLIDES.push({
  topic: 'breaker',
  name: 'We use a primary source because it’s fast. What if it gets slow?',
  intro: 'We fetch data from a <b>primary source</b>, because it’s fast. A <b>backup source</b> is there if needed.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The problem', 'We use a primary source because it’s fast. <em>What if it gets slow?</em>')}
    <div style="position:absolute;inset:0;top:30px">${H.quickcart(false)}</div>

    <div style="position:absolute;left:916px;top:128px;width:316px" class="flex flex-col gap-3">
      <div class="card p-4">
        <div class="label">Primary source answer time</div>
        <div class="flex items-end gap-2 mt-1"><div class="text-[44px] leading-none font-black mono" id="lat" style="color:#4ade80">50</div><div class="pb-1 text-slate-400 text-sm" id="latu">ms</div></div>
        <div class="bar mt-2"><i id="latb" style="width:1%;background:#4ade80"></i></div>
      </div>
      <div class="card p-4">
        <div class="label">Workers busy waiting</div>
        <div class="flex items-end gap-2 mt-1"><div class="text-[44px] leading-none font-black mono" id="tb">0</div><div class="pb-1 text-slate-400 text-sm">/ 16</div></div>
        <div class="bar mt-2"><i id="tbb" style="background:#f59e0b"></i></div>
      </div>
      <div class="card p-4">
        <div class="label">Requests failed</div>
        <div class="text-[44px] leading-none font-black mono text-rose-400 mt-1" id="rej">0</div>
        <div class="text-[11px] text-slate-500 mt-1">Our own code has no bug</div>
      </div>
    </div>

    <div id="insight" class="card p-4 rv" style="position:absolute;left:48px;top:574px;width:840px;padding:12px 16px;border-color:rgba(56,189,248,.45)">
      <div class="flex items-center gap-4">
        <div class="text-3xl">💡</div>
        <div class="text-[14.5px] leading-snug">We keep calling the primary source <b style="color:var(--breaker)">as if it will answer any second</b>. Every waiting call holds a worker, until none are left.</div>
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
      cap: 'The primary source slows down. Answers go from <b>50 milliseconds to 20 seconds</b>.',
      run(el, S) {
        S.sim.hold = 6500;
        $('#pay', el).className = 'svc slow'; $('#payst', el).textContent = '~20 s ⏳';
        S.count($('#lat', el), 20, { from: .05, dur: 1400, fmt: v => { $('#latu', el).textContent = v < 1 ? 'ms' : 's'; return v < 1 ? Math.round(v * 1000) : v.toFixed(1); } });
        S.after(1500, () => { $('#lat', el).textContent = '20.0'; $('#latu', el).textContent = 's'; });
        $('#lat', el).style.color = '#f59e0b';
        S.after(50, () => { $('#latb', el).style.width = '100%'; $('#latb', el).style.background = '#f59e0b'; });
      },
    },
    {
      cap: 'Every request now <b>waits on it</b>. More keep coming, and the workers fill up.',
      run(el, S) { S.sim.every = 250; },
    },
    {
      cap: 'All workers are stuck. Our service <b>can’t answer anyone</b>, even though our code is fine.',
      run(el, S) {
        S.after(400, () => {
          $('#cust', el).className = 'svc bad'; $('#custst', el).textContent = 'requests failing';
          $('#pay', el).className = 'svc bad';
        });
      },
    },
    {
      cap: 'One slow dependency pulled our service down. That’s a <b>cascading failure</b>.',
      run(el, S) { S.reveal('#insight'); $('#insight', el).classList.add('pop'); },
    },
  ],
});
