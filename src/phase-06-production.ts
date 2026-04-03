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

import { createChatModel, printTitle, requireEnv } from "./shared.js";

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

  const tracing = process.env.LANGCHAIN_TRACING_V2 === "true";
  if (!tracing) {
    process.stdout.write(
      [
        "未开启追踪。要在 LangSmith 看到调用链，请设置：",
        "LANGCHAIN_TRACING_V2=true",
        "LANGCHAIN_API_KEY=<你的 key>",
        "LANGCHAIN_PROJECT=<可选项目名>",
        "",
      ].join("\n")
    );
  }

  requireEnv("OPENAI_API_KEY");

  const model = createChatModel({ temperature: 0.2 });
  const prompt = ChatPromptTemplate.fromTemplate(
    "你是一个代码审查员。\n请审查这段描述：{text}\n输出：风险点 + 改进建议（各 3 条）。"
  );

  const chain = prompt.pipe(model).pipe(new StringOutputParser()).withConfig({
    tags: ["tutorial", "phase-6", "langsmith"],
    metadata: {
      tutorial: "langchain-langgraph",
      phase: 6,
      step: 13,
    },
  });

  const output = await chain.invoke({
    text: "我打算把所有用户的 API Key 打到日志里，方便排查问题。",
  });

  process.stdout.write(`${output}\n`);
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

  requireEnv("OPENAI_API_KEY");

  const app = express();
  app.use(express.json({ limit: "1mb" }));

  const model = createChatModel({ temperature: 0.2 });
  const prompt = ChatPromptTemplate.fromTemplate(
    "你是一个中文技术助教。\n用户问题：{input}\n请用 5 条要点回答。"
  );
  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  const inputSchema = z.object({
    input: z.string().min(1),
  });

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/invoke", async (req, res) => {
    const parsed = inputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    try {
      const output = await chain.invoke({ input: parsed.data.input });
      res.json({ output });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  const port = Number(process.env.PORT ?? "3000");
  app.listen(port, () => {
    process.stdout.write(`Server listening on http://localhost:${port}\n`);
    process.stdout.write(`POST http://localhost:${port}/invoke\n`);
  });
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
