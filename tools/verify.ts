import { runCheck } from "./golden.ts";
import { GODOT_PIN, readGodotBinary } from "./pin.ts";
import { runScriptcProbe } from "./scriptc-probe.ts";

function count<T extends string>(values: readonly T[], expected: T): number {
  return values.filter((value) => value === expected).length;
}

const check = await runCheck();
const probe = await runScriptcProbe();

const compilePass = count(check.cases.map((item) => item.compile), "pass");
const runPass = count(check.cases.map((item) => item.run), "pass");
const rejectPass = check.cases.filter((item) => item.errors.some((error) => error.includes("expectedReject"))).length;
const godotPass = count(check.cases.map((item) => item.godot), "pass");
const adapterPass = count(check.cases.map((item) => item.adapters), "pass");
const contentPass = count(check.cases.map((item) => item.content), "pass");
const total = check.cases.length;
const expectedRejectTotal = check.cases.filter((item) => item.id.startsWith("reject_")).length;
const shouldPassGaps = check.cases
  .filter((item) => item.godot === "pass" && (item.compile === "fail" || item.run === "fail" || item.content === "fail"))
  .map((item) => item.id);
const otherGaps = check.cases
  .filter((item) => item.godot !== "pass")
  .map((item) => `${item.id}:godot=${item.godot}`);
const silentErrors = check.cases.flatMap((item) => item.errors);

const stage =
  process.env.VERIFY_STAGE ??
  (check.cases.some((item) => item.id.startsWith("p44_"))
    ? "P44"
    : check.cases.some((item) => item.id.startsWith("p43_"))
    ? "P43"
    : check.cases.some((item) => item.id.startsWith("p42_"))
    ? "P42"
    : check.cases.some((item) => item.id.startsWith("p41_"))
    ? "P41"
    : check.cases.some((item) => item.id.startsWith("p40_"))
    ? "P40"
    : check.cases.some((item) => item.id.startsWith("p39_"))
    ? "P39"
    : check.cases.some((item) => item.id.startsWith("p38_"))
    ? "P38"
    : check.cases.some((item) => item.id.startsWith("p37_"))
    ? "P37"
    : check.cases.some((item) => item.id.startsWith("p36_"))
    ? "P36"
    : check.cases.some((item) => item.id.startsWith("p35_"))
    ? "P35"
    : check.cases.some((item) => item.id.startsWith("p34_"))
    ? "P34"
    : check.cases.some((item) => item.id.startsWith("p33_"))
    ? "P33"
    : check.cases.some((item) => item.id.startsWith("p32_"))
    ? "P32"
    : check.cases.some((item) => item.id.startsWith("p31_"))
    ? "P31"
    : check.cases.some((item) => item.id.startsWith("p30_"))
    ? "P30"
    : check.cases.some((item) => item.id.startsWith("p29_"))
    ? "P29"
    : check.cases.some((item) => item.id.startsWith("p28_"))
    ? "P28"
    : check.cases.some((item) => item.id.startsWith("p27_"))
    ? "P27"
    : check.cases.some((item) => item.id.startsWith("p26_"))
    ? "P26"
    : check.cases.some((item) => item.id.startsWith("p25_"))
    ? "P25"
    : check.cases.some((item) => item.id.startsWith("p24_"))
    ? "P24"
    : check.cases.some((item) => item.id.startsWith("p23_"))
    ? "P23"
    : check.cases.some((item) => item.id.startsWith("p22_"))
    ? "P22"
    : check.cases.some((item) => item.id.startsWith("p21_"))
    ? "P21"
    : check.cases.some((item) => item.id.startsWith("p20_"))
    ? "P20"
    : check.cases.some((item) => item.id.startsWith("p19_"))
    ? "P19"
    : check.cases.some((item) => item.id.startsWith("p18_"))
    ? "P18"
    : check.cases.some((item) => item.id.startsWith("p17_"))
    ? "P17"
    : check.cases.some((item) => item.id.startsWith("p16_"))
    ? "P16"
    : check.cases.some((item) => item.id.startsWith("p15_"))
    ? "P15"
    : check.cases.some((item) => item.id.startsWith("p14_"))
    ? "P14"
    : check.cases.some((item) => item.id.startsWith("p13_"))
    ? "P13"
    : check.cases.some((item) => item.id.startsWith("p12_"))
    ? "P12"
    : check.cases.some((item) => item.id.startsWith("p11_"))
    ? "P11"
    : check.cases.some((item) => item.id.startsWith("p10_"))
    ? "P10"
    : check.cases.some((item) => item.id.startsWith("p8_"))
    ? "P8"
    : check.cases.some((item) => item.id.startsWith("p7_"))
      ? "P7"
      : check.cases.some((item) => item.id.startsWith("p6_"))
        ? "P6"
        : check.cases.some((item) => item.id.startsWith("p5_"))
          ? "P5"
          : check.cases.some((item) => item.id.startsWith("p4_"))
            ? "P4"
            : check.cases.some((item) => item.id.startsWith("p3_"))
              ? "P3"
              : check.cases.some((item) => item.id.startsWith("p2_"))
                ? "P2"
                : check.cases.some((item) => item.id.startsWith("p1_"))
                  ? "P1"
                  : "P0");
console.log(`阶段 ${stage}`);
console.log(`Godot pin: ${GODOT_PIN} (GODOT_BIN=${readGodotBinary() ?? "unset"})`);
console.log(
  `状态层：编译成功 ${String(compilePass)}/${String(total)}，运行成功 ${String(runPass)}/${String(total)}，三适配器一致 ${String(adapterPass)}/${String(total)}，按预期拒绝 ${String(rejectPass)}/${String(expectedRejectTotal)}`,
);
console.log(`内容层：golden 逐字节一致 ${String(contentPass)}/${String(total)}（Godot 复核 ${String(godotPass)}/${String(total)}）`);
console.log(`缺口：应能跑通 ${String(shouldPassGaps.length)}（${shouldPassGaps.join(", ") || "无"}），其他 ${String(otherGaps.length)}（${otherGaps.join(", ") || "无"}）`);
console.log(`静默错误：${silentErrors.length === 0 ? "0" : silentErrors.join(" | ")}`);
console.log(
  `scriptc：${probe.located ? probe.binary : "not found"}，coverage --fail-on=blockers exit=${String(probe.coverageExit)}，build exit=${String(probe.buildExit)}，static statements=${String(probe.staticStatements)}`,
);
if (probe.errors.length > 0) {
  console.log(`scriptc 缺口：${probe.errors.join(" | ")}`);
}

if (!check.allPass || !probe.allPass) {
  process.exitCode = 1;
}
