/* Slide 6 · Canary — Real-world: Google SRE lessons */
SLIDES.push({
  topic: 'canary',
  name: 'Google SRE: a canary is only as good as its evaluation',
  intro: 'Real-world engineering experience: Google SRE documented its lessons from canarying releases.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · Real-world case', 'Google SRE: a canary is only as good as its <em>evaluation</em>')}

    <!-- Left: manual inspection -->
    <div class="card p-4" style="position:absolute;left:48px;top:128px;width:380px;height:330px">
      <div class="flex items-center justify-between"><div class="label">Before · manual graph inspection</div><div class="text-xl">👀</div></div>
      <div class="grid grid-cols-2 gap-2 mt-3" id="graphs"></div>
      <div id="miss" class="rv mt-3 text-[12.5px] p-2 rounded-lg" style="background:rgba(244,63,94,.1);border:1px solid rgba(244,63,94,.35)">
        ⚠️ The subtle anomaly in <b>one</b> graph is easy to miss, so the bad release keeps expanding.
      </div>
    </div>

    <!-- Arrow -->
    <div id="arrow" class="rv" style="position:absolute;left:440px;top:265px;width:64px;text-align:center">
      <div class="text-3xl text-amber-300">➜</div><div class="text-[10px] text-slate-400 font-bold tracking-wider">LESSON</div>
    </div>

    <!-- Right: automated analysis pipeline -->
    <div id="auto" class="card p-4 rv" style="position:absolute;left:516px;top:128px;width:716px;height:330px">
      <div class="flex items-center justify-between"><div class="label">After · automated canary analysis</div><div class="text-xl">🤖</div></div>
      <div class="flex items-center gap-3 mt-6" id="pipe">
        ${[['📥', 'Collect', 'canary &amp; control metrics'], ['⚖️', 'Compare', 'errors · latency · load'], ['🧮', 'Score', 'statistical verdict'], ['🚦', 'Decide', 'promote or roll back']]
          .map(([i, n, d], k) => `
          <div class="flex-1 p-3 rounded-xl text-center ps" id="ps${k}" style="background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);transition:all .4s">
            <div class="text-2xl">${i}</div><div class="font-bold text-[14px] mt-1">${n}</div><div class="text-[11px] text-slate-400">${d}</div>
          </div>${k < 3 ? '<div class="text-slate-500">→</div>' : ''}`).join('')}
      </div>
      <div class="mt-6 grid grid-cols-2 gap-3">
        <div class="p-3 rounded-xl" style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08)">
          <div class="label">Canary score</div>
          <div class="flex items-center gap-3 mt-2">
            <div class="bar flex-1" style="height:14px"><i id="score" style="background:linear-gradient(90deg,#f43f5e,#f59e0b)"></i></div>
            <div class="mono font-extrabold text-rose-400" id="scoreN">–</div>
          </div>
          <div class="text-[11px] text-slate-500 mt-1">pass threshold: 80</div>
        </div>
        <div id="rb" class="p-3 rounded-xl flex items-center gap-3 rv" style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.4)">
          <div class="text-3xl">↩️</div><div><div class="font-extrabold">Automatic rollback</div><div class="text-[11.5px] text-slate-400">consistent, fast, no human guesswork</div></div>
        </div>
      </div>
    </div>

    <!-- Lessons -->
    <div id="lessons" class="grid grid-cols-5 gap-3" style="position:absolute;left:48px;top:474px;width:1184px">
      ${[['👁️', 'Humans miss subtle anomalies'], ['📏', 'No evaluation means no real canary'], ['🤖', 'Automation makes decisions consistent'], ['🏷️', 'Metrics must be attributable to the canary'], ['↩️', 'Rollback must be safe']]
        .map(([i, t]) => `<div class="card p-3 rv ls flex items-center gap-2"><div class="text-xl">${i}</div><div class="text-[12.5px] font-semibold leading-tight">${t}</div></div>`).join('')}
    </div>
    <div class="note" style="position:absolute;left:48px;top:546px">Source: Google SRE, published guidance on canary releases and automated canary analysis. A documented engineering practice, not a named outage. Dashboard values are illustrative.</div>
  `,
  init(el, S) {
    const names = ['Error rate', 'Latency p99', 'CPU', 'QPS', 'Memory', 'Success'];
    $('#graphs', el).innerHTML = names.map((n, i) => {
      let y = 22, pts = [];
      for (let x = 0; x <= 140; x += 7) {
        y = 22 + Math.sin(x / 9 + i) * 5 + (Math.random() - .5) * 6;
        if (i === 1 && x > 90) y -= (x - 90) / 7; // subtle drift in latency
        pts.push(`${x},${y.toFixed(1)}`);
      }
      return `<div class="p-1.5 rounded-md bg-white/5 g" data-i="${i}"><div class="text-[10px] text-slate-400">${n}</div>
        <svg viewBox="0 0 140 40" style="width:100%;height:34px"><polyline fill="none" stroke="#94a3b8" stroke-width="1.4" points="${pts.join(' ')}"/></svg></div>`;
    }).join('');
  },
  steps: [
    {
      cap: 'Google’s postmortems found engineers <b>struggled to spot subtle anomalies</b> by eyeballing dashboards.',
      run(el, S) {
        // the eye scans graphs; the anomalous one is never highlighted
        const g = $$('#graphs .g', el);
        g.forEach((x, i) => S.after(i * 250, () => { x.style.outline = '1px solid rgba(251,191,36,.6)'; S.after(240, () => x.style.outline = 'none'); }));
        S.after(1600, () => S.reveal('#miss'));
      },
    },
    {
      cap: 'So they moved to <b>automated analysis</b>: compare canary vs control on errors, latency and load.',
      run(el, S) {
        S.reveal('#arrow, #auto');
        $$('.ps', el).forEach((p, k) => S.after(400 + k * 420, () => { p.style.borderColor = 'rgba(251,191,36,.6)'; p.style.background = 'rgba(251,191,36,.08)'; }));
      },
    },
    {
      cap: 'The analysis returns a score. Below threshold means an <b>automatic rollback</b> with no human guesswork.',
      run(el, S) {
        S.after(80, () => $('#score', el).style.width = '34%');
        S.count($('#scoreN', el), 34, { dur: 900 });
        S.after(900, () => { S.reveal('#rb'); $('#rb', el).classList.add('pop'); });
        // highlight the graph humans missed
        const g = $$('#graphs .g', el)[1]; g.style.outline = '2px solid #f43f5e'; $('polyline', g).setAttribute('stroke', '#f43f5e');
      },
    },
    {
      cap: 'The lesson for architects: <b>design canary deployment and canary evaluation together</b>.',
      run(el, S) { $$('.ls', el).forEach((l, i) => S.after(i * 120, () => l.classList.add('on'))); },
    },
  ],
});
