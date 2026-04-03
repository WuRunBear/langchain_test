/**
 * 【第三阶段：数据与记忆（上下文感知）】
 *
 * 目标：让模型不再只有“单次对话”，而是具备：
 * - 检索外部资料（RAG：Retrieval Augmented Generation）
 * - 记住多轮对话（Memory：把历史消息注入提示词）
 *
 * 本文件包含：
 * - Step 6：RAG 基础（Loader -> Splitter -> VectorStore -> Retriever）
 * - Step 7：对话记忆（RunnableWithMessageHistory）
 *
 * 运行示例：
 * - pnpm tutorial 3 6
 * - pnpm tutorial 3 7
 *
 * 可选环境变量：
 * - RAG_URL：提供一个网页 URL，示例会抓取网页内容来做向量检索（不设则用内置小语料）
 *
 * 运行前需要：
 * - OPENAI_API_KEY（必填）
 */
import { Document } from "@langchain/core/documents";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { InMemoryChatMessageHistory } from "@langchain/core/chat_history";
import { RunnableWithMessageHistory } from "@langchain/core/runnables";

import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { MemoryVectorStore } from "langchain/vectorstores/memory";

import { createChatModel, createEmbeddings, printTitle } from "./shared.js";

/**
 * Step 6：RAG
 *
 * 流程拆解：
 * 1) Loader：读取原始内容（网页/文件/自定义文本）
 * 2) Splitter：把长文本切成 chunk（便于向量化与召回）
 * 3) VectorStore：把 chunk 转成向量并存储
 * 4) Retriever：按问题检索最相关的 chunk，组装成上下文
 * 5) 生成：把上下文+问题送给模型，约束回答只基于上下文
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当抓取网页失败、向量化失败、模型调用失败时抛出错误
 */
export async function step6RAG() {
  printTitle("Phase 3 / Step 6：RAG（切分 + 向量化 + 检索）");

  const docs = process.env.RAG_URL
    ? await new CheerioWebBaseLoader(process.env.RAG_URL).load()
    : [
        new Document({
          pageContent:
            "LangChain 的 LCEL 用 Runnable 统一了提示词、模型、解析器与自定义逻辑的编排方式。",
          metadata: { source: "inline" },
        }),
        new Document({
          pageContent:
            "LangGraph 用状态机表达复杂流程，支持循环、条件路由、持久化与人类介入（interrupt）。",
          metadata: { source: "inline" },
        }),
      ];

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 200,
    chunkOverlap: 30,
  });

  const chunks = await splitter.splitDocuments(docs);
  const embeddings = createEmbeddings();
  const vectorStore = await MemoryVectorStore.fromDocuments(chunks, embeddings);
  const retriever = vectorStore.asRetriever(4);

  const question = "LangGraph 相比 LangChain 的链式编排，核心优势是什么？";
  const retrieved = await retriever.invoke(question);
  const context = retrieved.map((d) => d.pageContent).join("\n\n");

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "你是一个严谨的技术助教，只能根据提供的上下文回答；如果上下文不足就说不知道。",
    ],
    ["human", "上下文：\n{context}\n\n问题：{question}"],
  ]);

  const model = createChatModel({ temperature: 0.2 });
  const chain = prompt.pipe(model).pipe(new StringOutputParser());
  const answer = await chain.invoke({ context, question });

  process.stdout.write(`${answer}\n`);
}

/**
 * Step 7：对话记忆
 *
 * 思路：用 RunnableWithMessageHistory 包装链，把“历史消息注入”这件事做成通用能力。
 * 关键点：
 * - sessionId：同一个 session 复用同一份历史
 * - MessagesPlaceholder("history")：把历史消息插入到 Prompt 的指定位置
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当模型调用失败时抛出错误
 */
export async function step7Memory() {
  printTitle("Phase 3 / Step 7：对话记忆（RunnableWithMessageHistory）");

  const model = createChatModel({ temperature: 0.2 });
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "你是一个对话式编程助教。"],
    new MessagesPlaceholder("history"),
    ["human", "{question}"],
  ]);

  const baseChain = prompt.pipe(model).pipe(new StringOutputParser());

  const store = new Map<string, InMemoryChatMessageHistory>();
  const chain = new RunnableWithMessageHistory({
    runnable: baseChain,
    getMessageHistory: (sessionId: string) => {
      const existing = store.get(sessionId);
      if (existing) return existing;
      const history = new InMemoryChatMessageHistory();
      store.set(sessionId, history);
      return history;
    },
    inputMessagesKey: "question",
    historyMessagesKey: "history",
  });

  const config = { configurable: { sessionId: "demo-session-1" } };

  const a1 = await chain.invoke({ question: "我在学 LangChain，先从哪里开始？" }, config);
  process.stdout.write(`${a1}\n\n`);

  const a2 = await chain.invoke({ question: "那 LCEL 和普通链有什么区别？" }, config);
  process.stdout.write(`${a2}\n`);
}

/**
 * Phase 3 统一入口：根据 step 分发到对应的示例函数。
 *
 * @param step 期望运行的步骤编号（"6" | "7"），为空则默认运行第一个
 * @returns Promise<void>
 * @throws 当 step 不在支持范围内时抛出错误
 */
export async function runPhase3(step?: string) {
  if (!step || step === "6") return step6RAG();
  if (step === "7") return step7Memory();
  throw new Error(`未知 step：${step}`);
}
