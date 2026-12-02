/* Slide 15 · Progressive restoration — How the automatic dial works, and the tools */
SLIDES.push({
  topic: 'restore',
  name: 'How does the automatic way work?',
  intro: 'The automatic way is a <b>loop</b>: watch the numbers, check the rule, change the weight, repeat.',
  html: `
    ${H.head('Progressive traffic restoration', 'Topic 3 · Automatic', 'How does the <em>automatic way</em> work?')}

    <!-- loop -->
    <div class="flex items-stretch gap-3" style="position:absolute;left:48px;top:140px;width:1184px">
      ${[['📊', 'Watch', 'errors, speed, CPU, health checks'], ['🧠', 'Check the rule', 'healthy for 5 minutes?'], ['🎚️', 'Change the weight', 'a bit more traffic'], ['🖥️', 'App servers', 'take more traffic']]
        .map(([i, t, d], k) => `${k ? '<div class="self-center text-2xl" style="color:#34d399">➜</div>' : ''}
        <div class="lp flex-1 card p-4 text-center" id="lp${k}" style="transition:all .4s">
          <div class="text-3xl">${i}</div><div class="font-black text-[16px] mt-1.5">${t}</div><div class="text-[12.5px] text-slate-400 mt-0.5">${d}</div></div>`).join('')}
    </div>
    <div style="position:absolute;left:150px;top:278px;width:980px">
      <svg width="980" height="34"><path d="M960 2 V18 H20 V6" stroke="#34d399" stroke-width="2.5" stroke-dasharray="6 6" fill="none"/><path d="M14 12 L20 2 L26 12" stroke="#34d399" stroke-width="2.5" fill="none"/>
        <text x="490" y="32" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6ee7b7">repeat every step: 10% → 25% → 50% → 100%</text></svg>
    </div>

    <!-- rule -->
    <div id="rule" class="rv card p-4" style="position:absolute;left:48px;top:330px;width:580px;border-color:rgba(52,211,153,.5)">
      <div class="label mb-2" style="color:var(--restore)">Example rule</div>
      <div class="text-[15px] leading-relaxed">
        If <b>errors &lt; 1%</b>, <b>speed &lt; 500 ms</b> and <b>CPU &lt; 70%</b>,<br/>
        and it stays like that for <b>5 minutes</b>, then go to the next stage.<br/>
        If things get worse: <b style="color:#fbbf24">pause</b> or <b style="color:#fb7185">turn it down</b>.
      </div>
      <div class="text-[11.5px] text-slate-500 mt-2">Example numbers only. Each team picks its own.</div>
    </div>

    <!-- tools -->
    <div id="tools" class="rv card p-4" style="position:absolute;left:652px;top:330px;width:580px">
      <div class="label mb-2">Tools that can do each part</div>
      <div class="flex flex-col gap-2 text-[13.5px]">
        ${[['📊', 'Watch', 'Prometheus, Grafana, Datadog, New Relic'], ['🧠', 'Decide', 'Argo Rollouts, Flagger, or our own script'],
           ['🎚️', 'Change the weight', 'AWS ALB, NGINX, Istio, Envoy'], ['🤖', 'Run it', 'Kubernetes, CI/CD pipelines']]
          .map(([i, t, d]) => `<div class="flex gap-3 items-start"><span class="text-lg">${i}</span><div><b>${t}:</b> <span class="text-slate-300">${d}</span></div></div>`).join('')}
      </div>
    </div>
    <div id="diff" class="rv text-[13.5px] text-slate-300" style="position:absolute;left:48px;top:560px;width:1184px">
      🆚 <b>Not the same as a canary.</b> A canary tests a <b>new change</b> on a few. This brings <b>the same app</b> back slowly after an outage.
    </div>
  `,
  init(el, S) {
    S.hi = k => $$('.lp', el).forEach((n, i) => { const on = i === k; n.style.borderColor = on ? '#34d399' : ''; n.style.boxShadow = on ? '0 0 26px rgba(52,211,153,.3)' : ''; n.style.transform = on ? 'translateY(-4px)' : ''; });
  },
  steps: [
    {
      cap: 'It’s a loop: <b>watch</b> the numbers, <b>check</b> the rule, <b>change</b> the weight, and repeat at every step.',
      run(el, S) { [0, 1, 2, 3].forEach(k => S.after(k * 500, () => S.hi(k))); },
    },
    {
      cap: 'Example rule: errors, speed and CPU all good for <b>5 minutes</b>? Go to the next stage. Worse? <b>Pause</b> or turn it down.',
      run(el, S) { S.hi(1); S.reveal('#rule'); },
    },
    {
      cap: 'Tools can do each part. And remember: a canary tests <b>new code</b>; this brings <b>the same app</b> back slowly.',
      run(el, S) { S.hi(-1); S.reveal('#tools, #diff'); },
    },
  ],
});
