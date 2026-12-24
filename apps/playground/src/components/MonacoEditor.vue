<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue";
import * as monaco from "monaco-editor/editor/editor.api";

const props = withDefaults(defineProps<{ language?: string }>(), { language: "gdscript" });
const emit = defineEmits<{ run: [] }>();
const value = defineModel<string>({ required: true });
const host = useTemplateRef<HTMLDivElement>("host");

let editor: monaco.editor.IStandaloneCodeEditor | null = null;
let changeSubscription: monaco.IDisposable | null = null;

onMounted(() => {
  const element = host.value;
  if (element === null) return;

  const instance = monaco.editor.create(element, {
    value: value.value,
    language: props.language,
    theme: "gds2js-light",
    automaticLayout: true,
    minimap: { enabled: false },
    glyphMargin: false,
    lineNumbersMinChars: 3,
    folding: true,
    smoothScrolling: true,
    cursorBlinking: "smooth",
    renderLineHighlight: "line",
    renderWhitespace: "selection",
    scrollBeyondLastLine: false,
    wordWrap: "off",
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    bracketPairColorization: { enabled: false },
    scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10, useShadows: false },
    padding: { top: 12, bottom: 12 },
    fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
    fontSize: 14,
    lineHeight: 22,
  });

  instance.getModel()?.updateOptions({ tabSize: 4, insertSpaces: true });
  changeSubscription = instance.onDidChangeModelContent(() => {
    const next = instance.getValue();
    if (next !== value.value) value.value = next;
  });
  instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => emit("run"));
  editor = instance;
});

watch(
  () => value.value,
  (next) => {
    if (editor !== null && editor.getValue() !== next) editor.setValue(next);
  },
);

onBeforeUnmount(() => {
  changeSubscription?.dispose();
  changeSubscription = null;
  editor?.dispose();
  editor = null;
});
</script>

<template>
  <div ref="host" class="monaco-editor-host"></div>
</template>

<style scoped>
.monaco-editor-host {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
</style>
