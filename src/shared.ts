/**
 * 【公共模块】给所有阶段示例复用的工程化“底座”
 *
 * 你会在这里学到：
 * - 如何用环境变量管理密钥与模型配置（避免把 Key 写进代码）
 * - 如何统一封装模型与 Embeddings 的初始化，保持示例代码的关注点更纯粹
 *
 * 运行前需要：
 * - LLM_PROVIDER：模型提供方（可选，openai | openrouter，默认 openai）
 * - OPENAI_API_KEY：OpenAI API Key（当 LLM_PROVIDER=openai 时必填）
 * - OPENAI_MODEL：聊天模型名（可选，默认 gpt-4.1-mini）
 * - OPENAI_EMBEDDING_MODEL：向量模型名（可选，默认 text-embedding-3-small）
 *
 * OpenRouter（可选）：
 * - OPENROUTER_API_KEY：OpenRouter API Key（当 LLM_PROVIDER=openrouter 时必填）
 * - OPENROUTER_MODEL：聊天模型名（可选，默认 openai/gpt-4o-mini）
 * - OPENROUTER_BASE_URL：接口地址（可选，默认 https://openrouter.ai/api/v1）
 * - OPENROUTER_REFERER：你的站点/项目 URL（可选，用于 OpenRouter 统计）
 * - OPENROUTER_APP_NAME：你的应用名（可选，用于 OpenRouter 统计）
 */
import "dotenv/config";

import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";

type LlmProvider = "openai" | "openrouter";

function getLlmProvider(): LlmProvider {
  const raw = process.env.LLM_PROVIDER?.trim();
  if (!raw) return "openai";
  if (raw === "openai" || raw === "openrouter") return raw;
  throw new Error(`不支持的 LLM_PROVIDER：${raw}`);
}

function getOpenRouterBaseUrl() {
  return process.env.OPENROUTER_BASE_URL?.trim() || "https://openrouter.ai/api/v1";
}

function getOpenRouterHeaders() {
  const headers: Record<string, string> = {};
  const referer = process.env.OPENROUTER_REFERER?.trim();
  const appName = process.env.OPENROUTER_APP_NAME?.trim();

  if (referer) headers["HTTP-Referer"] = referer;
  if (appName) headers["X-Title"] = appName;

  return headers;
}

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
 * @throws 当所选提供方的 API Key 缺失时抛出错误
 */
export function createChatModel(options?: {
  model?: string;
  temperature?: number;
  streaming?: boolean;
}) {
  const provider = getLlmProvider();
  const temperature = options?.temperature ?? 0.2;
  const streaming = options?.streaming ?? false;

  if (provider === "openai") {
    const apiKey = requireEnv("OPENAI_API_KEY");
    return new ChatOpenAI({
      apiKey,
      model: options?.model ?? process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      temperature,
      streaming,
    });
  }

  const apiKey = requireEnv("OPENROUTER_API_KEY");
  return new ChatOpenAI({
    apiKey,
    model: options?.model ?? process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
    temperature,
    streaming,
    configuration: {
      baseURL: getOpenRouterBaseUrl(),
      defaultHeaders: getOpenRouterHeaders(),
    },
  });
}

/**
 * 创建 Embeddings 实例（用于 RAG：文档向量化与相似度检索）。
 *
 * @param options 模型配置（可选）
 * @returns OpenAIEmbeddings 实例
 * @throws 当所选提供方的 API Key 缺失时抛出错误
 */
export function createEmbeddings(options?: { model?: string }) {
  const provider = getLlmProvider();

  if (provider === "openai") {
    const apiKey = requireEnv("OPENAI_API_KEY");
    return new OpenAIEmbeddings({
      apiKey,
      model: options?.model ?? process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small",
    });
  }

  const apiKey = requireEnv("OPENROUTER_API_KEY");
  return new OpenAIEmbeddings({
    apiKey,
    model:
      options?.model ??
      process.env.OPENROUTER_EMBEDDING_MODEL ??
      process.env.OPENAI_EMBEDDING_MODEL ??
      "text-embedding-3-small",
    configuration: {
      baseURL: getOpenRouterBaseUrl(),
      defaultHeaders: getOpenRouterHeaders(),
    },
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
