/**
 * 【第一阶段：模型 I/O（核心原子）】
 *
 * 目标：把“和模型对话”这件事做成可复用、可控、可验证的工程单元。
 *
 * 本文件包含：
 * - Step 1：模型初始化（invoke + streaming）
 * - Step 2：提示词模板（ChatPromptTemplate）
 * - Step 3：结构化输出（withStructuredOutput + Zod）
 *
 * 运行示例：
 * - pnpm tutorial 1 1
 * - pnpm tutorial 1 2
 * - pnpm tutorial 1 3
 *
 * 运行前需要：
 * - OPENAI_API_KEY（必填）
 * - OPENAI_MODEL（可选）
 */
import { z } from "zod";

import { ChatPromptTemplate } from "@langchain/core/prompts";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

import { createChatModel, printTitle } from "./shared.js";

/**
 * 将模型流式返回的 chunk.content 规范化成可打印文本。
 *
 * @param content chunk 的内容（可能是 string 或包含 text 字段的结构）
 * @returns 可直接写入 stdout 的字符串
 */
function chunkToText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : (part as { text?: unknown }).text))
      .filter((v): v is string => typeof v === "string")
      .join("");
  }
  return "";
}

/**
 * Step 1：模型初始化
 *
 * 你会看到两种最基础的调用方式：
 * - invoke：一次性得到完整回复
 * - stream：边生成边输出（更适合交互式 UI/长输出）
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当 OPENAI_API_KEY 缺失或模型调用失败时抛出错误
 */
export async function step1ModelInit() {
  printTitle("Phase 1 / Step 1：模型初始化（invoke + streaming）");

  const model = createChatModel({ temperature: 0.2 });
  const messages = [
    new SystemMessage("你是一个严谨的编程助教，回答要结构化。"),
    new HumanMessage("用 3 个要点解释一下什么是 LangChain。"),
  ];

  const response = await model.invoke(messages);
  process.stdout.write(`${response.content}\n`);

  printTitle("Streaming");

  const streamingModel = createChatModel({ temperature: 0.2, streaming: true });
  const stream = await streamingModel.stream(messages);
  for await (const chunk of stream) {
    process.stdout.write(chunkToText(chunk.content));
  }
  process.stdout.write("\n");
}

/**
 * Step 2：提示词模板
 *
 * 目标：告别字符串拼接，使用 ChatPromptTemplate 把提示词模块化、参数化。
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败时抛出错误
 */
export async function step2PromptTemplates() {
  printTitle("Phase 1 / Step 2：提示词模板（ChatPromptTemplate）");

  const model = createChatModel({ temperature: 0.2 });

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "你是一个写作教练，擅长把复杂主题拆成可理解的层级。"],
    ["human", "主题：{topic}\n请给出 5 条循序渐进的学习路径，每条不超过 20 字。"],
  ]);

  const messages = await prompt.invoke({ topic: "LangGraph 的状态机与循环" });
  const response = await model.invoke(messages);
  process.stdout.write(`${response.content}\n`);
}

/**
 * Step 3：结构化输出
 *
 * 目标：强制模型输出符合 Schema 的对象，保证“程序可解析”而不是“靠猜 JSON”。
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型不按 Schema 输出、或调用失败时抛出错误
 */
export async function step3StructuredOutput() {
  printTitle("Phase 1 / Step 3：结构化输出（withStructuredOutput + Zod）");

  const model = createChatModel({ temperature: 0 });

  const personSchema = z.object({
    name: z.string(),
    age: z.number().int().nonnegative(),
    skills: z.array(z.string()).min(1),
  });

  const structured = model.withStructuredOutput(personSchema);

  const result = await structured.invoke([
    new SystemMessage("从用户描述中抽取结构化信息。"),
    new HumanMessage("我叫小明，今年 23 岁，技能是 TypeScript、LangChain 和向量检索。"),
  ]);

  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

/**
 * Phase 1 统一入口：根据 step 分发到对应的示例函数。
 *
 * @param step 期望运行的步骤编号（"1" | "2" | "3"），为空则默认运行第一个
 * @returns Promise<void>
 * @throws 当 step 不在支持范围内时抛出错误
 */
export async function runPhase1(step?: string) {
  if (!step || step === "1") return step1ModelInit();
  if (step === "2") return step2PromptTemplates();
  if (step === "3") return step3StructuredOutput();
  throw new Error(`未知 step：${step}`);
}
