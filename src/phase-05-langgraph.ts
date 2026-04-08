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

void ChatPromptTemplate;
void StringOutputParser;
void Annotation;
void Command;
void END;
void MemorySaver;
void START;
void StateGraph;
void interrupt;
void createChatModel;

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

  // 练习目标：写一个最小 StateGraph：先生成大纲，再写文章，并把结果写到 stdout。
  //
  // Step 1：用 Annotation.Root 定义 State
  // - 至少包含：topic、outline、article（都是字符串通道）
  // - 示例：
  //   const State = Annotation.Root({
  //     topic: Annotation<string>,
  //     outline: Annotation<string>,
  //     article: Annotation<string>,
  //   })
  //
  // Step 2：准备模型与两个 prompt（大纲 prompt、文章 prompt）
  // - 用 ChatPromptTemplate.fromTemplate(...)
  // - 再分别 pipe(model).pipe(new StringOutputParser()) 得到 outlineChain/articleChain
  //
  // Step 3：搭建图
  // - new StateGraph(State)
  // - addNode("generate_outline", async (state) => ({ outline: ... }))
  // - addNode("write_article", async (state) => ({ article: ... }))
  // - addEdge(START, "generate_outline")
  // - addEdge("generate_outline", "write_article")
  // - addEdge("write_article", END)
  // - compile()
  //
  // Step 4：graph.invoke(initialState) 并打印 result.article
  // - initialState 需要包含 State 中定义的所有字段（可给 outline/article 空字符串）

  throw new Error("TODO：请根据注释补全 step10StatefulGraphs 的实现");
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

  // 练习目标：实现一个“生成草稿 -> 审查 -> 需要则重写”的最小循环，并设置最大尝试次数。
  //
  // Step 1：定义 State
  // - 字段建议包含：topic、draft、critique、attempts
  // - attempts 用来限制循环次数，避免死循环
  //
  // Step 2：准备两个链
  // - draftChain：根据 topic + draft + critique 产出新 draft
  // - critiqueChain：审查 draft 并输出“通过”或“需要重写：...”
  //
  // Step 3：搭建图节点
  // - 节点 draft：调用 draftChain，返回 { draft }
  // - 节点 check：调用 critiqueChain，返回 { critique, attempts: state.attempts + 1 }
  //
  // Step 4：添加边与条件路由
  // - addEdge(START, "draft")
  // - addEdge("draft", "check")
  // - addConditionalEdges("check", (state) => { ... })
  //   - 如果 critique 以“通过”开头 => END
  //   - 如果 attempts >= 2（或你自定义上限）=> END
  //   - 否则 => "draft"（回到生成草稿继续循环）
  //
  // Step 5：invoke 初始状态并打印最终 draft + critique

  throw new Error("TODO：请根据注释补全 step11Cycles 的实现");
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

  // 练习目标：把“人工介入”做成可恢复的流程：
  // - 第一次运行：在节点里 interrupt，把待修改文本抛出来
  // - 第二次运行：用 Command({ resume }) 把人工修改后的文本塞回去，继续执行
  //
  // Step 1：定义 State
  // - 只需要一个 some_text 字段即可
  //
  // Step 2：创建 checkpointer（这里用 MemorySaver）
  // - 生产环境通常换成数据库/对象存储等持久化实现
  //
  // Step 3：搭建图
  // - addNode("human_edit", async (state) => { ... })
  //   - 在节点里调用 interrupt({ text_to_revise: state.some_text })
  //   - interrupt 会“暂停执行”，把 payload 返回给调用方
  //   - 当恢复后，interrupt 的返回值会是 resume 的内容
  // - 连接 START -> human_edit -> END
  // - compile({ checkpointer })
  //
  // Step 4：准备 config，必须包含 configurable.thread_id
  // - 同一 thread_id 才能接上上一次的检查点
  //
  // Step 5：第一次 invoke：传入初始 some_text
  // - 打印第一次返回（通常包含 interrupt 信息）
  //
  // Step 6：第二次 invoke：传入 new Command({ resume: "..." })，并复用同一 config
  // - 打印恢复后的结果

  throw new Error("TODO：请根据注释补全 step12PersistenceAndHITL 的实现");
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
