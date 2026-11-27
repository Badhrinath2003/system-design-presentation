/* Slide 10 · Circuit breaker — Real-world: Netflix Hystrix */
SLIDES.push({
  topic: 'breaker',
  name: 'Netflix Hystrix: isolating dependencies at scale',
  intro: 'Real-world engineering experience: Netflix built <b>Hystrix</b> to isolate dependencies and stop cascading failures.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · Real-world case', 'Netflix Hystrix: isolating <em>dependencies</em> at scale')}

    <!-- dependency dashboard -->
    <div class="card p-4" style="position:absolute;left:48px;top:128px;width:740px;height:432px">
      <div class="flex items-center justify-between">
        <div class="label">Dependency health · Hystrix-style dashboard</div>
        <div class="text-[11px] text-slate-500 flex items-center gap-1.5"><span class="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>live</div>
      </div>
      <div class="grid grid-cols-3 gap-3 mt-3" id="deps"></div>

      <div class="grid grid-cols-2 gap-4 mt-4">
        <div>
          <div class="label mb-2">Payment calls · outcome mix</div>
          <div class="flex items-center gap-4">
            <svg viewBox="0 0 42 42" style="width:130px;height:130px;transform:rotate(-90deg)" id="donut">
              <circle cx="21" cy="21" r="15.9" fill="none" stroke="#1e293b" stroke-width="6"/>
              <circle id="dk0" cx="21" cy="21" r="15.9" fill="none" stroke="#22c55e" stroke-width="6" stroke-dasharray="0 100" style="transition:all 1s"/>
              <circle id="dk1" cx="21" cy="21" r="15.9" fill="none" stroke="#f43f5e" stroke-width="6" stroke-dasharray="0 100" style="transition:all 1s"/>
              <circle id="dk2" cx="21" cy="21" r="15.9" fill="none" stroke="#38bdf8" stroke-width="6" stroke-dasharray="0 100" style="transition:all 1s"/>
            </svg>
            <div class="text-[12.5px] space-y-1.5">
              <div><b style="color:#22c55e">■</b> Successful <span class="mono ml-1" id="l0">0%</span></div>
              <div><b style="color:#f43f5e">■</b> Timeouts <span class="mono ml-1" id="l1">0%</span></div>
              <div><b style="color:#38bdf8">■</b> Short-circuited <span class="mono ml-1" id="l2">0%</span></div>
            </div>
          </div>
        </div>
        <div>
          <div class="label mb-2">Fleet · circuits open on part of the fleet</div>
          <div id="fleet" class="grid gap-1" style="grid-template-columns:repeat(12,1fr)"></div>
          <div class="text-[11px] text-slate-400 mt-2"><span class="mono text-rose-300" id="openN">0</span> / 48 instances have the Payment circuit open</div>
        </div>
      </div>
      <div class="note mt-2">Illustrative dashboard. Values are not Netflix production data.</div>
    </div>

    <!-- what Netflix documented -->
    <div style="position:absolute;left:812px;top:128px;width:420px">
      <div class="label mb-2">What Netflix documented</div>
      <div class="space-y-2" id="docs">
        ${[['🐢', 'Dependency latency caused timeouts'], ['🔌', 'Circuits opened on <b>portions</b> of the fleet'], ['⚡', 'Requests were <b>short-circuited</b> instead of waiting'],
           ['🎬', 'Fallbacks gave a <b>degraded but working</b> experience'], ['🧱', 'Isolating dependencies stopped <b>cascades</b>']]
          .map(([i, t]) => `<div class="card px-3 py-2.5 flex items-center gap-3 dc rv"><span class="text-xl">${i}</span><span class="text-[13px]">${t}</span></div>`).join('')}
      </div>
      <div id="take" class="card p-4 mt-3 rv glow">
        <div class="text-[14px] leading-snug">Resilience isn’t making every dependency always available. It’s <b style="color:var(--breaker)">stopping one failing dependency from draining everyone else</b>.</div>
      </div>
      <div class="note mt-2">Source: Netflix Hystrix documentation &amp; operational write-ups. A production engineering practice, not a single named outage.</div>
    </div>
  `,
  init(el, S) {
    const deps = [['📚', 'Catalog', 'ok'], ['💳', 'Payment', 'bad'], ['📦', 'Inventory', 'ok']];
    $('#deps', el).innerHTML = deps.map(([i, n, k], j) => `
      <div class="p-3 rounded-xl dep" id="d${j}" style="background:rgba(255,255,255,.04);border:1px solid rgba(34,197,94,.4);transition:all .5s">
        <div class="flex items-center justify-between"><span class="font-bold">${i} ${n}</span><span class="text-[10px] font-extrabold mono px-1.5 py-0.5 rounded" id="dst${j}" style="background:#22c55e22;color:#4ade80">CLOSED</span></div>
        <svg viewBox="0 0 120 30" style="width:100%;height:30px;margin-top:6px"><polyline id="sp${j}" fill="none" stroke="#4ade80" stroke-width="1.6" points=""/></svg>
        <div class="text-[11px] text-slate-400 mono" id="dl${j}">p99 40 ms</div>
      </div>`).join('');
    $('#fleet', el).innerHTML = Array.from({ length: 48 }, (_, i) => `<i id="f${i}" style="aspect-ratio:1;border-radius:3px;background:rgba(34,197,94,.55);transition:background .4s"></i>`).join('');
    S.lat = [40, 40, 40]; S.hist = [[], [], []];
    S.every(200, () => {
      S.hist.forEach((h, j) => {
        h.push(S.lat[j] * (0.85 + Math.random() * .3)); if (h.length > 24) h.shift();
        const max = Math.max(200, ...S.lat) * 1.2;
        $('#sp' + j, el).setAttribute('points', h.map((v, i) => `${i * 5},${28 - v / max * 26}`).join(' '));
        $('#dl' + j, el).textContent = `p99 ${Math.round(h[h.length - 1])} ms`;
      });
    });
  },
  steps: [
    {
      cap: 'A dependency gets slow. Payment’s latency climbs and calls start <b>timing out</b>.',
      run(el, S) {
        S.lat[1] = 2400;
        $('#sp1', el).setAttribute('stroke', '#f43f5e');
        $('#d1', el).style.borderColor = '#f43f5e'; $('#d1', el).style.boxShadow = '0 0 24px rgba(244,63,94,.3)';
      },
    },
    {
      cap: 'Circuits open on <b>part of the fleet</b>. Those instances short-circuit instead of waiting.',
      run(el, S) {
        const st = $('#dst1', el); st.textContent = 'OPEN'; st.style.background = '#f43f5e22'; st.style.color = '#fb7185';
        const order = Array.from({ length: 48 }, (_, i) => i).sort(() => Math.random() - .5).slice(0, 19);
        order.forEach((i, k) => S.after(k * 60, () => { $('#f' + i, el).style.background = '#f43f5e'; $('#openN', el).textContent = k + 1; }));
        if (S.fast) $('#openN', el).textContent = 19;
        const seg = [40, 35, 25]; let off = 0;
        seg.forEach((v, k) => {
          S.after(200, () => { const c = $('#dk' + k, el); c.setAttribute('stroke-dasharray', `${v} ${100 - v}`); c.setAttribute('stroke-dashoffset', -off); off += v; });
          S.count($('#l' + k, el), v, { fmt: x => Math.round(x) + '%' });
        });
      },
    },
    { cap: 'Netflix documented exactly this: timeouts, partial trips, short-circuits, and <b>fallbacks that keep the product usable</b>.', run(el, S) { $$('.dc', el).forEach((d, i) => S.after(i * 130, () => d.classList.add('on'))); } },
    { cap: 'Catalog and Inventory stay green the whole time. <b>The failure was contained</b>.', run(el, S) { S.reveal('#take'); [0, 2].forEach(j => $('#d' + j, el).style.boxShadow = '0 0 22px rgba(34,197,94,.3)'); } },
  ],
});
