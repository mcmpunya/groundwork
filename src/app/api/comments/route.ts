import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isKnownChapterId } from "@/lib/content";

const MAX_AUTHOR = 60;
const MAX_BODY = 2000;

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const chapterId = searchParams.get("chapterId");

  if (!chapterId) {
    return badRequest("chapterId is required.");
  }
  if (!isKnownChapterId(chapterId)) {
    return badRequest("Unknown chapterId.");
  }

  try {
    const comments = await db.comment.findMany({
      where: { chapterId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ comments });
  } catch (e) {
    console.error("GET /api/comments failed", e);
    return NextResponse.json(
      { error: "Could not load comments." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return badRequest("Body must be JSON.");
  }

  const { chapterId, author, body } = (payload ?? {}) as {
    chapterId?: unknown;
    author?: unknown;
    body?: unknown;
  };

  if (typeof chapterId !== "string" || chapterId.length === 0) {
    return badRequest("chapterId is required.");
  }
  if (!isKnownChapterId(chapterId)) {
    return badRequest("Unknown chapterId.");
  }
  if (author !== undefined && author !== null && typeof author !== "string") {
    return badRequest("author must be a string.");
  }
  if (typeof body !== "string") {
    return badRequest("body must be a string.");
  }

  const trimmedAuthor =
    author === undefined || author === null ? "" : author.trim();
  if (trimmedAuthor.length > MAX_AUTHOR) {
    return badRequest(`author must be at most ${MAX_AUTHOR} characters.`);
  }
  const finalAuthor = trimmedAuthor.length > 0 ? trimmedAuthor : "Guest";

  const trimmedBody = body.trim();
  if (trimmedBody.length < 1) {
    return badRequest("body cannot be empty.");
  }
  if (trimmedBody.length > MAX_BODY) {
    return badRequest(`body must be at most ${MAX_BODY} characters.`);
  }

  try {
    const comment = await db.comment.create({
      data: {
        chapterId,
        author: finalAuthor,
        body: trimmedBody,
      },
    });
    return NextResponse.json({ comment }, { status: 201 });
  } catch (e) {
    console.error("POST /api/comments failed", e);
    return NextResponse.json(
      { error: "Could not post the comment." },
      { status: 500 },
    );
  }
}
