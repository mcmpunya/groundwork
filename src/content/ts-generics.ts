import type { Series } from "./types";

/**
 * Series 2 — TypeScript Generics in Practice (Advanced, hue #7C3AED).
 * Type-level programming, mirrored in runnable JavaScript so nothing stays magic.
 */
export const tsGenerics: Series = {
  id: "ts-generics",
  title: "TypeScript Generics in Practice",
  tagline: "Type-level programming, kept honest by runnable JavaScript.",
  description:
    "Five chapters that treat generics as a small programming language: type parameters, constraints, conditionals, mapped types — each one mirrored in a runnable playground so the runtime never feels like a black box.",
  level: "Advanced",
  hue: "#7C3AED",
  featured: false,
  chapters: [
    {
      seriesId: "ts-generics",
      slug: "type-parameters",
      number: 1,
      title: "Type Parameters, Demystified",
      excerpt:
        "What <T> actually is: a type variable, declared once, solved per call — and why it is the cure for accidental any.",
      minutes: 9,
      publishedAt: "2026-11-18",
      prereqSlugs: [],
      blocks: [
        {
          type: "p",
          text: "Generics have a reputation problem: tutorials introduce them with `<T>` and arrays, and never say what a type variable *is*. This chapter fixes that with one function. By the end you should be able to explain `identity<T>` the way you explain a function parameter — because that is exactly what it is.",
        },
        { type: "h2", id: "the-duplication-problem", text: "The duplication problem" },
        {
          type: "p",
          text: "TypeScript's whole value proposition is that information survives the trip through your program: a number goes in, a number comes out, and every line in between knows it. The fastest way to destroy that information is a loose identity function typed with `any`. `any` is not a type; it is a surrender — the compiler stops checking, and the knowledge that `42` was ever a number is gone.",
        },
        {
          type: "code",
          lang: "ts",
          title: "identity-loose.ts",
          code: `function identity(input: any): any {
  return input;
}

const n = identity(42);    // 42 was a number; now it is anything
const s = identity('ts');  // 'ts' was a string; now it is anything

n.toUpperCase();           // no error — and that is the problem
`,
        },
        {
          type: "p",
          text: "The only `any`-free alternative without generics is to write `identityNumber`, `identityString`, `identityArray`... — one function per type, all with the same body. Duplication is the tax for keeping information. Generics are how you pay it once.",
        },
        { type: "h2", id: "enter-t", text: "Enter <T>" },
        {
          type: "p",
          text: "`<T>` declares a **type variable**, exactly the way `(x)` declares a value variable. Inside the function, `T` is 'some type, to be determined'; the function body can then use `T` in the input type and the output type, promising that they are the *same* type. At each call site the compiler *solves* `T` for that call — like a function argument, but in the type world. The signature `identity<T>(input: T): T` reads: 'for any type T, whatever you give me comes back with its type intact'.",
        },
        {
          type: "code",
          lang: "ts",
          title: "identity-generic.ts",
          code: `function identity<T>(input: T): T {
  return input;
}

const n = identity<number>(42);  // T = number
const s = identity('ts');         // T = string (solved by the argument)
const a = identity([1, 2]);       // T = number[]
`,
        },
        { type: "h2", id: "inference-types-you-never-write", text: "Inference: types you never write" },
        {
          type: "p",
          text: "Notice the last two calls: nobody wrote `identity<string>`. The compiler **infers** `T` from the argument — a number argument solves `T = number`, a string solves `T = string`, an array solves `T = number[]`. Explicit type arguments are the exception, not the rule: write them at API boundaries where being wrong should be a loud compile error, or when inference picks something wider than you meant (a literal widening to `string`, say). Everywhere else, let inference do the typing.",
        },
        {
          type: "playground",
          id: "identity-mirror",
          title: "identity · the runtime mirror",
          height: 220,
          initialCode: `// Plain JavaScript — the compiled mirror of identity<T>(input: T): T.
const identity = (x) => x;

// TS sees these calls as identity<number>(42), identity<string>('ts'),
// identity<number[]>([1, 2]) and checks each one against T.
console.log(typeof identity(42));
console.log(typeof identity('ts'));
console.log(Array.isArray(identity([1, 2])));

// Generics are compile-time only: the emitted JS is exactly this file.
// The checking happened before the code ever ran.
`,
        },
        {
          type: "p",
          text: "Run it, then read it as a two-column table: on the left, the TypeScript calls with their solved `T`; on the right, what the compiled JavaScript actually does — which is nothing. `identity` was already a one-liner; `<T>` added no instructions, only knowledge. That division of labor is the entire deal generics offer: zero runtime cost, total compile-time information.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "`any` destroys type information; per-type overloads duplicate code. `<T>` is the third option.",
            "A type variable is declared like a value parameter, and solved per call site.",
            "`identity<T>(input: T): T` promises the output type equals the input type.",
            "Inference solves `T` from arguments; write explicit type arguments only when the boundary needs it.",
          ],
        },
      ],
    },
    {
      seriesId: "ts-generics",
      slug: "constraints-keyof",
      number: 2,
      title: "Constraints & keyof",
      excerpt:
        "Drawing a box around T with extends, walking object shapes with keyof, and the indexed-access trick behind pluck.",
      minutes: 10,
      publishedAt: "2026-11-26",
      prereqSlugs: ["type-parameters"],
      blocks: [
        {
          type: "p",
          text: "An unconstrained `T` is a stranger: the compiler knows it exists and nothing else about it. That is safe and useless — you cannot do anything with a value whose type is only known as 'some type'. Constraints are how you trade a little freedom for real capability, and `keyof` is how you walk into object shapes without losing track of what you found there.",
        },
        { type: "h2", id: "drawing-a-box-around-t", text: "Drawing a box around T" },
        {
          type: "p",
          text: "`T extends Shape` does not mean 'T inherits from Shape'. In generic position it means **'T is at least a Shape'** — every type chosen for `T` must be assignable to `Shape`, so the compiler may treat every `T` value as having all of `Shape`'s members. Inside the function you can finally touch those members; outside, callers keep their specific type instead of being flattened to `Shape`. The constraint is a box: everything inside it is guaranteed to have the box's contents.",
        },
        {
          type: "code",
          lang: "ts",
          title: "log-size.ts",
          code: `// Unconstrained: T is an unknown shape
function logSize<T>(value: T): T {
  console.log(value.length);
  // Error: Property 'length' does not exist on type 'T'
  return value;
}

// Constrained: every T at least has a length
function logSize<T extends { length: number }>(value: T): T {
  console.log(value.length);  // fine: the constraint guarantees it
  return value;
}
`,
        },
        { type: "h2", id: "keyof-and-indexed-access", text: "keyof and indexed access" },
        {
          type: "p",
          text: "`keyof T` is the **union of the key types** of an object type — for `{ name: string; age: number }` it is `'name' | 'age'`. Write `T[K]` and you have *indexed access*: the type of the property stored at key `K`. Put them together with a constraint and you get the classic `pluck`: `K extends keyof T` says 'K is one of T's actual keys', so `item[key]` is legal, and the return type `T[K][]` says 'an array of whatever that property holds'.",
        },
        {
          type: "code",
          lang: "ts",
          title: "pluck.ts",
          code: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const users = [
  { name: 'Ada', age: 36 },
  { name: 'Grace', age: 45 },
];

pluck(users, 'name'); // string[]
pluck(users, 'age');  // number[]
pluck(users, 'job'); // Error: 'job' does not exist on the element type
`,
        },
        { type: "h2", id: "compiler-knows-more-than-you", text: "When the compiler knows more than you" },
        {
          type: "p",
          text: "This signature is stronger than anything you could write by hand, because the return type is *computed per call*: ask for `'name'` and you get `string[]`, ask for `'age'` and you get `number[]`, with no overloads and no `any`. One habit keeps it honest: **a constraint is a promise, not a runtime check**. `pluck(users, input.value)` still needs the compiler to prove `input.value` is a key — but data crossing a boundary (JSON, user input) carries no proof, so runtime validation is still your job there. Types vanish at the edges; validate at the edges.",
        },
        {
          type: "playground",
          id: "pluck-mirror",
          title: "pluck · the runtime mirror",
          height: 220,
          initialCode: `// Mirror of: const pluck = <T, K extends keyof T>(items: T[], key: K): T[K][]
const pluck = (items, key) => items.map((i) => i[key]);

const users = [
  { name: 'Ada', age: 36 },
  { name: 'Grace', age: 45 },
];

console.log(pluck(users, 'name')); // ['Ada', 'Grace'] — string[]
console.log(pluck(users, 'age'));  // [36, 45] — number[]

// The checking ended before this file ran: 'job' would have been
// rejected at the call site. Runtime keeps no trace of K.
`,
        },
        {
          type: "p",
          text: "The runtime body is a one-line `map` — all the intelligence lives in the constraint `K extends keyof T` and the computed return type `T[K][]`. Try calling `pluck` with a key that is not on the objects; JavaScript happily returns a list of `undefined`, while the TypeScript original would not have compiled. The playground is the proof of which layer does which job.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "`T extends Shape` means 'every T is at least a Shape' — capability inside, precision outside.",
            "`keyof T` is the union of key types; `T[K]` is indexed access to a property's type.",
            "`pluck<T, K extends keyof T>` computes a return type per call — no overloads, no `any`.",
            "Constraints are compile-time promises; validate anything that crosses a runtime boundary.",
          ],
        },
      ],
    },
    {
      seriesId: "ts-generics",
      slug: "conditional-types",
      number: 3,
      title: "Conditional Types & infer",
      excerpt:
        "Ternaries that run at compile time, infer as pattern matching for types, and Exclude rebuilt from nothing.",
      minutes: 11,
      publishedAt: "2026-12-08",
      prereqSlugs: ["constraints-keyof"],
      blocks: [
        {
          type: "p",
          text: "Once you have type variables and constraints, the next question is inevitable: can types *branch*? Yes — a conditional type is a ternary that runs at compile time, choosing between two types based on whether a pattern matches. Add `infer` and conditional types become pattern matching for types, which is how the standard library builds half of its cleverest utilities.",
        },
        { type: "h2", id: "types-as-ternaries", text: "Types as ternaries" },
        {
          type: "p",
          text: "`T extends U ? X : Y` reads exactly like the value-world ternary: *if* `T` is assignable to `U`, the whole expression is the type `X`; otherwise it is `Y`. The check is assignability — the same relation the compiler uses everywhere else — and the branch is chosen once per instantiation, when `T` is known. Until then the conditional simply sits there, unevaluated, like a function waiting for its arguments.",
        },
        {
          type: "code",
          lang: "ts",
          title: "is-string.ts",
          code: `type IsString<T> = T extends string ? true : false;

type A = IsString<'hello'>; // true
type B = IsString<number>;  // false
`,
        },
        { type: "h2", id: "infer-pattern-matching", text: "infer — pattern matching for types" },
        {
          type: "p",
          text: "On its own, a conditional can only answer yes or no. `infer` lets it *capture* what it saw: `T extends (infer E)[]` says 'if T is an array of something, call that something `E` and give it to me'. The compiler then solves `E` for you — it pattern-matches the structure and binds the hole. This is the mechanism behind `ReturnType`, `Parameters`, `Awaited` and friends: every one is a conditional type with an `infer` hole where the interesting part goes.",
        },
        {
          type: "code",
          lang: "ts",
          title: "element-type.ts",
          code: `type ElementType<T> = T extends (infer E)[] ? E : never;

type X = ElementType<string[]>;  // string
type Y = ElementType<number[]>;  // number
type Z = ElementType<string>;    // never (a string is not an array)
`,
        },
        { type: "h2", id: "exclude-unwrapped", text: "Exclude, unwrapped" },
        {
          type: "p",
          text: "The utilities you import daily are smaller than they look. `Exclude<T, U>` is one line: *if a member of `T` is assignable to `U`, drop it (`never`); otherwise keep it*. The subtle power move is **distribution**: when the checked type is a naked type parameter standing for a union, the conditional runs once *per member*, and the results collapse back into a union. That per-member loop is why `Exclude<'a' | 'b' | 'c', 'b'>` cleanly yields `'a' | 'c'` — `never` simply disappears from unions.",
        },
        {
          type: "code",
          lang: "ts",
          title: "my-exclude.ts",
          code: `type MyExclude<T, U> = T extends U ? never : T;

type Keys = 'a' | 'b' | 'c';
type WithoutB = MyExclude<Keys, 'b'>; // 'a' | 'c'
`,
        },
        {
          type: "playground",
          id: "exclude-mirror",
          title: "myExclude · the runtime mirror",
          height: 210,
          initialCode: `// Mirror of: type MyExclude<T, U> = T extends U ? never : T
// At runtime, a union is an array, and 'never' is 'not kept'.
const myExclude = (members, remove) =>
  members.filter((m) => !remove.includes(m));

const keys = ['a', 'b', 'c'];
console.log(myExclude(keys, ['b'])); // ['a', 'c']

// The type version distributes over 'a' | 'b' | 'c', keeping 'a' and
// 'c'. Same shape, same result — filter is the mental model.
`,
        },
        {
          type: "p",
          text: "Run it, then map each piece across the boundary: the union becomes an array, each conditional check becomes one `filter` predicate, and `never` becomes 'skip the member'. Distribution stops being a word from the handbook and becomes a loop you have already written.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "A conditional type is a compile-time ternary: `T extends U ? X : Y`.",
            "`infer E` binds the hole in a pattern, so the branch can use what it matched.",
            "Naked type parameters distribute: a union is checked member by member.",
            "`Exclude`, `ReturnType` and friends are conditional types you now own.",
          ],
        },
      ],
    },
    {
      seriesId: "ts-generics",
      slug: "mapped-types",
      number: 4,
      title: "Mapped Types & Modifiers",
      excerpt:
        "Loops in the type system: [K in keyof T], the ? and readonly modifiers, and building Partial and Readonly by hand.",
      minutes: 10,
      publishedAt: "2026-12-15",
      prereqSlugs: ["constraints-keyof"],
      blocks: [
        {
          type: "p",
          text: "Conditional types gave the type system branching. Mapped types give it a `for` loop: given an object type, build a *new* object type with one property per key of the original, each remapped however you like. Nearly every utility type in the standard library — `Partial`, `Required`, `Readonly`, `Pick` — is a one-line loop with this shape.",
        },
        { type: "h2", id: "loops-in-the-type-system", text: "Loops in the type system" },
        {
          type: "p",
          text: "`{ [K in keyof T]: ... }` declares a mapped type: `K` ranges over the keys of `T` (you met `keyof` last chapter), and for each `K` the property's type is whatever you write on the right. Use `T[K]` and you have cloned `T`. Because the loop iterates *the actual keys*, the clone tracks the original: add a field to `T` and every mapped type over `T` gains the field automatically. That is the difference between a mapped type and a hand-written copy.",
        },
        {
          type: "code",
          lang: "ts",
          title: "clone.ts",
          code: `type Clone<T> = {
  [K in keyof T]: T[K];
};

type Point = { x: number; y: number };
type Point2 = Clone<Point>; // { x: number; y: number }
`,
        },
        { type: "h2", id: "modifiers-readonly-and-optional", text: "Modifiers: readonly and ?" },
        {
          type: "p",
          text: "Two sigils change what the loop produces. `?` after the key makes each property optional; `readonly` before the key makes each property read-only. A loop over `keyof T` is *homomorphic* — it preserves the original modifiers — so `+?`/`+readonly` variants stack cleanly on top. With those two characters you can rebuild two of the most-used utility types in TypeScript, and understand them permanently.",
        },
        {
          type: "code",
          lang: "ts",
          title: "my-partial-readonly.ts",
          code: `type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

type User = { name: string; age: number };
type UserPatch = MyPartial<User>;   // { name?: string; age?: number }
type FrozenUser = MyReadonly<User>; // readonly { name: string; age: number }
`,
        },
        { type: "h2", id: "real-uses", text: "Real uses" },
        {
          type: "p",
          text: "The pattern earns its keep the moment your types describe *transitions*: an update payload is `Partial<User>` (write any subset), an API response that must not be mutated is `Readonly<User>`, a search-form state is `Partial<Filters>` until the user commits. Each is one mapped type away from the domain type, and each stays correct as the domain type grows — the loop re-runs at every compile, which is the whole maintenance story.",
        },
        {
          type: "playground",
          id: "partial-mirror",
          title: "toPartial · the runtime mirror",
          height: 250,
          initialCode: `// Mirror of: type MyPartial<T> = { [K in keyof T]?: T[K] }
// Runtime optionality shows up as key absence.
const toPartial = (obj) => {
  const out = {};
  for (const key of Object.keys(obj)) out[key] = obj[key];
  return out;
};

const user = { name: 'Ada', age: 36, admin: false };
const patch = toPartial({ age: 37 });

console.log(patch);           // { age: 37 } — a Partial<User> shape
console.log('name' in patch); // false: "optional" means "maybe absent"

// Mirror of MyReadonly: freeze instead of the readonly keyword.
const frozen = Object.freeze(toPartial(user));
frozen.name = 'Grace';        // silently refused (strict mode would throw)
console.log(frozen.name);     // 'Ada' — readonly, enforced at runtime
`,
        },
        {
          type: "p",
          text: "Two mirrors in one playground: `toPartial` shows optional as *absence* (a `Partial` at the type level is 'some keys missing' at the value level), and `Object.freeze` shows readonly as a refused write. Neither line of JavaScript knows a type exists — and that is the honest division of labor: the mapped type prevents the mistake from compiling, the runtime mirror shows what the concept means.",
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "`{ [K in keyof T]: ... }` is a loop that builds a new object type from T's real keys.",
            "`?` makes properties optional; `readonly` forbids writes; mapped types preserve existing modifiers.",
            "`Partial` and `Readonly` are one-line loops you can now write from memory.",
            "Domain transitions — patches, frozen responses, form state — are mapped types in disguise.",
          ],
        },
      ],
    },
    {
      seriesId: "ts-generics",
      slug: "event-emitter",
      number: 5,
      title: "A Type-Safe Event Emitter",
      excerpt:
        "Everything in the series so far, tied into one class: an event map, constrained keys, conditional payloads — no any, no stringly typed events.",
      minutes: 13,
      publishedAt: "2026-12-22",
      prereqSlugs: ["conditional-types", "mapped-types"],
      blocks: [
        {
          type: "p",
          text: "Time to spend the whole series in one place. An event emitter looks like the easiest class in any codebase — a dictionary of handlers and two methods — and it is also the classic home of `any`: any event name, any payload, any mistake. In this capstone we rebuild it with the event-map pattern, using a type parameter, a constraint, indexed access and one conditional type. Everything is on this page; nothing is magic anymore.",
        },
        { type: "h2", id: "the-stringly-typed-emitter", text: "The stringly-typed emitter" },
        {
          type: "p",
          text: "Here is the before-state, and it is probably familiar: `string` keys, `any` payloads, and a `Record` glueing them together. It works. It compiles. It is also a contract-free zone — misspell `login` as `logn` and you get silence forever, because no handler matches; pass the wrong payload and you find out at 3am in a user's browser, because `any` skipped the checking that would have caught it.",
        },
        {
          type: "code",
          lang: "ts",
          title: "emitter-stringly.ts",
          code: `class Emitter {
  private handlers: Record<string, ((payload: any) => void)[]> = {};

  on(event: string, handler: (payload: any) => void): void {
    (this.handlers[event] ??= []).push(handler);
  }

  emit(event: string, payload: any): void {
    (this.handlers[event] ?? []).forEach((h) => h(payload));
  }
}

emitter.on('logn', (user: any) => { /* typo: never fires, no error */ });
emitter.emit('login', { usr: { name: 'Ada' } }); /* typo: no error */
`,
        },
        { type: "h2", id: "an-event-map-typed", text: "An event map, typed" },
        {
          type: "p",
          text: "The fix starts with one interface that names the vocabulary: event names as keys, payload types as values. This is the **event map**, and it is the single source of truth for everything that follows. `logout` maps to `void` — the type-level sentence 'this event carries nothing' — which will matter in a moment, when the emit signature decides whether a payload may be passed at all.",
        },
        {
          type: "code",
          lang: "ts",
          title: "events.ts",
          code: `interface Events {
  login: { user: { name: string } };
  logout: void;
}
`,
        },
        { type: "h2", id: "tying-the-knot", text: "Tying the knot" },
        {
          type: "p",
          text: "Now the two signatures, and the trick that ties name to payload: a generic `E extends keyof Events`. Once the caller picks an event name, `E` is solved, and *both* the handler parameter type (`Events[E]`) and the payload rules are locked to that choice. Misspell the name and there is no `keyof Events` to match — a compile error at the call site, not silence in production. The conditional in `emit` is the last piece: for `void` events the payload parameter list is empty (`[]`), for everything else it is required (`[Events[E]]`). `logout` cannot be emitted with a payload; `login` cannot be emitted without one.",
        },
        {
          type: "code",
          lang: "ts",
          title: "emitter-typed.ts",
          code: `function on<E extends keyof Events>(
  event: E,
  handler: (payload: Events[E]) => void
): void;

function emit<E extends keyof Events>(
  event: E,
  ...args: Events[E] extends void ? [] : [Events[E]]
): void;

// E = 'login' locks the payload to { user: { name: string } }
on('login', (e) => console.log(e.user.name));
emit('login', { user: { name: 'Ada' } });

// emit('login');        // Error: payload required for 'login'
// emit('logout', {});   // Error: 'logout' carries void
// emit('logn', ...);    // Error: no such event
`,
        },
        {
          type: "playground",
          id: "emitter-mirror",
          title: "emitter · the runtime mirror",
          height: 260,
          initialCode: `// Runtime mirror of the event-map emitter (types in comments).
const handlers = {}; // TS: Record<keyof Events, handler lists>

const on = (event, handler) => {
  handlers[event] = handlers[event] || [];
  handlers[event].push(handler);
};
const emit = (event, payload) => {
  (handlers[event] || []).forEach((h) => h(payload));
};

// Events: { login: { user }, logout: void }
on('login', (e) => console.log('login:', e.user.name));
emit('login', { user: { name: 'Ada' } }); // payload required

// Your turn: register a 'logout' handler — void means no payload —
// then emit 'logout'. What does your handler receive?
`,
        },
        {
          type: "p",
          text: "Register the `logout` handler and emit it: the handler receives `undefined`, which is the runtime face of `void` — the event map promised there is nothing to read, and the runtime agrees. Notice, too, what the playground cannot show you: it will happily accept `emit('logn', ...)` and stay silent, because the stringly-typed runtime is exactly where the type system was standing guard. The diff below is the whole refactor in one flip: same runtime shape, the types tighten around it.",
        },
        {
          type: "diff",
          title: "Stringly-typed to event-map emitter",
          before: `class Emitter {
  private handlers: Record<string, ((payload: any) => void)[]> = {};

  on(event: string, handler: (payload: any) => void): void {
    (this.handlers[event] ??= []).push(handler);
  }

  emit(event: string, payload: any): void {
    (this.handlers[event] ?? []).forEach((h) => h(payload));
  }
}`,
          after: `interface Events {
  login: { user: { name: string } };
  logout: void;
}

class Emitter {
  private handlers: Partial<Record<keyof Events, ((payload: any) => void)[]>> = {};

  on<E extends keyof Events>(
    event: E,
    handler: (payload: Events[E]) => void
  ): void {
    (this.handlers[event] ??= []).push(handler as (payload: any) => void);
  }

  emit<E extends keyof Events>(
    event: E,
    ...args: Events[E] extends void ? [] : [Events[E]]
  ): void {
    (this.handlers[event] ?? []).forEach((h) => h(args[0]));
  }
}`,
        },
        { type: "h2", id: "recap", text: "Recap" },
        {
          type: "list",
          items: [
            "An event map — names as keys, payloads as values, `void` for none — is the single source of truth.",
            "`E extends keyof Events` ties the handler's payload type to the event name the caller picked.",
            "A conditional parameter list makes `void` events payload-free at compile time.",
            "The runtime stays a plain dictionary of handlers; every improvement lives in the signatures.",
          ],
        },
      ],
    },
  ],
};
