"use client";

import { Fingerprint, RefreshCw, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

interface FingerprintData { [key: string]: string | number | boolean }

async function hashText(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function collectData(): FingerprintData {
  return {
    "User Agent": navigator.userAgent,
    "平台": navigator.platform || "未知",
    "语言": navigator.languages.join(", "),
    "时区": Intl.DateTimeFormat().resolvedOptions().timeZone,
    "屏幕": `${screen.width} × ${screen.height}`,
    "色深": `${screen.colorDepth} bit`,
    "CPU 核心": navigator.hardwareConcurrency || "未知",
    "设备内存": (navigator as Navigator & { deviceMemory?: number }).deviceMemory ? `${(navigator as Navigator & { deviceMemory?: number }).deviceMemory} GB` : "未知",
    "触控点": navigator.maxTouchPoints,
    "Cookie": navigator.cookieEnabled,
    "Do Not Track": navigator.doNotTrack || "未设置",
  };
}

export function BrowserFingerprint() {
  const [data, setData] = useState<FingerprintData>({});
  const [fingerprint, setFingerprint] = useState("");

  const generate = useCallback(async () => {
    const next = collectData();
    setData(next);
    setFingerprint(await hashText(JSON.stringify(next)));
  }, []);

  useEffect(() => { void generate(); }, [generate]);

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="HTTP 工具 / PRIVACY" title="浏览器指纹" description="了解网站可以从浏览器读取哪些环境特征。指纹只在本地生成，不会上传。" />
      <section className="fingerprint-card">
        <div className="fingerprint-symbol"><Fingerprint size={34} /></div>
        <div className="fingerprint-content">
          <span>匿名 SHA-256 指纹</span>
          <code>{fingerprint || "生成中…"}</code>
        </div>
        <div className="fingerprint-actions">
          <CopyButton text={fingerprint} label="复制" />
          <button className="icon-button" type="button" onClick={generate} aria-label="重新生成指纹"><RefreshCw size={17} /></button>
        </div>
      </section>
      <div className="fingerprint-grid">
        {Object.entries(data).map(([label, value]) => (
          <div className="fingerprint-item" key={label}><span>{label}</span><strong>{String(value)}</strong></div>
        ))}
      </div>
      <div className="privacy-note"><ShieldCheck size={17} />这些属性组合后可能用于跨会话识别设备。隐私浏览模式也不一定能完全阻止指纹识别。</div>
    </div>
  );
}
