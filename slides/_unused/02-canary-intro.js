/* Slide 2 · Canary — Intro: what is a canary change, and the two ways we used it */
SLIDES.push({
  topic: 'canary',
  name: 'What is a canary change?',
  intro: 'Before the examples: <b>what is a canary change</b>?',
  html: `
    ${H.head('Canary changes', 'Topic 1 · What is it?', 'What is a <em>canary change</em>?')}

    <!-- the idea -->
    <div class="card p-5" style="position:absolute;left:48px;top:140px;width:1184px">
      <div class="flex items-center gap-6">
        <div class="flex items-center gap-3">
          <div class="text-center"><div class="text-4xl">🐤</div><div class="text-[12px] text-slate-400 mt-1">small group</div></div>
          <div class="text-2xl" style="color:#fbbf24">➜</div>
          <div class="text-center"><div class="text-4xl">🔍</div><div class="text-[12px] text-slate-400 mt-1">check</div></div>
          <div class="text-2xl" style="color:#fbbf24">➜</div>
          <div class="text-center"><div class="text-4xl">👥</div><div class="text-[12px] text-slate-400 mt-1">everyone</div></div>
        </div>
        <div class="flex-1 text-[17px] leading-snug">
          Release a change to a <b style="color:var(--canary)">small group</b> first. <b>Check</b> that it works.
          Then give it to <b>more</b>. If something is wrong, <b>go back</b>, and only the small group was affected.
        </div>
      </div>
    </div>

    <!-- two ways we used it -->
    <div class="label" style="position:absolute;left:48px;top:300px">We used it in two ways for the CAS decoupling</div>

    <div id="w1" class="rv card p-5" style="position:absolute;left:48px;top:328px;width:580px;height:210px;border-top:3px solid #fbbf24">
      <div class="flex items-center gap-3">
        <span class="text-3xl">📋</span>
        <div><div class="text-[19px] font-black" style="color:#fbbf24">Outbound</div><div class="text-[13px] text-slate-400">we send data out to sellers</div></div>
      </div>
      <div class="text-[15px] mt-4 leading-snug"><b>Config based.</b> A setting says which sellers, states or lots use the new system.</div>
      <div class="mono text-[12.5px] mt-3 px-3 py-2 rounded-lg" style="background:rgba(251,191,36,.08);color:#fcd34d">“Seller GEI → new system”</div>
    </div>

    <div id="w2" class="rv card p-5" style="position:absolute;left:652px;top:328px;width:580px;height:210px;border-top:3px solid #38bdf8">
      <div class="flex items-center gap-3">
        <span class="text-3xl">⚖️</span>
        <div><div class="text-[19px] font-black" style="color:#38bdf8">Inbound</div><div class="text-[13px] text-slate-400">sellers send data to us</div></div>
      </div>
      <div class="text-[15px] mt-4 leading-snug"><b>Traffic based.</b> A router sends a small share of requests to the new system, then more.</div>
      <div class="mono text-[12.5px] mt-3 px-3 py-2 rounded-lg" style="background:rgba(56,189,248,.08);color:#7dd3fc">“5% new · 95% legacy”</div>
    </div>
  `,
  steps: [
    {
      cap: 'A canary change means: <b>small group first</b>, check, then more. If it goes wrong, only the small group is hurt.',
      run(el, S) {},
    },
    {
      cap: '<b>Outbound</b> was done with <b>config</b>: a setting decides which sellers use the new system.',
      run(el, S) { S.reveal('#w1'); $('#w1', el).classList.add('pop'); },
    },
    {
      cap: '<b>Inbound</b> was done with <b>traffic weights</b>: a router sends a small share of requests to the new system.',
      run(el, S) { S.reveal('#w2'); $('#w2', el).classList.add('pop'); },
    },
  ],
});
