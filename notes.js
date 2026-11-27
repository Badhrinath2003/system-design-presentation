/* Speaker script, one entry per slide, in deck order.
   open   = what you say when the slide appears (before any click)
   clicks = what you say after each click (→), in order
   Used by script.html (printable script) and by the deck (press N). */
window.NOTES = [
  { // 1
    title: 'When systems fail',
    time: '0:45',
    open: 'Hi everyone. Today’s topic is simple: things break. Let’s talk about how we stop one problem from breaking everything.',
    clicks: [
      'Every system fails sometimes. See this red dot? That’s one problem. With nothing to stop it, it spreads everywhere.',
      'We can’t stop every problem. But we can keep it small. We call this <b>limiting the blast radius</b>.',
      'I’ll show you three ways to do it. <b>Canary changes</b>, for new releases. <b>Circuit breakers</b>, for when another service breaks. And <b>progressive restore</b>, for when we come back after an outage.',
      'I’ll use one example all the way through: a shop called <b>QuickCart</b>. Let’s look at three bad days for QuickCart.',
    ],
  },
  { // 2
    title: 'Canary · The problem',
    time: '0:40',
    open: 'Bad day one. A bad release.',
    clicks: [
      'QuickCart runs its orders on ten servers. We have a new version, 2.0. It passed all the tests. But it has a <b>hidden bug</b>.',
      'We send it to <b>all ten servers at once</b>.',
      'Customers start using it. And every server is now broken.',
      'Around <b>30% of orders fail</b>. For everyone. Tests can’t catch everything.',
    ],
  },
  { // 3
    title: 'Canary · The pattern',
    time: '0:50',
    open: 'So what if we try the new version on a few people first?',
    clicks: [
      'We put version 2.0 on just <b>one server</b>. We call it the <b>canary</b>. Miners used canaries as an early warning. Same idea.',
      'Only <b>5% of customers</b> go to it. Those are the yellow dots.',
      'We compare it with the old version. Its errors shoot up. That’s our warning.',
      'So we stop, and go back. <b>95% of customers never saw the bug.</b>',
    ],
  },
  { // 4
    title: 'Canary · How it works',
    time: '0:45',
    open: 'Here’s how it works. A router splits the traffic. Most goes to the old version, a little goes to the new one. We start with just 1%.',
    clicks: [
      'At each step, we do a <b>health check</b>. 1% looks good. So we go to 5%.',
      'Still good. So 25%. Now we also check things like completed orders.',
      'Then 50%. If anything looks wrong, we <b>stop, or go back</b>.',
      'Everything passed, so we’re at 100%. The rule is simple: <b>more traffic only when we’re more sure.</b>',
    ],
  },
  { // 5
    title: 'Canary · How much it saves',
    time: '0:40',
    open: 'So how much does this save? Let’s use easy numbers.',
    clicks: [
      'Say we have 100,000 orders, and the bug breaks 30% of them. Send it to everyone, and <b>30,000 orders fail</b>.',
      'With a 5% canary, only 5,000 orders see the bug. So <b>1,500 fail</b>. That’s 95% fewer.',
      'To spot the problem, we watch a few simple things. Errors. Speed. How busy the servers are. Crashes. And failed orders. If any of them get worse, <b>we stop</b>.',
    ],
  },
  { // 6
    title: 'Circuit breaker · The problem',
    time: '0:50',
    open: 'Bad day two. This time our code is fine, but a service we rely on gets slow. Order Service asks Payment to take the money. Normally Payment answers in a blink. Each order uses one <b>worker</b> while it waits.',
    clicks: [
      'Now Payment gets slow. <b>20 seconds</b> for every answer.',
      'So every order holds a worker while it waits. More orders come in. The workers fill up.',
      'All 16 workers are stuck. Now Order Service <b>can’t take any orders</b>. And it has no bug of its own!',
      'This is called a <b>cascading failure</b>. One slow service drags down another.',
    ],
  },
  { // 7
    title: 'Circuit breaker · The pattern',
    time: '0:50',
    open: 'The fix is a <b>circuit breaker</b>. Just like the one in your house. When something goes wrong, it cuts the power.',
    clicks: [
      'We put the breaker between Order and Payment. When it’s <b>closed</b>, calls go through. And it counts the failures.',
      'Payment starts failing. Our limit is <b>5 failures in 10 seconds</b>.',
      'We hit the limit. So the breaker <b>opens</b>. We stop calling Payment. Customers get a quick answer instead: order received, payment pending.',
      'Order Service stays healthy. Payment gets a break. Later, the breaker checks if Payment is back.',
    ],
  },
  { // 8
    title: 'Circuit breaker · Three states',
    time: '0:40',
    open: 'A circuit breaker has just three states. Let’s go round once.',
    clicks: [
      '<b>Closed.</b> That’s normal. Calls go through, and it keeps watch.',
      'Too many failures? It goes <b>Open</b>. Calls are blocked, and we use the backup answer.',
      'After a short wait, it goes <b>Half-open</b>. It lets one test call through.',
      'Test fails? Back to Open. Wait again.',
      'Test works? It <b>closes</b>. And everything flows again.',
    ],
  },
  { // 9
    title: 'Circuit breaker · The backup answer',
    time: '0:45',
    open: 'The breaker stops the calls. But the customer is still waiting. So what do they see?',
    clicks: [
      'Payment is down. The breaker is open. A customer taps “Place order.”',
      'With no backup plan, they get an <b>error</b>. They leave. We lose the sale.',
      'With a backup plan, they get a <b>friendly message</b>: order received, we’ll confirm payment soon. We save the order and check payment later.',
      'Every service needs its own backup answer. Show the last saved list. Show popular items. Send the email later. <b>Plan these early.</b>',
      'But the <b>business decides</b> what’s OK. We never ship an order that wasn’t paid for. So, circuit breakers in one line: <b>stop calling the broken service, and give the customer something useful.</b>',
    ],
  },
  { // 10
    title: 'Progressive restore · The problem',
    time: '0:45',
    open: 'Bad day three. QuickCart had an outage. All our order servers are down. And this time, <b>the fix causes the problem</b>.',
    clicks: [
      'While we’re down, customers keep trying. So <b>orders pile up</b>.',
      'We restart the servers. They’re back on. But they’re still <b>warming up</b>. Like a car on a cold morning.',
      'Then we turn all the traffic on at once. Everyone <b>rushes in together</b>. That’s three times what the servers can take. And they crash again.',
      'Think of a shop opening after a power cut. Everyone rushes in at the same time. The lesson: <b>back online doesn’t mean ready.</b>',
    ],
  },
  { // 11
    title: 'Progressive restore · The dial',
    time: '0:55',
    open: 'Same restart. Same four servers. Same 2,400 waiting orders. But this time, we use a <b>dial</b>, not a switch.',
    clicks: [
      'First, we let in just <b>10%</b>. Easy for the servers.',
      'Green light. So we <b>turn it up</b> to 25%. As they work, the servers warm up, and they can take more.',
      'At 50%, they get busy. Yellow light. So we <b>pause</b>, and give them time.',
      'They calm down. <b>Green again.</b>',
      'Then 100%. Every waiting order is served. Same servers. <b>No second crash.</b>',
    ],
  },
  { // 12
    title: 'Progressive restore · The recipe',
    time: '0:40',
    open: 'Here’s what we just did, as a simple recipe.',
    clicks: [
      'One. <b>Check.</b> Are the servers really ready? Not just switched on.',
      'Two. <b>Start small.</b> Let a little traffic in first.',
      'Three. <b>Watch.</b> Look at speed, errors, how busy the servers are, and the database.',
      'Four. <b>Turn it up</b> if it’s healthy. Pause if it’s busy. And repeat, until 100%.',
    ],
  },
  { // 13
    title: 'Progressive restore · Switch vs dial',
    time: '0:40',
    open: 'Let’s see both endings side by side. The dashed line is what the servers can handle.',
    clicks: [
      'With a <b>switch</b>, all the traffic comes at once. Way over the line. Crash.',
      'With a <b>dial</b>, traffic goes up step by step. The servers warm up as it goes. So it <b>stays under the line</b>.',
      'One honest limit. <b>A dial doesn’t give you more servers.</b> If you don’t have enough, going slow won’t fix it. You still need to plan for enough.',
    ],
  },
  { // 14
    title: 'Progressive restore · Microsoft Outlook',
    time: '0:45',
    open: 'Now a real example. The <b>Microsoft Outlook outage</b>, on November 12th and 13th. This is from outside monitoring by a company called ThousandEyes.',
    clicks: [
      'On November 12th, people couldn’t connect to Outlook. And it <b>spread around the world</b>.',
      'It was down almost everywhere. Other Microsoft 365 apps were hit too.',
      'Engineers <b>restarted servers</b>, and <b>moved traffic</b> to healthy places.',
      'And it came back <b>one region at a time</b>, over about four hours. Just like our dial. Big systems come back <b>step by step</b>.',
    ],
  },
  { // 15
    title: 'Recap',
    time: '0:45',
    open: 'Let’s wrap up. Each pattern protects us at a different moment.',
    clicks: [
      'When we <b>change</b> something: use a <b>canary</b>. Try it on a few people first.',
      'When another service <b>breaks</b>: use a <b>circuit breaker</b>. Stop calling it, so the problem doesn’t spread.',
      'When we <b>come back</b> from an outage: use a <b>dial, not a switch</b>. Back online doesn’t mean ready.',
      '<b>Problems will always happen. How much they hurt is up to us.</b> Thank you! Any questions?',
    ],
  },
];
