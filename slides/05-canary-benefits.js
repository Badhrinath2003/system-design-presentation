/* Slide 5 · Canary — Benefits, metrics, architect considerations */
SLIDES.push({
  topic: 'canary',
  name: 'How much damage can we avoid?',
  intro: 'A simple model: <b>100,000 requests</b> and a release that fails <b>30%</b> of the requests it serves.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · Trade-offs', 'How much <em>damage</em> can we avoid?')}

    <!-- dot-matrix comparison: 100 dots = 100,000 requests -->
    <div class="card p-5" style="position:absolute;left:48px;top:128px;width:600px;height:432px">
      <div class="grid grid-cols-2 gap-6">
        <div>
          <div class="label">Full rollout · 100% exposed</div>
          <div id="mA" class="grid mt-3" style="grid-template-columns:repeat(10,1fr);gap:4px;width:210px"></div>
          <div class="mt-3"><span class="text-4xl font-black text-rose-400 mono" id="nA">0</span><div class="text-[12px] text-slate-400">failed requests</div></div>
          <div class="mono text-[11px] text-slate-500 mt-1">100,000 × 30%</div>
        </div>
        <div>
          <div class="label">5% canary · stopped early</div>
          <div id="mB" class="grid mt-3" style="grid-template-columns:repeat(10,1fr);gap:4px;width:210px"></div>
          <div class="mt-3"><span class="text-4xl font-black text-amber-300 mono" id="nB">0</span><div class="text-[12px] text-slate-400">failed requests</div></div>
          <div class="mono text-[11px] text-slate-500 mt-1">5,000 exposed × 30%</div>
        </div>
      </div>
      <div id="red" class="rv mt-4 flex items-center gap-3 p-3 rounded-xl" style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.35)">
        <div class="text-4xl font-black text-emerald-400 mono" id="nR">0%</div>
        <div class="text-[13px] text-slate-300 leading-snug">fewer failures caused by the release<br/><span class="text-slate-500">30,000 → 1,500</span></div>
      </div>
      <div class="note mt-2">1 dot = 1,000 requests. Illustrative model with evenly distributed traffic; real impact depends on traffic, design, failure behaviour and detection time.</div>
    </div>

    <!-- what we watch -->
    <div id="met" class="rv" style="position:absolute;left:672px;top:128px;width:560px">
      <div class="label mb-3">What we watch on the canary</div>
      <div class="flex flex-col gap-3">
        ${[['🚨', 'Errors', 'Are requests failing?'], ['⏱️', 'Speed', 'Are pages getting slow?'], ['🔥', 'How busy', 'Are the servers working too hard?'],
           ['💥', 'Crashes', 'Is the new version falling over?'], ['🛒', 'Failed orders', 'Are customers losing their orders?']]
          .map(([i, n, d]) => `<div class="card px-4 py-3 flex items-center gap-4"><span class="text-2xl w-8 text-center">${i}</span><div><div class="font-bold text-[16px]">${n}</div><div class="text-[13px] text-slate-400">${d}</div></div></div>`).join('')}
      </div>
      <div class="text-[13.5px] text-slate-300 mt-3">If any of these get worse on the canary, <b>we stop</b>.</div>
    </div>
  `,
  init(el) {
    const mk = () => Array.from({ length: 100 }, () => '<i style="aspect-ratio:1;border-radius:3px;background:#1e293b;transition:background .35s"></i>').join('');
    $('#mA', el).innerHTML = mk(); $('#mB', el).innerHTML = mk();
  },
  steps: [
    {
      cap: 'Ship to everyone: all 100,000 requests hit v2.0, and <b>30,000 fail</b>.',
      run(el, S) {
        const d = $$('#mA i', el);
        // pseudo-random but stable pick of 30 failures
        const bad = new Set(Array.from({ length: 100 }, (_, i) => i).sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101)).slice(0, 30));
        d.forEach((x, i) => S.after(i * 12, () => x.style.background = bad.has(i) ? '#f43f5e' : '#334155'));
        S.count($('#nA', el), 30000, { dur: 1300 }); S.after(1400, () => $('#nA', el).textContent = '30,000');
      },
    },
    {
      cap: 'Canary at 5%: only 5,000 requests are exposed before we stop. <b>1,500 fail</b>. The other 95,000 never see the bug.',
      run(el, S) {
        const d = $$('#mB i', el);
        d.forEach((x, i) => S.after(i * 10, () => {
          x.style.background = i < 5 ? (i < 2 ? '#f43f5e' : '#fbbf24') : 'rgba(34,197,94,.45)';
        }));
        S.count($('#nB', el), 1500, { dur: 1100 }); S.after(1200, () => $('#nB', el).textContent = '1,500');
        S.after(1200, () => { S.reveal('#red'); S.count($('#nR', el), 95, { fmt: v => Math.round(v) + '%' }); S.after(1300, () => $('#nR', el).textContent = '95%'); });
      },
    },
    {
      cap: 'To spot a bad canary, we watch a few simple signals. If any get worse, <b>we stop</b>.',
      run(el, S) { S.reveal('#met'); },
    },
  ],
});
