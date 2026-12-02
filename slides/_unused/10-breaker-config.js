/* Slide 10 · Circuit breaker — Every config detail, explained in plain words */
SLIDES.push({
  topic: 'breaker',
  name: 'What each setting means',
  intro: 'This is the <b>real Resilience4j config</b> we use in our app. Let’s go through every setting.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · The config', 'What each <em>setting</em> means')}

    <div style="position:absolute;left:48px;top:128px;width:1184px">
      <div class="grid gap-2" style="grid-template-columns:repeat(2,1fr)" id="cfgs"></div>
    </div>
    <div class="note" style="position:absolute;left:48px;top:572px">Config from our app (instance <span class="mono">solrLotDetailsLookUp</span>). Meaning shown in plain words.</div>
  `,
  groups: [
    ['📏', 'How we count', '#38bdf8', [
      ['slidingWindowType', 'COUNT_BASED', 'We count a number of calls. The other choice is TIME_BASED, which counts seconds.'],
      ['slidingWindowSize', '10', 'We only look at the last 10 calls.'],
      ['minimumNumberOfCalls', '5', 'Wait for at least 5 calls first. So one early failure doesn’t trip it.'],
    ]],
    ['🚪', 'When it opens', '#f43f5e', [
      ['failureRateThreshold', '50', 'If 50% or more of those calls fail, the breaker goes from CLOSED to OPEN.'],
      ['waitDurationInOpenState', '5s', 'It stays OPEN for 5 seconds before it may test again.'],
      ['automaticTransitionFromOpenToHalfOpenEnabled', 'true', 'After 5 seconds it moves to HALF_OPEN by itself. If false, it waits for the next call.'],
    ]],
    ['🧪', 'When it tests', '#f59e0b', [
      ['permittedNumberOfCallsInHalfOpenState', '3', 'In HALF_OPEN we allow 3 test calls. Mostly OK means back to CLOSED. Otherwise back to OPEN.'],
    ]],
    ['📊', 'Watching it', '#a78bfa', [
      ['eventConsumerBufferSize', '10', 'Keeps the last 10 breaker events in memory. We can see them at /actuator/circuitbreakerevents.'],
      ['registerHealthIndicator', 'true', 'Shows the breaker state in the app health check.'],
    ]],
  ],
  init(el, S) {
    $('#cfgs', el).innerHTML = SL10.groups.map(([i, t, c, rows], g) => `
      <div class="cg rv card p-3" id="cg${g}" style="border-top:3px solid ${c};${g === 0 || g === 1 ? '' : ''}">
        <div class="flex items-center gap-2 mb-2"><span class="text-lg">${i}</span><span class="font-black text-[15px]" style="color:${c}">${t}</span></div>
        ${rows.map(([k, v, d]) => `
          <div class="mb-2 last:mb-0">
            <div class="flex items-baseline justify-between gap-2"><span class="mono text-[11.5px] text-slate-300 break-all">${k}</span><span class="mono font-black text-[13px] flex-none" style="color:${c}">${v}</span></div>
            <div class="text-[12.5px] text-slate-400 leading-snug">${d}</div>
          </div>`).join('')}
      </div>`).join('');
  },
  steps: [
    { cap: '<b>How we count:</b> a window of the <b>last 10 calls</b>, and we wait for at least <b>5 calls</b> before judging.', run(el, S) { S.reveal('#cg0'); } },
    { cap: '<b>When it opens:</b> <b>50% or more</b> of those calls fail. It stays open for <b>5 seconds</b>, then tests by itself.', run(el, S) { S.reveal('#cg1'); } },
    { cap: '<b>When it tests:</b> in HALF_OPEN it allows <b>3 test calls</b>. Mostly OK means closed again. Otherwise open again.', run(el, S) { S.reveal('#cg2'); } },
    { cap: '<b>Watching it:</b> we keep the last 10 events, and show the breaker state in the health check.', run(el, S) { S.reveal('#cg3'); } },
  ],
});
const SL10 = SLIDES[SLIDES.length - 1];
