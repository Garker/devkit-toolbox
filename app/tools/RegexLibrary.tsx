"use client";

import { Check, Clipboard, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ToolHeader } from "./shared";

const patterns = [
  ["中国大陆手机号", "^1[3-9]\\d{9}$", "身份与联系", "13800138000"],
  ["电子邮箱", "^[\\w.-]+@[\\w.-]+\\.[A-Za-z]{2,}$", "身份与联系", "dev@example.com"],
  ["中国大陆身份证", "^[1-9]\\d{5}(?:18|19|20)\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]$", "身份与联系", "110101199001011234"],
  ["IPv4 地址", "^(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)$", "网络", "192.168.1.1"],
  ["URL", "^https?:\\/\\/[\\w.-]+(?:\\:[0-9]+)?(?:\\/[^\\s]*)?$", "网络", "https://devkit.example/tools"],
  ["域名", "^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\\.)+[a-zA-Z]{2,}$", "网络", "example.com"],
  ["十六进制颜色", "^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$", "开发", "#7C5CFC"],
  ["语义化版本", "^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[0-9A-Za-z.-]+)?(?:\\+[0-9A-Za-z.-]+)?$", "开发", "2.4.1-beta.1"],
  ["UUID", "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$", "开发", "550e8400-e29b-41d4-a716-446655440000"],
  ["日期 YYYY-MM-DD", "^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$", "日期与数字", "2026-07-21"],
  ["整数", "^-?(?:0|[1-9]\\d*)$", "日期与数字", "-128"],
  ["金额（两位小数）", "^(?:0|[1-9]\\d*)(?:\\.\\d{1,2})?$", "日期与数字", "199.99"],
] as const;

export function RegexLibrary() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const filtered = useMemo(() => patterns.filter((item) => item.join(" ").toLowerCase().includes(query.toLowerCase())), [query]);

  async function copy(pattern: string) {
    await navigator.clipboard.writeText(pattern);
    setCopied(pattern);
    window.setTimeout(() => setCopied(""), 1300);
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="正则工具 / LIBRARY" title="常用正则大全" description="覆盖联系信息、网络、开发与数字场景。复制前请结合真实业务边界测试。" />
      <label className="search-field wide library-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索手机号、IPv4、UUID…" /></label>
      <div className="regex-grid">
        {filtered.map(([name, pattern, category, example]) => (
          <article className="regex-card" key={name}>
            <div className="regex-card-top"><span>{category}</span><button className="icon-button" type="button" onClick={() => copy(pattern)} aria-label={`复制${name}正则`}>{copied === pattern ? <Check size={16} /> : <Clipboard size={16} />}</button></div>
            <h2>{name}</h2><code>{pattern}</code><p>示例：{example}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
