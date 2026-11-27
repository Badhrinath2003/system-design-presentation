/* Slide 10 · Progressive restoration — The problem: the restart rush */
SLIDES.push({
  topic: 'restore',
  name: 'The servers are back. So why did everything crash again?',
  intro: 'QuickCart had an outage. <b>All Order servers are down.</b>',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · The failure', 'The servers are back. <em>So why did everything crash again?</em>')}

    <!-- waiting orders -->
    <div class="card p-4" style="position:absolute;left:48px;top:140px;width:330px;height:300px">
      <div class="label">Orders waiting</div>
      <div class="text-[44px] leading-none font-black mono text-amber-300 mt-1" id="qn">0</div>
      <div class="text-[12.5px] text-slate-400 mt-1">Customers keep trying while we’re down</div>
      <div id="q" class="grid mt-3" style="grid-template-columns:repeat(12,1fr);gap:5px"></div>
    </div>

    <!-- traffic switch -->
    <div style="position:absolute;left:398px;top:218px;width:120px;text-align:center">
      <div class="label">Traffic</div>
      <div id="sw" class="mx-auto mt-2 rounded-full relative" style="width:76px;height:38px;background:#334155;transition:background .3s">
        <div id="swk" class="absolute rounded-full bg-white" style="top:4px;left:4px;width:30px;height:30px;transition:left .3s"></div>
      </div>
      <div class="mono text-[13px] font-bold mt-2" id="swt" style="color:#94a3b8">OFF</div>
      <div class="text-4xl mt-2" id="arrow" style="color:#334155;transition:color .3s">➜</div>
    </div>

    <!-- servers + load -->
    <div style="position:absolute;left:540px;top:140px;width:692px">
      <div class="label mb-2">Order servers</div>
      <div class="flex gap-4" id="srvs"></div>
      <div class="mt-7">
        <div class="flex justify-between text-[13px] mb-2"><span class="text-slate-300 font-semibold">Traffic hitting the servers</span><span class="font-bold" id="ldt" style="color:#94a3b8">none yet</span></div>
        <div class="relative h-7 rounded-lg bg-white/5">
          <div id="ld" class="h-full rounded-lg" style="width:0;background:#34d399;transition:width 1.2s cubic-bezier(.3,.8,.3,1),background .4s"></div>
          <div id="capline" class="absolute rv" style="left:30%;top:-8px;bottom:-8px;border-left:3px dashed #e2e8f0">
            <div class="absolute whitespace-nowrap text-[11.5px] font-bold text-slate-200" style="left:8px;top:-14px">what they can handle while warming up</div>
          </div>
        </div>
      </div>
    </div>

    <div id="again" style="position:absolute;left:760px;top:196px;opacity:0;transform:rotate(-8deg) scale(1.5);transition:all .35s cubic-bezier(.2,1.4,.4,1);
      padding:6px 20px;border:4px solid #f43f5e;border-radius:12px;color:#f43f5e;font-weight:900;font-size:36px;letter-spacing:.05em;background:rgba(20,6,12,.88);pointer-events:none">DOWN AGAIN!</div>

    <!-- lesson -->
    <div id="lesson" class="rv card p-4" style="position:absolute;left:48px;top:462px;width:1184px;border-color:rgba(52,211,153,.55)">
      <div class="flex items-center gap-6">
        <div style="width:330px">
          <div class="text-[23px] font-black leading-tight">Back online <span style="color:var(--restore)">≠</span> ready for full traffic</div>
          <div class="text-[13px] text-slate-400 mt-1.5">🏪 Like a shop reopening after a power cut: everyone who was waiting rushes in at once.</div>
        </div>
        <div class="flex-1 grid grid-cols-3 gap-3">
          ${[['🧊', 'Memory is empty', 'Saved data (cache) must fill up again'],
             ['🔌', 'Connections aren’t ready', 'Links to the database start from zero'],
             ['🏃', 'Everyone rushes in', 'Waiting orders + retries arrive together']]
            .map(([i, t, d]) => `<div class="p-3 rounded-xl" style="background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)">
              <div class="text-2xl leading-none">${i}</div><div class="font-bold text-[14px] mt-1.5">${t}</div><div class="text-[12px] text-slate-400">${d}</div></div>`).join('')}
        </div>
      </div>
    </div>
  `,
  init(el, S) {
    $('#srvs', el).innerHTML = [1, 2, 3, 4].map(i =>
      `<div class="bs" id="b${i}"><div class="e"></div><div class="n">Server ${i}</div><div class="s"></div></div>`).join('');
    const ST = {
      down: ['#475569', '💤', 'Down'],
      boot: ['#f59e0b', '⏳', 'Starting…'],
      cold: ['#7dd3fc', '🥶', 'Online · warming up'],
      hot:  ['#fb923c', '🔥', 'Overloaded'],
      dead: ['#f43f5e', '💥', 'Down again'],
    };
    S.set = (i, k) => {
      const b = $('#b' + i, el), [c, e, s] = ST[k];
      b.className = 'bs ' + k; b.style.setProperty('--c', c);
      $('.e', b).textContent = e; $('.s', b).textContent = s;
      b.style.opacity = k === 'down' ? .55 : 1;
    };
    [1, 2, 3, 4].forEach(i => S.set(i, 'down'));
    $('#q', el).innerHTML = Array.from({ length: 72 }, () =>
      '<i style="aspect-ratio:1;border-radius:4px;background:#1e293b;transition:background .3s"></i>').join('');
  },
  steps: [
    {
      cap: 'While we’re down, customers don’t stop. They keep trying, so <b>orders pile up</b>.',
      run(el, S) {
        $$('#q i', el).forEach((d, i) => S.after(i * 28, () => d.style.background = '#fbbf24'));
        S.count($('#qn', el), 2400, { dur: 2000 });
      },
    },
    {
      cap: 'Engineers restart the servers. They’re <b>back online</b>, but still <b>warming up</b>.',
      run(el, S) {
        [1, 2, 3, 4].forEach((i, k) => S.after(k * 200, () => S.set(i, 'boot')));
        S.after(1400, () => [1, 2, 3, 4].forEach(i => S.set(i, 'cold')));
        S.after(1500, () => S.reveal('#capline'));
      },
    },
    {
      cap: 'We switch traffic on: <b>everyone rushes in at once</b>. It’s 3× more than the servers can handle.',
      run(el, S) {
        $('#sw', el).style.background = '#f43f5e'; $('#swk', el).style.left = '42px';
        $('#swt', el).textContent = 'ON · 100%'; $('#swt', el).style.color = '#fb7185';
        $('#arrow', el).style.color = '#f43f5e';
        // waiting orders fly to the servers
        const dots = $$('#q i', el);
        dots.forEach((d, i) => S.after(i * 14, () => {
          d.style.background = '#1e293b';
          if (i % 2 === 0) S.flow(S.pt(d), S.pt('#b' + (1 + i % 4)), { color: '#fbbf24', dur: 650 });
        }));
        S.count($('#qn', el), 0, { from: 2400, dur: 1100 });
        S.after(150, () => { $('#ld', el).style.width = '100%'; $('#ld', el).style.background = '#f43f5e'; });
        S.after(500, () => { $('#ldt', el).textContent = '3× too much'; $('#ldt', el).style.color = '#fb7185'; });
        S.after(700, () => [1, 2, 3, 4].forEach(i => S.set(i, 'hot')));
        S.after(1700, () => {
          [1, 2, 3, 4].forEach(i => S.set(i, 'dead'));
          const a = $('#again', el); a.style.opacity = 1; a.style.transform = 'rotate(-8deg) scale(1)';
        });
      },
    },
    {
      cap: 'The lesson: <b>back online doesn’t mean ready for full traffic</b>.',
      run(el, S) { S.reveal('#lesson'); $('#lesson', el).classList.add('pop'); },
    },
  ],
});
