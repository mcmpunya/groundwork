import type { Series } from "./types";

/**
 * Series 1 — Async JavaScript, End to End (featured, Intermediate, hue #4F46E5).
 * Written to be read in order; every chapter leans on the playground.
 */
export const asyncJs: Series = {
  id: "async-js",
  title: "Async JavaScript, End to End",
  tagline:
    "Callbacks, promises and the event loop — rebuilt from first principles, with live playgrounds.",
  description:
    "Six chapters that rebuild asynchronous JavaScript from the event loop upward: callbacks, promises, combinators, async/await and cancellation. Every idea gets a live playground you can break on purpose.",
  level: "Intermediate",
  hue: "#4F46E5",
  featured: true,
  chapters: [
    {
      seriesId: "async-js",
      slug: "the-call-stack",
      number: 1,
      title: "The Call Stack & the Event Loop",
      excerpt:
        "One thread, one stack, two queues — the mechanical model that explains every async ordering you will ever debug.",
      minutes: 8,
      publishedAt: "2026-11-30",
      prereqSlugs: [],
      blocks: [
        {
          type: "p",
          text: "Before promises, before `async`/`await`, there is a much smaller question: when JavaScript runs your code, what actually executes it, in what order, and where do the pauses go? This chapter builds the mental model the whole series stands on — one call stack, one event loop, and two queues with a strict pecking order.",
        },
        { type: "h2", id: "one-thread-one-stack", text: "One thread, one stack" },
        {
          type: "p",
          text: "JavaScript executes your program on a single **call stack**. A frame is pushed every time a function is called and popped when it returns, and the engine only ever works on the frame at the top. That is the entire meaning of 'single-threaded': while a frame is running, nothing else in your program can run. There is no parallelism inside a page's JavaScript — only interleaving — which is why one greedy `while` loop can freeze a tab completely. The engine never interrupts a function mid-frame; if you write `console.log('a'); spinForTenSeconds(); console.log('b')`, then `b` waits, because cooperative scheduling is the only kind JavaScript has.",
        },
        {
          type: "p",
          text: "Worth internalizing early: async APIs do not create extra threads for your code. They move the *waiting* somewhere else and let the call stack empty out in between. So the question 'what order do things run in?' has a surprisingly mechanical answer — and you can watch it happen in the playground below.",
        },
        { type: "h2", id: "where-timers-really-live", text: "Where timers really live" },
        {
          type: "p",
          text: "When you call `setTimeout(fn, 0)`, the engine does not create the timer. It hands your request to the **host environment** — in a browser, the Web API layer that lives beside the engine. The host keeps the countdown entirely off the call stack; when it expires, the host pushes your callback onto a **task queue** (often called the macrotask queue). The **event loop** then has exactly one job: when the call stack is empty, take the oldest queued task and push it back onto the stack.",
        },
        {
          type: "p",
          text: "Two consequences follow. First, `setTimeout(fn, 0)` never means 'now' — it means 'as soon as the stack is empty and the queues are drained'. Second, the delay argument is a *minimum*, not a schedule: a 200ms timer easily fires at 240ms if the main thread is busy. A timer is a request for a slot in the future, not a reservation.",
        },
        { type: "h2", id: "microtasks-cut-in-line", text: "Microtasks cut in line" },
        {
          type: "p",
          text: "Promises add a second queue. When a promise settles, its `.then` callbacks do not go onto the task queue — they go to the **microtask queue**, which has absolute priority: after the current task finishes, the engine drains *all* microtasks before it looks at any task, even an older one. A resolved promise's callback therefore beats `setTimeout(fn, 0)` every single time, because 'after the current code' (microtasks) happens before 'after the next loop' (tasks).",
        },
        {
          type: "callout",
          kind: "note",
          title: "The classic trip-up",
          text: "This exact ordering question — script, then microtasks, then the next macrotask — is a standard interview trip-up, and for once the interview question reflects reality: unhandled-rejection timing, UI update batching and `await` placement all depend on which queue a callback lands in.",
        },
        {
          type: "playground",
          id: "event-loop",
          title: "Predict, then run",
          height: 260,
          initialCode: `// Predict the order, then press run.
console.log('1: script start');

setTimeout(() => console.log('2: setTimeout (macrotask)'), 0);

Promise.resolve().then(() => console.log('3: promise (microtask)'));

console.log('4: script end');

// Now swap the numbers to your prediction and run again.
`,
        },
        {
          type: "p",
          text: "Watch the order: `1`, `4` (synchronous code, top to bottom), then `3` (the microtask), and only then `2` (the macrotask). The script itself is a task; microtasks drain before the next task gets a turn. If the result surprises you, keep editing until you can predict it — the numbers are swappable for a reason.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "JavaScript runs one call stack: cooperative interleaving, never parallelism inside your code.",
            "`setTimeout` is handled by the host environment, not the engine — and its delay is a minimum.",
            "The event loop only moves a queued callback onto the stack when the stack is empty.",
            "Microtasks (promise callbacks) fully drain before the next macrotask starts.",
          ],
        },
      ],
    },
    {
      seriesId: "async-js",
      slug: "callbacks",
      number: 2,
      title: "Callbacks and the Pyramid of Doom",
      excerpt:
        "Continuation-passing style, the error-first contract, and the indentation pattern that made the whole industry go looking for something better.",
      minutes: 9,
      publishedAt: "2026-12-03",
      prereqSlugs: ["the-call-stack"],
      blocks: [
        {
          type: "p",
          text: "Promises were invented to fix callbacks, and you cannot understand the fix without feeling the pain first. So this chapter does it honestly: we write callback-based code, watch it bend into the famous **pyramid of doom**, and learn the two conventions — pass the future instead of returning it, and check errors first — that keep callbacks survivable. The next chapter is the escape hatch.",
        },
        { type: "h2", id: "continuation-passing-style", text: "Continuation-passing style" },
        {
          type: "p",
          text: "A synchronous function *returns* its result: the caller waits, receives a value, moves on. An asynchronous function cannot — by the time it returns, the work has not finished. So callback style passes along what should happen *with the value*: 'here is what to do next'. That is **continuation-passing style**. The caller hands in a function — a continuation — and the async operation calls it later. `setTimeout` is the simplest example on the platform: you pass a continuation and the host environment calls it for you. The signature to hold in your head is `doThing(input, callback)` — the return value is meaningless; all meaning flows through the callback.",
        },
        {
          type: "p",
          text: "Note what this costs: the call site no longer 'gets a value back'. The only way to use the result of an async operation is to already be inside its callback. That is the seed of the pyramid.",
        },
        { type: "h2", id: "error-first-callbacks", text: "Error-first callbacks" },
        {
          type: "p",
          text: "An operation that can fail needs two exits, and a callback has one parameter list. Node.js standardized the answer: **the first argument of the callback is reserved for an error**, and it is `null` when things went well; the result, if any, comes second. So `cb(new Error('not found'))` signals failure and `cb(null, user)` signals success. The convention ships with one rule you must never break: check `err` before touching anything else. If the error argument is truthy, the other arguments are garbage — the operation never completed, so there is no result to use.",
        },
        {
          type: "p",
          text: "Why this shape? Because it forces every callback to make a decision about failure before it can proceed, and because it survives nesting. The habit that keeps it survivable is the **early return**: on error, stop. Do not build an `else`-branch tower; every `else` is one more indent level your future self pays for.",
        },
        { type: "h2", id: "the-pyramid-appears", text: "The pyramid appears" },
        {
          type: "p",
          text: "One async step looks fine. Two steps nest. Three steps that each need the previous result, and your code drifts to the right one indent level per dependency — the pyramid of doom. The indentation is not a style problem, it is a dependency graph drawn in whitespace: rendering the menu needs permissions, permissions need the user, and every layer pays the same error-checking tax again. Compare the two sides of the diff below: the right side does exactly the same work, but each step is a named function with an early error return, and the pyramid flattens without changing the flow of control.",
        },
        {
          type: "playground",
          id: "error-first",
          title: "Error-first, in practice",
          height: 240,
          initialCode: `function loadUser(id, cb) {
  setTimeout(() => {
    if (id === 1) cb(null, { id, name: 'Ada' });
    else cb(new Error('user not found'));
  }, 200);
}

loadUser(2, (err, user) => {
  if (err) { console.error('failed:', err.message); return; }
  console.log('loaded:', user.name);
});

// Try id 1. Then chain a second step: load permissions
// for the user inside the same callback.
`,
        },
        {
          type: "p",
          text: "Run it with `id` 2 to see the error path, then switch to `id` 1. The challenge at the bottom is deliberate: the moment you chain a second step inside that callback, you will feel the pyramid start to form. Keep the feeling — promises were designed precisely against it.",
        },
        {
          type: "diff",
          title: "Flatten the pyramid",
          before: `// Three steps, three levels of nesting.
loadUser(1, function (err, user) {
  if (err) {
    console.error('failed:', err.message);
    return;
  }
  loadPermissions(user, function (err, perms) {
    if (err) {
      console.error('failed:', err.message);
      return;
    }
    renderMenu(user, perms, function (err) {
      if (err) {
        console.error('failed:', err.message);
        return;
      }
      console.log('menu rendered');
    });
  });
});`,
          after: `// Same flow, named steps, early returns.
let user = null;

function onUser(err, loaded) {
  if (err) {
    console.error('failed:', err.message);
    return;
  }
  user = loaded;
  loadPermissions(user, onPermissions);
}

function onPermissions(err, perms) {
  if (err) {
    console.error('failed:', err.message);
    return;
  }
  renderMenu(user, perms, onMenuRendered);
}

function onMenuRendered(err) {
  if (err) {
    console.error('failed:', err.message);
    return;
  }
  console.log('menu rendered');
}

loadUser(1, onUser);`,
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "Callback style passes the future ('what happens next') instead of returning a value.",
            "Error-first convention: the first argument is reserved for an error; check it before anything else.",
            "Early returns keep nested callbacks shallow — every `else` adds an indent.",
            "The pyramid of doom is a dependency graph made visible in indentation, and it is the motivation for promises.",
          ],
        },
      ],
    },
    {
      seriesId: "async-js",
      slug: "promises",
      number: 3,
      title: "Promises from First Principles",
      excerpt:
        "A value for later: settling once, chaining values through then, and the one-line adapter that turns any callback API into a promise factory.",
      minutes: 11,
      publishedAt: "2026-12-07",
      prereqSlugs: ["callbacks"],
      blocks: [
        {
          type: "p",
          text: "A promise is not a callback with nicer syntax — it is a different *shape* for async work. Callbacks wire consumers together one hop at a time; a promise creates a standalone, reusable placeholder for an outcome. This chapter builds that object from scratch: states, chaining, construction, and finally the connection back to the event loop of chapter 1.",
        },
        { type: "h2", id: "a-value-for-later", text: "A value for later" },
        {
          type: "p",
          text: "A promise is an object that stands for a result you do not have yet. It exists in exactly three states: `pending` (still waiting), `fulfilled` (finished with a value) or `rejected` (finished with a reason). Once it leaves `pending` — once it **settles** — it can never change again: the same promise cannot resolve twice, and a rejected promise cannot later decide to succeed. The outcome is immutable, which is what makes a promise trustworthy enough to pass around.",
        },
        {
          type: "p",
          text: "That last phrase is the point: a promise is a **first-class value**. You can put it in an array, return it from a function, hand the same outcome to three different consumers. A callback never had that property — a callback is a one-way ticket consumed by the callee. A promise is a box the callee fills in later, and anyone may read the box.",
        },
        { type: "h2", id: "then-catch-finally", text: "then, catch, finally" },
        {
          type: "p",
          text: "`p.then(onFulfilled)` registers a callback for success. Crucially, `then` returns a *new* promise, and whatever your callback returns becomes that new promise's value. Chain `then` after `then` and each stage transforms the value for the next — `fetchUser().then(toProfile).then(render)` — instead of nesting. Rejections skip every `then` until a `catch`, which is just `then` with the failure side; `finally` runs either way, for cleanup. One rejection flows down the whole chain until something catches it, which is why a five-step pipeline needs a single `catch` at the end, not five error branches.",
        },
        { type: "h2", id: "creating-promises", text: "Creating promises" },
        {
          type: "p",
          text: "You build one with `new Promise((resolve, reject) => { ... })`. The executor runs immediately, and your job is to eventually call exactly one of the two functions: `resolve(value)` when the work is done, `reject(err)` when it failed. Pass a promise into `resolve` and the chain waits for it. This is also where the callback world plugs in: wrap any error-first API with the one-line adapter in the diff below, and it becomes a promise factory forever.",
        },
        {
          type: "playground",
          id: "promise-factory",
          title: "Your first promise factory",
          height: 240,
          initialCode: `const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

delay(400)
  .then(() => { console.log('tick after 400ms'); return delay(200); })
  .then(() => console.log('tock, 200ms later'))
  .then(() => console.log('done'));

// Challenge: print "beep" every 300ms, five times.
`,
        },
        {
          type: "p",
          text: "Watch the timing: `tick` appears four hundred milliseconds in, `tock` two hundred after that. The chain reads top to bottom like synchronous code, but each `then` waits for the previous *value*. For the challenge, an `async` function with a `for` loop and `await delay(300)` is the friendly route — peek at the next chapter if you want the syntax now.",
        },
        { type: "h2", id: "the-microtask-connection", text: "The microtask connection" },
        {
          type: "callout",
          kind: "note",
          title: "Back to chapter 1",
          text: "Chapter 1 introduced the microtask queue: promise callbacks drain after the current task, before the next macrotask. Now you can see the design reason — promises resolve 'as soon as possible' without letting timers jump the line. `.then` timing is not a metaphor; it is a queue you already understand.",
        },
        {
          type: "diff",
          title: "Promisify a callback API",
          before: `function loadUser(id, cb) {
  setTimeout(() => {
    if (id === 1) cb(null, { id, name: 'Ada' });
    else cb(new Error('user not found'));
  }, 200);
}

loadUser(1, (err, user) => {
  if (err) {
    console.error('failed:', err.message);
    return;
  }
  console.log('loaded:', user.name);
});`,
          after: `function loadUser(id, cb) {
  setTimeout(() => {
    if (id === 1) cb(null, { id, name: 'Ada' });
    else cb(new Error('user not found'));
  }, 200);
}

const loadUserP = (id) =>
  new Promise((resolve, reject) =>
    loadUser(id, (err, user) => (err ? reject(err) : resolve(user)))
  );

loadUserP(1)
  .then((user) => console.log('loaded:', user.name))
  .catch((err) => console.error('failed:', err.message));`,
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "A promise is a first-class placeholder for a single, immutable outcome: pending, fulfilled or rejected.",
            "`then` chains transform values; rejections skip ahead to `catch`; `finally` is for cleanup.",
            "Wrap any error-first callback API in an executor to promisify it in one line.",
            "Promise callbacks are microtasks: they beat `setTimeout(fn, 0)` because they drain first.",
          ],
        },
      ],
    },
    {
      seriesId: "async-js",
      slug: "combinators",
      number: 4,
      title: "all, race, and the Friends You Forget",
      excerpt:
        "Concurrency policy as a function call: all, allSettled, race and any, when each one is the right answer, and the sequential-await trap they fix.",
      minutes: 10,
      publishedAt: "2026-12-12",
      prereqSlugs: ["promises"],
      blocks: [
        {
          type: "p",
          text: "Sequential code is so easy to read that it quietly becomes the default, even when the work is independent. The four promise combinators — `all`, `allSettled`, `race` and `any` — are the standard library's answer: each one is a different, explicit *policy* for waiting on several things at once. This chapter is about picking the policy on purpose.",
        },
        { type: "h2", id: "independent-work-together", text: "Independent work should run together" },
        {
          type: "p",
          text: "Sequential `await` reads nicely — and that readability is the trap. If step B does not need anything from step A, making B wait for A is pure latency: total time becomes the *sum* of the parts instead of the *maximum*. Before every pair of awaits, ask one question: does the second use anything from the first? If not, you hold two independent promises and a policy decision — which is exactly what the combinators are for.",
        },
        { type: "h2", id: "all-fails-fast", text: "Promise.all fails fast" },
        {
          type: "p",
          text: "`Promise.all(iterable)` starts everything at once and resolves to a single array of results **in input order**, no matter which operation finished first — the fastest result still lands in its original slot. But `all` has a strict contract: the first rejection rejects the whole batch immediately, and the other results are discarded. That is exactly right when partial success is meaningless — you cannot render a page whose user *and* settings both must exist. For everything else, keep reading.",
        },
        {
          type: "playground",
          id: "parallel-vs-sequential",
          title: "Parallel vs sequential",
          height: 260,
          initialCode: `const delay = (ms, label) =>
  new Promise(r => setTimeout(() => r(label), ms));

console.time('batch');
Promise.all([delay(300, 'fast'), delay(700, 'slow'), delay(120, 'fastest')])
  .then((labels) => { console.log(labels); console.timeEnd('batch'); });

// Make delay(700) reject instead of resolve — does the batch survive?
// Then swap in Promise.allSettled and inspect what you get back.
`,
        },
        {
          type: "p",
          text: "The three delays run concurrently: the batch takes ~700ms (the slowest), not ~1120ms (the sum), and `labels` comes back in input order — `['fast', 'slow', 'fastest']`, not completion order. Now follow the comment: make the 700ms delay reject and watch the whole batch reject with it; then swap in `allSettled` and inspect what you get back — an array of outcome objects, which is the next section's whole point.",
        },
        { type: "h2", id: "the-other-three", text: "The other three" },
        {
          type: "p",
          text: "`all` covers most real needs, but the standard library ships three siblings with distinct contracts worth knowing cold:",
        },
        {
          type: "list",
          items: [
            "**`Promise.allSettled(promises)`** — never rejects; resolves once every input settles, to `[{ status: 'fulfilled', value }, { status: 'rejected', reason }]`. Use it when every result matters, failures included: batch uploads, telemetry flushes, best-effort reads.",
            "**`Promise.race(promises)`** — settles with the first input to settle, success or failure. The classic use is timeouts: race real work against a timer that rejects, and whichever finishes first wins.",
            "**`Promise.any(promises)`** — resolves with the first *fulfilment*; rejects only if every input fails (with an `AggregateError`). Use it for redundant sources: the first mirror to answer serves the page.",
          ],
        },
        {
          type: "p",
          text: "Notice they are not interchangeable. `all` is total success, `allSettled` is full information, `race` is first outcome, `any` is first success. Choosing wrong is not a style issue — `race` will happily surface a failure that `any` would have shrugged off, and `all` will throw away a page that `allSettled` would have half-rendered.",
        },
        {
          type: "diff",
          title: "Sequential awaits to Promise.all",
          before: `const delay = (ms, label) =>
  new Promise(r => setTimeout(() => r(label), ms));

async function main() {
  const a = await delay(300, 'fast');
  const b = await delay(700, 'slow');
  const c = await delay(120, 'fastest');
  console.log(a, b, c);
  // total ~1120ms — independent calls, serialized anyway
}

main();`,
          after: `const delay = (ms, label) =>
  new Promise(r => setTimeout(() => r(label), ms));

async function main() {
  const [a, b, c] = await Promise.all([
    delay(300, 'fast'),
    delay(700, 'slow'),
    delay(120, 'fastest'),
  ]);
  console.log(a, b, c);
  // total ~700ms — everything starts at once, we wait for the slowest
}

main();`,
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "Independent work should overlap: sum of durations versus maximum of durations.",
            "`Promise.all` preserves input order and fails fast on the first rejection.",
            "`allSettled` reports every outcome; `race` takes the first settle; `any` takes the first success.",
            "A batch that rejects under `all` is often fine under `allSettled`, when partial success is acceptable.",
          ],
        },
      ],
    },
    {
      seriesId: "async-js",
      slug: "async-await",
      number: 5,
      title: "Async/Await Without the Footguns",
      excerpt:
        "Sugar with teeth: what await really suspends, where try/catch belongs, and the loops that silently ignore your async work.",
      minutes: 12,
      publishedAt: "2026-12-21",
      prereqSlugs: ["promises"],
      blocks: [
        {
          type: "p",
          text: "`async` and `await` are the friendliest syntax in JavaScript and the most misleading. The keywords make concurrent code *look* sequential, which helps reading and hurts writing. This chapter is about keeping the readability while seeing through the illusion — four footguns, one per section, each one a case of trusting the syntax instead of the semantics.",
        },
        { type: "h2", id: "sugar-with-teeth", text: "Sugar with teeth" },
        {
          type: "p",
          text: "`async`/`await` is syntax over promises, and the runtime will prove it: an `async` function **always returns a promise** (whatever you return gets wrapped), and `await` **unwraps** one — it suspends the function, books the rest of the body as a `then` callback, and empties the call stack. No new queue, no new mechanism; the event loop from chapter 1 is still the only engine in the room.",
        },
        {
          type: "p",
          text: "What the sugar buys is *shape*: the body reads top to bottom, local variables keep their names across async steps, and stack traces finally point at your functions, because the continuation is a real function the debugger can name. What it hides is equally important: `await` looks like blocking and is not — nothing blocks; the rest of the function is a microtask that runs when the value arrives. It looks synchronous, and its concurrency semantics are exactly those of promises.",
        },
        { type: "h2", id: "try-catch-comes-back", text: "try/catch comes back" },
        {
          type: "p",
          text: "With `.then` chains, errors flow forward to the next `catch`. With `await`, rejections become **exceptions**, so the synchronous idiom works again: wrap awaits in `try/catch`. Placement matters more than presence — a `try` around three awaits aborts all three when the first fails, skipping the rest. If a failure is recoverable mid-sequence, give that step its own smaller `try`. Inside `catch` you can return a fallback or `throw` again; a caught error that is silently swallowed is the async version of an empty catch block, and just as toxic.",
        },
        { type: "h2", id: "loops-lie", text: "Loops lie" },
        {
          type: "callout",
          kind: "warning",
          title: "forEach does not await",
          text: "`forEach` fires your callback for every element without waiting for any of it. The loop finishes before the async work does, rejections inside it can escape unhandled, and nothing in the code looks wrong. Inside async functions: use `for...of` when each step must see the previous one finish, or collect promises and `await Promise.all(...)` when the steps are independent.",
        },
        {
          type: "p",
          text: "The reason is mechanical. `forEach`'s contract is 'call this callback for each element, synchronously' — it ignores the promise your `async` callback returns, exactly like a caller who ignores the promise an `async` function returns. `for...of` works because the loop body is not a callback at all: an `await` inside it suspends the loop's own function, so step two genuinely starts after step one finishes. 'Am I inside a callback?' is the question that predicts every one of these bugs.",
        },
        {
          type: "playground",
          id: "sequential-to-concurrent",
          title: "Sequential to concurrent",
          height: 260,
          initialCode: `const fetchUser = async () => {
  await new Promise(r => setTimeout(r, 250));
  return { name: 'Grace', team: 'platform' };
};
const fetchPosts = async (user) => {
  await new Promise(r => setTimeout(r, 350));
  return [\`\${user.name}: post #1\`, \`\${user.name}: post #2\`];
};

// Sequential — total ~600ms. Make it concurrent (~350ms).
const user = await fetchUser();
console.log(user);
const posts = await fetchPosts(user);
console.log(posts);
`,
        },
        {
          type: "p",
          text: "It runs and it is readable — and it takes ~600ms, because the two fetches run one after another. Look closely: `fetchPosts` needs `user` only for the message text, not for the request itself. Split the difference — start `fetchUser()` and a parameter-less posts fetch at the same moment, then `await` both, and pass the user in afterwards. When the run lands under 400ms you have combined this chapter's two rules, await placement and concurrency, in one small edit.",
        },
        {
          type: "diff",
          title: ".then chain to async/await",
          before: `const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

delay(400)
  .then(() => {
    console.log('tick after 400ms');
    return delay(200);
  })
  .then(() => console.log('tock, 200ms later'))
  .then(() => console.log('done'))
  .catch((err) => console.error('failed:', err.message));`,
          after: `const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  try {
    await delay(400);
    console.log('tick after 400ms');
    await delay(200);
    console.log('tock, 200ms later');
    console.log('done');
  } catch (err) {
    console.error('failed:', err.message);
  }
}

main();`,
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "`async` functions always return promises; `await` suspends via microtasks and never blocks.",
            "Rejections become exceptions: use `try/catch`, and scope the `try` to the steps that should abort together.",
            "`forEach` silently ignores async callbacks; use `for...of` or `Promise.all` instead.",
            "Sequential `await` is a choice — verify that each pair of awaits is really dependent.",
          ],
        },
      ],
    },
    {
      seriesId: "async-js",
      slug: "cancellation",
      number: 6,
      title: "Cancellation & AbortController",
      excerpt:
        "Async work that outlives its purpose leaks. One controller, one signal, and the platform pattern that composes across fetches, timers and streams.",
      minutes: 12,
      publishedAt: "2026-12-24",
      prereqSlugs: ["combinators", "async-await"],
      blocks: [
        {
          type: "p",
          text: "Every async operation you start is a promise to run code later. This chapter is about the other half of that contract: canceling the promise when 'later' no longer matters. It ends at `AbortController`, the platform's cancellation primitive — but it starts with why the naive attempts leak.",
        },
        { type: "h2", id: "why-timeouts-leak", text: "Why timeouts leak" },
        {
          type: "p",
          text: "Suppose a user types into a search box and you fetch results per keystroke. Without cancellation you have **dangling timers** holding closures alive, **orphaned callbacks** firing into components that no longer exist (the 'setState after unmount' warning is this bug wearing a React costume), and **races**, where the slower, older request resolves last and overwrites the fresh answer by losing. Cancellation is not an optimization here; it is correctness.",
        },
        {
          type: "p",
          text: "You can cancel with a boolean flag — set `cancelled = true` somewhere and check it in every callback — but the plumbing is manual, viral, and easy to forget at one of the five call sites. What the platform needed was a single object that many operations can observe at once.",
        },
        { type: "h2", id: "abortcontroller-anatomy", text: "AbortController anatomy" },
        {
          type: "code",
          lang: "js",
          title: "abort-anatomy.js",
          code: `const controller = new AbortController();
const { signal } = controller;   // the read side: observers listen here

signal.addEventListener('abort', () => {
  /* react to cancellation: clean up, bail out */
}, { once: true });

controller.abort();              // the write side: fires the event once
// signal.aborted === true afterwards; abort() is idempotent
`,
        },
        {
          type: "p",
          text: "The split *is* the design: `controller` is the write side, used by whoever owns the decision to cancel; `signal` is the read side, passed into operations that need to observe it. One controller can feed many signals' worth of listeners — and that asymmetry is why the pattern composes: a single UI action can abort a fetch, a timeout race and a stream at once, with none of the three knowing about the others. `signal.aborted` covers polling-style checks inside tight loops, and the event fires strictly once, so listeners can clean up and go quiet.",
        },
        { type: "h2", id: "composing-cancellation", text: "Composing cancellation" },
        {
          type: "p",
          text: "The standard library met the pattern halfway: `fetch` accepts `signal` in its options and rejects with an `AbortError` when it fires. But any async operation can adopt the same contract — accept a `signal`, wire its cleanup to the abort event, and reject if it is still pending. That is the entire body of `slowFetch` below. Combine it with `Promise.race` from chapter 4 and you get deadline semantics for free; pass one controller down a call tree and a single `abort()` unwinds everything the tree started.",
        },
        {
          type: "playground",
          id: "abort-in-action",
          title: "Abort in action",
          height: 280,
          initialCode: `const controller = new AbortController();

const slowFetch = (signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => resolve('payload'), 900);
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    reject(new Error('aborted'));
  });
});

slowFetch(controller.signal)
  .then(console.log)
  .catch(e => console.error('caught:', e.message));

// Abort after 300ms. Try 0ms. Try never aborting.
setTimeout(() => controller.abort(), 300);
`,
        },
        {
          type: "p",
          text: "Run it: the abort at 300ms cancels a 900ms fetch, `clearTimeout` prevents the late payload, and the rejection surfaces through the ordinary `.catch` path — cancellation is not a bolted-on error path, it is a rejection you chose to receive. Then run the three experiments in the comments: abort at 0ms, never abort, abort twice. Nothing breaks, because the event fires exactly once and `clearTimeout` is idempotent — the contracts are doing the bookkeeping you used to write by hand.",
        },
        {
          type: "diff",
          title: "Bookkeeping to AbortController",
          before: `function slowFetch(onDone) {
  const handle = { cancelled: false };
  const timer = setTimeout(() => {
    if (handle.cancelled) return;   // hope nobody forgot the flag
    onDone('payload');
  }, 900);
  handle.timer = timer;
  return handle;
}

const req = slowFetch((payload) => console.log('got:', payload));
setTimeout(() => {
  req.cancelled = true;            // every call site must remember this...
  clearTimeout(req.timer);         // ...and this
}, 300);`,
          after: `function slowFetch(signal, onDone, onAbort) {
  const timer = setTimeout(() => onDone('payload'), 900);
  signal.addEventListener('abort', () => {
    clearTimeout(timer);           // cleanup lives next to the setup
    onAbort(new Error('aborted'));
  });
}

const controller = new AbortController();
slowFetch(
  controller.signal,
  (payload) => console.log('got:', payload),
  (err) => console.error('caught:', err.message)
);
setTimeout(() => controller.abort(), 300); // one call, all bookkeeping handled`,
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "Uncancelled async work outlives its purpose: dangling timers, ghost callbacks and races are correctness bugs.",
            "`AbortController` is the write side, `signal` the read side; the event fires exactly once.",
            "`fetch` accepts `signal` natively, and any async operation can adopt the same contract.",
            "Compose with `Promise.race` for deadlines; one `abort()` can unwind an entire call tree.",
          ],
        },
      ],
    },
  ],
};
