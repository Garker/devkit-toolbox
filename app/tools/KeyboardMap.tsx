"use client";

import { Radio, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

interface KeySnapshot {
  id: string;
  key: string;
  code: string;
  keyCode: number;
  which: number;
  location: number;
  repeat: boolean;
  modifiers: string[];
  combo: string;
}

interface KeySpec {
  code: string;
  label: string;
  secondary?: string;
  units?: number;
  className?: string;
}

const modifierKeys = new Set(["Alt", "Control", "Meta", "Shift"]);
const locationNames = ["标准", "左侧", "右侧", "数字键盘"];

const functionKeys: (KeySpec | null)[] = [
  { code: "Escape", label: "Esc" },
  null,
  { code: "F1", label: "F1" }, { code: "F2", label: "F2" }, { code: "F3", label: "F3" }, { code: "F4", label: "F4" },
  null,
  { code: "F5", label: "F5" }, { code: "F6", label: "F6" }, { code: "F7", label: "F7" }, { code: "F8", label: "F8" },
  null,
  { code: "F9", label: "F9" }, { code: "F10", label: "F10" }, { code: "F11", label: "F11" }, { code: "F12", label: "F12" },
  null,
  { code: "PrintScreen", label: "PrtSc" }, { code: "ScrollLock", label: "Lock" }, { code: "Pause", label: "Pause" },
];

const typingRows: KeySpec[][] = [
  [
    { code: "Backquote", label: "`", secondary: "~" },
    { code: "Digit1", label: "1", secondary: "!" }, { code: "Digit2", label: "2", secondary: "@" },
    { code: "Digit3", label: "3", secondary: "#" }, { code: "Digit4", label: "4", secondary: "$" },
    { code: "Digit5", label: "5", secondary: "%" }, { code: "Digit6", label: "6", secondary: "^" },
    { code: "Digit7", label: "7", secondary: "&" }, { code: "Digit8", label: "8", secondary: "*" },
    { code: "Digit9", label: "9", secondary: "(" }, { code: "Digit0", label: "0", secondary: ")" },
    { code: "Minus", label: "-", secondary: "_" }, { code: "Equal", label: "=", secondary: "+" },
    { code: "Backspace", label: "Backspace", units: 2 },
  ],
  [
    { code: "Tab", label: "Tab", units: 1.5 },
    ..."QWERTYUIOP".split("").map((letter) => ({ code: `Key${letter}`, label: letter })),
    { code: "BracketLeft", label: "[", secondary: "{" }, { code: "BracketRight", label: "]", secondary: "}" },
    { code: "Backslash", label: "\\", secondary: "|", units: 1.5 },
  ],
  [
    { code: "CapsLock", label: "Caps Lock", units: 1.75 },
    ..."ASDFGHJKL".split("").map((letter) => ({ code: `Key${letter}`, label: letter })),
    { code: "Semicolon", label: ";", secondary: ":" }, { code: "Quote", label: "'", secondary: "\"" },
    { code: "Enter", label: "Enter", units: 2.25 },
  ],
  [
    { code: "ShiftLeft", label: "Shift", units: 2.25 },
    ..."ZXCVBNM".split("").map((letter) => ({ code: `Key${letter}`, label: letter })),
    { code: "Comma", label: ",", secondary: "<" }, { code: "Period", label: ".", secondary: ">" },
    { code: "Slash", label: "/", secondary: "?" },
    { code: "ShiftRight", label: "Shift", units: 2.75 },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", units: 1.25 }, { code: "MetaLeft", label: "Cmd", units: 1.25 },
    { code: "AltLeft", label: "Option", units: 1.25 }, { code: "Space", label: "", units: 6.25 },
    { code: "AltRight", label: "Option", units: 1.25 }, { code: "MetaRight", label: "Cmd", units: 1.25 },
    { code: "ContextMenu", label: "Menu", units: 1.25 }, { code: "ControlRight", label: "Ctrl", units: 1.25 },
  ],
];

const navigationRows: KeySpec[][] = [
  [
    { code: "Insert", label: "Ins" }, { code: "Home", label: "Home" }, { code: "PageUp", label: "PgUp" },
  ],
  [
    { code: "Delete", label: "Del" }, { code: "End", label: "End" }, { code: "PageDown", label: "PgDn" },
  ],
];

const arrowKeys: KeySpec[] = [
  { code: "ArrowUp", label: "↑", className: "key--arrow-up" },
  { code: "ArrowLeft", label: "←", className: "key--arrow-left" },
  { code: "ArrowDown", label: "↓", className: "key--arrow-down" },
  { code: "ArrowRight", label: "→", className: "key--arrow-right" },
];

const numpadKeys: KeySpec[] = [
  { code: "NumLock", label: "Num", secondary: "Lock" },
  { code: "NumpadDivide", label: "/" },
  { code: "NumpadMultiply", label: "*" },
  { code: "NumpadSubtract", label: "−" },
  { code: "Numpad7", label: "7" }, { code: "Numpad8", label: "8" }, { code: "Numpad9", label: "9" },
  { code: "NumpadAdd", label: "+", className: "key--numpad-plus" },
  { code: "Numpad4", label: "4" }, { code: "Numpad5", label: "5" }, { code: "Numpad6", label: "6" },
  { code: "Numpad1", label: "1" }, { code: "Numpad2", label: "2" }, { code: "Numpad3", label: "3" },
  { code: "NumpadEnter", label: "Enter", className: "key--numpad-enter" },
  { code: "Numpad0", label: "0", className: "key--numpad-zero" },
  { code: "NumpadDecimal", label: "." },
];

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
    id: `${Date.now()}-${event.code}`,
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
  const [pressedCodes, setPressedCodes] = useState<string[]>([]);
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
    setPressedCodes((codes) => codes.includes(next.code) ? codes : [...codes, next.code]);
    if (!event.repeat) {
      setHistory((items) => [next, ...items].slice(0, 8));
    }
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();
    setActiveCodes((codes) => codes.filter((code) => code !== event.code));
  }

  function clear() {
    setCurrent(null);
    setHistory([]);
    setActiveCodes([]);
    setPressedCodes([]);
  }

  function renderKey(key: KeySpec) {
    const isPressed = pressedCodes.includes(key.code);
    const isActive = activeCodes.includes(key.code);
    return (
      <kbd
        className={`keyboard-key ${isPressed ? "pressed" : ""} ${isActive ? "active" : ""} ${key.className || ""}`}
        key={key.code}
        style={key.units ? { "--key-width": `${44 * key.units + 4 * (key.units - 1)}px` } as React.CSSProperties : undefined}
        title={key.code}
        aria-label={`${key.label || "空格"}：${key.code}${isPressed ? "，已按下" : ""}`}
      >
        {key.secondary && <span>{key.secondary}</span>}
        <strong>{key.label}</strong>
      </kbd>
    );
  }

  return (
    <div className="tool-view">
      <ToolHeader
        eyebrow="代码工具 / KEYBOARD"
        title="键盘映射"
        description="按下任意按键，在完整键盘上查看物理键位；按过的键会持续高亮，直到清除记录。"
      />

      <div className="keyboard-toolbar">
        <p><Radio size={14} />{focused ? "正在监听键盘输入" : "点击键盘区域开始检测"} · 已点亮 {pressedCodes.length} 个键</p>
        <div className="toolbar-actions">
          <CopyButton text={serialized} label="复制事件" />
          <button className="button ghost" type="button" onClick={clear} disabled={!pressedCodes.length}>
            <Trash2 size={15} />
            清除高亮
          </button>
        </div>
      </div>

      <section
        className={`keyboard-board ${focused ? "focused" : ""}`}
        tabIndex={0}
        autoFocus
        onClick={(event) => event.currentTarget.focus()}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setActiveCodes([]);
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        aria-label="完整键盘按键检测区域"
      >
        <div className="keyboard-scroll">
          <div className="keyboard-layout">
            <div className="keyboard-function-row">
              {functionKeys.map((key, index) => key
                ? renderKey(key)
                : <span className="keyboard-spacer" key={`spacer-${index}`} />)}
            </div>
            <div className="keyboard-body">
              <div className="typing-cluster">
                {typingRows.map((row, index) => (
                  <div className="keyboard-row" key={`typing-${index}`}>{row.map(renderKey)}</div>
                ))}
              </div>
              <div className="navigation-cluster">
                {navigationRows.map((row, index) => (
                  <div className="keyboard-row" key={`navigation-${index}`}>{row.map(renderKey)}</div>
                ))}
                <div className="arrow-cluster">{arrowKeys.map(renderKey)}</div>
              </div>
              <div className="numpad-cluster">{numpadKeys.map(renderKey)}</div>
            </div>
          </div>
        </div>
        <div className="keyboard-legend">
          <span><i className="legend-pressed" />曾按下</span>
          <span><i className="legend-active" />正在按住</span>
          <strong>{current ? `${current.combo} · ${current.code}` : "等待输入"}</strong>
        </div>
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
