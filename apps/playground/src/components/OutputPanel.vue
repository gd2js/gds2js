<script setup lang="ts">
import { computed, shallowRef } from "vue";

import type { LogEntry } from "../compiler";
import LogList from "./LogList.vue";

type OutputTab = "preview" | "ast" | "typescript" | "log";

interface TabDefinition {
  readonly id: OutputTab;
  readonly label: string;
}

const tabs: readonly TabDefinition[] = [
  { id: "preview", label: "PREVIEW" },
  { id: "ast", label: "AST" },
  { id: "typescript", label: "TYPESCRIPT" },
  { id: "log", label: "LOG" },
];

defineProps<{
  output: readonly LogEntry[];
  logs: readonly LogEntry[];
  astText: string;
  generated: string;
  failure: string | null;
  hasRun: boolean;
}>();

const activeTab = shallowRef<OutputTab>("preview");
const activeLabel = computed(() => {
  const tab = tabs.find((item) => item.id === activeTab.value);
  return tab?.label ?? "";
});
</script>

<template>
  <div class="output-panel">
    <div class="tabbar" role="tablist" aria-label="输出视图">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="tab"
        :class="{ 'is-active': activeTab === tab.id }"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.id"
        aria-controls="output-panel"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
        <span v-if="tab.id === 'log' && logs.length > 0" class="tab-count">{{ logs.length }}</span>
      </button>
    </div>

    <div id="output-panel" class="panel-body" role="tabpanel" :aria-label="activeLabel">
      <div v-if="activeTab === 'log'" class="log-pane">
        <LogList :entries="logs" />
      </div>

      <div v-else-if="failure !== null" class="failure-wrap">
        <div class="failure-card">
          <div class="failure-title">编译失败</div>
          <pre class="failure-message">{{ failure }}</pre>
        </div>
      </div>

      <div v-else-if="activeTab === 'preview'" class="preview-pane">
        <div v-if="output.length > 0" class="console">
          <div
            v-for="(entry, index) in output"
            :key="`${entry.at}-${index}`"
            class="console-line"
            :class="`is-${entry.level}`"
          >
            <span v-if="entry.scope !== 'print'" class="console-scope">{{ entry.scope }}</span>
            <span class="console-text">{{ entry.message }}</span>
          </div>
        </div>
        <div v-else class="empty-state">
          <span class="empty-mark" aria-hidden="true">G</span>
          <p>{{ hasRun ? "程序没有输出。" : "点击运行查看输出。" }}</p>
        </div>
      </div>

      <div v-else-if="activeTab === 'ast'" class="code-pane">
        <pre v-if="astText.length > 0" class="code-output">{{ astText }}</pre>
        <div v-else class="empty-state">
          <p>运行后生成 AST JSON。</p>
        </div>
      </div>

      <div v-else class="code-pane">
        <pre v-if="generated.length > 0" class="code-output">{{ generated }}</pre>
        <div v-else class="empty-state">
          <p>运行后生成 TypeScript。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.output-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--panel);
}

.tabbar {
  display: flex;
  align-items: stretch;
  flex: 0 0 auto;
  height: 40px;
  padding: 0 4px;
  border-bottom: 1px solid var(--border);
  background: var(--panel);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #64748b;
  padding: 0 14px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.tab:hover {
  color: var(--text);
}

.tab.is-active {
  color: var(--text);
  border-bottom-color: var(--accent);
}

.tab-count {
  display: inline-grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #e2e8f0;
  color: #475569;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0;
}

.panel-body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.preview-pane {
  height: 100%;
  overflow: auto;
  padding: 24px 28px;
  background: var(--panel);
}

.console {
  font-family: var(--code-font);
  font-size: 14px;
  line-height: 1.85;
  color: var(--text);
}

.console-line {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.console-line.is-error {
  color: #b91c1c;
}

.console-scope {
  flex: 0 0 auto;
  color: #b45309;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.console-line.is-error .console-scope {
  color: #b91c1c;
}

.console-text {
  min-width: 0;
}

.code-pane {
  height: 100%;
  overflow: auto;
  background: #fbfcfd;
}

.code-output {
  margin: 0;
  padding: 16px 20px;
  color: #334155;
  font-family: var(--code-font);
  font-size: 12.5px;
  line-height: 1.65;
  white-space: pre;
  tab-size: 2;
}

.failure-wrap {
  height: 100%;
  overflow: auto;
  padding: 24px 28px;
}

.failure-card {
  border: 1px solid #fecaca;
  border-radius: 8px;
  background: #fef2f2;
  padding: 12px 14px;
}

.failure-title {
  margin-bottom: 6px;
  color: #b91c1c;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.failure-message {
  margin: 0;
  color: #991b1b;
  font-family: var(--code-font);
  font-size: 12.5px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--muted);
  font-size: 14px;
}

.empty-state p {
  margin: 0;
}

.empty-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: #ffffff;
  color: var(--accent);
  font-size: 17px;
  font-weight: 800;
}

.log-pane {
  height: 100%;
  overflow: auto;
}

.tab:focus-visible {
  outline: 2px solid rgba(66, 184, 131, 0.45);
  outline-offset: -2px;
}
</style>
