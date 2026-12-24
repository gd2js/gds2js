<script setup lang="ts">
import { onMounted } from "vue";

import MonacoEditor from "./components/MonacoEditor.vue";
import OutputPanel from "./components/OutputPanel.vue";
import PlaygroundHeader from "./components/PlaygroundHeader.vue";
import { usePlayground } from "./composables/usePlayground";

const {
  sampleNames,
  sampleIndex,
  source,
  status,
  statusText,
  autoRun,
  isRunning,
  logs,
  output,
  astText,
  generated,
  failure,
  hasRun,
  run,
  clear,
  selectSample,
  toggleAutoRun,
} = usePlayground();

onMounted(() => {
  void run();
});
</script>

<template>
  <div class="playground">
    <PlaygroundHeader
      :sample-names="sampleNames"
      :sample-index="sampleIndex"
      :status="status"
      :status-text="statusText"
      :auto-run="autoRun"
      :is-running="isRunning"
      @sample-change="selectSample"
      @toggle-auto-run="toggleAutoRun"
      @run="run"
      @clear="clear"
    />

    <main class="workspace">
      <section class="editor-pane" aria-label="GDScript 源码">
        <div class="pane-tabs">
          <button class="file-tab is-active" type="button" aria-current="true">
            <span class="file-icon" aria-hidden="true">G</span>
            <span>input.gd</span>
          </button>
          <span class="pane-meta">GDScript 4.x</span>
        </div>
        <div class="editor-host">
          <MonacoEditor v-model="source" language="gdscript" @run="run" />
        </div>
      </section>

      <section class="output-pane" aria-label="运行与诊断输出">
        <OutputPanel
          :output="output"
          :logs="logs"
          :ast-text="astText"
          :generated="generated"
          :failure="failure"
          :has-run="hasRun"
        />
      </section>
    </main>
  </div>
</template>

<style scoped>
.playground {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  width: 100%;
  height: 100%;
  min-width: 0;
  background: var(--panel);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  min-height: 0;
}

.editor-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border-right: 1px solid var(--border);
  background: var(--panel);
}

.pane-tabs {
  display: flex;
  align-items: stretch;
  flex: 0 0 auto;
  height: 40px;
  border-bottom: 1px solid var(--border);
  background: var(--panel);
}

.file-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-bottom: 2px solid var(--accent);
  background: transparent;
  color: var(--text);
  padding: 0 16px;
  cursor: default;
  font-size: 13px;
  font-weight: 600;
}

.file-icon {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 10px;
  font-weight: 800;
}

.pane-meta {
  align-self: center;
  margin-left: auto;
  padding: 0 16px;
  color: var(--muted);
  font-size: 12px;
}

.editor-host {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--panel);
}

.output-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--panel);
}
</style>
