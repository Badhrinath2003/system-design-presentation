/* Slide 14 · Progressive restoration — The dial is the traffic weight. Manual or automatic. */
SLIDES.push({
  topic: 'restore',
  name: 'The dial is the traffic weight',
  intro: 'In real life, the “dial” is the <b>traffic weight</b> on the load balancer.',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · How we do it', 'The dial is the <em>traffic weight</em>')}

    <!-- request flow -->
    <div class="card" style="position:absolute;left:48px;top:140px;width:640px;height:420px">
      <svg width="640" height="420" style="position:absolute;inset:0;pointer-events:none">
        <path d="M144 210 H180" stroke="#334155" stroke-width="2"/>
        ${[81, 159, 271, 349].map(y => `<path d="M370 210 C 392 210, 392 ${y}, 410 ${y}" stroke="#334155" stroke-width="2" fill="none"/>`).join('')}
      </svg>
      <div class="svc ok" id="users" style="left:24px;top:170px;width:120px"><div class="ico">👥</div><div class="nm">Users</div></div>
      <div class="svc ok" id="lb" style="left:180px;top:134px;width:190px;padding:12px">
        <div class="ico">⚖️</div><div class="nm">Load balancer</div>
        <div class="text-[11px] text-slate-400 mt-2">weight to recovered servers</div>
        <div class="bar mt-1.5" style="height:10px"><i id="wb" style="background:#34d399"></i></div>
        <div class="mono font-black text-[22px] mt-1" id="wn" style="color:#6ee7b7">0%</div>
      </div>
      <div class="label" style="position:absolute;left:410px;top:24px">Already healthy</div>
      <div class="label" style="position:absolute;left:410px;top:214px">Just recovered</div>
      ${[['h1', 46, 'Server 1'], ['h2', 124, 'Server 2'], ['r1', 236, 'Server 3'], ['r2', 314, 'Server 4']].map(([id, y, n]) => `
        <div class="srvc" id="${id}" style="top:${y}px;--c:${id[0] === 'h' ? '#22c55e' : '#7dd3fc'}">
          <span class="text-2xl">${id[0] === 'h' ? '✅' : '🥶'}</span>
          <div><div class="font-bold text-[14px]">${n}</div><div class="text-[11.5px] font-bold" style="color:var(--c)" id="${id}s">${id[0] === 'h' ? 'healthy' : 'warming up'}</div></div>
        </div>`).join('')}
      <div class="note" style="position:absolute;left:24px;bottom:14px">Example numbers only.</div>
    </div>

    <!-- two ways -->
    <div id="man" class="rv card p-4" style="position:absolute;left:712px;top:140px;width:520px;border-top:3px solid #fbbf24">
      <div class="text-[19px] font-black" style="color:#fbbf24">👋 Manual</div>
      <div class="flex flex-col gap-2 mt-3 text-[14.5px]">
        <div class="flex gap-3"><span>📊</span>An engineer checks the dashboards</div>
        <div class="flex gap-3"><span>🎚️</span>Changes the traffic weight</div>
        <div class="flex gap-3"><span>🔁</span>Watches, then repeats</div>
      </div>
    </div>
    <div id="auto" class="rv card p-4" style="position:absolute;left:712px;top:322px;width:520px;border-top:3px solid #34d399">
      <div class="text-[19px] font-black" style="color:#34d399">🤖 Automatic</div>
      <div class="flex flex-col gap-2 mt-3 text-[14.5px]">
        <div class="flex gap-3"><span>📊</span>A tool watches the numbers</div>
        <div class="flex gap-3"><span>🎚️</span>Changes the weight for us</div>
        <div class="flex gap-3"><span>⏸️</span>Pauses or turns it down if things get worse</div>
      </div>
    </div>
    <div id="both" class="rv text-[14px] text-slate-300" style="position:absolute;left:712px;top:510px;width:520px">
      Either way, we change <b>one thing</b>: the traffic weight. And we set the rules.
    </div>
  `,
  init(el, S) {
    if (!$('#srvccss')) {
      const st = document.createElement('style'); st.id = 'srvccss';
      st.textContent = `.srvc{position:absolute;left:410px;width:206px;height:66px;display:flex;align-items:center;gap:12px;padding:0 14px;border-radius:12px;
        background:linear-gradient(180deg,#17213c,#0f172c);border:2px solid var(--c);box-shadow:0 0 16px color-mix(in srgb,var(--c) 25%,transparent);transition:all .4s}`;
      document.head.appendChild(st);
    }
    S.w = 0;
    S.setW = w => {
      S.w = w / 100;
      $('#wb', el).style.width = w + '%';
      $('#wn', el).textContent = w + '%';
      ['r1', 'r2'].forEach(id => {
        const c = w >= 100 ? '#22c55e' : w > 0 ? '#34d399' : '#7dd3fc';
        $('#' + id, el).style.setProperty('--c', c);
        $('#' + id + ' span', el).textContent = w >= 100 ? '✅' : w > 0 ? '🙂' : '🥶';
        $('#' + id + 's', el).textContent = w >= 100 ? 'healthy' : w > 0 ? 'taking ' + w + '%' : 'warming up';
      });
    };
    // requests: at full weight, recovered servers get an even share (half)
    S.stream({
      from: '#users', via: '#lb', every: 230,
      pick: () => Math.random() < S.w * 0.5 ? $(rnd(['#r1', '#r2']), el) : $(rnd(['#h1', '#h2']), el),
      color: t => t.id[0] === 'r' ? '#34d399' : '#4ade80',
    });
  },
  steps: [
    {
      cap: 'The load balancer decides how much traffic each server gets. That’s the <b>traffic weight</b>: our dial.',
      run(el, S) { [10, 25, 50, 100].forEach((w, k) => S.after(k * 1100, () => S.setW(w))); },
    },
    {
      cap: '<b>Manual:</b> an engineer checks the dashboards and changes the weight, step by step.',
      run(el, S) { S.reveal('#man'); },
    },
    {
      cap: '<b>Automatic:</b> a tool checks the numbers and changes the weight for us, using rules we set.',
      run(el, S) { S.reveal('#auto, #both'); },
    },
  ],
});
