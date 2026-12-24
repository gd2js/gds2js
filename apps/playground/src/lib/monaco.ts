import * as monaco from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";

import { gdscriptLanguageConfiguration, gdscriptTokens } from "./gdscript-language";

let setupDone = false;

export function setupMonaco(): void {
  if (setupDone) return;
  setupDone = true;

  globalThis.MonacoEnvironment = {
    getWorker: () => new EditorWorker(),
  };

  monaco.languages.register({
    id: "gdscript",
    extensions: [".gd"],
    aliases: ["GDScript", "gdscript"],
  });
  monaco.languages.setLanguageConfiguration("gdscript", gdscriptLanguageConfiguration);
  monaco.languages.setMonarchTokensProvider("gdscript", gdscriptTokens);

  monaco.editor.defineTheme("gds2js-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "a626a4" },
      { token: "type", foreground: "267f99" },
      { token: "constant", foreground: "986801" },
      { token: "predefined", foreground: "795e26" },
      { token: "annotation", foreground: "7c3aed" },
      { token: "string", foreground: "2e7d32" },
      { token: "string.escape", foreground: "2e7d32" },
      { token: "number", foreground: "b45309" },
      { token: "comment", foreground: "8a94a6", fontStyle: "italic" },
      { token: "operator", foreground: "475569" },
    ],
    colors: {
      "editor.background": "#ffffff",
      "editor.foreground": "#1f2937",
      "editorLineNumber.foreground": "#9aa4b2",
      "editorLineNumber.activeForeground": "#475569",
      "editor.lineHighlightBackground": "#f7f9fc",
      "editor.lineHighlightBorder": "#00000000",
      "editorCursor.foreground": "#42b883",
      "editor.selectionBackground": "#34d39955",
      "editorIndentGuide.background1": "#eef1f5",
      "editorIndentGuide.activeBackground1": "#d7dde6",
      "editorWhitespace.foreground": "#e5e7eb",
      "editorGutter.background": "#ffffff",
      "scrollbarSlider.background": "#cbd5e180",
      "scrollbarSlider.hoverBackground": "#94a3b880",
      "scrollbarSlider.activeBackground": "#64748b80",
    },
  });
}
