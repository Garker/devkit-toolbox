"use client";

import { ArrowDownUp, Clock3 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

function toDateTimeLocal(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 19);
}

function formatLocal(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(date);
}

export function TimestampConverter() {
  const [now, setNow] = useState<number | null>(null);
  const [timestamp, setTimestamp] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [dateResult, setDateResult] = useState<Date | null>(null);
  const [timestampResult, setTimestampResult] = useState<{ seconds: number; milliseconds: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      const initialNow = Date.now();
      setNow(initialNow);
      setTimestamp(String(Math.floor(initialNow / 1000)));
      setDateTime(toDateTimeLocal(new Date(initialNow)));
      setDateResult(new Date(initialNow));
      setTimestampResult({ seconds: Math.floor(initialNow / 1000), milliseconds: initialNow });
    }, 0);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, []);

  const currentSeconds = now === null ? null : Math.floor(now / 1000);
  const displayRows = useMemo(() => dateResult ? [
    ["本地时间", formatLocal(dateResult)],
    ["ISO 8601", dateResult.toISOString()],
    ["UTC 时间", dateResult.toUTCString()],
    ["毫秒时间戳", String(dateResult.getTime())],
  ] : [], [dateResult]);

  function timestampToDate() {
    const numeric = Number(timestamp.trim());
    if (!Number.isFinite(numeric)) {
      setError("请输入有效的秒或毫秒时间戳。");
      setDateResult(null);
      return;
    }
    const milliseconds = Math.abs(numeric) < 100_000_000_000 ? numeric * 1000 : numeric;
    const date = new Date(milliseconds);
    if (Number.isNaN(date.getTime())) {
      setError("这个时间戳超出了可转换范围。");
      setDateResult(null);
      return;
    }
    setDateResult(date);
    setError("");
  }

  function dateToTimestamp() {
    const date = new Date(dateTime);
    if (Number.isNaN(date.getTime())) {
      setError("请选择有效的日期和时间。");
      return;
    }
    setTimestampResult({ seconds: Math.floor(date.getTime() / 1000), milliseconds: date.getTime() });
    setError("");
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="时间工具 / UNIX" title="时间戳转换" description="自动识别秒级与毫秒级 Unix 时间戳，并与本地日期、ISO 8601 和 UTC 时间互相转换。" />
      <section className="now-strip">
        <div>
          <span>当前 Unix 时间戳</span>
          <strong>{currentSeconds ?? "—"}</strong>
        </div>
        <div>
          <span>当前本地时间</span>
          <strong>{now === null ? "正在同步…" : formatLocal(new Date(now))}</strong>
        </div>
        <CopyButton text={currentSeconds === null ? "" : String(currentSeconds)} label="复制当前时间戳" />
      </section>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="converter-grid">
        <section className="converter-card">
          <div className="converter-heading"><div><span>01</span><h2>时间戳 → 日期</h2></div><ArrowDownUp size={18} /></div>
          <label className="field-control">
            <span>秒或毫秒时间戳</span>
            <input inputMode="numeric" value={timestamp} onChange={(event) => setTimestamp(event.target.value)} placeholder="例如 1719806400" />
          </label>
          <button className="button primary full-width" type="button" onClick={timestampToDate}><Clock3 size={15} />转换为日期</button>
          <div className="conversion-results">
            {displayRows.map(([label, value]) => (
              <div key={label}><span>{label}</span><code>{value}</code><CopyButton text={value} label="复制" /></div>
            ))}
          </div>
        </section>
        <section className="converter-card">
          <div className="converter-heading"><div><span>02</span><h2>日期 → 时间戳</h2></div><ArrowDownUp size={18} /></div>
          <label className="field-control">
            <span>本地日期和时间</span>
            <input type="datetime-local" step="1" value={dateTime} onChange={(event) => setDateTime(event.target.value)} />
          </label>
          <button className="button primary full-width" type="button" onClick={dateToTimestamp}><Clock3 size={15} />转换为时间戳</button>
          <div className="timestamp-results">
            <div><span>秒</span><strong>{timestampResult?.seconds ?? "—"}</strong><CopyButton text={timestampResult ? String(timestampResult.seconds) : ""} label="复制" /></div>
            <div><span>毫秒</span><strong>{timestampResult?.milliseconds ?? "—"}</strong><CopyButton text={timestampResult ? String(timestampResult.milliseconds) : ""} label="复制" /></div>
          </div>
        </section>
      </div>
    </div>
  );
}
