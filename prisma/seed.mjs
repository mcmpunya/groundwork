// Seed the Groundwork discussion threads. Idempotent: wipes all comments, then
// inserts the curated seed set with fixed timestamps.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seedComments = [
  {
    chapterId: "async-js/the-call-stack",
    author: "Maya Chen",
    body: "The macrotask vs microtask ordering demo finally made the interview question click. Pun intended.",
    createdAt: new Date("2026-12-02T10:14:00Z"),
  },
  {
    chapterId: "async-js/the-call-stack",
    author: "devraj",
    body: "Worth a footnote: requestAnimationFrame callbacks fire at a different point than setTimeout(fn, 0). Would love a follow-up chapter on rendering order.",
    createdAt: new Date("2026-12-04T18:02:00Z"),
  },
  {
    chapterId: "async-js/promises",
    author: "Sofia K.",
    body: "Wrapping setTimeout in a promise and then chaining it live in the playground was the exact aha moment I needed.",
    createdAt: new Date("2026-12-08T09:31:00Z"),
  },
  {
    chapterId: "async-js/async-await",
    author: "Alex Rivera",
    body: "The for-of vs forEach section should be required reading. I lost a full day to exactly that bug last sprint.",
    createdAt: new Date("2026-12-22T14:47:00Z"),
  },
  {
    chapterId: "async-js/cancellation",
    author: "tomasz_w",
    body: "Finally an AbortController explanation that does not start and end with fetch(). Excellent chapter.",
    createdAt: new Date("2026-12-25T20:05:00Z"),
  },
  {
    chapterId: "ts-generics/constraints-keyof",
    author: "Jules",
    body: "keyof felt like magic until I mirrored pluck() in plain JS in the playground. More series like this please.",
    createdAt: new Date("2026-12-10T12:20:00Z"),
  },
  {
    chapterId: "ts-generics/event-emitter",
    author: "Priya N.",
    body: "Took the event-map emitter pattern straight to work the same week. The capstone alone is worth the whole series.",
    createdAt: new Date("2026-12-23T16:40:00Z"),
  },
  {
    chapterId: "state-machines/why-booleans-fail",
    author: "Marcus H.",
    body: "Our dashboard had six booleans. We counted forty impossible states. Six. Forty. This chapter is spot on.",
    createdAt: new Date("2026-12-10T08:15:00Z"),
  },
  {
    chapterId: "state-machines/async-states",
    author: "kenji.dev",
    body: "Framing retry as an event instead of a reset cleaned up our error handling massively. The guard examples were great.",
    createdAt: new Date("2026-12-18T11:56:00Z"),
  },
  {
    chapterId: "state-machines/diagram-to-code",
    author: "robyn",
    body: "Loved that this chapter points back at the prerequisite map on the series page as a state machine in the wild.",
    createdAt: new Date("2026-12-20T19:23:00Z"),
  },
];

async function main() {
  await prisma.comment.deleteMany();
  const result = await prisma.comment.createMany({ data: seedComments });
  console.log(`Seeded ${result.count} comments.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
