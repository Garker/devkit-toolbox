"use client";

import { Play, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

export function RegexTester() {
  const [pattern, setPattern] = useState("(dev|tool)\\w*");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("DevKit brings useful developer tools into one focused workspace. Build faster with tools you trust.");

  const result = useMemo(() => {
    try {
      const uniqueFlags = Array.from(new Set(flags)).join("");
      const regex = new RegExp(pattern, uniqueFlags);
      const matches = Array.from(text.matchAll(regex.global ? regex : new RegExp(regex.source, `${regex.flags}g`)));
      return { matches, error: "" };
    } catch (caught) {
      return { matches: [], error: caught instanceof Error ? caught.message : "表达式无效" };
    }
  }, [pattern, flags, text]);

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="正则工具 / TESTER" title="正则校验" description="实时构建 JavaScript 正则表达式，查看捕获内容、位置与匹配数量。" />
      <section className="regex-builder">
        <span className="regex-slash">/</span>
        <input aria-label="正则表达式" value={pattern} onChange={(event) => setPattern(event.target.value)} placeholder="输入表达式" />
        <span className="regex-slash">/</span>
        <input className="flags-input" aria-label="正则标志" value={flags} onChange={(event) => setFlags(event.target.value.replace(/[^dgimsuvy]/g, ""))} placeholder="gi" />
        <CopyButton text={`/${pattern}/${flags}`} label="复制" />
      </section>
      {result.error ? <div className="error-banner" role="alert"><TriangleAlert size={16} />{result.error}</div> : <div className="success-banner"><Play size={15} />表达式有效 · 找到 {result.matches.length} 个匹配</div>}
      <div className="regex-workspace">
        <section className="editor-card regex-text"><div className="editor-label"><span>测试文本</span><span>{text.length} 字符</span></div><textarea className="code-editor" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} /></section>
        <section className="matches-panel">
          <div className="editor-label"><span>匹配结果</span><span>{result.matches.length} 条</span></div>
          <div className="match-list">
            {result.matches.map((match, index) => <div className="match-item" key={`${match.index}-${index}`}><strong>{index + 1}</strong><code>{match[0]}</code><span>位置 {match.index}</span></div>)}
            {!result.matches.length && !result.error && <div className="empty-state small">还没有匹配内容</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
