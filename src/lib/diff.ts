// A real line diff: classic LCS over the two line arrays, emitted as tokens.
// O(n*m) DP with a size guard that falls back to plain remove-then-add.

export type DiffLineType = "same" | "add" | "del";

export interface DiffToken {
  type: DiffLineType;
  text: string;
  /** 1-based line number on the before side (del/same lines only) */
  aLine?: number;
  /** 1-based line number on the after side (add/same lines only) */
  bLine?: number;
}

export interface DiffCounts {
  added: number;
  removed: number;
}

const MAX_CELLS = 250_000;

function splitLines(source: string): string[] {
  const lines = source.split("\n");
  // A trailing newline produces a phantom last line — drop it.
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

export function diffLines(before: string, after: string): DiffToken[] {
  const a = splitLines(before);
  const b = splitLines(after);
  const n = a.length;
  const m = b.length;

  // dp[i][j] = LCS length of a[i..] and b[j..]
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0),
  );

  if (n * m <= MAX_CELLS) {
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] =
          a[i] === b[j]
            ? dp[i + 1][j + 1] + 1
            : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  let aNum = 1;
  let bNum = 1;

  const pushDel = (text: string) => {
    tokens.push({ type: "del", text, aLine: aNum++ });
  };
  const pushAdd = (text: string) => {
    tokens.push({ type: "add", text, bLine: bNum++ });
  };

  while (i < n && j < m) {
    if (a[i] === b[j]) {
      tokens.push({
        type: "same",
        text: a[i],
        aLine: aNum++,
        bLine: bNum++,
      });
      i++;
      j++;
    } else if (n * m > MAX_CELLS || dp[i + 1][j] >= dp[i][j + 1]) {
      pushDel(a[i]);
      i++;
    } else {
      pushAdd(b[j]);
      j++;
    }
  }
  while (i < n) pushDel(a[i++]);
  while (j < m) pushAdd(b[j++]);

  return tokens;
}

export function diffCounts(tokens: DiffToken[]): DiffCounts {
  let added = 0;
  let removed = 0;
  for (const t of tokens) {
    if (t.type === "add") added++;
    else if (t.type === "del") removed++;
  }
  return { added, removed };
}
