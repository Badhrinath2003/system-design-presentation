/* Slide 10 · Circuit breaker — Is the DB backup safe? */
SLIDES.push({
  topic: 'breaker',
  name: 'The DB is our backup. Can it take the load?',
  intro: 'Why don’t we just use the database all the time?',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · Be careful', 'The DB is our backup. <em>Can it take the load?</em>')}

    <!-- why solr first -->
    <div class="card p-5" style="position:absolute;left:48px;top:140px;width:588px;height:250px">
      <div class="label mb-4">Why Solr first, DB as backup</div>
      ${[['⚡ Solr', 'Built for search. Fast, and light on our systems.', 92, '#22c55e'], ['🗄️ Database', 'Works, but heavy searches put more load on it.', 45, '#fbbf24']]
        .map(([t, d, w, c], k) => `<div class="mb-4"><div class="flex justify-between text-[15px]"><b>${t}</b><span class="text-slate-400 text-[13px]">${k ? 'slower, heavier' : 'faster, lighter'}</span></div>
          <div class="bar mt-2" style="height:12px"><i class="sp" data-w="${w}" style="background:${c}"></i></div><div class="text-[12.5px] text-slate-400 mt-1">${d}</div></div>`).join('')}
      <div class="text-[11px] text-slate-500">How much heavier depends on the query, indexes and data size.</div>
    </div>

    <!-- danger -->
    <div id="danger" class="rv card p-5" style="position:absolute;left:660px;top:140px;width:572px;height:250px;border-color:rgba(244,63,94,.5)">
      <div class="label" style="color:#fda4af">The risk</div>
      <div class="flex items-center gap-4 mt-4">
        <div class="text-center"><div class="text-3xl">⚡</div><div class="text-[12px] text-rose-300 font-bold mt-1">Solr down</div></div>
        <div class="text-2xl text-slate-500">➜</div>
        <div class="text-center"><div class="text-3xl">👥👥👥</div><div class="text-[12px] text-slate-300 mt-1">all searches</div></div>
        <div class="text-2xl text-slate-500">➜</div>
        <div class="text-center"><div class="text-3xl" id="dbIco">🗄️</div><div class="text-[12px] font-bold mt-1" id="dbTxt" style="color:#fbbf24">Database</div></div>
      </div>
      <div class="text-[15px] mt-4">If <b>every</b> search moves to the DB at once, the DB can get <b style="color:#fb7185">overloaded too</b>.</div>
    </div>

    <!-- what we do -->
    <div id="dos" class="rv card p-4" style="position:absolute;left:48px;top:412px;width:1184px">
      <div class="label mb-3">So we keep the backup safe</div>
      <div class="grid grid-cols-4 gap-3">
        ${[['🚦', 'Limit DB calls', 'only so many at a time'], ['⏱️', 'Short timeouts', 'don’t wait forever'], ['📦', 'Use a cache', 'for common searches'], ['📊', 'Watch it', 'breaker state, DB load, errors']]
          .map(([i, t, d]) => `<div class="flex items-center gap-3"><span class="text-2xl">${i}</span><div><div class="font-bold text-[15px]">${t}</div><div class="text-[12.5px] text-slate-400">${d}</div></div></div>`).join('')}
      </div>
    </div>
  `,
  steps: [
    {
      cap: 'Solr is built for search: <b>fast and light</b>. The DB works too, but heavy searches put <b>more load</b> on it.',
      run(el, S) { $$('.sp', el).forEach(b => S.after(80, () => b.style.width = b.dataset.w + '%')); },
    },
    {
      cap: 'The risk: if Solr is down and <b>every search</b> moves to the DB, the DB can go down too.',
      run(el, S) {
        S.reveal('#danger');
        S.after(S.fast ? 0 : 700, () => { $('#dbIco', el).textContent = '🔥'; $('#dbTxt', el).textContent = 'overloaded'; $('#dbTxt', el).style.color = '#fb7185'; });
      },
    },
    {
      cap: 'So we protect it: <b>limit</b> DB calls, keep <b>timeouts</b> short, <b>cache</b> common searches, and <b>watch</b> it.',
      run(el, S) { S.reveal('#dos'); },
    },
  ],
});
