/* Slide 9 · Circuit breaker — What the customer sees: plan a backup answer */
SLIDES.push({
  topic: 'breaker',
  name: 'When the breaker is open, what does the customer see?',
  intro: 'The breaker stops the calls. But the customer is still waiting for <b>an answer</b>.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The backup plan', 'When the breaker is open, <em>what does the customer see?</em>')}

    <!-- left: phone mockups, without vs with fallback -->
    <div style="position:absolute;left:48px;top:132px;width:560px;height:428px" class="flex gap-6 justify-center">
      ${[['A', 'Without a backup plan', '#f43f5e'], ['B', 'With a backup plan', '#38bdf8']].map(([id, t, c]) => `
      <div class="flex flex-col items-center" style="width:250px">
        <div class="label mb-2" style="color:${c}">${t}</div>
        <div class="phone" id="ph${id}" style="--c:${c}">
          <div class="notch"></div>
          <div class="px-4 pt-6">
            <div class="flex items-center gap-2"><span class="text-lg">🛒</span><span class="font-extrabold text-[15px] text-slate-100">QuickCart</span></div>
            <div class="mt-3 p-3 rounded-xl bg-white/5 border border-white/10">
              <div class="text-[12px] text-slate-400">Your order</div>
              <div class="font-bold text-[14px] text-slate-100">Running shoes · $59</div>
            </div>
            <div class="mt-3 py-2 rounded-xl text-center font-bold text-[13px]" style="background:#334155;color:#cbd5e1">Place order</div>
            <div class="screen mt-4" id="sc${id}"></div>
          </div>
        </div>
        <div class="mt-3 text-[13px] font-bold text-center" id="vd${id}" style="color:${c};opacity:0;transition:opacity .4s">&nbsp;</div>
      </div>`).join('')}
    </div>

    <!-- right: backup answer examples -->
    <div style="position:absolute;left:640px;top:132px;width:592px">
      <div class="label mb-2">A backup answer for each service</div>
      <div class="space-y-2.5">
        ${[['💳', 'Payment is down', '“Order received, we’ll confirm payment soon”'],
           ['📚', 'Product list is down', 'Show the last saved list'],
           ['✨', 'Suggestions are down', 'Show popular items instead'],
           ['✉️', 'Email is down', 'Send the email later']]
          .map(([i, s, f]) => `
          <div class="fb rv card px-4 py-3 flex items-center gap-4">
            <span class="text-2xl w-8 text-center">${i}</span>
            <div class="flex-1"><div class="text-[12px] text-slate-400">${s}</div><div class="text-[15px] font-semibold">${f}</div></div>
          </div>`).join('')}
      </div>
      <div id="rule" class="rv card p-4 mt-4" style="border-color:rgba(245,158,11,.5);background:rgba(245,158,11,.06)">
        <div class="flex items-center gap-3">
          <span class="text-2xl">⚠️</span>
          <div class="text-[14.5px]"><b>The business decides</b> what’s OK. For example, we never ship an order that was <b>never paid for</b>.</div>
        </div>
      </div>
    </div>
  `,
  init(el, S) {
    if (!$('#phonecss')) {
      const st = document.createElement('style'); st.id = 'phonecss';
      st.textContent = `
        .phone{position:relative;width:230px;height:380px;border-radius:30px;background:#0b1222;border:2px solid #26314f;box-shadow:0 20px 40px rgba(0,0,0,.4);transition:border-color .4s,box-shadow .4s;overflow:hidden}
        .phone.lit{border-color:var(--c);box-shadow:0 0 0 1px var(--c),0 0 34px color-mix(in srgb,var(--c) 35%,transparent)}
        .phone .notch{position:absolute;left:50%;top:8px;width:70px;height:16px;border-radius:9px;background:#1e293b;transform:translateX(-50%)}
        .screen{min-height:120px;text-align:center}
        .spin{width:34px;height:34px;margin:6px auto 0;border-radius:50%;border:4px solid #334155;border-top-color:#94a3b8;animation:spin 1s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}`;
      document.head.appendChild(st);
    }
  },
  steps: [
    {
      cap: 'Payment is down, and the breaker is open. A customer taps <b>Place order</b>.',
      run(el, S) {
        ['A', 'B'].forEach(id => {
          $('#sc' + id, el).innerHTML = '<div class="spin"></div><div class="text-[12px] text-slate-400 mt-2">Processing…</div>';
        });
      },
    },
    {
      cap: 'With no backup plan, the customer just gets an <b>error</b>. They leave, and we lose the sale.',
      run(el, S) {
        S.after(S.fast ? 0 : 500, () => {
          $('#scA', el).innerHTML = `<div class="pop"><div class="text-4xl">❌</div>
            <div class="font-bold text-[14px] text-rose-300 mt-1">Something went wrong</div>
            <div class="text-[11.5px] text-slate-400">Please try again later</div></div>`;
          $('#phA', el).classList.add('lit');
          const v = $('#vdA', el); v.textContent = '😞 Customer leaves'; v.style.opacity = 1;
        });
      },
    },
    {
      cap: 'With a backup plan, the customer gets a <b>friendly, useful answer</b> right away. The order is saved, and payment is checked when it’s back.',
      run(el, S) {
        S.after(S.fast ? 0 : 500, () => {
          $('#scB', el).innerHTML = `<div class="pop"><div class="text-4xl">✅</div>
            <div class="font-bold text-[14px] text-sky-300 mt-1">Order received!</div>
            <div class="text-[11.5px] text-slate-400">We’ll confirm your payment shortly</div></div>`;
          $('#phB', el).classList.add('lit');
          const v = $('#vdB', el); v.textContent = '🙂 Customer stays'; v.style.opacity = 1;
        });
      },
    },
    {
      cap: 'Every service needs its own backup answer, <b>planned in advance</b>.',
      run(el, S) { $$('.fb', el).forEach((f, i) => S.after(i * 150, () => f.classList.add('on'))); },
    },
    {
      cap: 'But the <b>business decides</b> what’s acceptable. We never skip the payment check.',
      run(el, S) { S.reveal('#rule'); $('#rule', el).classList.add('pop'); },
    },
  ],
});
