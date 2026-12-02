/* Slide 9 · Circuit breaker — How it's built in Spring Boot (Resilience4j) */
SLIDES.push({
  topic: 'breaker',
  name: 'How do we build this in Spring Boot?',
  intro: 'In Spring Boot, a common choice is <b>Resilience4j</b>. We don’t write the breaker ourselves.',
  html: `
    ${H.head('Circuit breaker', 'Topic 2 · How we build it', 'How do we build this in <em>Spring Boot</em>?')}

    <!-- flow -->
    <div class="card p-4" style="position:absolute;left:48px;top:140px;width:440px;height:420px">
      <div class="label mb-3">What happens on each call</div>
      <div class="flex flex-col items-center gap-2" id="flow">
        ${[['🔎', 'Search Service', 'calls fetchFromSolr()', '#94a3b8'], ['🔌', 'Circuit breaker', 'Resilience4j counts failures', '#38bdf8'],
           ['⚡', 'Solr', 'normal, fast path', '#22c55e'], ['🗄️', 'Database', 'backup: fallbackToDatabase()', '#fbbf24']]
          .map(([i, t, d, c], k) => `${k ? '<div class="text-slate-500 text-lg leading-none">↓</div>' : ''}
          <div class="fl w-full flex items-center gap-3 px-4 py-2.5 rounded-xl" id="fl${k}" style="border:1.5px solid ${c}55;background:rgba(255,255,255,.03);transition:all .4s">
            <span class="text-2xl">${i}</span><div><div class="font-bold text-[15px]">${t}</div><div class="text-[12px] text-slate-400">${d}</div></div></div>`).join('')}
      </div>
    </div>

    <!-- code -->
    <div style="position:absolute;left:512px;top:134px;width:720px">
      <div class="label mb-1.5">1 · Add the library</div>
      <div class="code" id="c1"><span class="c">pom.xml:</span> <span class="s">spring-cloud-starter-circuitbreaker-resilience4j</span></div>

      <div class="label mb-1.5 mt-3">2 · Put the breaker on the Solr call</div>
      <div class="code rv" id="c2"><span class="a">@CircuitBreaker</span>(name = <span class="s">"solr"</span>, fallbackMethod = <span class="s">"fallbackToDatabase"</span>)
<span class="k">public</span> List&lt;Lot&gt; fetchFromSolr(SearchRequest req) {
    <span class="k">return</span> solrClient.search(req);
}

<span class="k">public</span> List&lt;Lot&gt; fallbackToDatabase(SearchRequest req, Throwable ex) {
    <span class="k">return</span> lotRepository.find(req);   <span class="c">// backup path</span>
}</div>

      <div class="label mb-1.5 mt-3">3 · Set the rules in config</div>
      <div class="code rv" id="c3"><span class="c"># application.yml (example values)</span>
resilience4j.circuitbreaker.instances.<span class="s">solr</span>:
  failure-rate-threshold: <span class="a">50</span>          <span class="c"># % of calls failing</span>
  wait-duration-in-open-state: <span class="a">30s</span>     <span class="c"># wait before testing</span>
  permitted-number-of-calls-in-half-open-state: <span class="a">1</span></div>
    </div>
    <div class="note" style="position:absolute;left:512px;top:584px;width:720px">Simplified example to show the idea, not our real code. Docs: resilience4j.readme.io · spring.io/projects/spring-cloud-circuitbreaker</div>
  `,
  init(el, S) {
    S.hi = ks => $$('.fl', el).forEach((f, k) => { const on = ks.includes(k); f.style.background = on ? 'rgba(56,189,248,.12)' : 'rgba(255,255,255,.03)'; f.style.transform = on ? 'scale(1.03)' : 'none'; });
  },
  steps: [
    {
      cap: 'We add one library: <b>Resilience4j</b>, through Spring Cloud CircuitBreaker.',
      run(el, S) { S.hi([1]); $('#c1', el).style.borderColor = 'rgba(56,189,248,.6)'; },
    },
    {
      cap: 'We put <b>@CircuitBreaker</b> on the Solr call, and name a <b>backup method</b> that reads from the database.',
      run(el, S) { S.reveal('#c2'); S.hi([0, 1, 2, 3]); },
    },
    {
      cap: 'The rules live in config: when to open, how long to wait, how many test calls. These numbers are just examples.',
      run(el, S) { S.reveal('#c3'); S.hi([1]); },
    },
  ],
});
