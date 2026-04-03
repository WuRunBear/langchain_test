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

  const model = createChatModel({ temperature: 0.2 });
  const prompt = ChatPromptTemplate.fromTemplate("用一句话解释：{concept}，并给一个例子。");

  const chain = prompt.pipe(model).pipe(new StringOutputParser());
  const output = await chain.invoke({ concept: "Runnable 协议" });

  process.stdout.write(`${output}\n`);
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

  const model = createChatModel({ temperature: 0.2 });

  const outlinePrompt = ChatPromptTemplate.fromTemplate(
    "主题：{topic}\n请输出一个 6 点大纲，每点不超过 15 字，用纯文本列出。"
  );
  const writePrompt = ChatPromptTemplate.fromTemplate(
    "主题：{topic}\n大纲：\n{outline}\n\n请根据大纲写一篇 500 字左右的中文短文，层级清晰。"
  );

  const outlineChain = outlinePrompt.pipe(model).pipe(new StringOutputParser());

  const chain = RunnableSequence.from([
    RunnableLambda.from(async (input: { topic: string }) => {
      const outline = await outlineChain.invoke({ topic: input.topic });
      return { topic: input.topic, outline };
    }),
    writePrompt,
    model,
    new StringOutputParser(),
  ]);

  const output = await chain.invoke({ topic: "向量检索（RAG）在工程中的落地" });
  process.stdout.write(`${output}\n`);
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
