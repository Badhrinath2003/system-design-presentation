/* Slide 4 · Canary — Outbound: config based rollout (seller / state / lot-claim) */
SLIDES.push({
  topic: 'canary',
  name: 'Outbound: a config decides who gets JSON',
  intro: '<b>Outbound</b>: every update first checks a <b>rollout config</b>. No config means <b>XML</b>, so nothing breaks.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · Outbound', 'Outbound: a <em>config</em> decides who gets JSON')}

    <!-- flow -->
    <div class="card" style="position:absolute;left:48px;top:140px;width:640px;height:420px">
      <svg width="640" height="420" style="position:absolute;inset:0;pointer-events:none">
        <path d="M150 190 H188" stroke="#334155" stroke-width="2"/>
        <path id="pN" d="M350 160 C 400 160, 410 110, 452 110" stroke="#334155" stroke-width="2.5" fill="none"/>
        <path id="pL" d="M350 220 C 400 220, 410 290, 452 290" stroke="#334155" stroke-width="2.5" fill="none"/>
      </svg>
      <div class="svc ok" id="req" style="left:24px;top:150px;width:126px"><div class="ico">📤</div><div class="nm">Outbound update</div></div>
      <div class="svc ok" id="chk" style="left:188px;top:126px;width:162px;padding:12px">
        <div class="ico">🧭</div><div class="nm">Rollout config check</div><div class="st" id="chkst">is it configured?</div></div>
      <div class="svc ok" id="nw" style="left:452px;top:60px;width:164px;border-color:#38bdf8;box-shadow:0 0 20px rgba(56,189,248,.25)"><div class="ico">🆕</div><div class="nm">JSON</div><div class="st">configured only</div></div>
      <div class="svc ok" id="lg" style="left:452px;top:240px;width:164px"><div class="ico">🗄️</div><div class="nm">XML</div><div class="st">everything else</div></div>
      <div class="label" style="position:absolute;left:340px;top:78px;color:#7dd3fc">configured</div>
      <div class="label" style="position:absolute;left:340px;top:298px">not configured</div>
      <div class="text-[12.5px] text-slate-400" style="position:absolute;left:24px;bottom:16px;width:590px">No config set? The update falls through to <b class="text-slate-200">XML</b>, so nothing breaks.</div>
    </div>

    <!-- 3 levels -->
    <div style="position:absolute;left:712px;top:140px;width:520px">
      <div class="label mb-2">We can turn it on at 3 levels</div>
      <div class="flex flex-col gap-2">
        ${[['🏢', 'Seller code', 'one seller at a time', 'GEI'], ['🗺️', 'State', 'by yard state, for location control', 'TX, CA'], ['🎯', 'Lot or claim', 'the finest control', 'one lot']]
          .map(([i, t, d, ex], k) => `<div class="lv rv card px-4 py-2 flex items-center gap-4" id="lv${k}">
            <span class="text-xl">${i}</span><div class="flex-1"><div class="font-bold text-[14.5px] leading-tight">${t}</div><div class="text-[12px] text-slate-400 leading-tight">${d}</div></div>
            <span class="mono text-[12px] px-2 py-1 rounded-md" style="background:rgba(251,191,36,.1);color:#fcd34d">${ex}</span></div>`).join('')}
      </div>
    </div>

    <!-- sample config -->
    <div id="cfg" class="rv" style="position:absolute;left:712px;top:346px;width:520px">
      <div class="label mb-1">Example config</div>
      <div class="code"><span class="c">{</span>
  <span class="s">"GEI"</span>: {
    <span class="s">"subscribers"</span>: [<span class="s">"GE01"</span>, <span class="s">"GE02"</span>],
    <span class="s">"rolloutType"</span>: <span class="s">"STATE_BASED"</span>,
    <span class="s">"supportedList"</span>: [<span class="s">"TX"</span>, <span class="s">"CA"</span>]
  },
  <span class="s">"AXA"</span>: {
    <span class="s">"subscribers"</span>: [<span class="s">"AXA2"</span>],
    <span class="s">"rolloutType"</span>: <span class="s">"YARD_BASED"</span>,
    <span class="s">"supportedList"</span>: [<span class="a">50</span>, <span class="a">15</span>]
  }
<span class="c">}</span></div>
    </div>

    <div id="safe" class="rv" style="position:absolute;left:48px;top:580px;width:640px;font-size:14px;color:#cbd5e1">
      ✅ Few sellers at a time, <b>watch closely</b>, and <b>roll back instantly</b> if something goes wrong.
    </div>
  `,
  init(el, S) {
    S.which = 'json';
    S.stream({
      from: '#req', via: '#chk', every: 480,
      pick: () => (S.which === 'json' && Math.random() < .5 ? $('#nw', el) : $('#lg', el)),
      color: t => t.id === 'nw' ? '#38bdf8' : '#94a3b8',
    });
    S.which = 'xml';
  },
  steps: [
    {
      cap: 'Every outbound update first hits a <b>rollout config check</b>. Not configured? It goes out as <b>XML</b>. Nothing breaks.',
      run(el, S) { S.which = 'xml'; $('#lg', el).style.borderColor = '#22c55e'; },
    },
    {
      cap: 'If it’s configured, it goes out as <b>JSON</b>. We can pick by <b>seller</b>, by <b>state</b>, or by <b>lot or claim</b>.',
      run(el, S) {
        S.which = 'json'; $('#pN', el).setAttribute('stroke', '#38bdf8');
        $$('.lv', el).forEach((l, i) => S.after(i * 250, () => l.classList.add('on')));
      },
    },
    {
      cap: 'Here’s the config. Seller <b>GEI</b> is on only for <b>TX and CA</b>. Seller <b>AXA</b> is on only for <b>two yards</b>.',
      run(el, S) { S.reveal('#cfg'); },
    },
    {
      cap: 'So we onboard a few sellers at a time, <b>watch closely</b>, and <b>roll back instantly</b> if anything goes wrong.',
      run(el, S) { S.reveal('#safe'); },
    },
  ],
});
