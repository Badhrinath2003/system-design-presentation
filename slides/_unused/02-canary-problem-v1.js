/* Slide 2 · Canary — The problem: what if we move every seller at once? (CAS decoupling) */
SLIDES.push({
  topic: 'canary',
  name: 'What if we move every seller at once?',
  intro: 'Our team’s example: <b>CAS decoupling</b>. Billing tables move from <b>CAS / AS400</b> to <b>MariaDB</b>.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · The problem', 'What if we move <em>every seller</em> at once?')}

    <!-- old system -> new system -->
    <div class="svc ok" id="cas" style="left:48px;top:150px;width:210px;padding:18px">
      <div class="ico">🗄️</div><div class="nm">CAS / AS400</div><div class="st">billing tables today</div>
    </div>
    <div class="svc ok" id="maria" style="left:48px;top:330px;width:210px;padding:18px;border-color:#38bdf8;box-shadow:0 0 22px rgba(56,189,248,.25)">
      <div class="ico">🐬</div><div class="nm">MariaDB</div><div class="st">new billing home</div>
    </div>
    <div style="position:absolute;left:142px;top:268px;font-size:30px;color:#64748b" id="arr">⬇</div>

    <!-- sellers -->
    <div style="position:absolute;left:300px;top:150px;width:580px">
      <div class="label mb-3">Insurance sellers · their billing moves</div>
      <div class="grid grid-cols-5 gap-3" id="sellers"></div>
      <div class="mt-6 card p-4 flex items-center gap-4">
        <div class="label" style="width:120px">Sellers affected</div>
        <div class="flex-1 bar" style="height:14px"><i id="affb" style="background:#f43f5e"></i></div>
        <div class="mono font-black text-[22px] text-right whitespace-nowrap" style="width:80px" id="affn">0 / 5</div>
      </div>
    </div>

    <!-- risk panel -->
    <div id="risk" class="rv card p-4" style="position:absolute;left:916px;top:150px;width:316px;border-color:rgba(244,63,94,.5)">
      <div class="label" style="color:#fda4af">If there’s one mistake…</div>
      <div class="flex flex-col gap-2.5 mt-3 text-[14px]">
        <div class="flex gap-3 items-center"><span class="text-xl">💸</span>Wrong bills</div>
        <div class="flex gap-3 items-center"><span class="text-xl">🧩</span>Data that doesn’t match</div>
        <div class="flex gap-3 items-center"><span class="text-xl">⛔</span>Billing jobs that fail</div>
      </div>
      <div class="text-[13px] text-slate-300 mt-3">…for <b>every seller at the same time</b>.</div>
    </div>
    <div class="note" style="position:absolute;left:48px;top:560px">A “what if” example. Not a real incident.</div>
  `,
  init(el, S) {
    const names = [['GEICO'], ['Allstate'], ['State Farm'], ['Travelers'], ['Others']];
    $('#sellers', el).innerHTML = names.map(([n, i], k) => `
      <div class="sl" id="sl${k}" style="--c:#475569">
        <div class="font-black text-[17px] leading-tight" style="min-height:44px;display:flex;align-items:center;justify-content:center">${n}</div>
        <div class="text-[11px] mt-1 font-bold" style="color:var(--c)" id="st${k}">on CAS</div>
      </div>`).join('');
    S.seller = (k, st) => {
      const L = { cas: ['#475569', 'on CAS'], move: ['#38bdf8', 'moving…'], ok: ['#22c55e', 'on MariaDB ✓'], bad: ['#f43f5e', 'billing broken'], wait: ['#64748b', 'waiting'] };
      const [c, t] = L[st]; const s = $('#sl' + k, el);
      s.style.setProperty('--c', c); $('#st' + k, el).textContent = t;
      s.classList.toggle('bad', st === 'bad');
    };
    S.aff = n => { $('#affb', el).style.width = n * 20 + '%'; $('#affn', el).textContent = n + ' / 5'; };
  },
  steps: [
    {
      cap: 'We have many insurance sellers: <b>GEICO, Allstate, State Farm, Travelers</b> and more.',
      run(el, S) { $$('.sl', el).forEach((s, k) => S.after(k * 120, () => s.classList.add('lit'))); },
    },
    {
      cap: 'Imagine we move <b>all of them at once</b> from CAS to MariaDB.',
      run(el, S) {
        $('#arr', el).style.color = '#38bdf8';
        [0, 1, 2, 3, 4].forEach(k => { S.seller(k, 'move'); S.flow(S.pt('#cas'), S.pt('#maria'), { color: '#38bdf8', dur: 900 }); });
      },
    },
    {
      cap: 'One small mistake in the move, and <b>every seller’s billing breaks</b>.',
      run(el, S) {
        [0, 1, 2, 3, 4].forEach(k => S.after(k * 150, () => { S.seller(k, 'bad'); S.aff(k + 1); }));
        S.after(800, () => { $('#maria', el).className = 'svc bad'; S.reveal('#risk'); });
      },
    },
  ],
});
