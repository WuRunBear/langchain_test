/**
 * 【第五阶段：状态图与复杂循环（LangGraph）】
 *
 * 目标：用“状态机”表达非线性流程，获得链式编排做不到的能力：
 * - 条件路由：根据状态决定下一步走哪里
 * - 循环：反思/自检/重写等模式
 * - 持久化：把每一步状态写入检查点，便于断点续跑、时间旅行调试
 * - 人类介入：在关键节点 interrupt，等待人工输入后继续
 *
 * 本文件包含：
 * - Step 10：状态机基础（Nodes / Edges / State）
 * - Step 11：循环与条件路由（反思-重写）
 * - Step 12：检查点与人类干预（MemorySaver + interrupt + Command(resume)）
 *
 * 运行示例：
 * - pnpm tutorial 5 10
 * - pnpm tutorial 5 11
 * - pnpm tutorial 5 12
 *
 * 运行前需要：
 * - OPENAI_API_KEY（必填）
 */
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

import {
  Annotation,
  Command,
  END,
  MemorySaver,
  START,
  StateGraph,
  interrupt,
} from "@langchain/langgraph";

import { createChatModel, printTitle } from "./shared.js";

/**
 * Step 10：状态机基础
 *
 * 关键点：
 * - Annotation.Root：定义 State（每个字段是一个“通道”）
 * - addNode：节点函数读入 state，返回部分更新（partial update）
 * - addEdge：连接节点，形成执行顺序
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败时抛出错误
 */
export async function step10StatefulGraphs() {
  printTitle("Phase 5 / Step 10：状态机基础（Nodes / Edges / State）");

  const State = Annotation.Root({
    topic: Annotation<string>,
    outline: Annotation<string>,
    article: Annotation<string>,
  });

  const model = createChatModel({ temperature: 0.2 });
  const outlinePrompt = ChatPromptTemplate.fromTemplate(
    "主题：{topic}\n生成 5 点大纲，每点不超过 12 字，用纯文本列出。"
  );
  const articlePrompt = ChatPromptTemplate.fromTemplate(
    "主题：{topic}\n大纲：\n{outline}\n\n写一篇 300 字中文短文。"
  );

  const outlineChain = outlinePrompt.pipe(model).pipe(new StringOutputParser());
  const articleChain = articlePrompt.pipe(model).pipe(new StringOutputParser());

  const graph = new StateGraph(State)
    .addNode("generate_outline", async (state: typeof State.State) => {
      const outline = await outlineChain.invoke({ topic: state.topic });
      return { outline };
    })
    .addNode("write_article", async (state: typeof State.State) => {
      const article = await articleChain.invoke({
        topic: state.topic,
        outline: state.outline,
      });
      return { article };
    })
    .addEdge(START, "generate_outline")
    .addEdge("generate_outline", "write_article")
    .addEdge("write_article", END)
    .compile();

  const result = await graph.invoke({ topic: "LangGraph 的节点与边", outline: "", article: "" });
  process.stdout.write(`${result.article}\n`);
}

/**
 * Step 11：循环与条件路由
 *
 * 这里实现一个最小“反思-重写”循环：
 * - draft：生成草稿
 * - check：给出审查结论（通过 / 需要重写）
 * - conditional edge：若不通过则回到 draft；并设置最大尝试次数避免死循环
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败时抛出错误
 */
export async function step11Cycles() {
  printTitle("Phase 5 / Step 11：循环与条件路由（反思-重写）");

  const State = Annotation.Root({
    topic: Annotation<string>,
    draft: Annotation<string>,
    critique: Annotation<string>,
    attempts: Annotation<number>,
  });

  const model = createChatModel({ temperature: 0.2 });

  const draftPrompt = ChatPromptTemplate.fromTemplate(
    "主题：{topic}\n已有草稿：\n{draft}\n\n反馈：\n{critique}\n\n请产出新的草稿（200 字以内），如果已有草稿为空则从零开始。"
  );
  const critiquePrompt = ChatPromptTemplate.fromTemplate(
    "请审查下面的草稿是否清晰、是否覆盖主题。\n如果合格，请输出：通过。\n如果不合格，请输出：需要重写：<原因与修改点>\n\n草稿：\n{draft}"
  );

  const draftChain = draftPrompt.pipe(model).pipe(new StringOutputParser());
  const critiqueChain = critiquePrompt.pipe(model).pipe(new StringOutputParser());

  const graph = new StateGraph(State)
    .addNode("draft", async (state: typeof State.State) => {
      const draft = await draftChain.invoke({
        topic: state.topic,
        draft: state.draft,
        critique: state.critique,
      });
      return { draft };
    })
    .addNode("check", async (state: typeof State.State) => {
      const critique = await critiqueChain.invoke({ draft: state.draft });
      return { critique, attempts: state.attempts + 1 };
    })
    .addEdge(START, "draft")
    .addEdge("draft", "check")
    .addConditionalEdges("check", (state: typeof State.State) => {
      const ok = state.critique.trim().startsWith("通过");
      if (ok) return END;
      if (state.attempts >= 2) return END;
      return "draft";
    })
    .compile();

  const result = await graph.invoke({ topic: "RAG 的核心组件", draft: "", critique: "", attempts: 0 });
  process.stdout.write(`最终草稿：\n${result.draft}\n\n审查结论：\n${result.critique}\n`);
}

/**
 * Step 12：检查点与人类干预
 *
 * 思路：
 * - MemorySaver：把每一步的状态保存到内存（生产环境应换成持久化存储）
 * - interrupt(payload)：在节点中“暂停”，把 payload 抛给调用方
 * - Command({ resume })：用恢复命令把人工输入塞回去，继续执行
 *
 * 关键点：
 * - thread_id：同一条 thread 才能接上之前的检查点
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当 thread_id 缺失、或调用失败时抛出错误
 */
export async function step12PersistenceAndHITL() {
  printTitle("Phase 5 / Step 12：检查点与人类干预（Persistence + interrupt）");

  const State = Annotation.Root({
    some_text: Annotation<string>,
  });

  const checkpointer = new MemorySaver();

  const graph = new StateGraph(State)
    .addNode("human_edit", async (state: typeof State.State) => {
      const edited = interrupt({ text_to_revise: state.some_text });
      return { some_text: edited as string };
    })
    .addEdge(START, "human_edit")
    .addEdge("human_edit", END)
    .compile({ checkpointer });

  const config = { configurable: { thread_id: "hitl-thread-1" } };

  const first = await graph.invoke({ some_text: "原始文本：把这句话改得更正式一些。" }, config);
  process.stdout.write(`第一次返回：${JSON.stringify(first, null, 2)}\n`);

  const resumed = await graph.invoke(
    new Command({ resume: "修改后的文本：请将此句调整为更正式的表达。" }),
    config
  );
  process.stdout.write(`恢复后结果：${JSON.stringify(resumed, null, 2)}\n`);
}

/**
 * Phase 5 统一入口：根据 step 分发到对应的示例函数。
 *
 * @param step 期望运行的步骤编号（"10" | "11" | "12"），为空则默认运行第一个
 * @returns Promise<void>
 * @throws 当 step 不在支持范围内时抛出错误
 */
export async function runPhase5(step?: string) {
  if (!step || step === "10") return step10StatefulGraphs();
  if (step === "11") return step11Cycles();
  if (step === "12") return step12PersistenceAndHITL();
  throw new Error(`未知 step：${step}`);
}
