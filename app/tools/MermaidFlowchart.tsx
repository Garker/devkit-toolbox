"use client";

import {
  Check,
  Clipboard,
  Download,
  LoaderCircle,
  Minus,
  Plus,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { ToolHeader } from "./shared";

const sample = `flowchart LR
    idea[输入 Mermaid 源码] --> parse{语法有效?}
    parse -- 是 --> render[生成 SVG 流程图]
    parse -- 否 --> fix[定位并修正语法]
    fix --> parse
    render --> export[复制源码或下载 SVG]`;

type RenderState = "idle" | "rendering" | "success" | "error";

function toSrgbHex(color: string) {
  const match = color.match(
    /^oklch\(\s*([\d.]+)(%)?\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+%?)?\s*\)$/i,
  );
  if (!match) return color;

  const lightness = Number(match[1]) / (match[2] ? 100 : 1);
  const chroma = Number(match[3]);
  const hue = (Number(match[4]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);

  const l = Math.pow(lightness + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(lightness - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(lightness - 0.0894841775 * a - 1.291485548 * b, 3);

  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const channels = linear.map((channel) => {
    const gamma =
      channel <= 0.0031308
        ? 12.92 * channel
        : 1.055 * Math.pow(channel, 1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, gamma)) * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

function getErrorMessage(caught: unknown) {
  const message = caught instanceof Error ? caught.message : String(caught);
  const conciseMessage = message
    .replace(/^Error:\s*/i, "")
    .replace(/\n?Expecting [\s\S]*[,.]\s*got [\s\S]*/, "")
    .trim();
  return conciseMessage || "未能解析当前源码，请检查节点、连线和括号是否完整。";
}

export function MermaidFlowchart() {
  const [source, setSource] = useState(sample);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [renderState, setRenderState] = useState<RenderState>("idle");
  const [zoom, setZoom] = useState(100);
  const [copied, setCopied] = useState(false);
  const [themeRevision, setThemeRevision] = useState(0);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const renderId = useId().replace(/:/g, "");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const shell = workspaceRef.current?.closest(".app-shell");
    if (!shell) return;

    const observer = new MutationObserver(() => {
      setThemeRevision((revision) => revision + 1);
    });
    observer.observe(shell, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const normalizedSource = source.trim();
    const requestId = ++requestIdRef.current;

    if (!normalizedSource) {
      return;
    }

    const timeout = window.setTimeout(async () => {
      setRenderState("rendering");
      try {
        const { default: mermaid } = await import("mermaid");
        const styles = getComputedStyle(workspaceRef.current!);
        const color = (token: string) =>
          toSrgbHex(styles.getPropertyValue(token).trim());

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily: styles.fontFamily,
          flowchart: { htmlLabels: false, curve: "basis" },
          themeVariables: {
            background: color("--panel"),
            primaryColor: color("--accent-soft"),
            primaryTextColor: color("--text"),
            primaryBorderColor: color("--accent"),
            lineColor: color("--muted-2"),
            secondaryColor: color("--panel-2"),
            tertiaryColor: color("--panel-3"),
            edgeLabelBackground: color("--panel"),
            fontSize: "15px",
          },
        });

        await mermaid.parse(normalizedSource);
        const result = await mermaid.render(
          `mermaid-flowchart-${renderId}-${requestId}`,
          normalizedSource,
        );

        if (requestId !== requestIdRef.current) return;
        setSvg(result.svg);
        setError("");
        setRenderState("success");
      } catch (caught) {
        if (requestId !== requestIdRef.current) return;
        setSvg("");
        setError(getErrorMessage(caught));
        setRenderState("error");
      }
    }, 320);

    return () => window.clearTimeout(timeout);
  }, [renderId, source, themeRevision]);

  async function copySource() {
    await navigator.clipboard.writeText(source);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  function downloadSvg() {
    if (!svg) return;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "mermaid-flowchart.svg";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function clear() {
    setSource("");
    setSvg("");
    setError("");
    setZoom(100);
    setRenderState("idle");
  }

  function changeSource(nextSource: string) {
    setSource(nextSource);
    setError("");
    if (nextSource.trim()) {
      setRenderState("rendering");
    } else {
      setSvg("");
      setRenderState("idle");
    }
  }

  const statusLabel =
    renderState === "rendering"
      ? "渲染中…"
      : renderState === "success"
        ? "流程图已更新"
        : renderState === "error"
          ? "需要修正语法"
          : "等待 Mermaid 源码";

  return (
    <div className="tool-view" ref={workspaceRef}>
      <ToolHeader
        eyebrow="代码工具 / MERMAID"
        title="Mermaid 流程图"
        description="粘贴 Mermaid 源码并实时生成可缩放的流程图。渲染在浏览器本地完成，可直接下载 SVG。"
      />

      <div className="toolbar mermaid-toolbar">
        <div className="mermaid-live-status" aria-live="polite">
          {renderState === "rendering" && <LoaderCircle aria-hidden="true" size={15} />}
          <span>{statusLabel}</span>
        </div>
        <div className="toolbar-actions">
          <button className="button ghost" type="button" onClick={clear} disabled={!source}>
            <RotateCcw size={15} />清空
          </button>
          <button className="button secondary" type="button" onClick={copySource} disabled={!source} data-state={copied ? "success" : undefined}>
            {copied ? <Check size={15} /> : <Clipboard size={15} />}
            {copied ? "已复制" : "复制源码"}
          </button>
          <button className="button primary" type="button" onClick={downloadSvg} disabled={!svg}>
            <Download size={15} />下载 SVG
          </button>
        </div>
      </div>

      <div className="mermaid-workspace">
        <section className="editor-card mermaid-source-card">
          <div className="editor-label">
            <span>Mermaid 源码</span>
            <span>{source ? `${source.split("\n").length} 行` : "空"}</span>
          </div>
          <textarea
            aria-label="Mermaid 源码"
            aria-invalid={renderState === "error"}
            aria-describedby={error ? "mermaid-syntax-error" : undefined}
            className="code-editor mermaid-source-editor"
            value={source}
            onChange={(event) => changeSource(event.target.value)}
            placeholder="例如：flowchart LR\n  A[开始] --> B[完成]"
            spellCheck={false}
          />
        </section>

        <section className="mermaid-preview-card" aria-busy={renderState === "rendering"}>
          <div className="mermaid-preview-bar">
            <span>流程图预览</span>
            <div className="mermaid-zoom" aria-label="流程图缩放">
              <button type="button" onClick={() => setZoom((value) => Math.max(50, value - 25))} disabled={!svg || zoom === 50} aria-label="缩小流程图">
                <Minus size={15} />
              </button>
              <button className="mermaid-zoom-value" type="button" onClick={() => setZoom(100)} disabled={!svg} aria-label="将流程图恢复为百分之百">
                {zoom}%
              </button>
              <button type="button" onClick={() => setZoom((value) => Math.min(200, value + 25))} disabled={!svg || zoom === 200} aria-label="放大流程图">
                <Plus size={15} />
              </button>
            </div>
          </div>

          <div className="mermaid-canvas">
            {renderState === "rendering" && !svg && (
              <div className="mermaid-placeholder" role="status">
                <LoaderCircle aria-hidden="true" size={22} />
                <span>正在生成流程图…</span>
              </div>
            )}
            {renderState === "idle" && (
              <div className="mermaid-placeholder">
                <span>输入 Mermaid 源码后，流程图会显示在这里。</span>
              </div>
            )}
            {renderState === "error" && (
              <div className="mermaid-error" id="mermaid-syntax-error" role="alert">
                <TriangleAlert aria-hidden="true" size={22} />
                <div>
                  <strong>无法生成流程图</strong>
                  <p>Mermaid 没有通过语法检查。请根据下方信息修正源码。</p>
                  <pre>{error}</pre>
                </div>
              </div>
            )}
            {svg && renderState !== "error" && (
              <div
                className="mermaid-diagram"
                style={{ width: `${zoom}%` }}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
