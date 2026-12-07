import "./style.css";

import { CompileFailure, compileGd, type LogEntry } from "./compiler";
import { runGenerated } from "./execute";

interface Sample {
  readonly name: string;
  readonly source: string;
}

const samples: readonly Sample[] = [
  {
    name: "Hello",
    source: 'print("hello from gds2js")\n',
  },
  {
    name: "Containers",
    source: [
      "var a: Array[int] = [1, 2, 3]",
      "a.append(4)",
      "print(a)",
      'var d: Dictionary[String, int] = {"a": 1, "b": 2}',
      "print(d)\n",
    ].join("\n"),
  },
  {
    name: "JSON",
    source: [
      'var d: Dictionary[String, int] = {"b": 2, "a": 1}',
      "print(JSON.stringify(d))",
      'var v: Variant = JSON.parse_string("{\\"ok\\":true}")',
      "print(v)\n",
    ].join("\n"),
  },
  {
    name: "Callable",
    source: [
      "var a: Array[int] = [1, 2, 3, 4]",
      "var even = func(x: int) -> bool: return x % 2 == 0",
      "print(a.filter(even))",
      "print(a.reduce(func(acc: int, x: int) -> int: return acc + x, 0))\n",
    ].join("\n"),
  },
];

const app = document.querySelector<HTMLDivElement>("#app");
if (app === null) throw new Error("missing #app");

app.innerHTML = `
  <div class="app">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">G</span>
        <div>
          <h1>GDScript Playground</h1>
          <p>gds2js · Vite 8</p>
        </div>
      </div>
      <div class="toolbar">
        <label class="field">
          <span>示例</span>
          <select id="sample"></select>
        </label>
        <button id="run" type="button">运行 <kbd>Ctrl</kbd>+<kbd>Enter</kbd></button>
        <button id="clear" class="ghost" type="button">清空日志</button>
        <span id="status" class="status">就绪</span>
      </div>
    </header>
    <main class="workspace">
      <section class="panel editor-panel">
        <div class="panel-head">
          <span class="dot"></span>
          <strong>input.gd</strong>
          <span class="hint">GDScript 源码</span>
        </div>
        <textarea id="source" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
      </section>
      <section class="right-column">
        <section class="panel ast-panel">
          <div class="panel-head">
            <span class="dot"></span>
            <strong>AST JSON</strong>
            <span class="hint">Parser CST</span>
          </div>
          <pre id="ast">点击运行生成 AST。</pre>
        </section>
        <section class="panel logs-panel">
          <div class="panel-head">
            <span class="dot"></span>
            <strong>调试日志</strong>
            <span class="hint">编译阶段 + 程序输出</span>
          </div>
          <div id="logs" class="logs"></div>
        </section>
      </section>
    </main>
  </div>
`;

function must<T extends Element>(selector: string): T {
  const element = app?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`missing element: ${selector}`);
  return element;
}

const sampleSelect = must<HTMLSelectElement>("#sample");
const sourceInput = must<HTMLTextAreaElement>("#source");
const astOutput = must<HTMLPreElement>("#ast");
const logOutput = must<HTMLDivElement>("#logs");
const statusOutput = must<HTMLSpanElement>("#status");
const runButton = must<HTMLButtonElement>("#run");
const clearButton = must<HTMLButtonElement>("#clear");

for (const [index, sample] of samples.entries()) {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = sample.name;
  sampleSelect.append(option);
}

let logs: LogEntry[] = [];

function setStatus(message: string, kind: "idle" | "success" | "error"): void {
  statusOutput.textContent = message;
  statusOutput.dataset.kind = kind;
}

function renderLogs(): void {
  logOutput.replaceChildren();
  if (logs.length === 0) {
    const empty = document.createElement("div");
    empty.className = "log-empty";
    empty.textContent = "暂无日志。";
    logOutput.append(empty);
    return;
  }
  for (const entry of logs) {
    const row = document.createElement("div");
    row.className = `log-row log-${entry.level}`;
    const time = document.createElement("time");
    time.textContent = new Date(entry.at).toLocaleTimeString("zh-CN", { hour12: false });
    const scope = document.createElement("span");
    scope.className = "log-scope";
    scope.textContent = entry.scope;
    const message = document.createElement("span");
    message.className = "log-message";
    message.textContent = entry.message;
    row.append(time, scope, message);
    logOutput.append(row);
  }
  logOutput.scrollTop = logOutput.scrollHeight;
}

function appendLogs(entries: readonly LogEntry[]): void {
  logs = [...logs, ...entries].slice(-400);
  renderLogs();
}

async function run(): Promise<void> {
  const source = sourceInput.value;
  logs = [];
  renderLogs();
  setStatus("编译中…", "idle");

  let generated: string;
  try {
    const result = compileGd(source);
    generated = result.generated;
    astOutput.textContent = JSON.stringify(result.ast, null, 2);
    appendLogs(result.logs);
  } catch (error) {
    if (error instanceof CompileFailure) {
      appendLogs(error.logs);
      astOutput.textContent = `编译失败：${error.message}`;
    } else {
      const message = error instanceof Error ? error.message : String(error);
      astOutput.textContent = `编译失败：${message}`;
      appendLogs([{ level: "error", scope: "compile", message, at: Date.now() }]);
    }
    setStatus("编译失败", "error");
    return;
  }

  setStatus("运行中…", "idle");
  const runLogs = await runGenerated(generated);
  appendLogs(runLogs);
  const failed = runLogs.some((entry) => entry.level === "error");
  setStatus(failed ? "运行出现错误" : "运行完成", failed ? "error" : "success");
}

sampleSelect.addEventListener("change", () => {
  const index = Number(sampleSelect.value);
  const sample = samples[index];
  if (sample !== undefined) sourceInput.value = sample.source;
  setStatus("就绪", "idle");
});

runButton.addEventListener("click", () => void run());
clearButton.addEventListener("click", () => {
  logs = [];
  renderLogs();
});

sourceInput.addEventListener("keydown", (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    void run();
  }
  if (event.key === "Tab") {
    event.preventDefault();
    const start = sourceInput.selectionStart;
    const end = sourceInput.selectionEnd;
    sourceInput.value = `${sourceInput.value.slice(0, start)}  ${sourceInput.value.slice(end)}`;
    sourceInput.selectionStart = start + 2;
    sourceInput.selectionEnd = start + 2;
  }
});

const first = samples[0];
if (first !== undefined) sourceInput.value = first.source;
renderLogs();
