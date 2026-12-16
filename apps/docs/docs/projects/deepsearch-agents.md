# DeepSearch Agents

> 多智能体深度研究系统（FastAPI + React 19 + Ant Design 5）

## 架构设计

针对复杂研究任务需多源信息综合处理的场景，采用一主三从 **Orchestrator-Workers** 多智能体架构：

1. **声明式配置驱动**：放弃在代码中硬编码子 Agent 调用分支，采用 YAML 声明式配置 + LLM 语义路由，主 Agent 依据子 Agent 的 `description` 字段自主调度。
2. **三类专业 Worker**：分别对接 Tavily 网络搜索、MySQL 结构化查询与 RAGFlow 混合知识库检索。

## 并发安全与实时可观测性

- **协程级会话隔离**：基于 Python PEP 567 `contextvars.ContextVar` 实现 FastAPI 多用户并发请求隔离，深层工具函数无需显式透传参数即可安全获取当前 session 上下文。
- **ToolMonitor 监控体系**：通过跨事件循环安全投递，将工具调用、子 Agent 派发和任务结果以事件流粒度推送到 WebSocket 前端。
- **防御性路径沙箱**：使用 86 行防御性路径解析器约束 LLM 生成的文件路径，确保所有文件读写严格限定在会话沙箱目录内。
