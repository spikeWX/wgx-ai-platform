---
layout: ../../layouts/BlogLayout.astro
title: DeepSearch Agents 中的 YAML 声明式编排与并发会话隔离
date: 2026-12-16
description: 复盘 Orchestrator-Workers 声明式调度、PEP 567 ContextVar 并发会话隔离与防御性路径沙箱实践。
---

在多源信息深度研究任务中，如果将子 Agent 调用逻辑硬编码在业务代码里，每接入一种新数据源就必须改动调度分支并重新部署。在 **DeepSearch Agents** 项目中，我采用了一主三从的 **Orchestrator-Workers** 架构来解耦调度与能力扩展。

## 声明式 YAML Agent 调度

主 Agent 不直接写死路由条件，而是读取 YAML 清单中每个子 Agent 的 `description` 与能力边界，由语义推理自主决策任务派发。当前三个核心 Worker 分别负责：

- Tavily 实时网络检索
- MySQL 结构化数据查询
- RAGFlow 知识库混合检索

```yaml
orchestrator:
  prompt_template: prompts/orchestrator_93l.yaml
workers:
  - name: web_researcher
    description: Search recent external web sources via Tavily
  - name: sql_analyst
    description: Query structured MySQL business tables
  - name: kb_retriever
    description: Retrieve domain documents from RAGFlow
```

新增 Worker 时只需追加一段配置，无需修改调度核心代码。

## 基于 PEP 567 ContextVar 的协程级隔离

在 FastAPI 多用户并发请求下，深层工具函数往往需要访问当前会话状态（如用户沙箱目录、任务 ID 与事件发送器）。如果依赖全局变量或逐层透传参数，极易在异步切换时造成跨用户上下文串扰。

通过 Python 标准库 `contextvars.ContextVar`，在请求与后台协程入口绑定独立上下文，深层工具无需额外参数即可安全读取当前 session 状态，消除了并发数据泄露风险。

## ToolMonitor 事件流与路径沙箱

长任务场景需要实时反馈而非黑盒等待。ToolMonitor 将工具调用、子 Agent 派发与结果以事件粒度跨事件循环投递至 WebSocket 前端（React 19 + Ant Design 5），同时通过 86 行防御性路径解析器将 LLM 生成的文件路径严格约束在允许的沙箱目录内。
