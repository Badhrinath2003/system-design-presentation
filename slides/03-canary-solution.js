/* Slide 3 · Canary — The idea: one seller at a time, with a check after each */
SLIDES.push({
  topic: 'canary',
  name: 'Move one seller at a time. Check after each.',
  intro: 'Same move, but now <b>one seller at a time</b>, with a <b>check</b> after each.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · The idea', 'Move <em>one seller at a time</em>. Check after each.')}

    <div class="svc ok" id="cas" style="left:48px;top:150px;width:210px;padding:18px">
      <div class="ico">🗄️</div><div class="nm">CAS / AS400</div><div class="st">legacy system</div>
    </div>
    <div class="svc ok" id="newsys" style="left:48px;top:330px;width:210px;padding:18px;border-color:#38bdf8;box-shadow:0 0 22px rgba(56,189,248,.25)">
      <div class="ico">🆕</div><div class="nm">New system</div><div class="st">after decoupling</div>
    </div>
    <div style="position:absolute;left:142px;top:268px;font-size:30px;color:#38bdf8">⬇</div>

    <!-- order: low volume -> high volume -->
    <div style="position:absolute;left:300px;top:150px;width:932px">
      <div class="flex justify-between items-end mb-3">
        <div class="label">Order of the move</div>
              </div>
      <div class="grid grid-cols-7 gap-2.5" id="sellers"></div>

      <div class="mt-5 card p-4 flex items-center gap-4">
        <div class="label" style="width:150px">Sellers on new system</div>
        <div class="flex-1 bar" style="height:14px"><i id="affb" style="background:#22c55e"></i></div>
        <div class="mono font-black text-[22px] text-right whitespace-nowrap" style="width:80px" id="affn">0 / 7</div>
      </div>
    </div>

    <div id="chk" class="rv card p-4" style="position:absolute;left:300px;top:380px;width:932px">
      <div class="flex items-center gap-6">
        <div class="label" style="width:150px">After each seller, we check</div>
        <div class="flex-1 grid grid-cols-4 gap-3 text-[14px]">
          ${[['🧩', 'Does the data match?'], ['⚙️', 'Do the apps work?'], ['🚨', 'Any new errors?'], ['📞', 'Any seller complaints?']]
            .map(([i, t], k) => `<div class="flex gap-2 items-center"><span class="text-xl">${i}</span><span class="flex-1">${t}</span><span class="lamp" id="ck${k}"></span></div>`).join('')}
        </div>
      </div>
    </div>

    <div class="note" style="position:absolute;left:48px;top:572px">Seller order is an example.</div>
  `,
  init(el, S) {
    const names = [['Seller A'], ['Seller B'], ['Seller C'], ['Travelers'], ['Allstate'], ['GEICO'], ['State Farm']];
    $('#sellers', el).innerHTML = names.map(([n], k) => `
      <div class="sl lit" id="sl${k}" style="--c:#475569;padding:12px 4px">
        <div class="font-black text-[13.5px] leading-tight" style="min-height:20px">${n}</div>
        <div class="text-[10.5px] mt-1.5 font-bold" style="color:var(--c)" id="st${k}">on CAS</div>
      </div>`).join('');
    S.seller = (k, st) => {
      const L = { cas: ['#475569', 'on CAS'], move: ['#fbbf24', 'moving…'], ok: ['#22c55e', 'moved ✓'] };
      const [c, t] = L[st]; const s = $('#sl' + k, el);
      s.style.setProperty('--c', c); $('#st' + k, el).textContent = t; s.classList.toggle('focus', st === 'move');
    };
    S.lamps = c => [0, 1, 2, 3].forEach((k, i) => S.after(i * 160, () => $('#ck' + k, el).style.setProperty('--l', c)));
    S.done = n => { $('#affb', el).style.width = (n / 7 * 100) + '%'; $('#affn', el).textContent = n + ' / 7'; };
    S.step1 = (k, ms) => S.after(ms, () => {
      S.seller(k, 'move'); S.flow(S.pt('#cas'), S.pt('#newsys'), { color: '#fbbf24', dur: 500 });
      S.after(450, () => { S.seller(k, 'ok'); S.done(k + 1); });
    });
  },
  steps: [
    {
      cap: 'We move <b>just one seller</b> first. That seller is our <b>canary</b>, the early warning.',
      run(el, S) { S.seller(0, 'move'); S.flow(S.pt('#cas'), S.pt('#newsys'), { color: '#fbbf24', dur: 700 }); },
    },
    {
      cap: 'Then we <b>check</b>: data, apps, errors, complaints. All good, so we move the <b>next seller</b>.',
      run(el, S) {
        S.after(S.fast ? 0 : 500, () => { S.seller(0, 'ok'); S.done(1); });
        S.reveal('#chk'); S.after(S.fast ? 0 : 500, () => S.lamps('#22c55e'));
        S.step1(1, S.fast ? 0 : 1500);
        if (S.fast) { S.seller(1, 'ok'); S.done(2); }
      },
    },
    {
      cap: 'We keep going, one seller at a time, <b>checking after each one</b>, until everyone is moved.',
      run(el, S) {
        [2, 3, 4, 5, 6].forEach((k, i) => S.step1(k, S.fast ? 0 : i * 800));
        if (S.fast) { [2, 3, 4, 5, 6].forEach(k => S.seller(k, 'ok')); S.done(7); }
      },
    },
  ],
});
