/**
 * 【教程运行入口】
 *
 * 目标：用一个统一命令运行不同阶段/步骤，避免你每次手动改 import 或写临时代码。
 *
 * 用法：
 * - pnpm tutorial <phase> <step>
 *
 * 参数说明：
 * - phase：阶段编号（1~6）
 * - step：步骤编号（与阶段内 Step 对应），可省略；省略时默认跑该阶段的第一个 Step
 *
 * @returns 无返回值（执行对应阶段函数）
 * @throws 当 phase/step 不合法时抛出错误
 */
import { runPhase1 } from "./phase-01-model-io.js";
import { runPhase2 } from "./phase-02-lcel.js";
import { runPhase3 } from "./phase-03-rag-memory.js";
import { runPhase4 } from "./phase-04-tools-agent.js";
import { runPhase5 } from "./phase-05-langgraph.js";
import { runPhase6 } from "./phase-06-production.js";

const phase = process.argv[2];
const step = process.argv[3];

async function main() {
  if (!phase) {
    process.stdout.write(
      [
        "用法：pnpm tutorial <phase> <step>",
        "",
        "phase=1: step 1/2/3",
        "phase=2: step 4/5",
        "phase=3: step 6/7",
        "phase=4: step 8/9",
        "phase=5: step 10/11/12",
        "phase=6: step 13/14",
        "",
        "示例：pnpm tutorial 1 2",
        "",
      ].join("\n")
    );
    return;
  }

  if (phase === "1") return runPhase1(step);
  if (phase === "2") return runPhase2(step);
  if (phase === "3") return runPhase3(step);
  if (phase === "4") return runPhase4(step);
  if (phase === "5") return runPhase5(step);
  if (phase === "6") return runPhase6(step);

  throw new Error(`未知 phase：${phase}`);
}

main().catch((err) => {
  process.stderr.write(`${String(err)}\n`);
  process.exitCode = 1;
});
