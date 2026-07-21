"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { ClearButton, CopyButton, Editor, ToolHeader } from "./shared";

type Language = "html" | "javascript" | "css" | "python";

const samples: Record<Language, string> = {
  html: '<main class="hero"><h1>Hello DevKit</h1><p>Tools that stay out of your way.</p></main>',
  javascript: 'const tools=["json","regex","http"];function find(name){return tools.find((tool)=>tool===name)}',
  css: '.card{display:grid;gap:16px;padding:24px;border:1px solid #ddd}.card:hover{transform:translateY(-2px)}',
  python: 'def greet(name):\n print(f"Hello, {name}")\n if name:\n  return True\n return False',
};

function formatPython(source: string) {
  let indent = 0;
  return source
    .split("\n")
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((line) => {
      if (/^(elif|else|except|finally)\b/.test(line)) indent = Math.max(0, indent - 1);
      const formatted = `${"    ".repeat(indent)}${line}`;
      if (line.endsWith(":")) indent += 1;
      if (/^(return|raise|break|continue)\b/.test(line)) indent = Math.max(0, indent - 1);
      return formatted;
    })
    .join("\n");
}

export function CodeFormatter() {
  const [language, setLanguage] = useState<Language>("javascript");
  const [input, setInput] = useState(samples.javascript);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function selectLanguage(next: Language) {
    setLanguage(next);
    setInput(samples[next]);
    setOutput("");
    setError("");
  }

  async function format() {
    setLoading(true);
    try {
      if (language === "python") {
        setOutput(formatPython(input));
      } else {
        const prettier = await import("prettier/standalone");
        const plugins = language === "javascript"
          ? [await import("prettier/plugins/babel"), await import("prettier/plugins/estree")]
          : language === "html"
            ? [await import("prettier/plugins/html")]
            : [await import("prettier/plugins/postcss")];
        const parser = language === "javascript" ? "babel" : language;
        setOutput(await prettier.format(input, { parser, plugins, tabWidth: 2, semi: true, singleQuote: true }));
      }
      setError("");
    } catch (caught) {
      setOutput("");
      setError(caught instanceof Error ? caught.message : "格式化失败，请检查代码语法。" );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="代码工具 / FORMATTER" title="代码格式化" description="统一 HTML、JavaScript、CSS 与 Python 的代码排版。前三种语言由 Prettier 驱动。" />
      <div className="toolbar code-toolbar">
        <div className="language-tabs">
          {(["html", "javascript", "css", "python"] as Language[]).map((item) => (
            <button className={language === item ? "active" : ""} key={item} onClick={() => selectLanguage(item)} type="button">{item === "javascript" ? "JavaScript" : item.toUpperCase()}</button>
          ))}
        </div>
        <div className="toolbar-actions">
          <ClearButton onClick={() => { setInput(""); setOutput(""); }} />
          <button className="button primary" type="button" onClick={format} disabled={loading || !input}><Sparkles size={15} />{loading ? "格式化中…" : "格式化代码"}</button>
        </div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="editor-grid">
        <Editor label={`${language.toUpperCase()} 输入`} value={input} onChange={setInput} placeholder="粘贴代码…" />
        <Editor label="格式化结果" value={output} readOnly placeholder="格式化结果会显示在这里" />
      </div>
      <div className="result-actions"><CopyButton text={output} label="复制代码" /></div>
    </div>
  );
}
