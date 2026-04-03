/**
 * 【公共模块】给所有阶段示例复用的工程化“底座”
 *
 * 你会在这里学到：
 * - 如何用环境变量管理密钥与模型配置（避免把 Key 写进代码）
 * - 如何统一封装模型与 Embeddings 的初始化，保持示例代码的关注点更纯粹
 *
 * 运行前需要：
 * - OPENAI_API_KEY：OpenAI API Key（必填）
 * - OPENAI_MODEL：聊天模型名（可选，默认 gpt-4.1-mini）
 * - OPENAI_EMBEDDING_MODEL：向量模型名（可选，默认 text-embedding-3-small）
 */
import "dotenv/config";

import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";

/**
 * 读取并校验环境变量。
 *
 * @param name 环境变量名
 * @returns 环境变量值（非空）
 * @throws 当环境变量不存在或为空字符串时抛出错误
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`缺少环境变量：${name}`);
  }
  return value;
}

/**
 * 创建一个 ChatModel 实例（统一模型选择、温度、是否流式等配置）。
 *
 * @param options 模型配置（可选）
 * @returns 可直接 invoke/stream 的 ChatOpenAI 实例
 * @throws 当 OPENAI_API_KEY 缺失时抛出错误
 */
export function createChatModel(options?: {
  model?: string;
  temperature?: number;
  streaming?: boolean;
}) {
  requireEnv("OPENAI_API_KEY");
  return new ChatOpenAI({
    model: options?.model ?? process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: options?.temperature ?? 0.2,
    streaming: options?.streaming ?? false,
  });
}

/**
 * 创建 Embeddings 实例（用于 RAG：文档向量化与相似度检索）。
 *
 * @param options 模型配置（可选）
 * @returns OpenAIEmbeddings 实例
 * @throws 当 OPENAI_API_KEY 缺失时抛出错误
 */
export function createEmbeddings(options?: { model?: string }) {
  requireEnv("OPENAI_API_KEY");
  return new OpenAIEmbeddings({
    model: options?.model ?? process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small",
  });
}

/**
 * 打印一个阶段标题，方便你在终端里区分不同 Step 的输出。
 *
 * @param title 标题文本
 * @returns 无返回值
 */
export function printTitle(title: string) {
  process.stdout.write(`\n=== ${title} ===\n`);
}
