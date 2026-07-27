"use client";

import { ArrowRightLeft, WandSparkles } from "lucide-react";
import { useState } from "react";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

type Mode = "encode" | "decode";
type Scope = "component" | "url";

export function UrlEncoder() {
  const [mode, setMode] = useState<Mode>("encode");
  const [scope, setScope] = useState<Scope>("component");
  const [input, setInput] = useState("搜索 DevKit & 开发工具");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function convert() {
    try {
      const result = mode === "encode"
        ? scope === "component" ? encodeURIComponent(input) : encodeURI(input)
        : scope === "component" ? decodeURIComponent(input) : decodeURI(input);
      setOutput(result);
      setError("");
    } catch {
      setOutput("");
      setError("URL 编码不完整或包含无效的百分号序列。");
    }
  }

  function switchMode(next: Mode) {
    if (output) setInput(output);
    setOutput("");
    setMode(next);
    setError("");
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="编码转换 / URL" title="URL Encode / Decode" description="对查询参数或完整 URL 进行百分号编码与解码，避免中文、空格和特殊字符破坏链接。" />
      <div className="toolbar">
        <div className="control-cluster">
          <div className="segmented">
            <button className={mode === "encode" ? "active" : ""} onClick={() => switchMode("encode")} type="button">编码</button>
            <button className={mode === "decode" ? "active" : ""} onClick={() => switchMode("decode")} type="button">解码</button>
          </div>
          <div className="segmented">
            <button className={scope === "component" ? "active" : ""} onClick={() => { setScope("component"); setOutput(""); }} type="button">查询参数</button>
            <button className={scope === "url" ? "active" : ""} onClick={() => { setScope("url"); setOutput(""); }} type="button">完整 URL</button>
          </div>
        </div>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} />
          <button className="button secondary" type="button" onClick={() => { setInput(output); setOutput(input); setMode(mode === "encode" ? "decode" : "encode"); }} disabled={!output}><ArrowRightLeft size={15} />交换</button>
          <button className="button primary" type="button" onClick={convert} disabled={!input}><WandSparkles size={15} />{mode === "encode" ? "开始编码" : "开始解码"}</button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="editor-grid">
        <Editor label={mode === "encode" ? "原始内容" : "URL 编码"} value={input} onChange={setInput} placeholder="输入 URL 或查询参数…" />
        <Editor label="转换结果" value={output} readOnly placeholder="转换结果会显示在这里" />
      </div>
      <div className="result-actions"><CopyButton text={output} label="复制结果" /></div>
    </div>
  );
}
