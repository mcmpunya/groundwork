// A tiny JavaScript/TypeScript tokenizer for static code blocks: keywords,
// strings, comments, numbers, function names and capitalized type names.
// Returns flat tokens that CodeBlock maps to colored spans. Deliberately
// regex-free (a small state scanner) so it is fast and dependency-free.

export type TokenKind =
  | "txt"
  | "kw"
  | "bool"
  | "str"
  | "com"
  | "num"
  | "fn"
  | "type"
  | "punct";

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  "await", "break", "case", "catch", "class", "const", "continue", "debugger",
  "default", "delete", "do", "else", "enum", "export", "extends", "finally",
  "for", "from", "function", "get", "if", "implements", "import", "in",
  "instanceof", "interface", "let", "of", "return", "set", "static", "super",
  "switch", "this", "throw", "try", "type", "typeof", "var", "void", "while",
  "with", "yield", "as", "asserts", "declare", "abstract", "public", "private",
  "protected", "readonly", "keyof", "infer", "is", "satisfies", "async",
]);

const LITERALS = new Set([
  "true",
  "false",
  "null",
  "undefined",
  "NaN",
  "Infinity",
]);

const ID_START = /[A-Za-z_$]/;
const ID_PART = /[A-Za-z0-9_$]/;
const DIGIT = /[0-9]/;

export function tokenize(code: string): CodeToken[] {
  const raw: CodeToken[] = [];
  let i = 0;
  const len = code.length;

  const push = (kind: TokenKind, text: string) => {
    raw.push({ kind, text });
  };

  while (i < len) {
    const ch = code[i];

    // line comment
    if (ch === "/" && code[i + 1] === "/") {
      let j = i + 2;
      while (j < len && code[j] !== "\n") j++;
      push("com", code.slice(i, j));
      i = j;
      continue;
    }

    // block comment
    if (ch === "/" && code[i + 1] === "*") {
      let j = i + 2;
      while (j < len && !(code[j] === "*" && code[j + 1] === "/")) j++;
      j = Math.min(j + 2, len);
      push("com", code.slice(i, j));
      i = j;
      continue;
    }

    // strings (single, double, template) with escape handling
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      let j = i + 1;
      while (j < len) {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      push("str", code.slice(i, Math.min(j, len)));
      i = Math.min(j, len);
      continue;
    }

    // numbers: hex/binary/octal, or decimal with dots, underscores, exponent
    if (DIGIT.test(ch)) {
      let j = i;
      if (ch === "0" && /[xXbBoO]/.test(code[i + 1] ?? "")) {
        j = i + 2;
        while (j < len && /[0-9a-fA-F_]/.test(code[j])) j++;
      } else {
        while (j < len && (DIGIT.test(code[j]) || code[j] === "_" || code[j] === ".")) j++;
        if (
          /[eE]/.test(code[j] ?? "") &&
          (DIGIT.test(code[j + 1] ?? "") ||
            ((code[j + 1] === "+" || code[j + 1] === "-") &&
              DIGIT.test(code[j + 2] ?? "")))
        ) {
          j += 2;
          while (j < len && (DIGIT.test(code[j]) || code[j] === "_")) j++;
        }
      }
      push("num", code.slice(i, j));
      i = j;
      continue;
    }

    // identifiers / keywords / literals
    if (ID_START.test(ch)) {
      let j = i + 1;
      while (j < len && ID_PART.test(code[j])) j++;
      const word = code.slice(i, j);
      if (KEYWORDS.has(word)) push("kw", word);
      else if (LITERALS.has(word)) push("bool", word);
      else if (ch >= "A" && ch <= "Z") push("type", word);
      else {
        // function name: identifier directly followed by "("
        let k = j;
        while (k < len && (code[k] === " " || code[k] === "\t")) k++;
        push(code[k] === "(" ? "fn" : "txt", word);
      }
      i = j;
      continue;
    }

    // punctuation (single char)
    push("punct", ch);
    i += 1;
  }

  // merge runs of the same kind to keep React node counts low
  const merged: CodeToken[] = [];
  for (const tok of raw) {
    const last = merged[merged.length - 1];
    if (last && last.kind === tok.kind && tok.kind !== "str") {
      last.text += tok.text;
    } else {
      merged.push({ ...tok });
    }
  }
  return merged;
}
