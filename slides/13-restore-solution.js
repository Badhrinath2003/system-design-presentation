/* Slide 13 · Progressive restoration — The pattern: a dial, not a switch */
SLIDES.push({
  topic: 'restore',
  name: 'Same restart. This time, turn the dial slowly.',
  intro: 'Same 4 servers, same <b>2,400 waiting requests</b>. This time we use a <b>dial</b>, not an on/off switch.',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · The pattern', 'Same restart. This time, <em>turn the dial slowly.</em>')}

    <!-- waiting orders -->
    <div class="card p-4" style="position:absolute;left:48px;top:140px;width:330px;height:300px">
      <div class="label">⏳ Requests waiting</div>
      <div class="text-[44px] leading-none font-black mono text-amber-300 mt-1" id="qn">2,400</div>
      <div class="text-[12.5px] text-slate-400 mt-1">Let in a little at a time</div>
      <div id="q" class="grid mt-3" style="grid-template-columns:repeat(12,1fr);gap:5px"></div>
    </div>

    <!-- dial -->
    <div style="position:absolute;left:392px;top:140px;width:140px;text-align:center">
      <div class="label">Traffic dial</div>
      <svg viewBox="0 0 120 120" style="width:124px;height:124px;margin:6px auto 0;display:block">
        <circle cx="60" cy="60" r="48" fill="none" stroke="#1e293b" stroke-width="12"/>
        <circle id="dial" cx="60" cy="60" r="48" fill="none" stroke="#34d399" stroke-width="12" stroke-linecap="round"
          stroke-dasharray="0 302" transform="rotate(-90 60 60)" style="transition:stroke-dasharray 1s ease,stroke .3s"/>
        <text x="60" y="68" text-anchor="middle" font-size="26" font-weight="900" fill="#e2e8f0" id="dialT">0%</text>
      </svg>
      <div class="mt-3 text-[12px] font-bold text-slate-400">Health check</div>
      <div class="mt-1.5 flex justify-center gap-2"><span class="lamp" id="lR"></span><span class="lamp" id="lY"></span><span class="lamp" id="lG"></span></div>
      <div class="mt-1.5 text-[13px] font-extrabold" id="lt" style="color:#64748b">waiting</div>
    </div>

    <!-- servers + load -->
    <div style="position:absolute;left:556px;top:140px;width:676px">
      <div class="label mb-2">App servers</div>
      <div class="flex gap-4" id="srvs">${H.bigServers()}</div>
      <div class="mt-7">
        <div class="flex justify-between text-[13px] mb-2"><span class="text-slate-300 font-semibold">Traffic hitting the servers</span><span class="font-bold" id="ldt" style="color:#94a3b8">none yet</span></div>
        <div class="relative h-7 rounded-lg bg-white/5">
          <div id="ld" class="h-full rounded-lg" style="width:0;background:#34d399;transition:width 1s cubic-bezier(.3,.8,.3,1),background .4s"></div>
          <div id="capline" class="absolute" style="left:var(--cap,30%);top:-8px;bottom:-8px;border-left:3px dashed #e2e8f0;transition:left 1.2s ease">
            <div id="caplbl" class="absolute whitespace-nowrap text-[11.5px] font-bold text-slate-200" style="left:8px;top:-14px">what they can handle now</div>
          </div>
        </div>
      </div>
    </div>

    <div id="done" class="stamp" style="--c:#34d399;left:770px;top:196px">BACK TO NORMAL ✓</div>

    <div id="limit" class="rv text-[13.5px] text-slate-300" style="position:absolute;left:48px;top:578px;width:1184px">
      ⚠️ One limit: a dial doesn’t add servers. If we don’t have enough servers, going slowly won’t fix it.
    </div>

    <!-- step log -->
    <div class="card p-4" style="position:absolute;left:48px;top:462px;width:1184px">
      <div class="flex items-center gap-3" id="steps"></div>
    </div>
  `,
  plan: [
    ['10%', 10, 'green'], ['25%', 25, 'green'], ['50%', 50, 'yellow'], ['wait', 50, 'green'], ['100%', 100, 'green'],
  ],
  init(el, S) {
    [1, 2, 3, 4].forEach(i => H.setBig(el, i, 'cold'));
    const dots = Array.from({ length: 72 }, () => '<i style="aspect-ratio:1;border-radius:4px;background:#fbbf24;transition:background .3s"></i>').join('');
    $('#q', el).innerHTML = dots;
    $('#steps', el).innerHTML = ['Start small', 'Turn up', 'Too busy? Pause', 'Finish'].map((t, k) =>
      `<div class="flex-1 text-center px-2 py-2.5 rounded-xl sp" id="sp${k}" style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);transition:all .4s">
        <div class="text-[11px] font-bold text-slate-500">STEP ${k + 1}</div><div class="text-[15px] font-bold text-slate-400 mt-0.5">${t}</div></div>`
      + (k < 3 ? '<div class="text-slate-600 text-xl">→</div>' : '')).join('');
    S.pct = 0; S.capPct = 30;
    S.capAt = c => {
      $('#capline', el).style.setProperty('--cap', Math.min(c, 99.5) + '%');
      const l = $('#caplbl', el); l.style.opacity = c >= 100 ? 0 : 1; if (c > 70) { l.style.left = 'auto'; l.style.right = '8px'; } else { l.style.right = 'auto'; l.style.left = '8px'; }
    };
    S.lamp = c => {
      const L = { red: ['lR', '#f43f5e', 'stop'], yellow: ['lY', '#f59e0b', 'pause'], green: ['lG', '#22c55e', 'healthy'] };
      ['lR', 'lY', 'lG'].forEach(id => $('#' + id, el).style.setProperty('--l', '#334155'));
      const [id, col, t] = L[c]; $('#' + id, el).style.setProperty('--l', col);
      $('#lt', el).textContent = t; $('#lt', el).style.color = col;
    };
    S.hl = k => $$('.sp', el).forEach((s, i) => {
      const on = i === k, past = i < k;
      s.style.borderColor = on ? '#34d399' : past ? 'rgba(52,211,153,.35)' : 'rgba(255,255,255,.07)';
      s.style.background = on ? 'rgba(52,211,153,.14)' : 'rgba(255,255,255,.03)';
      $('div:last-child', s).style.color = on ? '#e2e8f0' : past ? '#6ee7b7' : '#94a3b8';
    });
    S.dial = (p, cap, state, label) => {
      S.pct = p;
      $('#dial', el).setAttribute('stroke-dasharray', `${p * 3.02} 302`);
      $('#dial', el).setAttribute('stroke', state === 'yellow' ? '#f59e0b' : '#34d399');
      $('#dialT', el).textContent = p + '%';
      S.capAt(cap);
      $('#ld', el).style.width = p + '%';
      $('#ld', el).style.background = state === 'yellow' ? '#f59e0b' : '#34d399';
      $('#ldt', el).textContent = label; $('#ldt', el).style.color = state === 'yellow' ? '#fbbf24' : '#6ee7b7';
      // empty the matching share of the waiting queue
      const q = $$('#q i', el), left = Math.round(72 * (1 - p / 100));
      q.forEach((d, i) => d.style.background = i < left ? '#fbbf24' : '#1e293b');
      $('#qn', el).textContent = Math.round(2400 * (1 - p / 100)).toLocaleString();
      // a small trickle of requests that matches the dial
      const n = Math.max(1, Math.round(p / 12));
      for (let k = 0; k < n; k++) S.after(k * 90, () => S.flow(S.pt('#dialT'), S.pt('#b' + (1 + k % 4)), { color: state === 'yellow' ? '#f59e0b' : '#34d399', dur: 600 }));
    };
  },
  steps: [
    {
      cap: 'Send just <b>10%</b> of the traffic. Green light, so <b>turn it up</b> to 25%. The servers warm up as they work.',
      run(el, S) {
        S.hl(0); S.dial(10, 30, 'green', 'easy'); S.lamp('green'); [1, 2, 3, 4].forEach(i => H.setBig(el, i, 'warm'));
        S.after(S.fast ? 0 : 1300, () => { S.hl(1); S.dial(25, 55, 'green', 'fine'); });
      },
    },
    {
      cap: 'At 50%, they <b>get busy</b>. Yellow light, so we <b>pause</b>. They calm down, and it’s green again.',
      run(el, S) {
        S.hl(2); S.dial(50, 55, 'yellow', 'busy, so pause'); S.lamp('yellow');
        [2, 3].forEach(i => H.setBig(el, i, 'busy'));
        S.after(S.fast ? 0 : 1800, () => {
          S.capAt(100); [1, 2, 3, 4].forEach(i => H.setBig(el, i, 'warm')); S.lamp('green');
          $('#ld', el).style.background = '#34d399'; $('#dial', el).setAttribute('stroke', '#34d399');
          $('#ldt', el).textContent = 'settled'; $('#ldt', el).style.color = '#6ee7b7';
        });
      },
    },
    {
      cap: 'Then <b>100%</b>. Everything waiting gets done, with <b>no second crash</b>.',
      run(el, S) {
        S.hl(3); S.dial(100, 100, 'green', 'all traffic · healthy'); S.lamp('green');
        S.after(S.fast ? 0 : 900, () => { [1, 2, 3, 4].forEach(i => H.setBig(el, i, 'ok')); $('#done', el).classList.add('on'); S.reveal('#limit'); });
      },
    },
  ],
});
