/* Slide 9 · Circuit breaker — Benefits, fallbacks, considerations, retry vs breaker */
SLIDES.push({
  topic: 'breaker',
  name: 'Circuit breakers protect the caller. But what should the caller do?',
  intro: 'The breaker decides <b>when</b> to stop calling. The architect decides <b>what happens instead</b>.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · Trade-offs', 'Circuit breakers protect the caller. But <em>what should the caller do?</em>')}

    <!-- benefits ribbon -->
    <div class="grid grid-cols-5 gap-2" style="position:absolute;left:48px;top:128px;width:1184px">
      ${[['🧱', 'Stops cascading failures'], ['⚡', 'Fails fast'], ['🧵', 'Protects threads &amp; connections'], ['🩹', 'Lets the dependency recover'], ['🎛️', 'Degrades gracefully']]
        .map(([i, t]) => `<div class="card p-3 flex items-center gap-2 bn rv"><span class="text-xl">${i}</span><span class="text-[12.5px] font-semibold">${t}</span></div>`).join('')}
    </div>

    <!-- fallback cards -->
    <div style="position:absolute;left:48px;top:200px;width:600px">
      <div class="label mb-2">Fallback strategies · it’s a business decision</div>
      <div class="grid grid-cols-1 gap-2" id="fbl">
        ${[['📚', 'Product catalog', 'Return the cached catalog', 'ok'], ['✨', 'Recommendations', 'Show default picks', 'ok'], ['✉️', 'Notifications', 'Queue for later', 'ok'],
           ['💳', 'Payment', 'Mark order <b>pending</b>, if business rules permit', 'warn'], ['🚚', 'Shipping estimate', 'Return a “temporarily unavailable” response', 'ok']]
          .map(([i, s, f, k]) => `<div class="card px-3 py-2 flex items-center gap-3 fb rv" ${k === 'warn' ? 'style="border-color:rgba(245,158,11,.5)"' : ''}>
            <span class="text-xl w-7 text-center">${i}</span><span class="font-bold text-[13px] w-36">${s}</span><span class="text-slate-500">⟶</span><span class="text-[12.5px] text-slate-300">${f}</span></div>`).join('')}
      </div>
      <div id="warnp" class="rv mt-2 text-[12.5px] p-2.5 rounded-lg" style="background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.4)">
        ⚠️ Never blindly <b>skip payment validation</b> just because Payment is down.
      </div>
    </div>

    <!-- retry vs breaker -->
    <div id="vs" class="card p-4 rv" style="position:absolute;left:672px;top:200px;width:560px">
      <div class="flex items-center justify-between mb-2"><div class="label">Retry ≠ circuit breaker</div><div class="text-[11px] text-slate-500">same failing dependency, 4 s</div></div>
      <div class="grid grid-cols-2 gap-3">
        <div class="p-2 rounded-lg bg-white/5"><div class="font-bold text-[13px]">🔁 Aggressive retry</div>
          <div class="relative mt-2 rounded-md bg-black/30" id="rtA" style="height:70px;overflow:hidden"></div>
          <div class="text-[11px] mt-1"><span class="mono text-rose-300" id="nRt">0</span> calls hit the sick service</div></div>
        <div class="p-2 rounded-lg bg-white/5"><div class="font-bold text-[13px]">🔌 Circuit breaker</div>
          <div class="relative mt-2 rounded-md bg-black/30" id="rtB" style="height:70px;overflow:hidden"></div>
          <div class="text-[11px] mt-1"><span class="mono text-sky-300" id="nCb">0</span> calls hit the sick service</div></div>
      </div>
      <table class="t mt-2" style="font-size:11.5px"><tbody>
        <tr><td class="text-slate-400">Purpose</td><td>Try the request again</td><td>Stop calling for a while</td></tr>
        <tr><td class="text-slate-400">Best for</td><td>Transient blips</td><td>Persistent failures</td></tr>
        <tr><td class="text-slate-400">Load effect</td><td class="text-rose-300">Can amplify load</td><td class="text-emerald-300">Reduces pressure</td></tr>
      </tbody></table>
    </div>

    <!-- considerations -->
    <div id="cons" class="rv flex flex-wrap gap-1.5" style="position:absolute;left:672px;top:532px;width:560px">
      ${['Meaningful timeouts', 'Sensible thresholds', 'Don’t trip on harmless blips', 'Explicit fallbacks', 'No retries while open', 'Retries must not amplify', 'Isolate resources (bulkheads)', 'Monitor state &amp; fallback rate']
        .map(t => `<span class="text-[11.5px] px-2 py-1 rounded-full border border-sky-400/30 bg-sky-400/10 text-sky-200">${t}</span>`).join('')}
    </div>
  `,
  steps: [
    { cap: 'What we gain: the failure is <b>contained</b>, callers fail fast, and the dependency gets room to recover.', run(el, S) { $$('.bn', el).forEach((b, i) => S.after(i * 110, () => b.classList.add('on'))); } },
    {
      cap: 'Every dependency needs an explicit fallback, and <b>the business decides</b> what’s acceptable.',
      run(el, S) { $$('.fb', el).forEach((b, i) => S.after(i * 140, () => b.classList.add('on'))); S.after(800, () => S.reveal('#warnp')); },
    },
    {
      cap: 'Don’t confuse it with retries. Aggressive retries <b>multiply load</b> on a sick service. A breaker <b>removes</b> it.',
      run(el, S) {
        S.reveal('#vs');
        const A = $('#rtA', el), B = $('#rtB', el); let na = 0, nb = 0, t0 = performance.now();
        const shoot = (box, col) => {
          if (S.fast) return;
          const d = document.createElement('div'); d.className = 'dot'; d.style.setProperty('--c', col);
          d.style.top = (10 + Math.random() * 50) + 'px'; box.appendChild(d);
          d.animate([{ left: '6px' }, { left: (box.clientWidth - 14) + 'px' }], { duration: 600 }).onfinish = () => { d.remove(); S.boom(box.clientWidth - 14, parseFloat(d.style.top), box); };
        };
        S.every(140, () => {
          const t = performance.now() - t0; if (t > 4000) return;
          for (let r = 0; r < 3; r++) { shoot(A, '#f43f5e'); na++; } // each request retried 3x
          if (t < 700) { shoot(B, '#a5b4fc'); nb++; }                 // breaker trips after a few failures
          $('#nRt', el).textContent = na; $('#nCb', el).textContent = nb;
        });
        if (S.fast) { $('#nRt', el).textContent = 87; $('#nCb', el).textContent = 5; }
      },
    },
    { cap: 'Architect checklist: tune timeouts and thresholds, <b>isolate resources</b>, and monitor breaker state.', run(el, S) { S.reveal('#cons'); } },
  ],
});
