"use client";

import { ArrowRightLeft, FileImage, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

type Mode = "encode" | "decode" | "image";

function textToBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToText(value: string) {
  const normalized = value.trim().replace(/^data:[^;]+;base64,/, "").replace(/\s/g, "");
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function Base64Tool() {
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState("欢迎使用 DevKit 👋");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageSize, setImageSize] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  function reset(nextMode?: Mode) {
    if (nextMode) setMode(nextMode);
    setInput(nextMode === "encode" ? "欢迎使用 DevKit 👋" : "");
    setOutput("");
    setError("");
    setImageName("");
    setImageSize(0);
  }

  function convert() {
    try {
      setOutput(mode === "encode" ? textToBase64(input) : base64ToText(input));
      setError("");
    } catch {
      setOutput("");
      setError(mode === "decode" ? "这不是有效的 Base64 UTF-8 文本，请检查内容是否完整。" : "转换失败，请检查输入内容。");
    }
  }

  function swap() {
    setInput(output);
    setOutput("");
    setMode(mode === "encode" ? "decode" : "encode");
    setError("");
  }

  function handleFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("请选择 PNG、JPEG、GIF、WebP 或 SVG 图片。");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setOutput(String(reader.result ?? ""));
      setImageName(file.name);
      setImageSize(file.size);
      setError("");
    };
    reader.onerror = () => setError("无法读取这张图片，请重新选择。");
    reader.readAsDataURL(file);
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="编码转换 / BASE64" title="Base64 转换" description="编码或还原 UTF-8 文本，也可以把图片转换为可直接使用的 Base64 Data URL。" />
      <div className="toolbar">
        <div className="segmented" aria-label="Base64 转换模式">
          <button className={mode === "encode" ? "active" : ""} onClick={() => reset("encode")} type="button">Text → Base64</button>
          <button className={mode === "decode" ? "active" : ""} onClick={() => reset("decode")} type="button">Base64 → Text</button>
          <button className={mode === "image" ? "active" : ""} onClick={() => reset("image")} type="button">图片 Base64</button>
        </div>
        <div className="toolbar-actions">
          <ClearButton onClick={() => reset()} />
          {mode !== "image" && (
            <>
              <button className="button secondary" type="button" onClick={swap} disabled={!output}><ArrowRightLeft size={15} />反向转换</button>
              <button className="button primary" type="button" onClick={convert} disabled={!input}><ArrowRightLeft size={15} />开始转换</button>
            </>
          )}
        </div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {mode === "image" ? (
        <>
          <section
            className="file-drop"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); handleFile(event.dataTransfer.files[0]); }}
          >
            <input ref={fileRef} type="file" accept="image/*" onChange={(event) => handleFile(event.target.files?.[0])} />
            <div className="file-drop-icon"><Upload size={22} /></div>
            <strong>拖放图片到这里，或选择文件</strong>
            <span>支持常见图片格式，文件不会上传到服务器</span>
            <button className="button secondary" type="button" onClick={() => fileRef.current?.click()}><FileImage size={15} />选择图片</button>
          </section>
          {output && (
            <div className="image-base64-result">
              <div className="image-preview"><Image src={output} alt={imageName || "Base64 图片预览"} width={640} height={480} unoptimized /></div>
              <Editor
                label="Base64 Data URL"
                value={output}
                readOnly
                status={<span>{imageName} · {(imageSize / 1024).toFixed(1)} KB</span>}
              />
            </div>
          )}
        </>
      ) : (
        <div className="editor-grid">
          <Editor label={mode === "encode" ? "原始文本" : "Base64 输入"} value={input} onChange={setInput} placeholder={mode === "encode" ? "输入要编码的文本…" : "粘贴 Base64 文本…"} />
          <Editor label={mode === "encode" ? "Base64 结果" : "解码文本"} value={output} readOnly placeholder="转换结果会显示在这里" />
        </div>
      )}
      <div className="result-actions"><CopyButton text={output} label={mode === "image" ? "复制 Data URL" : "复制结果"} /></div>
    </div>
  );
}
