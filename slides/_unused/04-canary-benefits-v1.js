/* Slide 4 · Canary — Why smaller steps, and a canary is not only about servers */
SLIDES.push({
  topic: 'canary',
  name: 'Why move in small steps?',
  intro: 'Side by side: <b>all at once</b> vs <b>one seller at a time</b>.',
  html: `
    ${H.head('Canary changes', 'Topic 1 · Why it works', 'Why move in <em>small steps</em>?')}

    ${[['A', 'All sellers at once', '#f43f5e', 48], ['B', 'One seller at a time', '#22c55e', 644]].map(([id, t, c, x]) => `
    <div class="card p-5" style="position:absolute;left:${x}px;top:140px;width:588px;height:230px;border-top:3px solid ${c}">
      <div class="text-[19px] font-black" style="color:${c}">${t}</div>
      <div class="flex gap-3 mt-4" id="row${id}">
        ${['GEICO', 'Allstate', 'State Farm', 'Travelers', 'Others'].map(n => `<div class="sl lit" style="--c:#475569;flex:1;padding:12px 4px"><div class="font-bold text-[13px] leading-tight">${n}</div></div>`).join('')}
      </div>
      <div class="mt-4 text-[15px] font-semibold rv" id="out${id}">${id === 'A'
        ? '💥 One mistake hits <span style="color:#fb7185">all 5 sellers</span>. Hard to find the cause.'
        : '✅ One mistake hits <span style="color:#6ee7b7">only 1 seller</span>. Easy to find and fix.'}</div>
    </div>`).join('')}

    <!-- not only servers -->
    <div id="scope" class="rv card p-4" style="position:absolute;left:48px;top:392px;width:1184px">
      <div class="label mb-3">A canary can be any small group. Pick the one that fits your change.</div>
      <div class="grid grid-cols-5 gap-3">
        ${[['🏢', 'One seller', 'our CAS decoupling'], ['🖥️', 'One server', 'a new app version'], ['👥', 'A few users', 'a new feature'], ['🌍', 'One region', 'a config change'], ['🗂️', 'One table', 'a database move']]
          .map(([i, t, d], k) => `<div class="p-3 rounded-xl text-center" style="background:${k === 0 ? 'rgba(251,191,36,.12)' : 'rgba(255,255,255,.03)'};border:1px solid ${k === 0 ? 'rgba(251,191,36,.55)' : 'rgba(255,255,255,.07)'}">
            <div class="text-2xl">${i}</div><div class="font-bold text-[14px] mt-1">${t}</div><div class="text-[12px] text-slate-400">${d}</div></div>`).join('')}
      </div>
    </div>
  `,
  steps: [
    {
      cap: 'All at once: one mistake hits <b>every seller</b>, and it’s hard to tell what went wrong.',
      run(el, S) {
        $$('#rowA .sl', el).forEach((s, i) => S.after(i * 120, () => { s.style.setProperty('--c', '#f43f5e'); s.classList.add('bad'); }));
        S.after(S.fast ? 0 : 700, () => S.reveal('#outA'));
      },
    },
    {
      cap: 'One at a time: a mistake hits <b>only one seller</b>. Small, easy to find, easy to fix.',
      run(el, S) {
        const r = $$('#rowB .sl', el);
        r[0].style.setProperty('--c', '#f43f5e'); r[0].classList.add('bad');
        S.after(S.fast ? 0 : 600, () => { r[0].classList.remove('bad'); r.forEach((s, i) => S.after(i * 150, () => s.style.setProperty('--c', '#22c55e'))); S.reveal('#outB'); });
      },
    },
    {
      cap: 'And a canary isn’t only about servers. It can be <b>one seller, one region, a few users</b>: any small group.',
      run(el, S) { S.reveal('#scope'); },
    },
  ],
});
