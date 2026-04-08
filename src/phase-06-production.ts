/**
 * 【第六阶段：工程化部署（生产就绪）】
 *
 * 目标：把“能跑的 Demo”推进到“可观测 + 可服务化”的形态：
 * - Step 13：LangSmith 追踪（Tracing）——定位延迟、token、每层调用链
 * - Step 14：服务化（HTTP API）——把 Chain/Graph 暴露为可调用接口
 *
 * 运行示例：
 * - pnpm tutorial 6 13
 * - pnpm tutorial 6 14
 *
 * 运行前需要：
 * - OPENAI_API_KEY（必填）
 *
 * LangSmith（可选）：
 * - LANGCHAIN_TRACING_V2=true
 * - LANGCHAIN_API_KEY=<你的 key>
 * - LANGCHAIN_PROJECT=<可选项目名>
 */
import express from "express";
import { z } from "zod";

import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

import { createChatModel, printTitle } from "./shared.js";

void express;
void z;
void ChatPromptTemplate;
void StringOutputParser;
void createChatModel;

/**
 * Step 13：LangSmith Tracing
 *
 * 思路：
 * - 用环境变量开启 tracing
 * - 用 withConfig({ tags, metadata }) 给调用打标签，方便在面板里过滤和对齐
 *
 * @returns 无返回值（输出写到 stdout）
 * @throws 当 OPENAI_API_KEY 缺失或模型调用失败时抛出错误
 */
export async function step13LangSmith() {
  printTitle("Phase 6 / Step 13：调试与监控（LangSmith Tracing）");

  // 练习目标：学会把一次 Chain 调用“带上可观测信息”，并在 LangSmith 里定位每层耗时与输入输出。
  //
  // Step 1：检查是否开启 tracing（LANGCHAIN_TRACING_V2=true）
  // - 如果没开，可以打印一段提示信息告诉用户如何设置：
  //   - LANGCHAIN_TRACING_V2=true
  //   - LANGCHAIN_API_KEY=<你的 key>
  //   - LANGCHAIN_PROJECT=<可选项目名>
  //
  // Step 2：构建一个最小 chain（prompt -> model -> StringOutputParser）
  // - prompt 可以用 ChatPromptTemplate.fromTemplate(...)，带一个变量 {text}
  // - model 用 createChatModel(...)
  //
  // Step 3：给链加上 withConfig({ tags, metadata })
  // - tags：字符串数组，用于在面板里过滤
  // - metadata：结构化信息，例如 tutorial/phase/step
  // - 示例：
  //   chain.withConfig({
  //     tags: ["tutorial", "phase-6", "langsmith"],
  //     metadata: { phase: 6, step: 13 },
  //   })
  //
  // Step 4：invoke 并打印输出

  throw new Error("TODO：请根据注释补全 step13LangSmith 的实现");
}

/**
 * Step 14：服务化（HTTP API）
 *
 * 暴露接口：
 * - GET /health：健康检查
 * - POST /invoke：调用示例 Chain，入参 { input: string }，出参 { output: string }
 *
 * @returns 无返回值（启动服务并监听端口）
 * @throws 当 OPENAI_API_KEY 缺失、端口被占用、或模型调用失败时抛出错误
 */
export async function step14Serve() {
  printTitle("Phase 6 / Step 14：服务化（Node API 暴露 Chain / Graph）");

  // 练习目标：把一个 Chain 暴露成 HTTP API，让外部系统可以通过请求调用它。
  //
  // Step 1：初始化 express 应用并启用 JSON body
  // - 示例：
  //   const app = express()
  //   app.use(express.json({ limit: "1mb" }))
  //
  // Step 2：构建一个 chain（prompt -> model -> parser）
  // - prompt：ChatPromptTemplate.fromTemplate(...)，变量名建议 {input}
  // - model：createChatModel(...)
  // - parser：new StringOutputParser()
  //
  // Step 3：定义请求体 Schema（zod）
  // - 目标：POST /invoke 只接受 { input: string } 且不能为空
  // - 示例：z.object({ input: z.string().min(1) })
  //
  // Step 4：实现路由
  // - GET /health：返回 { ok: true }
  // - POST /invoke：
  //   1) 先 safeParse(req.body)，不合法就返回 400
  //   2) 调用 chain.invoke({ input: parsed.data.input })
  //   3) 成功返回 { output }，失败返回 500（error 字符串化）
  //
  // Step 5：监听端口
  // - 端口来自环境变量 PORT，默认 3000
  // - 启动后打印可访问的地址（例如 http://localhost:3000/invoke）

  throw new Error("TODO：请根据注释补全 step14Serve 的实现");
}

/**
 * Phase 6 统一入口：根据 step 分发到对应的示例函数。
 *
 * @param step 期望运行的步骤编号（"13" | "14"），为空则默认运行第一个
 * @returns Promise<void>
 * @throws 当 step 不在支持范围内时抛出错误
 */
export async function runPhase6(step?: string) {
  if (!step || step === "13") return step13LangSmith();
  if (step === "14") return step14Serve();
  throw new Error(`未知 step：${step}`);
}
