"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { jsonToZod } from "./jsonGenerators";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

const sample = `{
  "id": 1024,
  "name": "DevKit",
  "active": true,
  "settings": {
    "theme": "dark",
    "pageSize": 20
  },
  "tags": ["developer", "tools"]
}`;

export function JsonToZod() {
  const [input, setInput] = useState(sample);
  const [schemaName, setSchemaName] = useState("Project");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function convert() {
    try {
      setOutput(jsonToZod(JSON.parse(input), schemaName));
      setError("");
    } catch (caught) {
      setOutput("");
      setError(caught instanceof Error ? caught.message : "JSON 格式错误");
    }
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="数据处理 / ZOD" title="JSON 转 Zod Schema" description="从示例 JSON 生成 Zod 校验规则，并附带由 Schema 推导的 TypeScript 类型。" />
      <div className="toolbar">
        <label className="inline-control">
          <span>Schema 名称</span>
          <input value={schemaName} onChange={(event) => setSchemaName(event.target.value)} aria-label="Schema 名称" />
        </label>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} />
          <button className="button primary" type="button" onClick={convert} disabled={!input.trim()}>
            <ShieldCheck size={15} />生成 Schema
          </button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">无法解析 JSON：{error}</div>}
      <div className="editor-grid">
        <Editor label="JSON 输入" value={input} onChange={setInput} placeholder="粘贴用于推导的 JSON…" />
        <Editor label="Zod 输出" value={output} readOnly placeholder="生成的 Zod Schema 会显示在这里" status={<span>{output ? "Schema 已生成" : "等待处理"}</span>} />
      </div>
      <div className="result-actions"><CopyButton text={output} label="复制 Zod Schema" /></div>
    </div>
  );
}
