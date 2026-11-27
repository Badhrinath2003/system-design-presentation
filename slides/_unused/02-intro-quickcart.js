/* Slide 2 · Opening — Meet QuickCart: one system, three bad days */
SLIDES.push({
  topic: 'intro',
  name: 'Meet QuickCart: one system, three bad days',
  intro: 'One fictional system for the whole talk. Press → to see how a healthy order flows.',
  html: `
    ${H.head('The story', 'Our running example', 'Meet <em>QuickCart</em>: one system, three bad days')}

    <!-- architecture -->
    <div class="card" style="position:absolute;left:48px;top:128px;width:620px;height:432px">
      <svg width="620" height="432" style="position:absolute;inset:0;pointer-events:none">
        <path d="M150 216 H222" stroke="#334155" stroke-width="2"/>
        <path d="M382 216 C 430 216, 430 84, 470 84" stroke="#334155" stroke-width="2" fill="none"/>
        <path d="M382 216 H470" stroke="#334155" stroke-width="2"/>
        <path d="M382 216 C 430 216, 430 350, 470 350" stroke="#334155" stroke-width="2" fill="none"/>
      </svg>
      <div class="svc ok" id="cust" style="left:22px;top:170px;width:128px"><div class="ico">👥</div><div class="nm">Customers</div><div class="st">place orders</div></div>
      <div class="svc ok" id="ord" style="left:222px;top:162px;width:160px"><div class="ico">🛒</div><div class="nm">Order Service</div><div class="st">handles orders</div>
        <div id="b1" class="badge rv" style="--c:var(--canary)">① bad release</div></div>
      <div class="svc ok" id="pay" style="left:470px;top:34px;width:132px"><div class="ico">💳</div><div class="nm">Payment</div><div class="st">payments</div>
        <div id="b2" class="badge rv" style="--c:var(--breaker)">② times out</div></div>
      <div class="svc ok" id="inv" style="left:470px;top:170px;width:132px"><div class="ico">📦</div><div class="nm">Inventory</div><div class="st">checks stock</div></div>
      <div class="svc ok" id="noti" style="left:470px;top:306px;width:132px"><div class="ico">✉️</div><div class="nm">Notification</div><div class="st">sends emails</div></div>
      <div id="b3" class="badge rv" style="--c:var(--restore);position:absolute;left:22px;top:300px;bottom:auto;transform:none">③ outage → restart</div>
      <div class="absolute left-5 bottom-4 text-[12px] text-slate-400">Order flow: <span class="mono text-slate-300" id="flowtxt">idle</span></div>
    </div>

    <!-- problem → pattern table -->
    <div style="position:absolute;left:692px;top:128px;width:540px">
      <div class="label mb-2">Three events, three questions</div>
      <div class="space-y-2.5">
        ${[['var(--canary)', '①', 'A new release introduces a bug.', 'How do we stop one change from hitting <b>everyone</b>?', 'Canary changes', 'Limit the blast radius of a change'],
           ['var(--breaker)', '②', 'Payment Service starts timing out.', 'How do we keep Order Service <b>healthy</b>?', 'Circuit breaker', 'Contain cascading failures'],
           ['var(--restore)', '③', 'Infrastructure recovers after an outage.', 'How do we avoid <b>overwhelming</b> it again?', 'Progressive restoration', 'Recover safely']]
          .map(([c, n, ev, q, p, why], k) => `
          <div class="q rv card p-3.5" id="q${k}" style="border-left:3px solid ${c}">
            <div class="flex items-start gap-3">
              <div class="text-[22px] font-black leading-none" style="color:${c}">${n}</div>
              <div class="flex-1">
                <div class="font-bold text-[14.5px]">${ev}</div>
                <div class="text-[13px] text-slate-300 mt-0.5">${q}</div>
                <div class="ans mt-2 flex items-center gap-2 text-[12.5px]" style="opacity:0;transition:opacity .5s">
                  <span class="text-slate-500">→</span>
                  <span class="px-2 py-0.5 rounded-md font-extrabold" style="background:color-mix(in srgb,${c} 18%,transparent);color:${c};border:1px solid color-mix(in srgb,${c} 45%,transparent)">${p}</span>
                  <span class="text-slate-400">${why}</span>
                </div>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>
  `,
  init(el, S) {
    if (!$('#badgecss')) {
      const st = document.createElement('style'); st.id = 'badgecss';
      st.textContent = `.badge{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);white-space:nowrap;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:7px;
        background:color-mix(in srgb,var(--c) 20%,#0b1222);color:var(--c);border:1px solid var(--c);box-shadow:0 0 14px color-mix(in srgb,var(--c) 40%,transparent)}
        .badge.rv{transform:translateX(-50%) translateY(6px)}.badge.rv.on{transform:translateX(-50%)}`;
      document.head.appendChild(st);
    }
    S.flowOn = false;
    S.every(900, () => {
      if (!S.flowOn || S.fast || document.hidden) return;
      const o = S.pt('#ord');
      S.flow(S.pt('#cust'), o, { color: '#7dd3fc', dur: 500, onEnd: () => ['#pay', '#inv', '#noti'].forEach((t, k) =>
        S.after(k * 120, () => S.flow(o, S.pt(t), { color: '#4ade80', dur: 520 }))) });
    });
  },
  steps: [
    {
      cap: 'Customers place orders. <b>Order Service</b> coordinates Payment, Inventory and Notification. Everything is green.',
      run(el, S) { S.flowOn = true; $('#flowtxt', el).textContent = 'order → pay · stock · email ✓'; },
    },
    {
      cap: '<b>Bad day ①:</b> a new release of Order Service ships with a hidden bug. That’s a job for canary changes.',
      run(el, S) { S.reveal('#b1, #q0'); S.after(500, () => $('#q0 .ans', el).style.opacity = 1); },
    },
    {
      cap: '<b>Bad day ②:</b> Payment starts timing out, and Order Service risks going down with it. That’s a job for a circuit breaker.',
      run(el, S) { S.reveal('#b2, #q1'); S.after(500, () => $('#q1 .ans', el).style.opacity = 1); },
    },
    {
      cap: '<b>Bad day ③:</b> after an outage, restarted servers get flooded and fail again. That’s a job for progressive restoration.',
      run(el, S) { S.reveal('#b3, #q2'); S.after(500, () => $('#q2 .ans', el).style.opacity = 1); },
    },
  ],
});
