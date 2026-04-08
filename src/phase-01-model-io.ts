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

void z;
void ChatPromptTemplate;
void HumanMessage;
void SystemMessage;
void createChatModel;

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

  // 练习目标：用“非流式”和“流式”两种方式调用同一个模型，并把输出写到 stdout。
  //
  // Step 1：初始化模型（非流式）
  // - 使用 createChatModel 生成一个 ChatModel 实例
  // - 示例：createChatModel({ temperature: 0.2 })
  //
  // Step 2：准备输入消息 messages
  // - messages 应该是一个数组，通常由 SystemMessage + HumanMessage 组成
  // - SystemMessage：定义系统角色/约束（例如“你是严谨的编程助教”）
  // - HumanMessage：用户输入（例如“用 3 个要点解释一下什么是 LangChain”）
  // - 示例：
  //   [
  //     new SystemMessage("..."),
  //     new HumanMessage("..."),
  //   ]
  //
  // Step 3：调用 invoke 获取一次性完整回复
  // - 使用 model.invoke(messages)
  // - 结果对象通常含有 content 字段
  //
  // Step 4：打印 invoke 的回复
  // - 示例：process.stdout.write(`${response.content}\n`)
  //
  // Step 5：初始化模型（流式）
  // - 关键点：创建 streaming: true 的模型实例
  // - 示例：createChatModel({ temperature: 0.2, streaming: true })
  //
  // Step 6：调用 stream 获取异步迭代器
  // - 示例：const stream = await streamingModel.stream(messages)
  // - 用 for await...of 逐块读取 chunk
  // - 将 chunk.content 交给 chunkToText 转成可打印文本
  //
  // Step 7：打印流式输出并补一个换行
  // - 示例：
  //   for await (const chunk of stream) {
  //     process.stdout.write(chunkToText(chunk.content));
  //   }
  //   process.stdout.write("\n");
  //
  // 提示：printTitle("Streaming") 用来分隔两段输出，让你更容易观察差异。
  printTitle("Streaming");

  throw new Error("TODO：请根据注释补全 step1ModelInit 的实现");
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

  // 练习目标：使用 ChatPromptTemplate 让提示词“参数化”，避免手写字符串拼接。
  //
  // Step 1：初始化模型
  // - 示例：const model = createChatModel({ temperature: 0.2 })
  //
  // Step 2：创建提示词模板 prompt
  // - 使用 ChatPromptTemplate.fromMessages([...])，数组里放多段消息
  // - system 段写“角色/风格/约束”，human 段写“用户问题模板”
  // - human 段中用 {topic} 这样的占位符表示变量
  // - 示例：
  //   const prompt = ChatPromptTemplate.fromMessages([
  //     ["system", "你是一个写作教练..."],
  //     ["human", "主题：{topic}\n请给出 5 条..."],
  //   ])
  //
  // Step 3：把变量填进去，得到真正的 messages
  // - 使用 prompt.invoke({ topic: "..." })
  // - 返回值会是一个“可直接喂给模型”的消息数组
  //
  // Step 4：调用模型并打印输出
  // - const response = await model.invoke(messages)
  // - process.stdout.write(`${response.content}\n`)

  throw new Error("TODO：请根据注释补全 step2PromptTemplates 的实现");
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

  // 练习目标：让模型返回“可被程序可靠解析”的对象，而不是让你猜 JSON 字符串。
  //
  // Step 1：初始化模型（建议 temperature 设为 0，减少随机性）
  // - 示例：const model = createChatModel({ temperature: 0 })
  //
  // Step 2：定义一个 Zod Schema
  // - schema 描述你期望的字段、类型、约束
  // - 示例：
  //   const personSchema = z.object({
  //     name: z.string(),
  //     age: z.number().int().nonnegative(),
  //     skills: z.array(z.string()).min(1),
  //   })
  //
  // Step 3：把 schema 绑定到模型，得到结构化输出版本
  // - 使用 model.withStructuredOutput(personSchema)
  // - 得到的 structured 仍然可以 invoke(messages)
  //
  // Step 4：构造消息并调用 structured.invoke
  // - 让 SystemMessage 明确任务：从自然语言中抽取结构化信息
  // - HumanMessage 给出一段包含 name/age/skills 的描述
  // - 示例：
  //   const result = await structured.invoke([
  //     new SystemMessage("..."),
  //     new HumanMessage("..."),
  //   ])
  //
  // Step 5：把 result 以 JSON 形式打印出来
  // - 示例：process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)

  throw new Error("TODO：请根据注释补全 step3StructuredOutput 的实现");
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
