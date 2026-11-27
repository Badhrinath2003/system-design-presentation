/* Slide 12 · Progressive restoration — The recipe: 4 simple steps */
SLIDES.push({
  topic: 'restore',
  name: 'The recipe: 4 simple steps',
  intro: 'What we just did, as a recipe your team can follow after any outage.',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · How it works', 'The recipe: <em>4 simple steps</em>')}

    <div class="grid grid-cols-4 gap-4" style="position:absolute;left:48px;top:140px;width:1184px">
      ${[['🔍', 'Check', 'Are the servers <b>really ready</b>? Not just switched on.', 'Running is not enough'],
         ['🤏', 'Start small', 'Let in a <b>small amount</b> of traffic first.', 'For example 10%'],
         ['👀', 'Watch', 'Look at the <b>health signals</b>: speed, errors, how busy.', 'Green, yellow or red'],
         ['⬆️', 'Turn up', 'Healthy? <b>Turn it up</b>. Busy? Pause or turn down.', 'Repeat until 100%']]
        .map(([i, t, d, ex], k) => `
        <div class="rc rv card p-5 text-center" id="rc${k}" style="height:250px;position:relative">
          <div class="absolute left-4 top-3 mono font-black text-[15px]" style="color:var(--restore)">${k + 1}</div>
          <div class="text-[52px] leading-none mt-3">${i}</div>
          <div class="text-[22px] font-black mt-3">${t}</div>
          <div class="text-[14px] text-slate-300 mt-2 leading-snug">${d}</div>
          <div class="text-[12px] mt-3 inline-block px-2.5 py-1 rounded-full" style="background:rgba(52,211,153,.12);color:#6ee7b7;border:1px solid rgba(52,211,153,.35)">${ex}</div>
          ${k < 3 ? '<div class="absolute text-2xl" style="right:-20px;top:105px;color:#34d399;z-index:2">➜</div>' : ''}
        </div>`).join('')}
    </div>

    <!-- loop-back + health signals -->
    <div id="loop" class="rv" style="position:absolute;left:48px;top:404px;width:1184px">
      <svg width="1184" height="40"><path d="M1036 4 V22 H148 V8" stroke="#34d399" stroke-width="2.5" stroke-dasharray="6 6" fill="none"/>
        <path d="M142 14 L148 4 L154 14" stroke="#34d399" stroke-width="2.5" fill="none"/>
        <text x="592" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#6ee7b7">repeat: watch → turn up → watch → …</text></svg>
    </div>

    <div id="sig" class="rv card p-4" style="position:absolute;left:48px;top:462px;width:1184px">
      <div class="flex items-center gap-6">
        <div class="label" style="width:150px">Health signals<br/>to watch</div>
        ${[['⏱️', 'Speed', 'Are pages slow?'], ['❌', 'Errors', 'Are orders failing?'], ['🔥', 'How busy', 'Are servers maxed out?'], ['🗄️', 'Database', 'Is it struggling?']]
          .map(([i, t, d]) => `<div class="flex-1 flex items-center gap-3"><span class="text-2xl">${i}</span><div><div class="font-bold text-[15px]">${t}</div><div class="text-[12px] text-slate-400">${d}</div></div></div>`).join('')}
      </div>
    </div>
  `,
  steps: [
    { cap: '<b>Check:</b> make sure the servers are really ready, not just switched on.', run(el, S) { S.reveal('#rc0'); } },
    { cap: '<b>Start small:</b> let in a little traffic first, say 10%.', run(el, S) { S.reveal('#rc1'); } },
    { cap: '<b>Watch:</b> look at simple health signals: speed, errors, how busy, and the database.', run(el, S) { S.reveal('#rc2, #sig'); } },
    { cap: '<b>Turn up</b> if healthy, pause if busy, and <b>repeat</b> until 100%.', run(el, S) { S.reveal('#rc3, #loop'); } },
  ],
});
