import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";

const editorBaseTheme = {
  "&": { height: "100%" },
  ".cm-scroller": {
    overflow: "auto",
    fontFamily:
      "ui-monospace, SFMono-Regular, SF Mono, Menlo, Monaco, Consolas, Liberation Mono, monospace",
    fontSize: "13px",
    lineHeight: "1.6",
  },
  ".cm-content": { padding: "12px 14px 18px" },
};

export const editorDarkTheme = EditorView.theme(
  {
    ...editorBaseTheme,
    "&": { ...editorBaseTheme["&"], backgroundColor: "oklch(0.23 0.02 255)", color: "oklch(0.93 0.01 255)" },
    ".cm-gutters": { backgroundColor: "oklch(0.25 0.015 255)", color: "oklch(0.74 0.015 255)", borderRight: "1px solid oklch(0.34 0.01 255)" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "oklch(0.30 0.012 255 / 0.55)" },
    ".cm-selectionBackground, .cm-content ::selection": { backgroundColor: "oklch(0.42 0.02 255 / 0.45)" },
    "&.cm-focused .cm-selectionBackground": { backgroundColor: "oklch(0.47 0.025 255 / 0.5)" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "oklch(0.93 0.01 255)" },
    ".cm-matchingBracket": { backgroundColor: "oklch(0.37 0.015 255 / 0.5)", color: "oklch(0.95 0.01 255)", outline: "none" },
    ".cm-nonmatchingBracket": { color: "oklch(0.70 0.08 24)" },
  },
  { dark: true },
);

export const editorLightTheme = EditorView.theme({
  ...editorBaseTheme,
  "&": { ...editorBaseTheme["&"], backgroundColor: "color-mix(in oklab, var(--card) 92%, var(--background))", color: "var(--foreground)" },
  ".cm-content": { ...editorBaseTheme[".cm-content"], caretColor: "var(--foreground)" },
  ".cm-gutters": { backgroundColor: "color-mix(in oklab, var(--card) 96%, var(--background))", color: "var(--muted-foreground)", borderRight: "1px solid var(--border)" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "color-mix(in oklab, var(--accent) 52%, transparent)" },
  ".cm-selectionBackground, .cm-content ::selection": { backgroundColor: "color-mix(in oklab, var(--accent) 72%, transparent)" },
  "&.cm-focused .cm-selectionBackground": { backgroundColor: "color-mix(in oklab, var(--accent) 84%, transparent)" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "color-mix(in oklab, var(--foreground) 88%, transparent)" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in oklab, var(--accent) 45%, transparent)", color: "var(--foreground)", outline: "none" },
  ".cm-nonmatchingBracket": { color: "var(--destructive)" },
});

const editorDarkHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: "oklch(0.78 0.025 265)" },
  { tag: [tags.name, tags.variableName], color: "oklch(0.88 0.01 255)" },
  { tag: [tags.string, tags.special(tags.string)], color: "oklch(0.80 0.02 170)" },
  { tag: [tags.number, tags.bool, tags.null], color: "oklch(0.79 0.02 95)" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "oklch(0.64 0.01 255)" },
  { tag: [tags.function(tags.variableName), tags.labelName], color: "oklch(0.84 0.018 220)" },
  { tag: [tags.typeName, tags.className], color: "oklch(0.82 0.02 245)" },
  { tag: [tags.operator, tags.punctuation], color: "oklch(0.77 0.01 255)" },
  { tag: [tags.invalid, tags.deleted], color: "oklch(0.70 0.08 24)" },
]);

const editorLightHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: "oklch(0.45 0.07 270)" },
  { tag: [tags.name, tags.variableName], color: "oklch(0.28 0.01 255)" },
  { tag: [tags.string, tags.special(tags.string)], color: "oklch(0.45 0.06 165)" },
  { tag: [tags.number, tags.bool, tags.null], color: "oklch(0.48 0.08 90)" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "oklch(0.53 0.01 255)" },
  { tag: [tags.function(tags.variableName), tags.labelName], color: "oklch(0.42 0.07 220)" },
  { tag: [tags.typeName, tags.className], color: "oklch(0.40 0.06 245)" },
  { tag: [tags.operator, tags.punctuation], color: "oklch(0.36 0.01 255)" },
  { tag: [tags.invalid, tags.deleted], color: "oklch(0.55 0.16 24)" },
]);

export const darkHighlighting = syntaxHighlighting(editorDarkHighlightStyle);
export const lightHighlighting = syntaxHighlighting(editorLightHighlightStyle);
