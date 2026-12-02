/* Slide 3 · Canary — The idea: one seller first, check, then the next (CAS decoupling) */
SLIDES.push({
  topic: 'canary',
  name: 'Move one seller first. Check. Then the next.',
  intro: 'Same move, but this time we take it <b>one seller at a time</b>.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · The idea', 'Move <em>one seller</em> first. Check. Then the next.')}

    <div class="svc ok" id="cas" style="left:48px;top:150px;width:210px;padding:18px">
      <div class="ico">🗄️</div><div class="nm">CAS / AS400</div><div class="st">billing tables today</div>
    </div>
    <div class="svc ok" id="maria" style="left:48px;top:330px;width:210px;padding:18px;border-color:#38bdf8;box-shadow:0 0 22px rgba(56,189,248,.25)">
      <div class="ico">🐬</div><div class="nm">MariaDB</div><div class="st">new billing home</div>
    </div>
    <div style="position:absolute;left:142px;top:268px;font-size:30px;color:#38bdf8">⬇</div>

    <div style="position:absolute;left:300px;top:150px;width:580px">
      <div class="label mb-3">Insurance sellers · one at a time</div>
      <div class="grid grid-cols-5 gap-3" id="sellers"></div>
      <div class="mt-6 card p-4 flex items-center gap-4">
        <div class="label" style="width:120px">Sellers at risk</div>
        <div class="flex-1 bar" style="height:14px"><i id="affb" style="background:#fbbf24"></i></div>
        <div class="mono font-black text-[22px] text-right whitespace-nowrap" style="width:80px" id="affn">0 / 5</div>
      </div>
    </div>

    <!-- checks -->
    <div id="chk" class="rv card p-4" style="position:absolute;left:916px;top:150px;width:316px">
      <div class="label">After each seller, we check</div>
      <div class="flex flex-col gap-2.5 mt-3 text-[14px]" id="checks">
        ${[['💸', 'Are the bills right?'], ['🧩', 'Does the data match?'], ['⚙️', 'Do the apps work?'], ['🚨', 'Any new errors?']]
          .map(([i, t], k) => `<div class="flex gap-3 items-center"><span class="text-xl">${i}</span><span class="flex-1">${t}</span><span class="lamp" id="ck${k}"></span></div>`).join('')}
      </div>
    </div>

    <div id="rule" class="rv card p-4" style="position:absolute;left:300px;top:440px;width:932px;border-color:rgba(251,191,36,.5)">
      <div class="text-[16px]"><b style="color:var(--canary)">The canary is one seller.</b> If something is wrong, only that one seller is affected, and we fix it before moving the rest.</div>
    </div>
    <div class="note" style="position:absolute;left:48px;top:560px">Seller order is just an example.</div>
  `,
  init(el, S) {
    const names = [['GEICO'], ['Allstate'], ['State Farm'], ['Travelers'], ['Others']];
    $('#sellers', el).innerHTML = names.map(([n, i], k) => `
      <div class="sl lit" id="sl${k}" style="--c:#475569">
        <div class="font-black text-[17px] leading-tight" style="min-height:44px;display:flex;align-items:center;justify-content:center">${n}</div>
        <div class="text-[11px] mt-1 font-bold" style="color:var(--c)" id="st${k}">on CAS</div>
      </div>`).join('');
    S.seller = (k, st) => {
      const L = { cas: ['#475569', 'on CAS'], move: ['#fbbf24', 'moving…'], ok: ['#22c55e', 'on MariaDB ✓'], bad: ['#f43f5e', 'issue found'], fix: ['#fbbf24', 'fixed, rechecking'] };
      const [c, t] = L[st]; const s = $('#sl' + k, el);
      s.style.setProperty('--c', c); $('#st' + k, el).textContent = t;
      s.classList.toggle('bad', st === 'bad'); s.classList.toggle('focus', st === 'move' || st === 'bad');
    };
    S.lamps = c => [0, 1, 2, 3].forEach((k, i) => S.after(i * 180, () => $('#ck' + k, el).style.setProperty('--l', c)));
    S.aff = n => { $('#affb', el).style.width = n * 20 + '%'; $('#affn', el).textContent = n + ' / 5'; };
  },
  steps: [
    {
      cap: 'We move <b>just one seller</b> first. Here, GEICO. That seller is our <b>canary</b>.',
      run(el, S) { S.seller(0, 'move'); S.aff(1); S.flow(S.pt('#cas'), S.pt('#maria'), { color: '#fbbf24', dur: 900 }); },
    },
    {
      cap: 'Then we <b>check</b>: are the bills right? Does the data match? Any errors? Suppose we find a problem.',
      run(el, S) {
        S.reveal('#chk');
        S.after(S.fast ? 0 : 400, () => { S.lamps('#22c55e'); S.after(S.fast ? 0 : 600, () => $('#ck0', el).style.setProperty('--l', '#f43f5e')); S.seller(0, 'bad'); });
      },
    },
    {
      cap: 'Only <b>one seller</b> is affected. We fix it, check again, and it passes.',
      run(el, S) {
        S.seller(0, 'fix');
        S.after(S.fast ? 0 : 700, () => { S.seller(0, 'ok'); S.lamps('#22c55e'); });
      },
    },
    {
      cap: 'Then the next seller, and the next. <b>More sellers only when we’re sure.</b>',
      run(el, S) {
        [1, 2, 3, 4].forEach((k, i) => S.after(i * 650, () => {
          S.seller(k, 'move'); S.aff(1);
          S.flow(S.pt('#cas'), S.pt('#maria'), { color: '#fbbf24', dur: 500 });
          S.after(400, () => S.seller(k, 'ok'));
        }));
        if (S.fast) [1, 2, 3, 4].forEach(k => S.seller(k, 'ok'));
        S.reveal('#rule');
      },
    },
  ],
});
