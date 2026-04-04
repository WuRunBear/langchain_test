该项目由ai根据以下教程大纲构建

---

# 📘 LangChain & LangGraph：从基础到智能体模拟
> **教程风格**：模仿 Excalibur.js 的递进式学习路径，每一步都是下一步的基石。

---

## 🛠️ 第一阶段：模型 I/O（核心原子）
*学习如何与 AI 进行标准化的、“工业级”的对话交互。*

* **Step 1: 模型初始化 (The Interface)**
    * 环境配置与 API Key 管理。
    * `ChatModel` 对象的调用：理解消息流与流式输出（Streaming）。
* **Step 2: 提示词模板 (Prompt Templates)**
    * 告别 `f-string`：使用 `ChatPromptTemplate` 模块化指令。
    * 管理消息角色：`System` (设定), `Human` (用户), `AI` (模型回复)。
* **Step 3: 结构化输出 (Output Parsers)**
    * 强制 AI 返回 JSON 或特定对象（如：`Person` 类），确保程序可解析。

---

## 🏗️ 第二阶段：表达式语言（逻辑编排）
*学习 LangChain 的“灵魂”——如何把组件串成工作流。*

* **Step 4: LCEL 语法 (The Piping)**
    * 掌握管道符 `|` 的魔力。
    * 理解 `Runnable` 协议：LangChain 组件是如何像积木一样对接的。
* **Step 5: 线性链构建 (Basic Chains)**
    * 实现一个“输入主题 -> 生成大纲 -> 撰写内容”的自动化序列。

---

## 🧠 第三阶段：数据与记忆（上下文感知）
*让 AI 摆脱“金鱼脑”，拥有阅读文档和记住过去的能力。*

* **Step 6: RAG 基础 (Retrieval)**
    * **Loaders**: 读取 PDF、Markdown 或网页。
    * **Splitters**: 智能切分文本（Chunking）。
    * **Vector Stores**: 向量存储与语义检索。
* **Step 7: 对话记忆 (Memory)**
    * 使用 `ChatMessageHistory` 追踪上下文。
    * 如何在 Prompt 中动态插入历史记录。

---

## 🔧 第四阶段：工具与基础智能体（初步自治）
*让 AI 不再只是“聊天”，而是学会“使用外部工具”。*

* **Step 8: 工具定义 (Tool Calling)**
    * 将 Python/TS 函数封装为 AI 可识别的 Tool。
    * 绑定工具到模型（`bind_tools`）。
* **Step 9: 基础 Agent (ReAct 模式)**
    * 使用 `AgentExecutor` 实现“思考-行动-观察”的自动化循环。

---

## 🕸️ 第五阶段：状态图与复杂循环（LangGraph）
*进阶阶段：处理非线性逻辑、自我纠错和多角色模拟。*

* **Step 10: 状态机基础 (Stateful Graphs)**
    * 定义 **Nodes** (任务节点) 和 **Edges** (连接线)。
    * 理解全局 **State** (状态对象) 的读写。
* **Step 11: 循环与条件路由 (Cycles)**
    * 实现“反思模式”：AI 生成结果 -> 检查节点发现错误 -> 回跳至生成节点重写。
* **Step 12: 检查点与人类干预 (Persistence)**
    * 实现“断点续传”：Graph 运行到一半可以保存状态，待人工确认后再继续。

---

## 🚀 第六阶段：工程化部署（生产就绪）
*将本地代码转化为可访问的服务。*

* **Step 13: 调试与监控 (LangSmith)**
    * 可视化追踪每一个 Token 的消耗和每一层调用的延迟。
* **Step 14: 服务化 (LangServe)**
    * 一键将 Chain 或 Graph 暴露为标准 API 接口。

---

