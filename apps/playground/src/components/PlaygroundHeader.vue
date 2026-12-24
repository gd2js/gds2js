<script setup lang="ts">
import type { PlaygroundStatus } from "../composables/usePlayground";

defineProps<{
  sampleNames: readonly string[];
  sampleIndex: number;
  status: PlaygroundStatus;
  statusText: string;
  autoRun: boolean;
  isRunning: boolean;
}>();

const emit = defineEmits<{
  "sample-change": [index: number];
  "toggle-auto-run": [];
  run: [];
  clear: [];
}>();

function onSampleChange(event: Event): void {
  const target = event.target;
  if (target instanceof HTMLSelectElement) emit("sample-change", Number(target.value));
}
</script>

<template>
  <header class="topbar">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true">G</span>
      <h1 class="brand-title">GDScript Playground</h1>
    </div>

    <div class="toolbar">
      <label class="select-field">
        <span class="select-label">示例</span>
        <select :value="sampleIndex" @change="onSampleChange">
          <option v-for="(name, index) in sampleNames" :key="name" :value="index">{{ name }}</option>
        </select>
      </label>

      <button
        class="toggle"
        :class="{ 'is-on': autoRun }"
        type="button"
        :aria-pressed="autoRun"
        @click="emit('toggle-auto-run')"
      >
        AUTO {{ autoRun ? "ON" : "OFF" }}
      </button>

      <button class="run-button" type="button" :disabled="isRunning" @click="emit('run')">
        <span class="run-icon" aria-hidden="true">▶</span>
        <span>{{ isRunning ? "运行中" : "运行" }}</span>
        <span class="shortcut" aria-hidden="true">
          <kbd>Ctrl</kbd><span>+</span><kbd>Enter</kbd>
        </span>
      </button>

      <button class="clear-button" type="button" @click="emit('clear')">清空</button>

      <span class="status" :class="`is-${status}`" role="status" aria-live="polite">
        <span class="status-dot" aria-hidden="true"></span>
        {{ statusText }}
      </span>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  height: 58px;
  padding: 0 20px;
  border-bottom: 1px solid var(--border);
  background: var(--panel);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
  min-width: 0;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: linear-gradient(135deg, #4ecb96, #2f8f65);
  color: #ffffff;
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
}

.brand-title {
  margin: 0;
  color: var(--text);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.1px;
  white-space: nowrap;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.select-field {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--text-soft);
  font-size: 13px;
  white-space: nowrap;
}

.select-label {
  color: var(--muted);
}

select {
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--text);
  padding: 5px 6px;
  outline: none;
  cursor: pointer;
  font-size: 13px;
}

select:hover,
select:focus-visible {
  background: #f1f5f9;
  border-color: var(--border);
}

.toggle {
  border: 1px solid transparent;
  border-radius: 5px;
  background: #e2e8f0;
  color: #475569;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.toggle.is-on {
  background: var(--accent);
  color: #ffffff;
}

.run-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: var(--accent);
  color: #ffffff;
  padding: 7px 11px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 120ms ease, opacity 120ms ease;
}

.run-button:hover {
  background: var(--accent-strong);
}

.run-button:disabled {
  opacity: 0.65;
  cursor: progress;
}

.run-icon {
  font-size: 9px;
  line-height: 1;
}

.shortcut {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  opacity: 0.9;
  font-size: 11px;
  font-weight: 500;
}

.shortcut kbd {
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 4px;
  padding: 0 4px;
  font-family: inherit;
  font-size: 10px;
}

.clear-button {
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--text-soft);
  padding: 6px 8px;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
}

.clear-button:hover {
  background: #f1f5f9;
  color: var(--text);
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 5px;
  background: #f1f5f9;
  color: #64748b;
  padding: 5px 9px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status.is-success {
  background: var(--accent-soft);
  color: #2f8f65;
}

.status.is-error {
  background: #fef2f2;
  color: #c43c3c;
}

.status.is-compiling,
.status.is-running {
  background: #eef4ff;
  color: #3b6fd8;
}

button:focus-visible,
select:focus-visible {
  outline: 2px solid rgba(66, 184, 131, 0.45);
  outline-offset: 1px;
}
</style>
