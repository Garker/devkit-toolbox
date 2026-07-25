"use client";

import { Keyboard, Radio, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

interface KeySnapshot {
  id: number;
  key: string;
  code: string;
  keyCode: number;
  which: number;
  location: number;
  repeat: boolean;
  modifiers: string[];
  combo: string;
}

const modifierKeys = new Set(["Alt", "Control", "Meta", "Shift"]);
const locationNames = ["标准", "左侧", "右侧", "数字键盘"];

function readableKey(key: string) {
  if (key === " ") return "Space";
  if (key === "Control") return "Ctrl";
  if (key === "Meta") return "Meta";
  if (key === "ArrowUp") return "↑";
  if (key === "ArrowDown") return "↓";
  if (key === "ArrowLeft") return "←";
  if (key === "ArrowRight") return "→";
  return key || "Unidentified";
}

function snapshotFromEvent(event: React.KeyboardEvent<HTMLElement>): KeySnapshot {
  const modifiers = [
    event.ctrlKey ? "Ctrl" : "",
    event.altKey ? "Alt" : "",
    event.shiftKey ? "Shift" : "",
    event.metaKey ? "Meta" : "",
  ].filter(Boolean);
  const key = readableKey(event.key);
  const combo = modifierKeys.has(event.key)
    ? modifiers.join(" + ") || key
    : [...modifiers, key].join(" + ");

  return {
    id: Date.now(),
    key,
    code: event.code || "Unidentified",
    keyCode: event.keyCode,
    which: event.which,
    location: event.location,
    repeat: event.repeat,
    modifiers,
    combo,
  };
}

export function KeyboardMap() {
  const [current, setCurrent] = useState<KeySnapshot | null>(null);
  const [history, setHistory] = useState<KeySnapshot[]>([]);
  const [activeCodes, setActiveCodes] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);

  const serialized = useMemo(() => current ? JSON.stringify({
    key: current.key,
    code: current.code,
    keyCode: current.keyCode,
    which: current.which,
    location: current.location,
    repeat: current.repeat,
    modifiers: current.modifiers,
  }, null, 2) : "", [current]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();
    const next = snapshotFromEvent(event);
    setCurrent(next);
    setActiveCodes((codes) => codes.includes(next.code) ? codes : [...codes, next.code]);
    if (!event.repeat) {
      setHistory((items) => [next, ...items].slice(0, 8));
    }
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLElement>) {
    event.preventDefault();
    setActiveCodes((codes) => codes.filter((code) => code !== event.code));
  }

  function clear() {
    setCurrent(null);
    setHistory([]);
    setActiveCodes([]);
  }

  return (
    <div className="tool-view">
      <ToolHeader
        eyebrow="代码工具 / KEYBOARD"
        title="键盘映射"
        description="捕获浏览器键盘事件，查看逻辑按键、物理键位、键码和组合键，快速定位跨平台快捷键问题。"
      />

      <div className="keyboard-toolbar">
        <p><Radio size={14} />所有检测都在当前浏览器本地完成</p>
        <div className="toolbar-actions">
          <CopyButton text={serialized} label="复制事件" />
          <button className="button ghost" type="button" onClick={clear} disabled={!current && !history.length}>
            <Trash2 size={15} />
            清除记录
          </button>
        </div>
      </div>

      <section
        className={`key-capture ${focused ? "focused" : ""}`}
        tabIndex={0}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setActiveCodes([]);
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        aria-label="键盘按键捕获区域"
      >
        <div className="capture-status">
          <span />
          {focused ? "正在监听" : "点击此区域开始"}
        </div>
        <div className="capture-icon"><Keyboard size={27} /></div>
        <strong>{current?.combo || "按下任意按键"}</strong>
        <p>{current ? `物理键位：${current.code}` : "支持单键、组合键和数字键盘"}</p>
        {!!activeCodes.length && (
          <div className="active-keys" aria-label="当前按下的键">
            {activeCodes.map((code) => <kbd key={code}>{code}</kbd>)}
          </div>
        )}
      </section>

      <div className="key-metrics">
        <article><span>event.key</span><strong>{current?.key || "—"}</strong><p>受键盘布局和修饰键影响</p></article>
        <article><span>event.code</span><strong>{current?.code || "—"}</strong><p>键盘上的物理位置</p></article>
        <article><span>keyCode / which</span><strong>{current ? `${current.keyCode} / ${current.which}` : "—"}</strong><p>兼容旧版键盘事件</p></article>
        <article><span>location</span><strong>{current ? `${current.location} · ${locationNames[current.location] || "未知"}` : "—"}</strong><p>区分左右键与数字键盘</p></article>
      </div>

      <section className="key-history">
        <div className="key-history-header">
          <div><h2>最近按键</h2><p>最多保留 8 条非重复按键记录</p></div>
          <span>{history.length} 条</span>
        </div>
        {history.length ? (
          <div className="key-history-list">
            {history.map((item) => (
              <div className="key-history-row" key={item.id}>
                <kbd>{item.combo}</kbd>
                <code>{item.code}</code>
                <span>key: {item.key}</span>
                <strong>{item.keyCode}</strong>
              </div>
            ))}
          </div>
        ) : (
          <div className="key-history-empty">捕获到的按键会显示在这里</div>
        )}
      </section>
    </div>
  );
}
