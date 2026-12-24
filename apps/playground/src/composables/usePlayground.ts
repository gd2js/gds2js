import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";

import { CompileFailure, compileGd, type CompileResult, type LogEntry } from "../compiler";
import { runGenerated } from "../execute";
import { samples } from "../samples";

export type PlaygroundStatus = "idle" | "compiling" | "running" | "success" | "error";

const AUTO_RUN_DEBOUNCE_MS = 500;

export function usePlayground() {
  const source = ref(samples[0]?.source ?? "");
  const sampleIndex = ref(0);
  const status = shallowRef<PlaygroundStatus>("idle");
  const autoRun = shallowRef(true);
  const hasRun = shallowRef(false);
  const compileLogs = shallowRef<readonly LogEntry[]>([]);
  const runLogs = shallowRef<readonly LogEntry[]>([]);
  const astText = shallowRef("");
  const generated = shallowRef("");
  const failure = shallowRef<string | null>(null);

  let runSequence = 0;
  let pendingRun: number | undefined;
  let suppressAutoRunOnce = false;

  const logs = computed<readonly LogEntry[]>(() => [...compileLogs.value, ...runLogs.value]);
  const output = computed<readonly LogEntry[]>(() =>
    runLogs.value.filter(
      (entry) =>
        entry.scope === "print" ||
        entry.scope === "stdout" ||
        entry.scope === "stderr" ||
        (entry.scope === "run" && entry.level === "error"),
    ),
  );
  const isRunning = computed(() => status.value === "compiling" || status.value === "running");
  const statusText = computed(() => {
    switch (status.value) {
      case "idle":
        return "就绪";
      case "compiling":
        return "编译中";
      case "running":
        return "运行中";
      case "success":
        return "运行完成";
      case "error":
        return "出现错误";
    }
  });

  function cancelPendingRun(): void {
    if (pendingRun !== undefined) {
      window.clearTimeout(pendingRun);
      pendingRun = undefined;
    }
  }

  function scheduleRun(delayMs: number): void {
    cancelPendingRun();
    pendingRun = window.setTimeout(() => {
      pendingRun = undefined;
      void run();
    }, delayMs);
  }

  async function run(): Promise<void> {
    cancelPendingRun();
    const sequence = ++runSequence;
    const snapshot = source.value;

    hasRun.value = true;
    failure.value = null;
    astText.value = "";
    generated.value = "";
    compileLogs.value = [];
    runLogs.value = [];
    status.value = "compiling";

    let compiled: CompileResult;
    try {
      compiled = compileGd(snapshot);
    } catch (error) {
      if (sequence !== runSequence) return;
      const message = error instanceof Error ? error.message : String(error);
      compileLogs.value =
        error instanceof CompileFailure
          ? error.logs
          : [{ level: "error", scope: "compile", message, at: Date.now() }];
      failure.value = message;
      status.value = "error";
      return;
    }

    if (sequence !== runSequence) return;
    astText.value = JSON.stringify(compiled.ast, null, 2);
    generated.value = compiled.generated;
    compileLogs.value = compiled.logs;
    status.value = "running";

    const nextRunLogs = await runGenerated(compiled.generated);
    if (sequence !== runSequence) return;
    runLogs.value = nextRunLogs;
    const failed = nextRunLogs.some((entry) => entry.level === "error");
    status.value = failed ? "error" : "success";
  }

  function clear(): void {
    runSequence += 1;
    cancelPendingRun();
    compileLogs.value = [];
    runLogs.value = [];
    astText.value = "";
    generated.value = "";
    failure.value = null;
    hasRun.value = false;
    status.value = "idle";
  }

  function selectSample(index: number): void {
    const sample = samples[index];
    if (sample === undefined) return;
    sampleIndex.value = index;
    const nextSource = sample.source;
    if (nextSource !== source.value) suppressAutoRunOnce = true;
    source.value = nextSource;
    scheduleRun(0);
  }

  function toggleAutoRun(): void {
    autoRun.value = !autoRun.value;
    if (!autoRun.value) cancelPendingRun();
  }

  watch(source, () => {
    if (suppressAutoRunOnce) {
      suppressAutoRunOnce = false;
      return;
    }
    if (autoRun.value) scheduleRun(AUTO_RUN_DEBOUNCE_MS);
  });

  onBeforeUnmount(() => {
    cancelPendingRun();
    runSequence += 1;
  });

  return {
    samples,
    sampleNames: samples.map((sample) => sample.name),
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
  };
}
