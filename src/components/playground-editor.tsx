"use client";

import { useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView } from "@codemirror/view";

/**
 * The default light theme, restyled to match Groundwork's palette; dim mode
 * uses One Dark. Loaded with next/dynamic (ssr: false) by playground.tsx.
 */

const lightTheme = EditorView.theme({
  "&": { backgroundColor: "var(--code-bg)", color: "var(--text)" },
  "&.cm-focused": { outline: "none" },
  ".cm-gutters": {
    backgroundColor: "var(--code-bg)",
    color: "var(--muted)",
    border: "none",
  },
  ".cm-lineNumbers .cm-gutterElement": { color: "var(--muted)" },
  ".cm-activeLine": {
    backgroundColor: "color-mix(in srgb, var(--surface2) 70%, transparent)",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "color-mix(in srgb, var(--surface2) 70%, transparent)",
    color: "var(--text)",
  },
  ".cm-content": { fontFamily: "var(--font-mono)" },
  ".cm-cursor": { borderLeftColor: "var(--primary)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "color-mix(in srgb, var(--primary) 20%, transparent)",
  },
  ".cm-tooltip": {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
  },
});

function useDimMode(): boolean {
  const [dim, setDim] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dim")
      : false,
  );

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDim(root.classList.contains("dim"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return dim;
}

export function PlaygroundEditor({
  value,
  height,
  onChange,
}: {
  value: string;
  height: number;
  onChange: (next: string) => void;
}) {
  const dim = useDimMode();

  return (
    <CodeMirror
      value={value}
      height={`${height}px`}
      theme={dim ? oneDark : lightTheme}
      extensions={[javascript()]}
      onChange={onChange}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: true,
        autocompletion: false,
        searchKeymap: false,
        closeBrackets: true,
        bracketMatching: true,
      }}
      className="text-[13px]"
      aria-label="Code editor"
    />
  );
}
