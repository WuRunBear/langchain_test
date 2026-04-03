/**
 * 【第四阶段：工具与基础智能体（初步自治）】
 *
 * 目标：让模型从“只会说”升级为“会做事”：
 * - Tool Calling：把你的函数包装成工具，让模型能发起结构化调用
 * - Agent（ReAct）：在“思考 -> 行动(调用工具) -> 观察(拿到结果)”的循环里完成任务
 *
 * 本文件包含：
 * - Step 8：工具定义与绑定（Tool Calling）
 * - Step 9：基础 Agent（ReAct + AgentExecutor）
 *
 * 运行示例：
 * - pnpm tutorial 4 8
 * - pnpm tutorial 4 9
 *
 * 运行前需要：
 * - OPENAI_API_KEY（必填）
 */
import { z } from "zod";

import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { PromptTemplate } from "@langchain/core/prompts";
import { DynamicTool, tool } from "@langchain/core/tools";
import { AgentExecutor, createReactAgent } from "langchain/agents";
import { pull } from "langchain/hub";

import { createChatModel, printTitle } from "./shared.js";

/**
 * Step 8：工具定义与绑定
 *
 * 思路：
 * - 用 tool() 定义结构化工具（Zod Schema 约束参数形状）
 * - model.bindTools(tools) 把工具注册给模型
 * - 模型会返回 tool_calls；你可以像“工具路由器”一样执行并拿到结果
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败、工具执行失败时抛出错误
 */
export async function step8ToolCalling() {
  printTitle("Phase 4 / Step 8：工具定义与绑定（Tool Calling）");

  const add = tool(
    async ({ a, b }: { a: number; b: number }) => {
      return String(a + b);
    },
    {
      name: "add",
      description: "计算两个数字的和，返回字符串",
      schema: z.object({
        a: z.number(),
        b: z.number(),
      }),
    }
  );

  const now = tool(async () => new Date().toISOString(), {
    name: "now",
    description: "返回当前时间（ISO 字符串）",
    schema: z.object({}),
  });

  const tools = [add, now];
  const toolsByName = new Map(tools.map((t) => [t.name, t]));

  const model = createChatModel({ temperature: 0 }).bindTools(tools);
  const ai = await model.invoke([
    new SystemMessage("你可以调用工具来计算和获取时间。"),
    new HumanMessage("现在几点了？然后再算 18 + 24。请把最终答案写成一句话。"),
  ]);

  const toolCalls = (ai as unknown as { tool_calls?: Array<{ name: string; args: unknown }> })
    .tool_calls;

  if (!toolCalls || toolCalls.length === 0) {
    process.stdout.write(`${ai.content}\n`);
    return;
  }

  const observations: Array<{ name: string; result: string }> = [];
  for (const call of toolCalls) {
    const t = toolsByName.get(call.name);
    if (!t) continue;
    const result = await (t as any).invoke(call.args);
    observations.push({ name: call.name, result: String(result) });
  }

  process.stdout.write(
    `模型发起工具调用：${JSON.stringify(toolCalls, null, 2)}\n\n工具返回：${JSON.stringify(
      observations,
      null,
      2
    )}\n`
  );
}

/**
 * Step 9：基础 Agent（ReAct）
 *
 * 思路：
 * - createReactAgent：创建一个遵循 ReAct 提示词的 Agent
 * - AgentExecutor：负责运行循环与工具调度（直到输出 final answer）
 *
 * 说明：
 * - 这里为了演示，multiply 用 DynamicTool（字符串输入）实现，避免不同工具类型的类型差异影响示例可读性。
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当 prompt 拉取失败且 fallback prompt 不可用、模型/工具调用失败时抛出错误
 */
export async function step9BasicAgent() {
  printTitle("Phase 4 / Step 9：基础 Agent（ReAct + AgentExecutor）");

  const multiply = new DynamicTool({
    name: "multiply",
    description: "计算两个数字的乘积。输入格式：a,b（例如：12,34）",
    func: async (input: string) => {
      const [aRaw, bRaw] = input.split(",").map((s) => s.trim());
      const a = Number(aRaw);
      const b = Number(bRaw);
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        throw new Error(`输入不合法：${input}`);
      }
      return String(a * b);
    },
  });

  const tools = [multiply];
  const llm = createChatModel({ temperature: 0 });

  let prompt: PromptTemplate;
  try {
    prompt = await pull<PromptTemplate>("hwchase17/react");
  } catch {
    prompt = PromptTemplate.fromTemplate(
      [
        "你是一个会使用工具的助理。",
        "",
        "可用工具：",
        "{tools}",
        "",
        "当你需要调用工具时，按 ReAct 格式进行。",
        "",
        "问题：{input}",
        "",
        "{agent_scratchpad}",
      ].join("\n")
    );
  }

  const agent = await createReactAgent({ llm, tools, prompt });
  const executor = new AgentExecutor({ agent, tools, verbose: true });

  const result = await executor.invoke({ input: "计算 12 * 34，并说明你用了什么工具。" });
  process.stdout.write(`${result.output}\n`);
}

/**
 * Phase 4 统一入口：根据 step 分发到对应的示例函数。
 *
 * @param step 期望运行的步骤编号（"8" | "9"），为空则默认运行第一个
 * @returns Promise<void>
 * @throws 当 step 不在支持范围内时抛出错误
 */
export async function runPhase4(step?: string) {
  if (!step || step === "8") return step8ToolCalling();
  if (step === "9") return step9BasicAgent();
  throw new Error(`未知 step：${step}`);
}
