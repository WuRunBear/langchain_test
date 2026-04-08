/**
 * 【第二阶段：表达式语言（LCEL，逻辑编排）】
 *
 * 目标：掌握 LangChain 的“管道化编排”方式，把提示词、模型、解析器像积木一样串起来。
 *
 * 本文件包含：
 * - Step 4：LCEL 语法（pipe）
 * - Step 5：线性链构建（主题 -> 大纲 -> 正文）
 *
 * 运行示例：
 * - pnpm tutorial 2 4
 * - pnpm tutorial 2 5
 *
 * 运行前需要：
 * - OPENAI_API_KEY（必填）
 */
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableLambda, RunnableSequence } from "@langchain/core/runnables";

import { createChatModel, printTitle } from "./shared.js";

void ChatPromptTemplate;
void StringOutputParser;
void RunnableLambda;
void RunnableSequence;
void createChatModel;

/**
 * Step 4：LCEL（pipe）
 *
 * 关注点：
 * - prompt.pipe(model).pipe(parser) 的“流水线式”组合
 * - 每个环节都是 Runnable，可复用、可替换
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败时抛出错误
 */
export async function step4LCEL() {
  printTitle("Phase 2 / Step 4：LCEL（pipe）");

  // 练习目标：体验 LCEL 的“管道化编排”，把 prompt、model、parser 串成一条链。
  //
  // Step 1：初始化模型
  // - 示例：const model = createChatModel({ temperature: 0.2 })
  //
  // Step 2：构造一个模板 prompt（带变量占位符）
  // - 使用 ChatPromptTemplate.fromTemplate(...)
  // - 示例："用一句话解释：{concept}，并给一个例子。"
  //
  // Step 3：把 prompt、model、parser 用 pipe 连接起来
  // - 示例：const chain = prompt.pipe(model).pipe(new StringOutputParser())
  //
  // Step 4：调用 chain.invoke({ concept: "..." }) 并打印输出
  // - 示例：process.stdout.write(`${output}\n`)

  throw new Error("TODO：请根据注释补全 step4LCEL 的实现");
}

/**
 * Step 5：线性链（Basic Chains）
 *
 * 思路：把“生成大纲”和“写正文”拆成两段，然后用 RunnableSequence 串起来。
 * 这样做的好处：
 * - 中间产物（outline）可观察、可缓存、可替换
 * - 更利于后续演进到 LangGraph（多分支/循环/纠错）
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败时抛出错误
 */
export async function step5BasicChains() {
  printTitle("Phase 2 / Step 5：线性链（主题 -> 大纲 -> 正文）");

  // 练习目标：把任务拆成两段（大纲 -> 正文），并用 RunnableSequence 串起来。
  //
  // Step 1：初始化模型
  // - 示例：const model = createChatModel({ temperature: 0.2 })
  //
  // Step 2：准备两个提示词模板
  // - outlinePrompt：输入 topic，输出固定格式的大纲（纯文本）
  // - writePrompt：输入 topic + outline，输出正文
  // - 示例：
  //   const outlinePrompt = ChatPromptTemplate.fromTemplate("主题：{topic} ...")
  //   const writePrompt = ChatPromptTemplate.fromTemplate("主题：{topic}\n大纲：\n{outline} ...")
  //
  // Step 3：把 outlinePrompt 先做成 outlineChain
  // - 示例：const outlineChain = outlinePrompt.pipe(model).pipe(new StringOutputParser())
  //
  // Step 4：用 RunnableSequence.from([...]) 组装线性链
  // - 第 1 段：RunnableLambda，把 { topic } 变成 { topic, outline }
  //   - 提示：在 lambda 内部调用 outlineChain.invoke({ topic: input.topic })
  // - 第 2 段：把 writePrompt、model、StringOutputParser 串起来生成正文
  // - 示例结构：
  //   const chain = RunnableSequence.from([
  //     RunnableLambda.from(async (input: { topic: string }) => ({ topic, outline })),
  //     writePrompt,
  //     model,
  //     new StringOutputParser(),
  //   ])
  //
  // Step 5：调用 chain.invoke({ topic: "..." }) 并打印输出

  throw new Error("TODO：请根据注释补全 step5BasicChains 的实现");
}

/**
 * Phase 2 统一入口：根据 step 分发到对应的示例函数。
 *
 * @param step 期望运行的步骤编号（"4" | "5"），为空则默认运行第一个
 * @returns Promise<void>
 * @throws 当 step 不在支持范围内时抛出错误
 */
export async function runPhase2(step?: string) {
  if (!step || step === "4") return step4LCEL();
  if (step === "5") return step5BasicChains();
  throw new Error(`未知 step：${step}`);
}
