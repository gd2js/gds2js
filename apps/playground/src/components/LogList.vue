<script setup lang="ts">
import type { LogEntry } from "../compiler";

defineProps<{ entries: readonly LogEntry[] }>();

const timeFormatter = new Intl.DateTimeFormat("zh-CN", {
  hour12: false,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function formatTime(at: number): string {
  return timeFormatter.format(new Date(at));
}
</script>

<template>
  <div v-if="entries.length === 0" class="log-empty">暂无日志。</div>
  <div v-else class="log-list">
    <div
      v-for="(entry, index) in entries"
      :key="`${entry.at}-${index}`"
      class="log-row"
      :class="`is-${entry.level}`"
    >
      <time class="log-time">{{ formatTime(entry.at) }}</time>
      <span class="log-scope">{{ entry.scope }}</span>
      <span class="log-message">{{ entry.message }}</span>
    </div>
  </div>
</template>

<style scoped>
.log-empty {
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 14px;
}

.log-list {
  padding: 10px 0;
}

.log-row {
  display: grid;
  grid-template-columns: 64px 68px minmax(0, 1fr);
  gap: 10px;
  padding: 5px 16px;
  border-left: 2px solid transparent;
  font-family: var(--code-font);
  font-size: 12px;
  line-height: 1.55;
}

.log-row:hover {
  background: #f8fafc;
}

.log-time {
  color: #94a3b8;
}

.log-scope {
  color: #267f99;
}

.log-message {
  color: #334155;
  white-space: pre-wrap;
  word-break: break-word;
}

.log-row.is-success {
  border-left-color: rgba(66, 184, 131, 0.65);
}

.log-row.is-success .log-scope {
  color: #2f8f65;
}

.log-row.is-error {
  border-left-color: rgba(220, 38, 38, 0.65);
  background: #fef2f2;
}

.log-row.is-error .log-scope,
.log-row.is-error .log-message {
  color: #b91c1c;
}
</style>
