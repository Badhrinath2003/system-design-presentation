/* Slide 19 · Closing — Three questions for your next design review + thank you */
SLIDES.push({
  topic: 'outro',
  name: 'Three questions for your next design review',
  intro: 'Something practical to take away. Press → for each question.',
  html: `
    ${H.head('Closing', 'Takeaway', 'Three questions for your next <em>design review</em>')}

    <div class="space-y-3" style="position:absolute;left:48px;top:136px;width:760px">
      ${[['var(--canary)', '🚀', 'If this change is bad, how many users find out before we do?', 'Canary', 'Representative traffic · canary-specific metrics · automatic pause & rollback'],
         ['var(--breaker)', '🔌', 'If this dependency slows to 20 seconds, what happens to the caller?', 'Circuit breaker', 'Timeouts · thresholds · explicit fallback · no retry storms'],
         ['var(--restore)', '🔧', 'When this comes back, who decides how much traffic it gets?', 'Progressive restoration', 'Readiness, not liveness · weighted ramp · gates that can reverse']]
        .map(([c, i, q, p, hint], k) => `
        <div class="dq rv card p-4 flex gap-4 items-start" id="dq${k}" style="border-left:3px solid ${c}">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-none" style="background:color-mix(in srgb,${c} 14%,transparent);border:1px solid color-mix(in srgb,${c} 45%,transparent)">${i}</div>
          <div class="flex-1">
            <div class="text-[19px] font-extrabold leading-snug">“${q}”</div>
            <div class="mt-1.5 flex items-center gap-2 text-[12px]">
              <span class="font-extrabold" style="color:${c}">${p}</span><span class="text-slate-500">·</span><span class="text-slate-400">${hint}</span>
            </div>
          </div>
        </div>`).join('')}
    </div>

    <!-- closing panel -->
    <div id="thx" class="rv card glow" style="position:absolute;left:836px;top:136px;width:396px;height:424px;padding:28px;overflow:hidden">
      <div id="orbit" style="position:absolute;right:-70px;top:-70px;width:260px;height:260px;border-radius:50%;border:1px dashed rgba(167,139,250,.35)"></div>
      <div id="orbit2" style="position:absolute;right:-30px;top:-30px;width:180px;height:180px;border-radius:50%;border:1px dashed rgba(167,139,250,.25)"></div>
      <div class="kicker"><span class="pill">Thank you</span></div>
      <div class="text-[40px] font-black leading-[1.05] mt-4">Questions?</div>
      <div class="text-[14px] text-slate-300 mt-3 leading-relaxed">Let’s discuss where these patterns apply in <b style="color:var(--story)">our</b> systems.</div>
      <div class="mt-7 space-y-2.5">
        ${[['var(--canary)', 'Change', 'Limit the blast radius'], ['var(--breaker)', 'Failure', 'Contain the spread'], ['var(--restore)', 'Recovery', 'Restore gradually']]
          .map(([c, a, b]) => `<div class="flex items-center gap-3"><span class="w-2.5 h-2.5 rounded-full" style="background:${c};box-shadow:0 0 10px ${c}"></span><span class="font-bold text-[14px] w-20">${a}</span><span class="text-[13px] text-slate-400">${b}</span></div>`).join('')}
      </div>
      <div class="absolute left-7 right-7 bottom-6 pt-4 text-[13px] text-slate-400" style="border-top:1px solid rgba(255,255,255,.08)">
        Failures are inevitable. <span class="font-bold" style="color:var(--story)">Their impact is a design choice.</span>
      </div>
    </div>
  `,
  init(el, S) {
    if (!S.fast) {
      $('#orbit', el).animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 40000, iterations: Infinity });
      $('#orbit2', el).animate([{ transform: 'rotate(360deg)' }, { transform: 'rotate(0)' }], { duration: 28000, iterations: Infinity });
    }
  },
  steps: [
    { cap: 'Before you approve a release plan, ask: <b>how many users find out before we do?</b>', run(el, S) { S.reveal('#dq0'); } },
    { cap: 'Before you add a dependency, ask: <b>what happens to the caller when it’s slow?</b>', run(el, S) { S.reveal('#dq1'); } },
    { cap: 'Before you write the runbook, ask: <b>who controls how traffic comes back?</b>', run(el, S) { S.reveal('#dq2'); } },
    { cap: 'Thank you! Happy to take questions.', run(el, S) { S.reveal('#thx'); $('#thx', el).classList.add('pop'); } },
  ],
});
