/* Slide 1 · Opening — Title: limit the blast radius */
SLIDES.push({
  topic: 'intro',
  name: 'When Systems Fail: 3 patterns that limit the blast radius',
  intro: 'Press → to begin.',
  html: `
    <div style="position:absolute;left:64px;top:96px;width:560px">
      <div class="kicker"><span class="pill">Cloud architecture</span>Resilience patterns</div>
      <h1 class="font-black tracking-tight leading-[1.02] mt-5" style="font-size:56px">When systems<br/><span style="color:#fb7185">fail</span>.</h1>
      <div class="text-[26px] font-bold leading-snug mt-4 text-slate-200">3 architecture patterns that limit<br/>the <span style="color:var(--story)">blast radius</span></div>

      <div class="mt-6 space-y-2" id="pats">
        ${[['var(--canary)', '01', 'Canary changes', 'Limit the blast radius of a change'],
           ['var(--breaker)', '02', 'Circuit breaker', 'Contain cascading failures'],
           ['var(--restore)', '03', 'Progressive traffic restoration', 'Recover without causing a second failure']]
          .map(([c, n, t, d]) => `
          <div class="pt rv flex items-center gap-4 px-4 py-2.5 rounded-xl" style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-left:3px solid ${c}">
            <div class="mono font-black text-[18px]" style="color:${c}">${n}</div>
            <div><div class="font-extrabold text-[16px]">${t}</div><div class="text-[12.5px] text-slate-400">${d}</div></div>
          </div>`).join('')}
      </div>
    </div>

    <!-- blast-radius visual -->
    <div id="blast" style="position:absolute;left:660px;top:112px;width:572px;height:440px">
      <div id="nodes"></div>
      <div id="ring0" class="ring" style="--c:#a78bfa"></div>
      <div id="ring1" class="ring" style="--c:var(--canary)"></div>
      <div id="ring2" class="ring" style="--c:var(--breaker)"></div>
      <div id="ring3" class="ring" style="--c:var(--restore)"></div>
      <div id="core"></div>
    </div>
    <div class="card px-4 py-2.5 flex items-center gap-4" style="position:absolute;left:870px;top:566px;width:360px">
      <div class="label">Affected</div>
      <div class="bar flex-1"><i id="affb" style="width:0;background:#f43f5e"></i></div>
      <div class="mono font-extrabold text-[18px] w-14 text-right" id="aff">0%</div>
    </div>

    <div id="tag" class="rv" style="position:absolute;left:64px;top:578px;width:780px">
      <div class="text-[19px] font-bold text-slate-300">Failures are inevitable. <span style="color:var(--story)">Their impact is a design choice.</span></div>
    </div>
  `,
  init(el, S) {
    if (!$('#ringcss')) {
      const st = document.createElement('style'); st.id = 'ringcss';
      st.textContent = `
        .bn{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:4px;background:#1f3a2e;border:1px solid rgba(52,211,153,.35);transition:background .35s,border-color .35s,box-shadow .35s}
        .bn.hit{background:#f43f5e;border-color:#fb7185;box-shadow:0 0 10px rgba(244,63,94,.6)}
        .bn.safe{background:rgba(52,211,153,.55);border-color:#34d399}
        .ring{position:absolute;left:286px;top:242px;width:0;height:0;border-radius:50%;border:2px solid var(--c);transform:translate(-50%,-50%);opacity:0;
              box-shadow:0 0 24px color-mix(in srgb,var(--c) 45%,transparent), inset 0 0 24px color-mix(in srgb,var(--c) 25%,transparent);
              transition:width 1.6s cubic-bezier(.3,.8,.3,1),height 1.6s cubic-bezier(.3,.8,.3,1),opacity .5s}
        #core{position:absolute;left:286px;top:242px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#f43f5e;
              box-shadow:0 0 0 6px rgba(244,63,94,.18),0 0 30px #f43f5e;opacity:0;transition:opacity .3s}
        #core.on{opacity:1;animation:corePulse 1.4s ease-in-out infinite}
        @keyframes corePulse{50%{box-shadow:0 0 0 14px rgba(244,63,94,.08),0 0 44px #f43f5e}}`;
      document.head.appendChild(st);
    }
    const cx = 286, cy = 242, nodes = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 13; c++) {
      const x = c * 44 + 22, y = r * 44 + 22, d = Math.hypot(x - cx, y - cy);
      if (d < 14) continue; // centre is the failing node
      nodes.push({ x, y, d });
    }
    $('#nodes', el).innerHTML = nodes.map((n, i) => `<i class="bn" id="bn${i}" style="left:${n.x}px;top:${n.y}px"></i>`).join('');
    S.nodes = nodes.map((n, i) => ({ ...n, el: $('#bn' + i, el) }));
    S.aff = pct => {
      $('#affb', el).style.width = pct + '%';
      $('#affb', el).style.background = pct > 30 ? '#f43f5e' : '#a78bfa';
      S.count($('#aff', el), pct, { from: parseInt($('#aff', el).textContent) || 0, fmt: v => Math.round(v) + '%', dur: 900 });
    };
    S.ring = (id, d, on = true) => { const r = $('#' + id, el); r.style.opacity = on ? 1 : 0; r.style.width = r.style.height = d + 'px'; };
  },
  steps: [
    {
      cap: 'Every production system eventually fails. Without guardrails, one failure <b>spreads to everything</b> around it.',
      run(el, S) {
        $('#core', el).classList.add('on');
        S.nodes.forEach(n => S.after(n.d * 4, () => n.el.className = 'bn hit'));
        S.after(300, () => S.aff(100));
      },
    },
    {
      cap: 'Good architecture doesn’t prevent every failure. It <b>limits the blast radius</b>.',
      run(el, S) {
        const R = 92;
        S.ring('ring0', 760);
        S.after(80, () => S.ring('ring0', R * 2));
        S.nodes.forEach(n => { if (n.d > R) S.after((380 - n.d) * 4, () => n.el.className = 'bn safe'); });
        const inside = S.nodes.filter(n => n.d <= R).length;
        S.after(500, () => S.aff(Math.round(inside / S.nodes.length * 100)));
      },
    },
    {
      cap: 'Today: three patterns, one for each moment in a system’s life. <b>Change, failure and recovery.</b>',
      run(el, S) {
        S.ring('ring0', 184, false);
        [['ring1', 150], ['ring2', 196], ['ring3', 242]].forEach(([id, d], k) => S.after(k * 350, () => { S.ring(id, 40); S.after(60, () => S.ring(id, d)); }));
        $$('.pt', el).forEach((p, k) => S.after(k * 350, () => p.classList.add('on')));
      },
    },
    { cap: 'Failures are inevitable. <b>Their impact is a design choice.</b>', run(el, S) { S.reveal('#tag'); } },
  ],
});
