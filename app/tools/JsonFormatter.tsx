"use client";

import { Download, Minimize2, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

const sample = `{"project":"DevKit","version":1,"features":["format","validate","minify"],"active":true}`;

export function JsonFormatter() {
  const [input, setInput] = useState(sample);
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState<2 | 4>(2);
  const [error, setError] = useState("");

  const inputMeta = useMemo(() => `${input.length} 字符`, [input]);

  function transform(minify = false) {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, minify ? 0 : indent));
      setError("");
    } catch (caught) {
      setOutput("");
      setError(caught instanceof Error ? caught.message : "JSON 格式错误");
    }
  }

  function download() {
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "formatted.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="数据处理 / JSON" title="JSON 格式化" description="粘贴 JSON，快速完成格式化、压缩和语法校验。数据只在浏览器本地处理。" />
      <div className="toolbar">
        <div className="segmented" aria-label="缩进空格数">
          {[2, 4].map((size) => (
            <button key={size} className={indent === size ? "active" : ""} onClick={() => setIndent(size as 2 | 4)} type="button">
              {size} 空格
            </button>
          ))}
        </div>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} />
          <button className="button secondary" type="button" onClick={() => transform(true)}><Minimize2 size={15} />压缩</button>
          <button className="button primary" type="button" onClick={() => transform(false)}><Sparkles size={15} />格式化</button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">第一个语法问题：{error}</div>}
      <div className="editor-grid">
        <Editor label="输入" value={input} onChange={setInput} placeholder="在这里粘贴 JSON…" status={<span>{inputMeta}</span>} />
        <Editor label="结果" value={output} readOnly placeholder="格式化结果会显示在这里" status={<span>{output ? "JSON 有效" : "等待处理"}</span>} />
      </div>
      <div className="result-actions">
        <CopyButton text={output} label="复制结果" />
        <button className="button ghost" type="button" onClick={download} disabled={!output}><Download size={15} />下载 .json</button>
      </div>
    </div>
  );
}
