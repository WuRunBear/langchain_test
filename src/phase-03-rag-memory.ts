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

void Document;
void ChatPromptTemplate;
void MessagesPlaceholder;
void StringOutputParser;
void InMemoryChatMessageHistory;
void RunnableWithMessageHistory;
void CheerioWebBaseLoader;
void RecursiveCharacterTextSplitter;
void MemoryVectorStore;
void createChatModel;
void createEmbeddings;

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

  // 练习目标：搭建一个最小 RAG：加载/构造文档 -> 切分 -> 向量化入库 -> 检索 -> 带上下文回答。
  //
  // Step 1：准备 docs（Document[]）
  // - 方案 A：如果你设置了环境变量 RAG_URL，就用 CheerioWebBaseLoader 抓取网页内容
  //   - 示例：await new CheerioWebBaseLoader(process.env.RAG_URL!).load()
  // - 方案 B：没有 RAG_URL 就用内置小语料（用 new Document({ pageContent, metadata })）
  //
  // Step 2：创建文本切分器 splitter
  // - 使用 RecursiveCharacterTextSplitter
  // - 关键参数：chunkSize、chunkOverlap
  // - 示例：new RecursiveCharacterTextSplitter({ chunkSize: 200, chunkOverlap: 30 })
  //
  // Step 3：把 docs 切成 chunks（更利于召回）
  // - 示例：const chunks = await splitter.splitDocuments(docs)
  //
  // Step 4：创建 embeddings，并把 chunks 写入向量库
  // - embeddings：createEmbeddings()
  // - vectorStore：await MemoryVectorStore.fromDocuments(chunks, embeddings)
  //
  // Step 5：从 vectorStore 拿到 retriever，并检索相关片段
  // - 示例：const retriever = vectorStore.asRetriever(4)
  // - const retrieved = await retriever.invoke(question)
  // - 把 retrieved 的 pageContent 拼成 context（中间用空行分隔）
  //
  // Step 6：用“只能基于上下文回答”的提示词约束模型
  // - ChatPromptTemplate.fromMessages([...])，包含 system + human（human 带 {context} {question}）
  //
  // Step 7：把 prompt -> model -> StringOutputParser 串起来，invoke({ context, question })
  // - 最后把 answer 打印出来

  throw new Error("TODO：请根据注释补全 step6RAG 的实现");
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

  // 练习目标：让链“自动注入历史消息”，实现同一 session 的多轮对话。
  //
  // Step 1：准备 prompt，并在合适位置插入 MessagesPlaceholder("history")
  // - 示例结构：
  //   ChatPromptTemplate.fromMessages([
  //     ["system", "你是一个对话式编程助教。"],
  //     new MessagesPlaceholder("history"),
  //     ["human", "{question}"],
  //   ])
  //
  // Step 2：把 prompt -> model -> StringOutputParser 串成 baseChain
  //
  // Step 3：准备一个 store（Map），用 sessionId 映射到 InMemoryChatMessageHistory
  // - 你需要实现 getMessageHistory(sessionId)：
  //   - 如果存在就复用
  //   - 不存在就 new InMemoryChatMessageHistory() 并写回 store
  //
  // Step 4：用 RunnableWithMessageHistory 包装 baseChain
  // - runnable: baseChain
  // - inputMessagesKey: "question"
  // - historyMessagesKey: "history"
  //
  // Step 5：准备 config，指定 configurable.sessionId
  // - 示例：{ configurable: { sessionId: "demo-session-1" } }
  //
  // Step 6：对同一 session 连续 invoke 两次
  // - 第一次问“从哪里开始”，第二次追问“LCEL 和普通链区别”
  // - 观察第二次回答是否利用了第一轮对话的上下文
  // - 打印两次输出，中间可加空行

  throw new Error("TODO：请根据注释补全 step7Memory 的实现");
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
