/* Slide 5 · Canary — Inbound: weighted traffic distribution with NGINX */
SLIDES.push({
  topic: 'canary',
  name: 'Inbound: NGINX shares traffic between the old and new system',
  intro: '<b>Inbound</b>: <b>NGINX</b> splits seller requests between the old system and the new system, using <b>traffic weights</b>.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · Inbound', 'Inbound: <em>NGINX</em> shares traffic between old and new')}

    <div class="card" style="position:absolute;left:48px;top:140px;width:720px;height:330px">
      <svg width="720" height="330" style="position:absolute;inset:0;pointer-events:none">
        <path d="M150 165 H196" stroke="#334155" stroke-width="2"/>
        <path id="pN" d="M386 135 C 440 135, 450 80, 500 80" stroke="#38bdf8" stroke-width="3" fill="none"/>
        <path id="pL" d="M386 195 C 440 195, 450 250, 500 250" stroke="#94a3b8" stroke-width="3" fill="none"/>
      </svg>
      <div class="svc ok" id="sel" style="left:24px;top:125px;width:126px"><div class="ico">🏢</div><div class="nm">Sellers</div><div class="st">send requests</div></div>
      <div class="svc ok" id="rt" style="left:196px;top:98px;width:190px;padding:12px">
        <div class="ico">🔀</div><div class="nm">NGINX</div>
        <div class="text-[11px] text-slate-400 mt-1">weight to new system</div>
        <div class="bar mt-1" style="height:10px"><i id="wb" style="background:#38bdf8"></i></div>
        <div class="mono font-black text-[22px] mt-0.5" id="wn" style="color:#7dd3fc">0%</div>
      </div>
      <div class="svc ok" id="nw" style="left:500px;top:30px;width:190px;border-color:#38bdf8;box-shadow:0 0 20px rgba(56,189,248,.25)"><div class="ico">🆕</div><div class="nm">New system</div><div class="st" id="nwst">waiting</div></div>
      <div class="svc ok" id="lg" style="left:500px;top:200px;width:190px"><div class="ico">🗄️</div><div class="nm">Old system</div><div class="st" id="lgst">100% of traffic</div></div>
      <div class="text-[12.5px] text-slate-400" style="position:absolute;left:24px;bottom:14px">Example weights, not our production config.</div>
      <div id="rbk" class="stamp" style="--c:#fbbf24;left:236px;top:24px;font-size:24px;padding:4px 14px">BACK TO OLD</div>
    </div>

    <!-- stages -->
    <div id="loop" class="rv card p-4" style="position:absolute;left:792px;top:140px;width:440px;height:330px">
      <div class="label mb-3">Weighted traffic distribution</div>
      <div class="flex flex-col gap-2" id="stages">
        ${[['Stage 1', 'Initial rollout', 90, 10], ['Stage 2', 'After monitoring', 75, 25], ['Stage 3', 'Further rollout', 50, 50], ['Stage 4', 'Completed', 0, 100]]
          .map(([s, d, l, nw], k) => `
          <div class="stg flex items-center gap-3 px-3 py-2 rounded-xl" id="stg${k}" style="border:1.5px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);transition:all .4s">
            <div class="flex-1"><div class="text-[11px] font-bold text-slate-500">${s}</div><div class="font-bold text-[13.5px] leading-tight">${d}</div></div>
            <div class="text-right text-[12px] mono"><div class="text-slate-400">Old ${l}%</div><div style="color:#7dd3fc;font-weight:800">New ${nw}%</div></div>
          </div>`).join('')}
      </div>
    </div>

    <div id="safe" class="rv card p-4" style="position:absolute;left:48px;top:492px;width:1184px;border-color:rgba(56,189,248,.5)">
      <div class="text-[15.5px]">✅ We control <b>how fast</b> we move: <b>start small, check, then more</b>. And if something goes wrong, we shift the traffic <b>back to the old system</b>.</div>
    </div>
  `,
  init(el, S) {
    S.w = 0;
    S.hiStage = i => $$('.stg', el).forEach((s, k) => {
      const on = k === i, past = k < i && i >= 0;
      s.style.borderColor = on ? '#38bdf8' : past ? 'rgba(56,189,248,.3)' : 'rgba(255,255,255,.08)';
      s.style.background = on ? 'rgba(56,189,248,.12)' : 'rgba(255,255,255,.03)';
      s.style.boxShadow = on ? '0 0 20px rgba(56,189,248,.25)' : 'none';
    });
    S.setW = (w, bad) => {
      S.w = w / 100;
      $('#wb', el).style.width = w + '%'; $('#wn', el).textContent = w + '%';
      $('#nwst', el).textContent = w ? w + '% of traffic' : 'waiting';
      $('#lgst', el).textContent = (100 - w) + '% of traffic';
      $('#wb', el).style.background = bad ? '#f43f5e' : '#38bdf8';
      $('#nw', el).className = 'svc ' + (bad ? 'bad' : 'ok');
      S.hiStage(bad ? -1 : { 10: 0, 25: 1, 50: 2, 100: 3 }[w] ?? -1);
    };
    S.stream({
      from: '#sel', via: '#rt', every: 260,
      pick: () => (Math.random() < S.w ? $('#nw', el) : $('#lg', el)),
      color: t => t.id === 'nw' ? '#38bdf8' : '#94a3b8',
    });
  },
  steps: [
    {
      cap: 'NGINX shares the requests between the old system and the new system using <b>traffic weights</b>. We start with <b>10%</b> to the new system and <b>90%</b> on the old one.',
      run(el, S) { S.setW(10); S.reveal('#loop'); },
    },
    {
      cap: 'We monitor it. If everything looks good, we <b>increase the traffic gradually</b>, and check at each step.',
      run(el, S) { S.setW(10); [25, 50].forEach((w, k) => S.after(k * 1200, () => S.setW(w))); if (S.fast) S.setW(50); },
    },
    {
      cap: 'If something goes wrong, we <b>shift the traffic back to the old system</b>.',
      run(el, S) {
        S.setW(50);
        S.after(S.fast ? 0 : 600, () => { S.setW(50, true); $('#rbk', el).classList.add('on'); });
        S.after(S.fast ? 0 : 1800, () => { S.setW(0); });
        if (S.fast) { S.setW(0); $('#rbk', el).classList.add('on'); }
      },
    },
    {
      cap: 'So we control the pace: <b>start small, check, then more</b>, with a safety net at every step.',
      run(el, S) { $('#rbk', el).classList.remove('on'); S.setW(100); S.reveal('#safe'); },
    },
  ],
});
