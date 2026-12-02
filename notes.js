/* Speaker script, one entry per slide, in deck order.
   idea   = what the slide means, in one line (for the presenter)
   open   = what you say when the slide appears (before any click)
   clicks = what you say after each click (→), in order
   Used by script.html (printable script) and by the deck (press N). */
window.NOTES = [
  { // 1
    title: 'When systems fail',
    time: '0:45',
    idea: 'Things break. Good design keeps the damage small.',
    open: 'Hi team. Today I’ll share three simple ideas that help our systems when something goes wrong.',
    clicks: [
      'This red dot is one problem. If nothing stops it, it spreads everywhere.',
      'We can’t stop every problem, but we can keep it small. That’s called <b>limiting the blast radius</b>.',
      'Three ideas. <b>Canary changes</b>: release to a small group first, then more. <b>Circuit breakers</b>: stop calling a service that keeps failing. And <b>progressive restore</b>: bring traffic back slowly after an outage.',
      'Problems will happen. How much they hurt is up to us. Let’s start.',
    ],
  },
  { // 2
    title: 'Canary · The problem (CAS decoupling)',
    time: '0:50',
    idea: 'If we move every seller at once, one mistake can affect all of them.',
    open: 'Let’s start with <b>canary changes</b>. We are currently moving our sellers from <b>CAS, which is on AS400</b>, to a new system.',
    clicks: [
      'These are some of our sellers: Travelers, Allstate, GEICO, State Farm, and more.',
      'Now imagine we move <b>all our sellers at once</b>. What if something goes wrong during that migration?',
      '<b>All the sellers could be affected.</b> That’s the risk when we move everyone at the same time. This is just a “what if”, not something that happened.',
    ],
  },
  { // 3
    title: 'Canary · The idea',
    time: '1:00',
    idea: 'Move one seller first, check it, then move the next. If it goes wrong, stop and fix.',
    open: 'So instead of moving everyone at once, we can <b>move one seller first</b> and check if everything is working properly. That’s what we call a <b>canary</b>.',
    clicks: [
      'The name comes from miners. They used to take a canary bird into mines to detect danger. If something happened to the bird, they knew there might be a problem. In our case, <b>the first seller acts like that canary</b>.',
      'We move the first seller, <b>check the data</b>, check if the <b>applications</b> are working properly, and look for any <b>errors</b>. If everything looks good, we move the next seller.',
      'If something goes wrong, <b>we stop there and fix it</b> before moving further.',
    ],
  },
  { // 4
    title: 'Canary · Outbound (config based)',
    time: '1:10',
    idea: 'A config decides which sellers get JSON. No config means XML.',
    open: 'Now, let me show you how we have used this for <b>Outbound</b>. For Outbound, where we send data to sellers, we used <b>configuration</b> to control which sellers get JSON instead of XML.',
    clicks: [
      'When an outbound update comes in, we <b>check the configuration</b> to see whether that seller is enabled for <b>JSON</b>. If there’s no configuration, the update goes out as <b>XML</b>. If it’s enabled, it goes out as <b>JSON</b>.',
      'We can control this at different levels. We can enable an <b>entire seller</b>, a <b>specific state</b>, or even a particular <b>lot or claim</b>.',
      'For example, here <b>GEI</b> is enabled only for <b>Texas and California</b>. And <b>AXA</b> is enabled only for <b>two yards</b>.',
      'So we can <b>move a few sellers at a time</b>, check how things are going, and continue from there. And if we see a problem, we can <b>switch them back by changing the configuration</b>.',
    ],
  },
  { // 5
    title: 'Canary · Inbound (traffic based, NGINX)',
    time: '1:10',
    idea: 'NGINX splits traffic between the old system and the new system using weights, and we raise the new share step by step.',
    open: 'For <b>Inbound</b>, where sellers send data to us, we used a different approach. Here, we <b>control the traffic using NGINX</b>.',
    clicks: [
      'NGINX helps us <b>distribute incoming requests</b> between the old system and the new system. We can control how much traffic goes to each system using <b>traffic weights</b>. For example, initially, we can send <b>10%</b> of the traffic to the new system and keep the remaining <b>90%</b> on the old system.',
      'We monitor it. If everything looks good, we <b>increase the traffic</b> to the new system <b>gradually</b>. We keep checking at each step before increasing it further.',
      'And if something goes wrong, we can <b>shift the traffic back to the old system</b>.',
      'So we have used canary changes in <b>two ways</b>. For <b>Outbound</b>, we control it through <b>configuration</b>, and for <b>Inbound</b>, we control it through <b>traffic distribution using NGINX</b>.',
    ],
  },
  { // 6
    title: 'Circuit breaker · What is it?',
    time: '0:35',
    idea: 'A circuit breaker stops calling a service that keeps failing, so the problem does not spread.',
    open: 'Topic two: the <b>circuit breaker</b>. It works like the <b>switch box in your house</b>. When something keeps going wrong, it <b>cuts the connection</b>, so the problem doesn’t spread. In software, it stops calling a service that keeps failing, and it lets that service recover.',
    clicks: [],
  },
  { // 7
    title: 'Circuit breaker · The problem',
    time: '0:45',
    idea: 'If the primary source gets slow and we keep waiting on it, our own service freezes.',
    open: 'Let’s see why we need it. We fetch our data from a <b>primary source</b>, because it’s fast. This can be an API from another team, or Solr. And we have a <b>backup source</b>, the database. Each request uses a worker while it waits for the primary source.',
    clicks: [
      'Now imagine the primary source gets slow. <b>20 seconds</b> for each answer.',
      'Every request waits, and our workers fill up.',
      'All workers are stuck. Our service <b>can’t answer anyone</b>, even though our own code is fine.',
      'One slow service pulled ours down, like dominoes.',
    ],
  },
  { // 8
    title: 'Circuit breaker · The idea',
    time: '0:45',
    idea: 'If the primary source keeps failing, stop calling it for a while, and use the backup source.',
    open: 'This is where the circuit breaker helps. It sits in front of the primary source, and watches every call.',
    clicks: [
      'While it’s <b>closed</b>, calls go through, and the breaker counts how many fail.',
      'The primary source starts failing. When <b>half of the last 10 calls</b> fail, the breaker <b>opens</b>.',
      'Once it’s open, we <b>stop calling it</b>, and get the data from the <b>backup source</b> instead.',
      'So users still get answers, and the primary source gets a break to recover. After a short wait, the breaker tests it again.',
    ],
  },
  { // 9
    title: 'Circuit breaker · States and configuration',
    time: '1:40',
    idea: 'Closed uses the primary source. Open uses the backup. Half-open tests the primary. Each setting on the right controls one part of this.',
    open: 'A circuit breaker has three states. On the right is the configuration, and I’ll explain each setting in one line as we go round.',
    clicks: [
      '<b>Closed.</b> That’s normal. Calls go through. Three settings decide how we count. <b>slidingWindowType</b> is count based, so we count calls, not seconds. <b>slidingWindowSize</b> is 10, so we only look at the last 10 calls. And <b>minimumNumberOfCalls</b> is 5, so the breaker waits for at least 5 calls before it judges anything.',
      'Now it <b>opens</b>. <b>failureRateThreshold</b> is 50: if half of those calls fail, the breaker opens, and we use the backup source. <b>waitDurationInOpenState</b> is 5 seconds: that’s how long it stays open. And <b>automaticTransition</b> is true, so after those 5 seconds it moves to half-open by itself. If it was false, it would not move on its own. It would wait for the next call to arrive, and only then move to half-open.',
      'In <b>Half-open</b>, <b>permittedNumberOfCallsInHalfOpenState</b> is 3. It lets 3 test calls through to the primary source.',
      'If those tests fail, it goes back to Open, and waits again.',
      'If they work, it goes back to <b>Closed</b>. And one last setting: <b>eventConsumerBufferSize</b> is 10. It keeps the last 10 breaker events, like errors and state changes, so we can see what happened.',
    ],
  },
  { // 10
    title: 'Circuit breaker · Two types of window',
    time: '0:30',
    idea: 'The sliding window has two types: count based and time based.',
    open: 'One setting is worth a quick mention: the <b>sliding window type</b>. It has two types.',
    clicks: [
      'The first one is <b>count based</b>.',
      'And the second one is <b>time based</b>.',
      'We use <b>count based</b> for steady or low traffic, and <b>time based</b> for bursty or high traffic.',
    ],
  },
  { // 11
    title: 'Circuit breaker · Implementation',
    time: '0:40',
    idea: 'We call the CFR API for advance charges. If it fails, we use the database.',
    open: 'Now, the implementation. A real example from our app.',
    clicks: [
      'We call the <b>CFR API</b> to get advance charges. The circuit breaker sits on that call.',
      'If the API fails, we use the <b>database</b> to get the charges. That’s our backup method.',
      'API first, database as backup. The breaker decides <b>when</b> to switch.',
    ],
  },
  { // 12
    title: 'Progressive restore · The problem',
    time: '0:45',
    idea: 'Servers that just restarted can’t take all the traffic at once.',
    open: 'Topic three. Our app servers went down. This can happen to any of our apps, for example Outbound. And this time, the way we bring them back causes a new problem.',
    clicks: [
      'While the servers are down, requests keep coming. They <b>pile up</b>, waiting.',
      'We restart the servers. They’re back on, but still <b>warming up</b>. Like a car on a cold morning.',
      'Then we send them <b>all the traffic at once</b>. That’s three times more than they can handle. And they crash again.',
      'Like a shop after a power cut: everyone rushes in. <b>Back online doesn’t mean ready.</b>',
    ],
  },
  { // 13
    title: 'Progressive restore · The dial',
    time: '0:45',
    idea: 'Send a little traffic first, then more while the servers stay healthy.',
    open: 'Same restart. But this time, we use a <b>dial</b> instead of an on/off switch.',
    clicks: [
      'We send just <b>10%</b> of the traffic. Green light, so we turn it up to 25%. The servers warm up as they work.',
      'At 50%, they get busy. Yellow light, so we <b>pause</b> until it’s green again.',
      'Then 100%. Everything that was waiting gets done, and <b>no second crash</b>. One limit: a dial doesn’t add servers. We still need enough of them.',
    ],
  },
  { // 14
    title: 'Progressive restore · The traffic weight',
    time: '0:45',
    idea: 'The dial is the traffic weight. We turn it by hand, or let a tool turn it.',
    open: 'So what is the dial, in real life?',
    clicks: [
      'It’s the <b>traffic weight</b> on the load balancer. It decides how much traffic each server gets. We move it from 10%, to 25%, to 50%, to 100%.',
      'There are two ways to turn it. <b>Manual</b>: an engineer checks the dashboards and changes the weight, step by step.',
      '<b>Automatic</b>: a tool checks the numbers and changes the weight for us, using rules we set.',
    ],
  },
  { // 15
    title: 'Progressive restore · The automatic way',
    time: '0:45',
    idea: 'Automatic is a loop: watch, check the rule, change the weight, repeat.',
    open: 'How does the automatic way work? It’s a simple loop.',
    clicks: [
      '<b>Watch</b> the numbers. <b>Check</b> the rule. <b>Change</b> the weight. Then repeat, at every step.',
      'An example rule: if errors, speed and CPU stay healthy for <b>5 minutes</b>, go to the next step. If they get worse, <b>pause</b> or turn it down. These numbers are just examples.',
      'Tools like Prometheus, Grafana and load balancers can do each part. And this is <b>not a canary</b>: a canary tests new code. This brings the same app back slowly.',
    ],
  },
  { // 16
    title: 'Progressive restore · Microsoft Outlook',
    time: '0:40',
    idea: 'A real outage where the service came back region by region.',
    open: 'A real example from outside: <b>Microsoft Outlook</b>, November 12th and 13th, based on outside monitoring by ThousandEyes.',
    clicks: [
      'People couldn’t connect, <b>all around the world</b>.',
      'Engineers restarted servers and moved users to healthy ones.',
      'It came back <b>one region at a time</b>, over about four hours. Just like our dial.',
    ],
  },
  { // 17
    title: 'Recap',
    time: '0:40',
    idea: 'Canary for changes, circuit breaker for failing services, dial for recovery.',
    open: 'To wrap up:',
    clicks: [
      'When we make a big change, like the CAS decoupling, we use a <b>canary</b>. We move a few at a time, and check after each.',
      'When the primary source keeps failing, we use a <b>circuit breaker</b>. We stop calling it, and use the backup.',
      'When servers come back after an outage, we use a <b>dial</b>. We bring the traffic back slowly.',
      '<b>Problems will happen. How much they hurt is up to us.</b> Thank you! Any questions?',
    ],
  },
];
