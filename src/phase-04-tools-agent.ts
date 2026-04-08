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

void z;
void HumanMessage;
void SystemMessage;
void PromptTemplate;
void DynamicTool;
void tool;
void AgentExecutor;
void createReactAgent;
void pull;
void createChatModel;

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

  // 练习目标：把函数包装成工具，并让模型以“结构化调用”的形式发起工具调用。
  //
  // Step 1：用 tool() 定义两个工具
  // - 工具 A：add({ a, b })，返回 a + b 的字符串
  // - 工具 B：now({})，返回当前时间 ISO 字符串
  // - 要点：
  //   - name / description：帮助模型选择工具
  //   - schema：用 z.object(...) 约束参数（避免“参数乱填”）
  // - 示例：
  //   const add = tool(async ({ a, b }) => String(a + b), {
  //     name: "add",
  //     description: "...",
  //     schema: z.object({ a: z.number(), b: z.number() }),
  //   })
  //
  // Step 2：把 tools 注册给模型
  // - 示例：const model = createChatModel({ temperature: 0 }).bindTools(tools)
  //
  // Step 3：给模型一段对话，让它“需要工具才能回答”
  // - 使用 SystemMessage 告诉它“可以调用工具”
  // - HumanMessage 给一个复合指令（先问时间，再算 18 + 24）
  //
  // Step 4：从模型返回里读取 tool_calls
  // - 提示：不同模型返回结构略有差异，这里可以用类型断言读取 tool_calls
  //
  // Step 5：实现一个“工具路由器”
  // - 把 tools 按 name 放进 Map
  // - 遍历 tool_calls：找到对应工具并执行，收集结果（observations）
  //
  // Step 6：打印 tool_calls 和 observations
  // - 用 JSON.stringify(..., null, 2) 更易读

  throw new Error("TODO：请根据注释补全 step8ToolCalling 的实现");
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

  // 练习目标：搭建一个最小 ReAct Agent，让它在“思考 -> 调工具 -> 观察 -> 输出”中完成任务。
  //
  // Step 1：定义一个工具 multiply
  // - 这里用 DynamicTool，输入是字符串（例如 "12,34"），输出是字符串
  // - 你需要自己解析输入并做校验（例如：是否是有限数字）
  // - 示例：
  //   const multiply = new DynamicTool({
  //     name: "multiply",
  //     description: "...",
  //     func: async (input: string) => { ... },
  //   })
  //
  // Step 2：准备 tools 数组和 llm
  // - tools = [multiply]
  // - llm = createChatModel({ temperature: 0 })
  //
  // Step 3：准备 ReAct PromptTemplate
  // - 优先从 hub 拉取：pull<PromptTemplate>("hwchase17/react")
  // - 如果拉取失败，使用 PromptTemplate.fromTemplate(...) 作为 fallback
  // - fallback 里至少包含：{tools}、{input}、{agent_scratchpad}
  //
  // Step 4：创建 agent + executor
  // - agent：await createReactAgent({ llm, tools, prompt })
  // - executor：new AgentExecutor({ agent, tools, verbose: true })
  //
  // Step 5：executor.invoke({ input: "..." }) 并打印 result.output

  throw new Error("TODO：请根据注释补全 step9BasicAgent 的实现");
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
