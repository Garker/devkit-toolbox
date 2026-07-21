"use client";

import { ArrowRightLeft, WandSparkles } from "lucide-react";
import { useState } from "react";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

type Mode = "escape" | "unescape";

export function JsonEscape() {
  const [mode, setMode] = useState<Mode>("escape");
  const [input, setInput] = useState('欢迎使用 DevKit\n路径：C:\\workspace\\app');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function run() {
    try {
      const result = mode === "escape"
        ? JSON.stringify(input).slice(1, -1)
        : JSON.parse(`"${input.replace(/(?<!\\)"/g, '\\"')}"`);
      setOutput(result);
      setError("");
    } catch {
      setOutput("");
      setError("无法还原该字符串，请检查反斜杠和引号是否完整。");
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    if (output) {
      setInput(output);
      setOutput("");
    }
    setError("");
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="数据处理 / STRING" title="JSON 转义" description="在普通文本和 JSON 安全字符串之间转换，适合处理接口参数、日志与配置。" />
      <div className="toolbar">
        <div className="segmented">
          <button className={mode === "escape" ? "active" : ""} onClick={() => switchMode("escape")} type="button">转义</button>
          <button className={mode === "unescape" ? "active" : ""} onClick={() => switchMode("unescape")} type="button">反转义</button>
        </div>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} />
          <button className="button secondary" type="button" onClick={() => { setInput(output); setOutput(input); }} disabled={!output}><ArrowRightLeft size={15} />交换</button>
          <button className="button primary" type="button" onClick={run}><WandSparkles size={15} />开始转换</button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="editor-grid">
        <Editor label={mode === "escape" ? "原始文本" : "已转义文本"} value={input} onChange={setInput} placeholder="输入需要处理的文本…" />
        <Editor label="转换结果" value={output} readOnly placeholder="转换结果会显示在这里" />
      </div>
      <div className="result-actions"><CopyButton text={output} label="复制结果" /></div>
    </div>
  );
}
