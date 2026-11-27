/* Slide 15 · Closing — Recap: three patterns across the system lifecycle */
SLIDES.push({
  topic: 'outro',
  name: 'Design for failure. Limit the impact. Recover safely.',
  intro: 'Recap: each pattern protects a different moment in a system’s life. Press → to walk the lifecycle.',
  html: `
    ${H.head('Closing', 'Recap', 'Design for failure. <em>Limit the impact.</em> Recover safely.')}

    <!-- lifecycle track -->
    <div class="card" style="position:absolute;left:48px;top:132px;width:1184px;height:150px">
      <svg width="1184" height="150" style="position:absolute;inset:0">
        <defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#34d399"/></linearGradient></defs>
        <path d="M60 76 H1124" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
        <path id="trk" d="M60 76 H1124" stroke="url(#lg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="1064" stroke-dashoffset="1064" style="transition:stroke-dashoffset 1.2s ease"/>
      </svg>
      ${[[60, '🚀', 'Change', 'new release', 'var(--canary)'], [415, '💥', 'Failure', 'dependency breaks', 'var(--breaker)'], [770, '🔧', 'Recovery', 'bring it back', 'var(--restore)'], [1124, '✅', 'Steady state', 'healthy again', 'var(--story)']]
        .map(([x, i, n, d, c], k) => `
        <div class="lc" id="lc${k}" style="position:absolute;left:${x - 60}px;top:44px;width:120px;text-align:center;opacity:.35;transition:opacity .5s">
          <div class="mx-auto w-16 h-16 rounded-full flex items-center justify-center text-2xl" style="background:#0f172a;border:2px solid ${c};box-shadow:0 0 22px color-mix(in srgb,${c} 35%,transparent)">${i}</div>
          <div class="font-extrabold text-[14px] mt-1.5" style="color:${c}">${n}</div><div class="text-[11px] text-slate-400">${d}</div>
        </div>`).join('')}
      <div id="pulse" style="position:absolute;left:60px;top:76px;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#fff;box-shadow:0 0 18px #fff;opacity:0;transition:left 1.2s ease,opacity .3s"></div>
    </div>

    <!-- 3 pattern cards -->
    <div class="grid grid-cols-3 gap-4" style="position:absolute;left:48px;top:300px;width:1184px">
      ${[['var(--canary)', '①', 'Canary changes', 'Protects us when introducing <b>change</b>', 'Prevent a bad change from impacting everyone.', '1 server · 5% traffic → watch → expand or roll back', 'bar'],
         ['var(--breaker)', '②', 'Circuit breaker', 'Protects us when <b>dependencies fail</b>', 'Prevent dependency failure from spreading.', 'Closed → Open → Half-open → Closed', 'sw'],
         ['var(--restore)', '③', 'Progressive restoration', 'Protects us while <b>recovering</b>', 'Back online ≠ ready. Use a dial, not a switch.', '10% → 25% → 50% → 100%, check each step', 'ramp']]
        .map(([c, n, t, when, goal, mech, vis], k) => `
        <div class="pc rv card p-4" id="pc${k}" style="border-top:3px solid ${c};height:228px">
          <div class="flex items-center gap-2"><span class="text-[20px] font-black" style="color:${c}">${n}</span><span class="font-extrabold text-[17px]">${t}</span></div>
          <div class="text-[12.5px] text-slate-400 mt-0.5">${when}</div>
          <div class="mini mt-3 rounded-lg" style="height:62px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);position:relative;overflow:hidden" data-v="${vis}" data-c="${c}"></div>
          <div class="text-[14.5px] font-bold mt-3 leading-snug">${goal}</div>
          <div class="mono text-[11px] mt-2" style="color:${c}">${mech}</div>
        </div>`).join('')}
    </div>
  `,
  init(el, S) {
    // tiny looping visual per card
    $$('.mini', el).forEach(m => {
      const c = m.dataset.c, v = m.dataset.v;
      if (v === 'bar') {
        m.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="position:absolute;top:16px;left:${14 + i * 30}px;width:22px;height:30px;border-radius:5px;background:${i === 9 ? c : 'rgba(34,197,94,.45)'};${i === 9 ? 'box-shadow:0 0 12px ' + c : ''}"></i>`).join('');
      } else if (v === 'sw') {
        m.innerHTML = `<div class="cb closed" id="mcb" style="position:absolute;left:50%;top:4px;transform:translateX(-50%) scale(.8)"><div class="cbsw"><b></b></div></div>`;
        const st = ['closed', 'open', 'half', 'closed']; let k = 0;
        S.every(1100, () => { k = (k + 1) % st.length; const e = $('#mcb', el); if (e) e.className = 'cb ' + st[k]; });
      } else {
        const steps = [5, 10, 25, 50, 75, 100];
        m.innerHTML = steps.map((p, i) => `<i class="rs" style="position:absolute;bottom:8px;left:${18 + i * 50}px;width:38px;height:${Math.max(4, p * .44)}px;border-radius:4px 4px 0 0;background:${c};opacity:.2;transition:opacity .3s"></i>`).join('');
        let k = 0;
        S.every(450, () => { k = (k + 1) % (steps.length + 2); $$('.rs', m).forEach((b, i) => b.style.opacity = i < k ? 1 : .2); });
      }
    });
    S.go = k => {
      $('#trk', el).style.strokeDashoffset = 1064 - [0, 355, 710, 1064][k];
      $('#pulse', el).style.opacity = 1; $('#pulse', el).style.left = [60, 415, 770, 1124][k] + 'px';
      $('#lc' + k, el).style.opacity = 1;
    };
  },
  steps: [
    { cap: '<b>Change:</b> canary deployments let us ship without betting the entire fleet on one release.', run(el, S) { S.go(0); S.after(200, () => S.go(1)); $('#lc0', el).style.opacity = 1; S.reveal('#pc0'); } },
    { cap: '<b>Failure:</b> circuit breakers stop one sick dependency from draining every service that calls it.', run(el, S) { S.go(2); S.reveal('#pc1'); } },
    { cap: '<b>Recovery:</b> turn the dial slowly, so the restart doesn’t cause a second crash.', run(el, S) { S.go(3); S.reveal('#pc2'); S.after(1300, () => $('#pulse', el).style.opacity = 0); } },
    { cap: 'Together they <b>keep failures small</b>. Thank you. Questions?', run(el, S) { $('#pulse', el).style.opacity = 0; $$('.pc', el).forEach(p => p.classList.add('glow')); } },
  ],
});
