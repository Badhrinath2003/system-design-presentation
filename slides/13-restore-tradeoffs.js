/* Slide 13 · Progressive restoration — Switch vs dial, plus the one limit */
SLIDES.push({
  topic: 'restore',
  name: 'Switch vs dial: same servers, different ending',
  intro: 'Let’s put both endings side by side.',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · Why it’s safer', 'Switch vs dial: <em>same servers, different ending</em>')}

    ${[['A', 'On/off switch', '#f43f5e', 48], ['B', 'Dial', '#34d399', 652]].map(([id, t, c, x]) => `
    <div class="card p-5" style="position:absolute;left:${x}px;top:140px;width:580px;height:300px;border-top:3px solid ${c}">
      <div class="flex items-center justify-between">
        <div class="text-[20px] font-black" style="color:${c}">${id === 'A' ? '🔌' : '🎚️'} ${t}</div>
        <div class="mono text-[13px] font-bold text-slate-400" id="tl${id}">0 → ?</div>
      </div>
      <!-- traffic bars over time -->
      <div class="relative mt-4" style="height:140px">
        <div class="absolute left-0 right-0" id="cap${id}" style="bottom:0;height:40%;border-top:3px dashed #fff;transition:height 2.4s ease;z-index:3">
          <span class="absolute right-0 -top-6 text-[11px] font-bold text-white px-1.5 py-0.5 rounded" style="background:rgba(6,12,18,.85)">what servers can handle</span>
        </div>
        <div class="absolute inset-0 flex items-end gap-2" id="bars${id}">
          ${Array.from({ length: 10 }, (_, k) => `<div class="flex-1 rounded-t-md" style="height:0;background:${c};opacity:.9;transition:height .35s ease ${k * .2}s"></div>`).join('')}
        </div>
      </div>
      <div class="text-[11px] text-slate-500 mt-1 flex justify-between"><span>restart</span><span>time →</span></div>
      <div class="mt-3 flex items-center gap-3 rv" id="end${id}">
        <span class="text-3xl">${id === 'A' ? '💥' : '✅'}</span>
        <div class="text-[16px] font-bold">${id === 'A' ? 'Traffic jumps over the line: <span style="color:#fb7185">crash again</span>' : 'Traffic stays under the line: <span style="color:#6ee7b7">calm recovery</span>'}</div>
      </div>
    </div>`).join('')}

    <!-- the one limit -->
    <div id="lim" class="rv card p-4" style="position:absolute;left:48px;top:462px;width:1184px;border-color:rgba(245,158,11,.55);background:rgba(245,158,11,.06)">
      <div class="flex items-center gap-4">
        <span class="text-3xl">⚠️</span>
        <div>
          <div class="text-[18px] font-black">One limit: a dial doesn’t add servers</div>
          <div class="text-[14px] text-slate-300 mt-0.5">If we simply don’t have <b>enough servers</b> for the traffic, going slowly won’t fix it. We still need to <b>plan for enough capacity</b>.</div>
        </div>
      </div>
    </div>
  `,
  steps: [
    {
      cap: '<b>Switch:</b> all the traffic arrives in one go, way over what cold servers can handle.',
      run(el, S) {
        const b = $$('#barsA > div', el);
        b.forEach(x => { x.style.transitionDelay = '0s'; x.style.height = '100%'; });
        $('#tlA', el).textContent = '0 → 100% instantly';
        S.after(S.fast ? 0 : 700, () => S.reveal('#endA'));
      },
    },
    {
      cap: '<b>Dial:</b> traffic climbs step by step. The servers warm up as it rises, so it <b>stays under the line</b>.',
      run(el, S) {
        const h = [10, 14, 25, 32, 50, 50, 62, 75, 88, 96];
        $$('#barsB > div', el).forEach((x, k) => x.style.height = h[k] * .92 + '%');
        $('#capB', el).style.height = '95%';
        $('#tlB', el).textContent = '10% → 25% → 50% → 100%';
        S.after(S.fast ? 0 : 2200, () => S.reveal('#endB'));
      },
    },
    { cap: 'One honest limit: <b>a dial doesn’t add servers</b>. If we don’t have enough, we must plan for more.', run(el, S) { S.reveal('#lim'); $('#lim', el).classList.add('pop'); } },
  ],
});
