"use client";

import { Braces, Command, Menu, Moon, Search, Sun, X } from "lucide-react";
import { useMemo, useState } from "react";
import { BrowserFingerprint } from "../tools/BrowserFingerprint";
import { CodeFormatter } from "../tools/CodeFormatter";
import { HttpStatus } from "../tools/HttpStatus";
import { JsonEscape } from "../tools/JsonEscape";
import { JsonFormatter } from "../tools/JsonFormatter";
import { KeyboardMap } from "../tools/KeyboardMap";
import { PublicIp } from "../tools/PublicIp";
import { RegexLibrary } from "../tools/RegexLibrary";
import { RegexTester } from "../tools/RegexTester";
import { toolsByCategory } from "../tools/registry";
import type { ToolId } from "../tools/types";

const toolComponents: Record<ToolId, React.ComponentType> = {
  "json-format": JsonFormatter,
  "json-escape": JsonEscape,
  "code-format": CodeFormatter,
  "keyboard-map": KeyboardMap,
  "public-ip": PublicIp,
  "browser-fingerprint": BrowserFingerprint,
  "http-status": HttpStatus,
  "regex-library": RegexLibrary,
  "regex-tester": RegexTester,
};

export function DeveloperToolbox() {
  const [activeId, setActiveId] = useState<ToolId>("json-format");
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const ActiveTool = toolComponents[activeId];

  const filteredGroups = useMemo(() => toolsByCategory.map((group) => ({
    ...group,
    tools: group.tools.filter((tool) => `${tool.name} ${tool.keywords.join(" ")}`.toLowerCase().includes(query.toLowerCase())),
  })).filter((group) => group.tools.length), [query]);

  function chooseTool(id: ToolId) {
    setActiveId(id);
    setSidebarOpen(false);
  }

  return (
    <main className="app-shell" data-theme={theme}>
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Braces size={21} strokeWidth={2.4} /></div><div><strong>DevKit</strong><span>Developer Toolkit</span></div><button className="mobile-close" onClick={() => setSidebarOpen(false)} type="button" aria-label="关闭菜单"><X size={19} /></button></div>
        <label className="sidebar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索工具" /><kbd>⌘ K</kbd></label>
        <nav className="tool-nav" aria-label="开发者工具">
          {filteredGroups.map((group) => (
            <section className="nav-group" key={group.category}>
              <h2>{group.category}</h2>
              {group.tools.map((tool) => {
                const Icon = tool.icon;
                return <button className={activeId === tool.id ? "active" : ""} onClick={() => chooseTool(tool.id)} key={tool.id} type="button"><Icon size={17} /><span>{tool.shortName}</span></button>;
              })}
            </section>
          ))}
          {!filteredGroups.length && <div className="nav-empty">没有找到工具</div>}
        </nav>
        {/* <footer className="sidebar-footer"><div className="local-badge"><span />本地优先处理</div><p>新增工具只需注册并挂载组件</p></footer> */}
      </aside>
      {sidebarOpen && <button className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-label="关闭菜单" type="button" />}
      <section className="main-stage">
        <header className="topbar">
          <button className="menu-button" type="button" onClick={() => setSidebarOpen(true)} aria-label="打开工具菜单"><Menu size={20} /></button>
          <div className="topbar-path"><Command size={16} /><span>工作台</span><span>/</span><strong>{toolsByCategory.flatMap((group) => group.tools).find((tool) => tool.id === activeId)?.shortName}</strong></div>
          <button className="theme-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} type="button" aria-label="切换主题">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
        </header>
        <div className="tool-container"><ActiveTool /></div>
      </section>
    </main>
  );
}
