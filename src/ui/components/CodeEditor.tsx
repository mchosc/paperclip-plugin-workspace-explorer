import { useEffect, useRef, useCallback } from "react";
import { EditorView, keymap } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { basicSetup } from "codemirror";
import { syntaxHighlighting } from "@codemirror/language";
import { getLanguageExtension } from "../lib/codemirror-languages";
import {
  editorDarkTheme,
  editorLightTheme,
  darkHighlighting,
  lightHighlighting,
} from "../lib/codemirror-themes";

interface CodeEditorProps {
  content: string;
  filePath: string;
  isDarkMode: boolean;
  height: number | null;
  readOnly?: boolean;
  onSave?: (content: string) => void;
}

export function CodeEditor({
  content,
  filePath,
  isDarkMode,
  height,
  readOnly = false,
  onSave,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  // Track latest content ref for save handler
  const getContent = useCallback(() => {
    return viewRef.current?.state.doc.toString() ?? content;
  }, [content]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clean up previous editor
    viewRef.current?.destroy();

    const extensions = [
      basicSetup,
      isDarkMode ? editorDarkTheme : editorLightTheme,
      isDarkMode ? darkHighlighting : lightHighlighting,
      getLanguageExtension(filePath),
      EditorView.lineWrapping,
    ];

    if (readOnly) {
      extensions.push(EditorState.readOnly.of(true));
    }

    if (onSave) {
      extensions.push(
        keymap.of([
          {
            key: "Mod-s",
            run: (view) => {
              onSave(view.state.doc.toString());
              return true;
            },
          },
        ]),
      );
    }

    const state = EditorState.create({ doc: content, extensions });
    const view = new EditorView({ state, parent: containerRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [content, filePath, isDarkMode, readOnly]);

  return (
    <div
      ref={containerRef}
      style={{
        height: height ?? "100%",
        overflow: "hidden",
        borderRadius: 6,
        border: "1px solid var(--border)",
      }}
    />
  );
}
