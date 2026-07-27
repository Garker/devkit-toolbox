"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { jsonToTypeScript } from "./jsonGenerators";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

const sample = `{
  "id": 1024,
  "name": "DevKit",
  "active": true,
  "owner": {
    "name": "Ada",
    "email": "ada@example.com"
  },
  "tags": ["developer", "tools"]
}`;

export function JsonToTypeScript() {
  const [input, setInput] = useState(sample);
  const [rootName, setRootName] = useState("Project");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function convert() {
    try {
      setOutput(jsonToTypeScript(JSON.parse(input), rootName));
      setError("");
    } catch (caught) {
      setOutput("");
      setError(caught instanceof Error ? caught.message : "JSON 格式错误");
    }
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="数据处理 / TYPESCRIPT" title="JSON 转 TypeScript Interface" description="根据 JSON 的实际结构推导嵌套接口、数组与联合类型，生成可直接复制的 TypeScript 定义。" />
      <div className="toolbar">
        <label className="inline-control">
          <span>根类型名称</span>
          <input value={rootName} onChange={(event) => setRootName(event.target.value)} aria-label="根类型名称" />
        </label>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} />
          <button className="button primary" type="button" onClick={convert} disabled={!input.trim()}>
            <Sparkles size={15} />生成 Interface
          </button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">无法解析 JSON：{error}</div>}
      <div className="editor-grid">
        <Editor label="JSON 输入" value={input} onChange={setInput} placeholder="粘贴 JSON 对象或数组…" />
        <Editor label="TypeScript 输出" value={output} readOnly placeholder="生成的 Interface 会显示在这里" status={<span>{output ? "类型已生成" : "等待处理"}</span>} />
      </div>
      <div className="result-actions"><CopyButton text={output} label="复制 TypeScript" /></div>
    </div>
  );
}
