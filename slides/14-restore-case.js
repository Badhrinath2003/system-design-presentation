/* Slide 14 · Progressive restoration — Real-world: Microsoft Outlook outage, Nov 12–13, 2026 */
SLIDES.push({
  topic: 'restore',
  name: 'Real example: Microsoft Outlook came back step by step',
  intro: 'A real example: the <b>Microsoft Outlook outage</b>, as seen by outside monitoring (ThousandEyes).',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · Real-world case', 'Real example: Microsoft Outlook came back <em>step by step</em>')}

    <!-- regions panel -->
    <div class="card p-4" style="position:absolute;left:48px;top:128px;width:560px;height:300px">
      <div class="flex justify-between items-center"><div class="label">Can people reach Outlook?</div><div class="text-[11px] mono text-slate-400" id="clock">Nov 12 · before</div></div>
      <div class="grid grid-cols-3 gap-2.5 mt-3" id="regions"></div>
      <div class="mt-3 flex items-center gap-3">
        <div class="label">Worldwide</div>
        <div class="bar flex-1" style="height:12px"><i id="gbar" style="width:100%;background:#34d399"></i></div>
        <div class="mono font-extrabold text-[15px] w-12 text-right" id="gpct">100%</div>
      </div>
    </div>

    <!-- what happened, in 3 plain cards -->
    <div style="position:absolute;left:632px;top:128px;width:600px;height:300px" class="flex flex-col gap-3" id="facts">
      ${[['💥', 'Outlook went down', 'People around the world <b>couldn’t connect</b>. Other Microsoft 365 apps were hit too.', '#f43f5e'],
         ['🔧', 'Engineers fixed it', 'They <b>restarted servers</b> and <b>moved traffic</b> to healthy places.', '#f59e0b'],
         ['🌍', 'It came back slowly', 'Regions came back <b>one by one</b>, over about <b>4 hours</b>. Not all at once.', '#34d399']]
        .map(([i, t, d, c]) => `<div class="fc rv card px-4 py-3 flex items-center gap-4 flex-1" style="border-left:3px solid ${c}">
          <span class="text-3xl">${i}</span><div><div class="font-extrabold text-[17px]" style="color:${c}">${t}</div><div class="text-[13.5px] text-slate-300">${d}</div></div></div>`).join('')}
    </div>

    <!-- timeline -->
    <div class="card px-6 py-4" style="position:absolute;left:48px;top:444px;width:1184px;height:116px">
      <div class="relative" style="height:84px">
        <div class="absolute left-0 right-0 top-[18px] h-[3px] rounded bg-slate-700"></div>
        <div id="tlfill" class="absolute left-0 top-[18px] h-[3px] rounded" style="width:0;background:linear-gradient(90deg,#f43f5e,#f59e0b,#34d399);transition:width 1s"></div>
        ${[['Nov 12 · It starts', 'People can’t connect', '#f43f5e'], ['It spreads', 'Region after region goes down', '#f43f5e'],
           ['Nov 13 · The fix', 'Restart servers · move traffic', '#f59e0b'], ['Slow comeback', 'One region at a time · ~4 hours', '#34d399']]
          .map(([t, d, c], k) => `<div class="absolute tp rv" id="tp${k}" style="left:${[0, 29, 57, 80][k]}%;top:0;width:21%">
            <div class="w-[14px] h-[14px] rounded-full mt-[12px]" style="background:${c};box-shadow:0 0 12px ${c}"></div>
            <div class="font-bold text-[13px] mt-2" style="color:${c}">${t}</div><div class="text-[11.5px] text-slate-400">${d}</div></div>`).join('')}
      </div>
    </div>
    <div class="note" style="position:absolute;left:48px;top:566px">Based on outside monitoring by ThousandEyes, simplified. Region tiles are for illustration.</div>
  `,
  init(el, S) {
    const R = ['North America', 'South America', 'Europe', 'Middle East', 'Asia Pacific', 'Australia'];
    $('#regions', el).innerHTML = R.map((n, i) => `
      <div class="p-2.5 rounded-xl rg" id="rg${i}" style="background:rgba(52,211,153,.08);border:1px solid rgba(52,211,153,.45);transition:all .6s">
        <div class="flex justify-between items-center"><span class="text-[12.5px] font-semibold">${n}</span><span class="w-2.5 h-2.5 rounded-full" id="rd${i}" style="background:#34d399;box-shadow:0 0 8px #34d399"></span></div>
        <div class="text-[11px] mono mt-1 text-slate-400" id="rs${i}">working</div>
      </div>`).join('');
    S.region = (i, st) => {
      const c = { up: '#34d399', down: '#f43f5e', rec: '#f59e0b' }[st];
      const r = $('#rg' + i, el); r.style.background = c + '14'; r.style.borderColor = c + '88';
      $('#rd' + i, el).style.background = c; $('#rd' + i, el).style.boxShadow = '0 0 8px ' + c;
      $('#rs' + i, el).textContent = { up: 'working', down: 'can’t connect', rec: 'coming back…' }[st];
    };
    S.glob = p => { $('#gbar', el).style.width = p + '%'; $('#gbar', el).style.background = p < 40 ? '#f43f5e' : p < 90 ? '#f59e0b' : '#34d399'; S.count($('#gpct', el), p, { from: parseInt($('#gpct', el).textContent), fmt: v => Math.round(v) + '%', dur: 700 }); };
    S.tl = k => { $('#tlfill', el).style.width = [3, 31, 59, 100][k] + '%'; $('#tp' + k, el).classList.add('on'); };
  },
  steps: [
    {
      cap: '<b>November 12th:</b> people can’t connect to Outlook, and it <b>spreads around the world</b>.',
      run(el, S) {
        S.tl(0); $('#clock', el).textContent = 'Nov 12 · incident begins';
        [2, 0, 3, 4, 1, 5].forEach((i, k) => S.after(k * 280, () => S.region(i, 'down')));
        S.after(400, () => S.glob(15));
        S.after(400, () => $$('.fc', el)[0].classList.add('on'));
      },
    },
    {
      cap: 'It’s down <b>everywhere</b>. Other Microsoft 365 apps are hit too.',
      run(el, S) { S.tl(1); $('#clock', el).textContent = 'Nov 12–13 · widespread'; S.glob(8); },
    },
    {
      cap: 'Engineers <b>restart servers</b> and <b>move traffic</b> to healthy places.',
      run(el, S) { S.tl(2); $('#clock', el).textContent = 'Nov 13 · fixing'; $$('.fc', el)[1].classList.add('on'); [0, 2].forEach(i => S.region(i, 'rec')); },
    },
    {
      cap: 'And it comes back <b>one region at a time</b>, over about four hours. Just like our dial.',
      run(el, S) {
        S.tl(3); $$('.fc', el)[2].classList.add('on');
        const order = [0, 2, 1, 3, 4, 5];
        order.forEach((i, k) => S.after(k * 700, () => {
          S.region(i, 'rec'); S.after(350, () => { S.region(i, 'up'); S.glob(Math.round(15 + (k + 1) / 6 * 85)); });
          $('#clock', el).textContent = `Nov 13 · +${Math.round((k + 1) / 6 * 4 * 10) / 10} h`;
        }));
        if (S.fast) { order.forEach(i => S.region(i, 'up')); S.glob(100); }
      },
    },
  ],
});
