/* Slide 6 · Circuit breaker — Intro: what is it (no clicks) */
SLIDES.push({
  topic: 'breaker',
  name: 'What is a circuit breaker?',
  intro: 'Topic two: the <b>circuit breaker</b>. Like the switch box in your house.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · What is it?', 'What is a <em>circuit breaker</em>?')}

    <div class="card p-6" style="position:absolute;left:48px;top:150px;width:1184px;height:230px">
      <div class="flex items-center gap-10 h-full">
        <div class="flex items-center gap-6">
          <div class="cb closed" id="cbA" style="transform:scale(1.15)"><div class="cbsw"><b></b></div><div class="cbl" id="cbAl">CLOSED</div></div>
        </div>
        <div class="flex-1 text-[22px] leading-snug">
          Like the <b style="color:var(--breaker)">switch box in your house</b>.<br/>
          When something keeps going wrong, it <b>cuts the connection</b>, so the problem doesn’t spread.
        </div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-4" style="position:absolute;left:48px;top:408px;width:1184px">
      ${[['👀', 'It watches', 'every call to a service'], ['✂️', 'It cuts', 'when the service keeps failing'], ['🩹', 'It lets it recover', 'and tests again later']]
        .map(([i, t, d]) => `<div class="card p-4 flex items-center gap-4"><span class="text-3xl">${i}</span><div><div class="font-black text-[17px]">${t}</div><div class="text-[13.5px] text-slate-400">${d}</div></div></div>`).join('')}
    </div>
  `,
  init(el, S) {
    let open = false;
    S.every(1700, () => {
      open = !open;
      const b = $('#cbA', el), l = $('#cbAl', el);
      if (!b) return;
      b.className = 'cb ' + (open ? 'open' : 'closed'); l.textContent = open ? 'OPEN' : 'CLOSED';
    });
  },
  steps: [],
});
