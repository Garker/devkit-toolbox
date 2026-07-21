"use client";

import { Copy, RefreshCw, Wifi } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

type ConnectionInfo = { effectiveType?: string; downlink?: number; rtt?: number };

export function PublicIp() {
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadIp = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("https://api64.ipify.org?format=json", { cache: "no-store" });
      if (!response.ok) throw new Error("服务暂时不可用");
      const data = (await response.json()) as { ip: string };
      setIp(data.ip);
    } catch {
      setError("暂时无法获取公网 IP，请检查网络后重试。");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadIp(); }, [loadIp]);

  const connection = typeof navigator !== "undefined"
    ? (navigator as Navigator & { connection?: ConnectionInfo }).connection
    : undefined;

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="HTTP 工具 / NETWORK" title="公网 IP 地址" description="查看当前网络出口的公网 IP。查询由 ipify 提供，不会在本站保存。" />
      <section className="ip-hero">
        <div className="ip-icon"><Wifi size={28} /></div>
        <span className="metric-label">当前公网 IP</span>
        <strong>{loading ? "正在查询…" : ip || "—"}</strong>
        {error && <p className="inline-error">{error}</p>}
        <div className="ip-actions">
          <CopyButton text={ip} label="复制 IP" />
          <button className="button ghost" type="button" onClick={loadIp} disabled={loading}><RefreshCw size={15} />重新查询</button>
        </div>
      </section>
      <div className="info-grid">
        <div className="info-card"><span>IP 版本</span><strong>{ip.includes(":") ? "IPv6" : ip ? "IPv4" : "—"}</strong></div>
        <div className="info-card"><span>网络类型</span><strong>{connection?.effectiveType?.toUpperCase() || "浏览器未提供"}</strong></div>
        <div className="info-card"><span>预估延迟</span><strong>{connection?.rtt ? `${connection.rtt} ms` : "浏览器未提供"}</strong></div>
      </div>
      <div className="privacy-note"><Copy size={16} />如果你正在使用 VPN 或代理，这里显示的是代理服务器的出口地址。</div>
    </div>
  );
}
