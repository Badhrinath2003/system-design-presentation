/* Slide 4 · Canary — Mechanics: staged rollout with gates */
const SL3 = ({
  topic: 'canary',
  name: 'From 1% to 100%: a controlled rollout',
  intro: 'Architecture view: a router splits traffic, monitoring evaluates the canary, and <b>gates</b> decide whether to expand.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · The mechanics', 'From <em>1%</em> to <em>100%</em>: a controlled rollout')}

    <!-- architecture diagram -->
    <div class="card" style="position:absolute;left:48px;top:128px;width:560px;height:430px">
      <svg width="560" height="430" style="position:absolute;inset:0">
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#475569"/></marker>
        </defs>
        <path d="M280 92 V108" stroke="#475569" stroke-width="2" marker-end="url(#ah)"/>
        <path id="pS" d="M230 198 C 170 215, 140 220, 140 236" stroke="#22c55e" stroke-width="3" fill="none" marker-end="url(#ah)"/>
        <path id="pC" d="M330 198 C 390 215, 420 220, 420 236" stroke="#fbbf24" stroke-width="3" fill="none" marker-end="url(#ah)"/>
        <path d="M140 338 C 140 385, 150 392, 170 392" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
        <path d="M420 338 C 420 385, 410 392, 390 392" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
        <path id="fb" d="M390 404 C 540 404, 540 155, 372 155" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="4 5" fill="none" marker-end="url(#ah)" opacity=".7"/>
        <text x="522" y="280" font-size="10" fill="#fbbf24" transform="rotate(90 522 280)" text-anchor="middle">gate decision: expand / pause / roll back</text>
      </svg>
      <div class="svc ok" id="u" style="left:205px;top:16px"><div class="ico">👥</div><div class="nm">Users</div></div>
      <div class="svc ok" id="rt" style="left:190px;top:110px;width:180px"><div class="ico">🔀</div><div class="nm">Traffic router</div><div class="st" id="rtst">99% · 1%</div></div>
      <div class="svc ok" id="st" style="left:65px;top:238px"><div class="nm">Stable fleet</div><div class="st">v1.0</div><div class="mono text-emerald-400 text-lg font-extrabold" id="stPct">99%</div></div>
      <div class="svc" id="cn" style="left:345px;top:238px;border-color:#fbbf24;box-shadow:0 0 24px rgba(251,191,36,.3)"><div class="nm">Canary</div><div class="st">v2.0</div><div class="mono text-amber-300 text-lg font-extrabold" id="cnPct">1%</div></div>
      <div class="svc" style="left:170px;top:350px;width:220px;padding:8px;border-color:#64748b"><div class="nm" style="margin:0">📊 Monitoring &amp; evaluation</div><div class="st">errors · latency · CPU · success rate</div></div>
    </div>

    <!-- staircase -->
    <div style="position:absolute;left:640px;top:128px;width:592px">
      <div class="label mb-2">Rollout stages · illustrative percentages</div>
      <div id="stairs" class="flex items-end gap-2" style="height:150px"></div>
      <div class="card mt-3 p-2">
        <table class="t" id="tbl">
          <thead><tr><th>Stage</th><th>Traffic</th><th>What we check</th><th>Gate</th></tr></thead>
          <tbody></tbody>
        </table>
      </div>
      <div class="flex gap-2 mt-3 text-[11px] flex-wrap">
        ${['Traffic splitting', 'Stable vs canary', 'Canary health metrics', 'Automated / manual gates', 'Pause or roll back']
          .map(t => `<span class="px-2 py-1 rounded-full border border-white/10 bg-white/5 text-slate-300">${t}</span>`).join('')}
      </div>
    </div>
  `,
  stages: [
    ['Canary', 1, 'Critical errors, crash rate'],
    ['Early expansion', 5, 'Errors, latency'],
    ['Mid rollout', 25, 'Performance, business metrics'],
    ['Broad rollout', 50, 'Stability under more load'],
    ['Complete', 100, 'Final validation'],
  ],
  init(el, S) {
    const st = this.stages;
    $('#stairs', el).innerHTML = st.map(([n, p], i) => `
      <div class="flex-1 flex flex-col items-center justify-end h-full" id="col${i}" style="opacity:.25;transition:opacity .5s">
        <div class="mono font-extrabold text-amber-300 text-sm mb-1">${p}%</div>
        <div class="w-full rounded-t-lg" style="height:${Math.max(8, p * 1.15)}px;background:linear-gradient(180deg,#fbbf24,#b45309)"></div>
        <div class="text-[10.5px] text-slate-400 mt-1 text-center leading-tight h-7">${n}</div>
      </div>`).join('');
    $('#tbl tbody', el).innerHTML = st.map(([n, p, c], i) =>
      `<tr id="r${i}"><td class="font-semibold">${n}</td><td class="mono text-amber-300">${p}%</td><td class="text-slate-300">${c}</td><td id="g${i}" class="text-slate-500">pending</td></tr>`).join('');
    S.share = 0.01;
    S.stream({
      from: '#u', via: '#rt',
      pick: () => (Math.random() < Math.max(S.share, .08) && S.share > 0 ? $('#cn', el) : $('#st', el)),
      color: t => t.id === 'cn' ? '#fbbf24' : '#4ade80', every: 300,
    });
    this.go(el, S, 0);
  },
  go(el, S, i) {
    const [, p] = this.stages[i];
    S.share = p / 100;
    $('#col' + i, el).style.opacity = 1;
    $$('#tbl tr', el).forEach(r => r.classList.remove('hl'));
    $('#r' + i, el).classList.add('hl');
    $('#rtst', el).textContent = `${100 - p}% · ${p}%`;
    $('#stPct', el).textContent = (100 - p) + '%';
    $('#cnPct', el).textContent = p + '%';
    $('#pS', el).setAttribute('stroke-width', 1 + (100 - p) / 20);
    $('#pC', el).setAttribute('stroke-width', 1 + p / 20);
    const g = $('#g' + i, el); g.innerHTML = '<span class="text-amber-300">evaluating…</span>';
    S.after(900, () => { g.innerHTML = '<span class="text-emerald-400 font-bold">✓ pass</span>'; });
  },
  steps: [
    { cap: 'Gate passed at 1%: no crashes, no critical errors. <b>Expand to 5%.</b>', run(el, S) { SL3.go(el, S, 1); } },
    { cap: 'At 5% latency and errors match stable. <b>Expand to 25%</b> and check business metrics too.', run(el, S) { SL3.go(el, S, 2); } },
    { cap: 'At 50% we’re checking stability under real volume. Any failed gate means <b>pause or roll back</b>.', run(el, S) { SL3.go(el, S, 3); } },
    {
      cap: 'Every gate passed, so we’re at <b>100%</b>. Exposure grew only as confidence grew.',
      run(el, S) { SL3.go(el, S, 4); $('#cn', el).style.borderColor = '#22c55e'; },
    },
  ],
});
SLIDES.push(SL3);
