/* Slide 9 · Circuit breaker — Mechanics: the 3-state machine */
SLIDES.push({
  topic: 'breaker',
  name: 'Closed → Open → Half-open → Closed',
  intro: 'A circuit breaker is a small <b>state machine</b> with three states. Let’s step through one full cycle.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The mechanics', '<em>Closed</em> → <em>Open</em> → <em>Half-open</em> → <em>Closed</em>')}

    <!-- state machine -->
    <div class="card" style="position:absolute;left:48px;top:128px;width:700px;height:432px">
      <svg width="700" height="432" style="position:absolute;inset:0">
        <defs><marker id="a8" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#64748b"/></marker></defs>
        <path id="e1" d="M220 120 C 300 60, 400 60, 480 120" stroke="#334155" stroke-width="2.5" fill="none" marker-end="url(#a8)"/>
        <path id="e2" d="M520 200 C 540 260, 470 320, 420 330" stroke="#334155" stroke-width="2.5" fill="none" marker-end="url(#a8)"/>
        <path id="e3" d="M280 330 C 220 320, 170 260, 180 200" stroke="#334155" stroke-width="2.5" fill="none" marker-end="url(#a8)"/>
        <path id="e4" d="M400 300 C 440 260, 470 230, 485 200" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" fill="none" marker-end="url(#a8)"/>
        <text x="350" y="56" text-anchor="middle" font-size="12" fill="#fda4af" font-weight="700">50% of calls fail</text>
        <text x="560" y="290" font-size="12" fill="#fcd34d" font-weight="700">after 5 seconds</text>
        <text x="80" y="300" font-size="12" fill="#86efac" font-weight="700">test calls OK</text>
        <text x="455" y="268" font-size="11" fill="#fda4af" text-anchor="end">test fails</text>
      </svg>
      <div class="st8" id="nC" style="left:60px;top:100px;--c:#22c55e"><div class="cb closed" style="margin:0 auto"><div class="cbsw"><b></b></div></div><div class="nm">CLOSED</div><div class="d">Normal. Calls go through, failures are counted.</div></div>
      <div class="st8" id="nO" style="left:450px;top:100px;--c:#f43f5e"><div class="cb open" style="margin:0 auto"><div class="cbsw"><b></b></div></div><div class="nm">OPEN</div><div class="d">Calls stop. Use the backup source.</div></div>
      <div class="st8" id="nH" style="left:255px;top:290px;--c:#f59e0b"><div class="cb half" style="margin:0 auto"><div class="cbsw"><b></b></div></div><div class="nm">HALF-OPEN</div><div class="d">Send 3 test calls.</div></div>
    </div>

    <!-- configuration -->
    <div style="position:absolute;left:772px;top:128px;width:460px">
      <div class="card p-3">
        <div class="label mb-1.5">Configuration</div>
        <div class="flex flex-col gap-1" id="cfgrows">
          ${[['slidingWindowType', 'COUNT_BASED', 'count calls, not seconds', 'c0'],
             ['slidingWindowSize', '10', 'look at the last 10 calls', 'c0'],
             ['minimumNumberOfCalls', '5', 'judge only after 5 calls', 'c0'],
             ['failureRateThreshold', '50', 'open when 50% fail', 'c1'],
             ['waitDurationInOpenState', '5s', 'stay open for 5 seconds', 'c1'],
             ['automaticTransitionFromOpenToHalfOpenEnabled', 'true', 'then test by itself', 'c1'],
             ['permittedNumberOfCallsInHalfOpenState', '3', '3 test calls', 'c2'],
             ['eventConsumerBufferSize', '10', 'keep the last 10 events', 'c3']]
            .map(([k, v, d, g]) => `<div class="cr rv" data-g="${g}">
              <div class="flex items-baseline justify-between gap-2"><span class="mono text-[11px] text-slate-300 break-all">${k}</span><span class="mono font-black text-[12.5px] flex-none" style="color:#7dd3fc">${v}</span></div>
              <div class="text-[11.5px] text-slate-500 leading-tight">${d}</div></div>`).join('')}
        </div>
      </div>
      <div class="note mt-2">Resilience4j configuration. Notes in plain words.</div>
    </div>
  `,
  init(el, S) {
    if (!$('#st8css')) {
      const st = document.createElement('style'); st.id = 'st8css';
      st.textContent = `.st8{position:absolute;width:190px;padding:12px;border-radius:16px;text-align:center;background:#0f172a;border:1.5px solid #26314f;opacity:.45;transition:all .45s}
        .st8 .nm{margin-top:8px;font-weight:900;letter-spacing:.14em;color:var(--c);font-family:"JetBrains Mono",monospace}
        .st8 .d{font-size:11.5px;color:#94a3b8;margin-top:4px;line-height:1.35}
        .st8.on{opacity:1;border-color:var(--c);box-shadow:0 0 0 1px var(--c),0 0 36px color-mix(in srgb,var(--c) 35%,transparent);transform:scale(1.04)}
        .tlrow{display:flex;align-items:center;gap:10px;font-size:12px;margin-bottom:8px;opacity:0;transform:translateX(-8px);transition:.4s}
        .tlrow.on{opacity:1;transform:none}.tlrow .t{width:46px;color:#64748b;font-family:"JetBrains Mono",monospace}
        .tlrow .chip{padding:2px 8px;border-radius:6px;font-weight:800;font-size:10.5px;font-family:"JetBrains Mono",monospace}`;
      document.head.appendChild(st);
    }
    S.on = (id, edge) => {
      $$('.st8', el).forEach(n => n.classList.toggle('on', n.id === id));
      $$('svg path[id^=e]', el).forEach(p => { p.setAttribute('stroke', '#334155'); });
      if (edge) {
        const p = $('#' + edge, el); p.setAttribute('stroke', getComputedStyle($('#' + id, el)).getPropertyValue('--c').trim());
        // send a token along the edge
        if (!S.fast) {
          const len = p.getTotalLength(), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          dot.setAttribute('r', 7); dot.setAttribute('fill', p.getAttribute('stroke')); p.parentNode.appendChild(dot);
          const t0 = performance.now();
          const tick = now => { const k = Math.max(0, Math.min(1, (now - t0) / 900)), q = p.getPointAtLength(len * k); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); k < 1 ? requestAnimationFrame(tick) : dot.remove(); };
          requestAnimationFrame(tick);
        }
      }
    };
    S.on('nC'); S.cfg = g => $$('.cr', el).forEach(r => { if (r.dataset.g === g || (g === 'c0' && r.dataset.g === 'c0')) r.classList.add('on'); });
  },
  steps: [
    { cap: '<b>Closed</b> is normal. Calls go through, and the breaker counts failures.', run(el, S) { S.on('nC'); S.cfg('c0'); } },
    { cap: 'Too many failures, so it goes <b>Open</b>. Calls stop, and we use the <b>backup source</b>.', run(el, S) { S.on('nO', 'e1'); S.cfg('c1'); } },
    { cap: 'After <b>5 seconds</b>, it goes <b>Half-open</b> and sends <b>3 test calls</b>.', run(el, S) { S.on('nH', 'e2'); S.cfg('c2'); } },
    { cap: 'If the test fails, it goes back to <b>Open</b> and waits again.', run(el, S) { S.on('nO', 'e4'); S.after(1300, () => S.on('nH', 'e2')); } },
    { cap: 'If the test works, it goes back to <b>Closed</b>, and we use the primary source again.', run(el, S) { S.on('nC', 'e3'); S.cfg('c3'); } },
  ],
});
