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
import { prepareSvgForDownload } from "./mermaidExport";
import { ToolHeader } from "./shared";

const sample = `flowchart LR
    idea[输入 Mermaid 源码] --> parse{语法有效?}
    parse -- 是 --> render[生成 SVG 流程图]
    parse -- 否 --> fix[定位并修正语法]
    fix --> parse
    render --> export[复制源码或下载 SVG]`;

type RenderState = "idle" | "rendering" | "success" | "error";

const MIN_ZOOM = 50;
const MAX_ZOOM = 200;

type PanGesture = {
  pointerId: number;
  startX: number;
  startY: number;
  scrollLeft: number;
  scrollTop: number;
};

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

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
  const [isPanning, setIsPanning] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(100);
  const panGestureRef = useRef<PanGesture | null>(null);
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
          htmlLabels: true,
          fontFamily: styles.fontFamily,
          flowchart: { curve: "basis" },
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (event: WheelEvent) => {
      const diagram = canvas.querySelector<HTMLElement>(".mermaid-diagram");
      if (!diagram) return;

      event.preventDefault();

      const deltaPixels =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? event.deltaY * 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? event.deltaY * canvas.clientHeight
            : event.deltaY;
      const boundedDelta = Math.min(100, Math.max(-100, deltaPixels));
      const currentZoom = zoomRef.current;
      const nextZoom =
        Math.round(clampZoom(currentZoom - boundedDelta * 0.15) * 10) / 10;

      if (nextZoom === currentZoom) return;

      const before = diagram.getBoundingClientRect();
      const anchorX = before.width
        ? (event.clientX - before.left) / before.width
        : 0.5;
      const anchorY = before.height
        ? (event.clientY - before.top) / before.height
        : 0.5;

      diagram.style.width = `${nextZoom}%`;
      zoomRef.current = nextZoom;
      setZoom(nextZoom);

      const after = diagram.getBoundingClientRect();
      canvas.scrollLeft += after.left + anchorX * after.width - event.clientX;
      canvas.scrollTop += after.top + anchorY * after.height - event.clientY;
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleWheel);
  }, []);

  async function copySource() {
    await navigator.clipboard.writeText(source);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  function downloadSvg() {
    if (!svg) return;
    const downloadableSvg = prepareSvgForDownload(svg);
    const blob = new Blob([downloadableSvg], {
      type: "image/svg+xml;charset=utf-8",
    });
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
    updateZoom(100);
    setRenderState("idle");
    canvasRef.current?.scrollTo({ left: 0, top: 0 });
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

  function updateZoom(nextZoom: number) {
    const clampedZoom = clampZoom(nextZoom);
    zoomRef.current = clampedZoom;
    setZoom(clampedZoom);
  }

  function startPan(event: React.PointerEvent<HTMLDivElement>) {
    if (!svg || event.button !== 0) return;

    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    panGestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: event.currentTarget.scrollLeft,
      scrollTop: event.currentTarget.scrollTop,
    };
    setIsPanning(true);
  }

  function movePan(event: React.PointerEvent<HTMLDivElement>) {
    const gesture = panGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    event.preventDefault();
    event.currentTarget.scrollLeft =
      gesture.scrollLeft - (event.clientX - gesture.startX);
    event.currentTarget.scrollTop =
      gesture.scrollTop - (event.clientY - gesture.startY);
  }

  function endPan(event: React.PointerEvent<HTMLDivElement>) {
    const gesture = panGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    panGestureRef.current = null;
    setIsPanning(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleCanvasKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!svg) return;

    const panDistance = event.shiftKey ? 120 : 48;
    const canvas = event.currentTarget;

    switch (event.key) {
      case "ArrowLeft":
        canvas.scrollLeft -= panDistance;
        break;
      case "ArrowRight":
        canvas.scrollLeft += panDistance;
        break;
      case "ArrowUp":
        canvas.scrollTop -= panDistance;
        break;
      case "ArrowDown":
        canvas.scrollTop += panDistance;
        break;
      case "+":
      case "=":
        updateZoom(zoomRef.current + 25);
        break;
      case "-":
      case "_":
        updateZoom(zoomRef.current - 25);
        break;
      case "0":
        updateZoom(100);
        break;
      default:
        return;
    }

    event.preventDefault();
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
            <span className="mermaid-preview-title">
              <span>流程图预览</span>
              <span className="mermaid-interaction-hint">
                滚轮缩放 · 拖拽移动
              </span>
            </span>
            <div className="mermaid-zoom" aria-label="流程图缩放">
              <button
                type="button"
                onClick={() => updateZoom(zoomRef.current - 25)}
                disabled={!svg || zoom <= MIN_ZOOM}
                aria-label="缩小流程图"
              >
                <Minus size={15} />
              </button>
              <button
                className="mermaid-zoom-value"
                type="button"
                onClick={() => updateZoom(100)}
                disabled={!svg}
                aria-label="将流程图恢复为百分之百"
              >
                {Math.round(zoom)}%
              </button>
              <button
                type="button"
                onClick={() => updateZoom(zoomRef.current + 25)}
                disabled={!svg || zoom >= MAX_ZOOM}
                aria-label="放大流程图"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          <div
            ref={canvasRef}
            className={`mermaid-canvas${svg ? " is-draggable" : ""}${isPanning ? " is-panning" : ""}`}
            role="region"
            tabIndex={svg ? 0 : -1}
            aria-label="流程图画布。使用鼠标滚轮缩放，拖拽移动；键盘方向键平移，加号或减号缩放，数字零复位。"
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight + - 0"
            onPointerDown={startPan}
            onPointerMove={movePan}
            onPointerUp={endPan}
            onPointerCancel={endPan}
            onLostPointerCapture={() => {
              panGestureRef.current = null;
              setIsPanning(false);
            }}
            onKeyDown={handleCanvasKeyDown}
          >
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
