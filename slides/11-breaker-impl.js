/* Slide 11 · Circuit breaker — Implementation: CFR API with database fallback */
SLIDES.push({
  topic: 'breaker',
  name: 'How we implement it',
  intro: 'The implementation, in our app: call the <b>CFR API</b>, and if it fails, use the <b>database</b>.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · Implementation', 'How we <em>implement</em> it')}

    <!-- flow -->
    <div class="card p-4" style="position:absolute;left:48px;top:140px;width:420px;height:410px">
      <div class="label mb-3">What happens on each call</div>
      <div class="flex flex-col items-center gap-2" id="flow">
        ${[['🧾', 'Get advance charges', 'our service', '#94a3b8'], ['🔌', 'Circuit breaker', 'Resilience4j', '#38bdf8'],
           ['🌐', 'CFR API', 'primary source', '#22c55e'], ['🗄️', 'Database', 'backup source', '#fbbf24']]
          .map(([i, t, d, c], k) => `${k ? '<div class="text-slate-500 text-lg leading-none">↓</div>' : ''}
          <div class="fl w-full flex items-center gap-3 px-4 py-2.5 rounded-xl" id="fl${k}" style="border:1.5px solid ${c}55;background:rgba(255,255,255,.03);transition:all .4s">
            <span class="text-2xl">${i}</span><div><div class="font-bold text-[15px]">${t}</div><div class="text-[12px] text-slate-400">${d}</div></div></div>`).join('')}
      </div>
    </div>

    <!-- code -->
    <div style="position:absolute;left:492px;top:134px;width:740px">
      <div class="label mb-1.5">Put the breaker on the CFR call, and name the backup</div>
      <div class="code" id="c1"><span class="a">@CircuitBreaker</span>(name = <span class="s">"cfrAdvanceCharges"</span>,
                fallbackMethod = <span class="s">"advanceChargesFromDb"</span>)
<span class="k">public</span> AdvanceCharges getAdvanceCharges(ChargeRequest req) {
    <span class="k">return</span> cfrClient.getAdvanceCharges(req);      <span class="c">// primary: CFR API</span>
}</div>

      <div class="label mb-1.5 mt-4">The backup, used when the API fails or the breaker is open</div>
      <div class="code rv" id="c2"><span class="k">public</span> AdvanceCharges advanceChargesFromDb(ChargeRequest req, Throwable ex) {
    <span class="k">return</span> chargesRepository.findAdvanceCharges(req);   <span class="c">// backup: database</span>
}</div>
    </div>

    <div id="sum" class="rv card p-4" style="position:absolute;left:492px;top:408px;width:740px;border-color:rgba(56,189,248,.5)">
      <div class="text-[15.5px] leading-relaxed">We call the <b style="color:#22c55e">CFR API</b> to get advance charges.<br/>If the API fails, we use the <b style="color:#fbbf24">database</b> to get them.</div>
    </div>
    <div class="note" style="position:absolute;left:492px;top:566px">Simplified for the slide. Method and repository names are examples.</div>
  `,
  init(el, S) {
    S.hi = ks => $$('.fl', el).forEach((f, k) => { const on = ks.includes(k); f.style.background = on ? 'rgba(56,189,248,.12)' : 'rgba(255,255,255,.03)'; f.style.transform = on ? 'scale(1.03)' : 'none'; });
  },
  steps: [
    {
      cap: 'We call the <b>CFR API</b> to get advance charges. The <b>circuit breaker</b> watches that call.',
      run(el, S) { S.hi([0, 1, 2]); $('#c1', el).style.borderColor = 'rgba(56,189,248,.6)'; },
    },
    {
      cap: 'If the API fails, we use the <b>database</b> to get the charges. That’s our <b>backup method</b>.',
      run(el, S) { S.reveal('#c2'); S.hi([1, 3]); },
    },
    {
      cap: 'API first, database as backup. The breaker decides <b>when</b> to switch.',
      run(el, S) { S.reveal('#sum'); S.hi([0, 1, 2, 3]); },
    },
  ],
});
