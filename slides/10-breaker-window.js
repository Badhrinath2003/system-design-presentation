/* Slide 10 · Circuit breaker — The sliding window comes in two types */
SLIDES.push({
  topic: 'breaker',
  name: 'There are two types of window',
  intro: 'One setting, <b>slidingWindowType</b>, has two choices.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The window', 'There are <em>two types</em> of window')}

    <div class="mono text-[14px] text-slate-400" style="position:absolute;left:48px;top:150px">slidingWindowType</div>

    <div class="grid grid-cols-2 gap-8" style="position:absolute;left:48px;top:190px;width:1184px">
      ${[['COUNT_BASED', '#38bdf8', '1'], ['TIME_BASED', '#a78bfa', '2']].map(([t, c, k]) => `
      <div class="wt rv card flex items-center justify-center" id="wt${k}" style="height:230px;border-top:4px solid ${c};box-shadow:0 0 36px color-mix(in srgb,${c} 18%,transparent)">
        <div class="text-center">
          <div class="text-[15px] font-bold" style="color:${c}">Type ${k}</div>
          <div class="mono font-black mt-3" style="font-size:40px;color:${c}">${t}</div>
        </div>
      </div>`).join('')}
    </div>

    <div id="pick" class="rv text-[17px] text-slate-200" style="position:absolute;left:48px;top:460px;width:1184px">
      We use <b style="color:#38bdf8">count based</b> for <b>steady or low</b> traffic, and <b style="color:#a78bfa">time based</b> for <b>bursty or high</b> traffic.
    </div>
  `,
  steps: [
    {
      cap: 'The window has two types. The first one is <b>COUNT_BASED</b>.',
      run(el, S) { S.reveal('#wt1'); $('#wt1', el).classList.add('pop'); },
    },
    {
      cap: 'And the second one is <b>TIME_BASED</b>.',
      run(el, S) { S.reveal('#wt2'); $('#wt2', el).classList.add('pop'); },
    },
    {
      cap: 'We use <b>count based</b> for <b>steady or low</b> traffic, and <b>time based</b> for <b>bursty or high</b> traffic.',
      run(el, S) { S.reveal('#pick'); },
    },
  ],
});
