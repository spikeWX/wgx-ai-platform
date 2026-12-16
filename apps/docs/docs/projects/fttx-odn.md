# FTTx ODN 通信管线自动化设计系统

> 独立完成系统设计、三级 LLM 集成与全栈交付（Flask + FastAPI + React + TypeScript）

## 三级智能回退架构

为保障在离线或弱网工程现场的可用性，推理层采用三级自适应回退策略：

```text
DeepSeek API (云端) -> Ollama (本地 OpenAI 兼容端点) -> JSON 规则引擎 (离线兜底)
```

通过角色设定、CoT 思维链、Few-shot 示例与 JSON Schema 强约束输出，将非确定性 LLM 推理转化为可编程的审查结果，覆盖 83 个中法双语电信术语。

## 全链路交付

- **图纸解析**：基于 `ezdxf` 读取 DXF 通信管线图纸。
- **规范审查**：结合 JSON 规则引擎与模型推理核验合规性。
- **成果导出**：使用 `openpyxl` 与 `python-docx` 自动生成 Excel、Word 与 GeoJSON 三种标准工程交付文件。
