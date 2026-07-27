"use client";

import { ArrowRightLeft, Languages } from "lucide-react";
import { useState } from "react";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

type Mode = "encode" | "decode";

function encodeUnicode(value: string) {
  return Array.from(value)
    .map((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      return codePoint <= 0xffff
        ? `\\u${codePoint.toString(16).padStart(4, "0")}`
        : `\\u{${codePoint.toString(16)}}`;
    })
    .join("");
}

function decodeUnicode(value: string) {
  return value
    .replace(/\\u\{([0-9a-fA-F]{1,6})\}/g, (_, hex: string) => {
      const codePoint = Number.parseInt(hex, 16);
      if (codePoint > 0x10ffff) throw new Error("invalid code point");
      return String.fromCodePoint(codePoint);
    })
    .replace(/(?:\\u|U\+)([0-9a-fA-F]{4,6})/g, (_, hex: string) => {
      const codePoint = Number.parseInt(hex, 16);
      if (codePoint > 0x10ffff) throw new Error("invalid code point");
      return String.fromCodePoint(codePoint);
    });
}

export function UnicodeConverter() {
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState("你好，DevKit 👋");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function convert() {
    try {
      setOutput(mode === "encode" ? encodeUnicode(input) : decodeUnicode(input));
      setError("");
    } catch {
      setOutput("");
      setError("包含超出 Unicode 范围的码点，请检查输入。");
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
      <ToolHeader eyebrow="编码转换 / UNICODE" title="Unicode 转换" description="在可读文本与 Unicode 转义序列之间转换，支持中文、特殊符号和 Emoji 码点。" />
      <div className="toolbar">
        <div className="segmented">
          <button className={mode === "encode" ? "active" : ""} onClick={() => switchMode("encode")} type="button">文本 → Unicode</button>
          <button className={mode === "decode" ? "active" : ""} onClick={() => switchMode("decode")} type="button">Unicode → 文本</button>
        </div>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} />
          <button className="button secondary" type="button" onClick={() => { setInput(output); setOutput(input); setMode(mode === "encode" ? "decode" : "encode"); }} disabled={!output}><ArrowRightLeft size={15} />交换</button>
          <button className="button primary" type="button" onClick={convert} disabled={!input}><Languages size={15} />开始转换</button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="editor-grid">
        <Editor label={mode === "encode" ? "原始文本" : "Unicode 序列"} value={input} onChange={setInput} placeholder={mode === "encode" ? "输入文本…" : "例如：\\u4f60\\u597d 或 U+4F60…"} />
        <Editor label="转换结果" value={output} readOnly placeholder="转换结果会显示在这里" />
      </div>
      <div className="result-actions"><CopyButton text={output} label="复制结果" /></div>
    </div>
  );
}
