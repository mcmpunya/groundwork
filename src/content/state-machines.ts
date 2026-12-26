import type { Series } from "./types";

/**
 * Series 3 — State Machines for UI Developers (Foundations, hue #0F766E).
 * Replace impossible states with a finite, visual model.
 */
export const stateMachines: Series = {
  id: "state-machines",
  title: "State Machines for UI Developers",
  tagline: "Replace impossible states with a finite, visual model.",
  description:
    "Four chapters on modeling UI state as finite state machines: from the boolean combinatorics you already suffer from, through transitions and guards, to async work and diagrams you can translate straight into tables.",
  level: "Foundations",
  hue: "#0F766E",
  featured: false,
  chapters: [
    {
      seriesId: "state-machines",
      slug: "why-booleans-fail",
      number: 1,
      title: "Why Booleans Fail",
      excerpt:
        "Three booleans are eight states, and most of them are nonsense. Counting the impossible states explains half the UI bugs you have ever filed.",
      minutes: 8,
      publishedAt: "2026-12-02",
      prereqSlugs: [],
      blocks: [
        {
          type: "p",
          text: "Most UI bugs you have ever chased have the same shape: the interface got itself into a configuration nobody designed. A button spins forever, an error message renders behind a loading screen, an empty state flashes before the data arrives. The root cause is usually not logic but *representation*: a handful of booleans that can each vary freely, multiplied into a space of states your design never accounted for.",
        },
        { type: "h2", id: "the-combinatorial-blow-up", text: "The combinatorial blow-up" },
        {
          type: "p",
          text: "Take a page with three booleans: `isLoading`, `isError`, `isEmpty`. Each can be true or false, so together they describe **2 × 2 × 2 = 8** states. Here is the full list, and it is worth reading slowly — the design conversation for this page probably covered exactly three of them:",
        },
        {
          type: "list",
          items: [
            "`false / false / false` — ready, with content. Designed.",
            "`true / false / false` — loading. Designed.",
            "`false / true / false` — error. Designed.",
            "`false / false / true` — empty. Designed.",
            "`true / true / false` — a *loading error*: the spinner and the error fight for the same spot.",
            "`true / false / true` — *loading an empty page*: is content coming, or is this the final nothing?",
            "`false / true / true` — an error that is *also* empty: which message wins?",
            "`true / true / true` — all at once: nobody has ever decided what this means, including your code.",
          ],
        },
        { type: "h2", id: "counting-the-impossible-states", text: "Counting the impossible states" },
        {
          type: "callout",
          kind: "note",
          title: "The arithmetic to remember",
          text: "n booleans describe 2^n states. The number your design actually intends is usually a small handful. Everything in between is an impossible state — not a crash today, but a bug scheduled for the worst possible day. A single `status` field with a fixed set of values makes the illegal combinations unrepresentable, which is the cheapest bug removal there is.",
        },
        {
          type: "p",
          text: "The fix is not more `if` statements — it is a better *value*. Replace the three booleans with one `status: 'idle' | 'loading' | 'error' | 'empty' | 'ready'`. Five states, exactly the five you designed, and a state like 'loading an error' can no longer be expressed. The diff below shows the same render function before and after; note that the after-version has no defense clause, because there is nothing left to defend against.",
        },
        {
          type: "diff",
          title: "Three booleans to one status",
          before: `// Three booleans, eight combinations, most of them nonsense.
function render(state) {
  if (state.isLoading) return 'spinner';
  if (state.isError) return 'error message';
  if (state.isEmpty) return 'empty state';
  return 'content';
}

// What renders when isLoading && isError? The spinner —
// the error is invisible. The booleans disagree; nobody wins.
console.log(render({ isLoading: true, isError: true }));
console.log(render({ isLoading: true, isEmpty: true }));`,
          after: `// One status, five legal values — the illegal ones cannot exist.
function render(state) {
  switch (state.status) {
    case 'loading': return 'spinner';
    case 'error':   return 'error message';
    case 'empty':   return 'empty state';
    case 'ready':   return 'content';
    default:        return 'idle placeholder';
  }
}

// 'loading an error' is not a string anyone can pass.
console.log(render({ status: 'loading' }));
console.log(render({ status: 'empty' }));`,
        },
        {
          type: "playground",
          id: "nonsense-combos",
          title: "describe-ui.js",
          height: 260,
          initialCode: `// Flip the booleans to combinations the UI was never designed for.
const isLoading = true;
const isError = true;
const isEmpty = false;

function describeUI() {
  if (isLoading && isError) return 'loading an error?';
  if (isLoading && isEmpty) return 'loading... an empty page?';
  if (isError && isEmpty) return 'an error that is also empty?';
  if (isLoading) return 'Loading...';
  if (isError) return 'Something went wrong';
  if (isEmpty) return 'Nothing here yet';
  return 'Ready';
}

console.log(describeUI()); // "loading an error?"

// Count the combinations: 2 x 2 x 2 = 8. How many are nonsense?
// Set all three to true. Which branch wins, and why?
`,
        },
        {
          type: "p",
          text: "The `describeUI` function has to grow a branch for every nonsense combination, and it is *still* an argument between booleans — some branch always wins arbitrarily. Run it with all three flags true and notice how the code quietly picks 'loading an error?' even though no designer ever drew that screen. The real `status` model never has this conversation: each screen state is one value, and the compiler's exhaustiveness check will tell you if a case is missing.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "n independent booleans describe 2^n states; your design intends only a few of them.",
            "The rest are impossible states — bugs waiting for a race or a slow network.",
            "A single `status` with a fixed set of values makes illegal combinations unrepresentable.",
            "Order matters in boolean branches, and it is always arbitrary; with a status there is nothing to order.",
          ],
        },
      ],
    },
    {
      seriesId: "state-machines",
      slug: "transitions-guards",
      number: 2,
      title: "Finite States, Transitions, Guards",
      excerpt:
        "A machine is states plus events plus nothing else. The media player you already own is the example, and its transition table fits in a list.",
      minutes: 9,
      publishedAt: "2026-12-09",
      prereqSlugs: ["why-booleans-fail"],
      blocks: [
        {
          type: "p",
          text: "Chapter 1 replaced booleans with a `status` value — but something was still missing: rules about *how status is allowed to change*. Setting `status = 'ready'` from anywhere is the same bug wearing a nicer type. A state machine closes that hole by moving the rules into the center of the model: **states** you can be in, **events** you can send, and a table that says exactly which event moves which state to which next state. Nothing else exists.",
        },
        { type: "h2", id: "states-events-nothing-else", text: "States, events, nothing else" },
        {
          type: "p",
          text: "Think about a music player: it is *idle*, then *playing*, then *paused*, then *stopped* — and between them there are buttons. PLAY starts it, PAUSE pauses it, PLAY resumes it, STOP ends the session. The states are the four nouns; the events are the four verbs. Two observations make this a *machine* rather than a pile of flags: from any state, only some events are legal (there is no PAUSE button while idle), and every legal event lands somewhere specific. You never write `setState('playing')` on a whim — you send `PLAY` and the machine decides what that means where you currently are.",
        },
        { type: "h2", id: "the-transition-table", text: "The transition table" },
        {
          type: "p",
          text: "The whole machine fits in one table. Each row is a state; each entry says where a given event takes it; missing entries are the interesting part — they are the transitions the product deliberately forbids:",
        },
        {
          type: "list",
          items: [
            "**idle** — `PLAY: playing` (everything else rejected: you cannot pause a player that never started)",
            "**playing** — `PAUSE: paused`, `STOP: stopped` (the two exits you can reach from 'playing')",
            "**paused** — `PLAY: playing`, `STOP: stopped` (resume, or give up)",
            "**stopped** — `RESET: idle` (the only way back to the beginning)",
          ],
        },
        { type: "h2", id: "guards-transitions-with-conditions", text: "Guards: transitions with conditions" },
        {
          type: "p",
          text: "Sometimes an event is legal only when a *condition* also holds: seeking should work while playing, but only inside the track's duration. A **guard** is a predicate consulted before a transition fires — `canSeek(state, position)`. If it passes, the arrow is taken; if not, the event is rejected exactly as if the arrow did not exist. Guards keep the table honest: instead of inventing extra states like `playing-near-the-end`, you keep four states and attach a condition to one arrow.",
        },
        {
          type: "playground",
          id: "media-machine",
          title: "player.js",
          height: 290,
          initialCode: `// States, events, guards — a machine in one object.
const machine = {
  initial: 'idle',
  states: {
    idle:    { on: { PLAY: 'playing' } },
    playing: { on: { PAUSE: 'paused', STOP: 'stopped' } },
    paused:  { on: { PLAY: 'playing', STOP: 'stopped' } },
    stopped: { on: { RESET: 'idle' } },
  },
};

// A guard is a predicate consulted before one specific arrow fires.
const canSeek = (state, position) =>
  state === 'playing' && position >= 0 && position <= 180;

let state = machine.initial;

function send(event) {
  const next = machine.states[state].on[event];
  if (!next) {
    console.warn(\`\${event} rejected in "\${state}"\`);
    return state;
  }
  state = next;
  console.log(\`\${event}: \${state}\`);
  return state;
}

// Drive the machine. Send your own events afterwards.
send('PLAY');
send('PAUSE');
send('STOP');
send('PAUSE');            // rejected: no PAUSE arrow from "stopped"

console.log('seek while paused?', canSeek('paused', 10));
console.log('seek while playing?', canSeek('playing', 120));
`,
        },
        {
          type: "p",
          text: "Watch the rejected events in amber: `PAUSE` from `stopped` simply does nothing, by design — and the machine *reports* it rather than crashing. That is the everyday superpower of the table: bad events become no-ops with a log line instead of corrupt state. Then read the guard results — the same `SEEK` is legal in one state and meaningless in another, without inventing new states to encode it.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "A machine is states (nouns), events (verbs) and a transition table — nothing else.",
            "Missing table entries are deliberate: those transitions are forbidden.",
            "Illegal events become visible no-ops instead of silent state corruption.",
            "Guards attach conditions to a single arrow instead of multiplying states.",
          ],
        },
      ],
    },
    {
      seriesId: "state-machines",
      slug: "async-states",
      number: 3,
      title: "Modeling Async Work as States",
      excerpt:
        "idle, loading, success, error — the async lifecycle as four states and a RETRY event, which cleans up effects instead of resetting them.",
      minutes: 10,
      publishedAt: "2026-12-16",
      prereqSlugs: ["transitions-guards"],
      blocks: [
        {
          type: "p",
          text: "Async work is where booleans truly fall apart, because async work has *time* in it: things start, finish, fail, restart, and overlap if you let them. This chapter applies the machine from chapter 2 to the most common async shape in any app — load something — and shows how one event, RETRY, replaces the messiest boolean choreography you own.",
        },
        { type: "h2", id: "idle-loading-success-error", text: "idle, loading, success, error" },
        {
          type: "p",
          text: "Say the shape out loud, as a diagram in words: *idle* receives LOAD and becomes *loading*; *loading* receives RESOLVE and becomes *success*, or REJECT and becomes *error*; *error* receives RETRY and becomes *loading* again. Four states, four arrows — and notice what the diagram forbids: there is no arrow from *success* to *loading* (that would need a RELOAD event you have not designed), and crucially there is **no arrow from loading to loading**. A duplicate LOAD while one request is in flight is simply rejected — the race condition from chapter 1's boolean world is not handled here, it is *unrepresentable*.",
        },
        { type: "h2", id: "retry-is-an-event", text: "Retry is an event, not a reset" },
        {
          type: "p",
          text: "The boolean version of 'try again' is a pile of resets: clear `isError`, set `isLoading`, hope the stale response from the first attempt does not land after the second. The machine version is one line of intent — send `RETRY` — and the table already knows what it means: `error → loading`. The effects follow the states: entering *loading* starts the work; leaving it means the work is over. Nothing needs to remember to flip anything back, because the state *is* the truth and the transition table is the only code allowed to change it.",
        },
        {
          type: "diff",
          title: "Boolean effects to a machine",
          before: `function useProfile(id) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    setIsLoading(true);    // loading...
    setIsError(false);     // ...and not an error (remember to reset!)
    fetchProfile(id)
      .then((d) => { setData(d); setIsLoading(false); })
      .catch(() => { setIsError(true); setIsLoading(false); });
    // forget one setIsLoading(false) and the spinner never stops
  }, [id]);
}`,
          after: `function useProfile(id) {
  const [state, setState] = useState({ status: 'idle', data: null });

  const send = (event) => setState((s) => next(s, event));

  useEffect(() => {
    send({ type: 'LOAD' });
    fetchProfile(id)
      .then((data) => send({ type: 'RESOLVE', data }))
      .catch(() => send({ type: 'REJECT' }));
  }, [id]);
}

// One helper owns every legal change:
// idle -LOAD-> loading -RESOLVE-> success
// loading -REJECT-> error -RETRY-> loading`,
        },
        {
          type: "playground",
          id: "loader-machine",
          title: "loader.js",
          height: 300,
          initialCode: `// An async loader, modeled as states + events. RETRY is just an event.
const failFirst = true;

const machine = {
  idle:    { on: { LOAD: 'loading' } },
  loading: { on: { RESOLVE: 'success', REJECT: 'error' } },
  success: { on: { RELOAD: 'loading' } },
  error:   { on: { RETRY: 'loading' } },
};

let attempts = 0;
let state = 'idle';

function send(event) {
  const next = machine[state].on[event];
  if (!next) {
    console.warn(\`\${event} ignored in "\${state}"\`);
    return;
  }
  state = next;
  console.log('->', state);
  if (state === 'loading') startWork();  // entering the state runs its effect
}

function startWork() {
  attempts += 1;
  setTimeout(() => {
    // fail the first time (when failFirst is true), succeed afterwards
    send(attempts === 1 && failFirst ? 'REJECT' : 'RESOLVE');
  }, 300);
}

send('LOAD');                        // idle -> loading, work starts
setTimeout(() => send('RETRY'), 900); // error -> loading -> success

// Flip failFirst to false: the first attempt just succeeds.
// Also try sending RETRY before the 900ms mark — why is it ignored?
`,
        },
        {
          type: "p",
          text: "Read the log like a story: `LOAD` moves idle to loading and the effect starts; the first attempt rejects into error; `RETRY` at 900ms returns to loading, the second attempt resolves into success. Then run the two experiments in the comments. The early-RETRY one is the best: RETRY is *ignored* in loading, which is the duplicate-request race being quietly prevented — the same race the boolean version loses by default.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "Model the async lifecycle as states — idle, loading, success, error — and events that move between them.",
            "Effects hang off entering and leaving states, not off boolean choreography.",
            "RETRY is a designed event through a designed arrow, not a scatter of resets.",
            "No loading-to-loading arrow means duplicate requests are rejected by construction.",
          ],
        },
      ],
    },
    {
      seriesId: "state-machines",
      slug: "diagram-to-code",
      number: 4,
      title: "From Diagram to Code",
      excerpt:
        "Boxes and arrows on paper, translated mechanically into a table the compiler can check — with a three-step wizard as the worked example.",
      minutes: 11,
      publishedAt: "2026-12-19",
      prereqSlugs: ["async-states"],
      blocks: [
        {
          type: "p",
          text: "You have been reading state diagrams all along — probably without noticing. This chapter makes the translation explicit: draw the boxes and arrows first, then convert the picture into a table almost mechanically. The discipline pays off exactly where code review struggles, because *the arrows you don't draw* are requirements no boolean code ever enforced.",
        },
        { type: "h2", id: "reading-a-diagram", text: "Reading a diagram" },
        {
          type: "p",
          text: "Open the [async-js series page](/series/async-js) and look at its prerequisite map: layered boxes, arrows between them, each arrow meaning 'read this first'. That picture is a state machine in the wild — the *boxes* are states (which chapter you are on), the *arrows* are events (finish and move on), and the whole point is that some moves are possible and some are not. Reading any state diagram is the same three questions: what are the boxes, what travels along the arrows, and which arrows are deliberately missing.",
        },
        { type: "h2", id: "a-wizard-drawn-first", text: "A wizard, drawn first" },
        {
          type: "p",
          text: "Sketch a three-step form wizard before writing a line: boxes for `step1`, `step2`, `step3`, `done`; NEXT arrows forward, BACK arrows back. Now study what you did *not* draw: no arrow from `step1` back to itself (BACK from the first step is meaningless), no arrow from `done` to `step3` (BACK from the confirmation screen would undo a submitted order), and a single RESTART arrow out of `done` when the product decides re-entry is allowed. Every one of those absent arrows is a rule. Drawn on paper, they are decisions; encoded as a machine table, they are guarantees.",
        },
        { type: "h2", id: "turning-pictures-into-tables", text: "Turning pictures into tables" },
        {
          type: "p",
          text: "The translation is mechanical, which is the point: every box becomes a row; every arrow becomes one `EVENT: target` entry in that row's `on`; every arrow with a condition gets a guard. Then drive the machine through its paces — the playground below walks the wizard to `done`, pokes the missing arrows, and gets polite rejections instead of undefined behavior. If a product conversation later adds an arrow ('let users go back from the confirmation screen'), it is added in one place, and every screen reading the state sees the change at once.",
        },
        {
          type: "playground",
          id: "wizard-machine",
          title: "wizard.js",
          height: 280,
          initialCode: `// A three-step wizard. BACK from step1 is not in the table,
// so the machine refuses it — the guard IS the absence.
const machine = {
  step1: { on: { NEXT: 'step2' } },
  step2: { on: { NEXT: 'step3', BACK: 'step1' } },
  step3: { on: { NEXT: 'done',  BACK: 'step2' } },
  done:  { on: { RESTART: 'step1' } },
};

const path = ['step1'];
let state = 'step1';

function send(event) {
  const next = machine[state].on[event];
  if (!next) {
    console.warn(\`\${event} rejected in "\${state}"\`);
    return;
  }
  state = next;
  path.push(next);
  console.log(event, '->', state);
}

// Walk it forward, then poke at the edges.
send('NEXT');    // step2
send('NEXT');    // step3
send('NEXT');    // done
send('BACK');    // rejected: cannot go back from the confirmation
send('RESTART'); // step1
send('BACK');    // rejected: cannot go back from the first step

console.log('path:', path.join(' -> '));
`,
        },
        {
          type: "p",
          text: "The `path` log is the trace of a session: `step1 -> step2 -> step3 -> done -> step1`, with two rejected events along the way — visible, explainable, testable. A QA engineer can read that line and file the two rejections as *intended behavior*. That readability is the quiet win of diagram-first development: the picture, the table and the log all speak the same language.",
        },
        { type: "h2", id: "where-next", text: "Where next" },
        {
          type: "p",
          text: "Machines raise a runtime question this series deliberately left alone: when the machine is waiting on a promise, *what exactly* is executing between two transitions? If you want that story — call stack, event loop, microtasks — continue with [Async JavaScript, End to End](/series/async-js). The two series meet in the middle: async-js explains the machinery machines ride on; machines give that machinery a shape you can draw.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "State diagrams are everywhere once you can read them — boxes are states, arrows are events.",
            "Draw first: the arrows you leave out are the requirements your code will enforce for free.",
            "Picture to table is mechanical: box = row, arrow = entry, conditional arrow = guard.",
            "A session trace (the `path` log) turns rejected events into intended, reviewable behavior.",
          ],
        },
      ],
    },
  ],
};
