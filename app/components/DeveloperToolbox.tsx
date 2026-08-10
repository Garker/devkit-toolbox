"use client";

import {
  ArrowRight,
  Braces,
  Command,
  CornerDownLeft,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BrowserFingerprint } from "../tools/BrowserFingerprint";
import { Base64Tool } from "../tools/Base64Tool";
import { CodeFormatter } from "../tools/CodeFormatter";
import { CronGenerator } from "../tools/CronGenerator";
import { HttpStatus } from "../tools/HttpStatus";
import { JsonEscape } from "../tools/JsonEscape";
import { JsonFormatter } from "../tools/JsonFormatter";
import { JsonToTypeScript } from "../tools/JsonToTypeScript";
import { JsonToZod } from "../tools/JsonToZod";
import { KeyboardMap } from "../tools/KeyboardMap";
import { MermaidFlowchart } from "../tools/MermaidFlowchart";
import { PublicIp } from "../tools/PublicIp";
import { RegexLibrary } from "../tools/RegexLibrary";
import { RegexTester } from "../tools/RegexTester";
import { TimestampConverter } from "../tools/TimestampConverter";
import { UnicodeConverter } from "../tools/UnicodeConverter";
import { UrlEncoder } from "../tools/UrlEncoder";
import { toolsByCategory } from "../tools/registry";
import type { ToolId } from "../tools/types";

const toolComponents: Record<ToolId, React.ComponentType> = {
  "json-format": JsonFormatter,
  "json-escape": JsonEscape,
  "json-typescript": JsonToTypeScript,
  "json-zod": JsonToZod,
  "base64": Base64Tool,
  "url-encode": UrlEncoder,
  "unicode": UnicodeConverter,
  "code-format": CodeFormatter,
  "mermaid-flowchart": MermaidFlowchart,
  "keyboard-map": KeyboardMap,
  "timestamp": TimestampConverter,
  "cron": CronGenerator,
  "public-ip": PublicIp,
  "browser-fingerprint": BrowserFingerprint,
  "http-status": HttpStatus,
  "regex-library": RegexLibrary,
  "regex-tester": RegexTester,
};

const allTools = toolsByCategory.flatMap((group) => group.tools);

export function DeveloperToolbox() {
  const [activeId, setActiveId] = useState<ToolId>("json-format");
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const paletteRef = useRef<HTMLDialogElement>(null);
  const paletteInputRef = useRef<HTMLInputElement>(null);
  const ActiveTool = toolComponents[activeId];
  const activeTool = allTools.find((tool) => tool.id === activeId);

  const filteredGroups = useMemo(
    () =>
      toolsByCategory
        .map((group) => ({
          ...group,
          tools: group.tools.filter((tool) =>
            `${tool.name} ${tool.description} ${tool.keywords.join(" ")}`
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          ),
        }))
        .filter((group) => group.tools.length),
    [query],
  );

  const paletteResults = useMemo(
    () => filteredGroups.flatMap((group) => group.tools),
    [filteredGroups],
  );

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const safeSelectedIndex = paletteResults.length
    ? Math.min(selectedIndex, paletteResults.length - 1)
    : 0;

  function chooseTool(id: ToolId) {
    setActiveId(id);
    setSidebarOpen(false);
    paletteRef.current?.close();
    setQuery("");
  }

  function openPalette() {
    const palette = paletteRef.current;
    if (!palette || palette.open) return;
    setQuery("");
    setSelectedIndex(0);
    palette.showModal();
    window.requestAnimationFrame(() => paletteInputRef.current?.focus());
  }

  function closePalette() {
    paletteRef.current?.close();
    setQuery("");
  }

  function handlePaletteKeys(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!paletteResults.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((index) => (index + 1) % paletteResults.length);
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex(
        (index) => (index - 1 + paletteResults.length) % paletteResults.length,
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();
      chooseTool(paletteResults[safeSelectedIndex].id);
    }
  }

  return (
    <main className="app-shell" data-theme={theme}>
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Braces size={20} strokeWidth={2.2} /></div>
          <div><strong>DevKit</strong><span>LOCAL WORKBENCH</span></div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)} type="button" aria-label="关闭菜单"><X size={19} /></button>
        </div>
        <label className="sidebar-search">
          <Search size={16} />
          <input
            aria-label="筛选工具"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            placeholder="按名称或用途筛选"
          />
          <kbd>⌘ K</kbd>
        </label>
        <nav className="tool-nav" aria-label="开发者工具">
          {filteredGroups.map((group) => (
            <section className="nav-group" key={group.category}>
              <h2>{group.category}</h2>
              {group.tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    aria-current={activeId === tool.id ? "page" : undefined}
                    className={activeId === tool.id ? "active" : ""}
                    onClick={() => chooseTool(tool.id)}
                    key={tool.id}
                    type="button"
                  >
                    <Icon size={17} />
                    <span className="nav-copy">
                      <strong>{tool.shortName}</strong>
                      <small>{tool.description}</small>
                    </span>
                    <ArrowRight className="nav-arrow" size={14} />
                  </button>
                );
              })}
            </section>
          ))}
          {!filteredGroups.length && <div className="nav-empty">没有匹配的工具。换个关键词试试。</div>}
        </nav>
        <footer className="sidebar-footer">
          <div className="local-badge"><span />本地优先处理</div>
          <p>{allTools.length} 个工具 · 输入内容不会离开当前页面</p>
        </footer>
      </aside>
      {sidebarOpen && <button className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-label="关闭菜单" type="button" />}
      <section className="main-stage">
        <header className="topbar">
          <button className="menu-button" type="button" onClick={() => setSidebarOpen(true)} aria-label="打开工具菜单"><Menu size={20} /></button>
          <div className="topbar-path">
            <Command size={16} />
            <span>工作台</span><span>/</span><strong>{activeTool?.shortName}</strong>
          </div>
          <button className="search-pill" type="button" onClick={openPalette} aria-label="打开工具搜索">
            <Search size={16} />
            <span>搜索工具与操作</span>
            <kbd>⌘ K</kbd>
          </button>
          <button className="theme-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} type="button" aria-label="切换主题">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
        </header>
        <div className="tool-container">
          <ActiveTool />
          <footer className="workbench-footer">
            <span>DevKit · LOCAL WORKBENCH</span>
            <span>搜索、转换、复制——无需切换页面</span>
          </footer>
        </div>
      </section>
      <dialog
        className="command-palette"
        ref={paletteRef}
        onCancel={(event) => {
          event.preventDefault();
          closePalette();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePalette();
        }}
      >
        <div className="palette-field">
          <Search size={18} />
          <input
            ref={paletteInputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handlePaletteKeys}
            placeholder="搜索 JSON、Base64、时间或代码工具"
            aria-label="搜索全部工具"
            aria-controls="palette-results"
            aria-activedescendant={
              paletteResults[safeSelectedIndex]
                ? `palette-${paletteResults[safeSelectedIndex].id}`
                : undefined
            }
          />
          <button type="button" onClick={closePalette} aria-label="关闭搜索"><kbd>ESC</kbd></button>
        </div>
        <div className="palette-results" id="palette-results" role="listbox">
          {filteredGroups.map((group) => (
            <section className="palette-group" key={group.category}>
              <h2>{group.category}</h2>
              {group.tools.map((tool) => {
                const Icon = tool.icon;
                const index = paletteResults.findIndex((item) => item.id === tool.id);
                const selected = index === safeSelectedIndex;
                return (
                  <button
                    aria-selected={selected}
                    className={selected ? "selected" : ""}
                    id={`palette-${tool.id}`}
                    key={tool.id}
                    onClick={() => chooseTool(tool.id)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    role="option"
                    type="button"
                  >
                    <Icon size={18} />
                    <span><strong>{tool.name}</strong><small>{tool.description}</small></span>
                    {selected && <CornerDownLeft size={15} />}
                  </button>
                );
              })}
            </section>
          ))}
          {!paletteResults.length && (
            <div className="palette-empty">
              <Search size={20} />
              <strong>没有匹配的工具</strong>
              <span>试试“JSON”“Base64”或“时间戳”。</span>
            </div>
          )}
        </div>
        <footer className="palette-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
          <span><kbd>ESC</kbd> 关闭</span>
        </footer>
      </dialog>
    </main>
  );
}
