"use client";

import { Check, Clipboard, RotateCcw } from "lucide-react";
import { useState } from "react";

export function ToolHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="tool-header">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function CopyButton({ text, label = "复制" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button className="button secondary" type="button" onClick={copy} disabled={!text}>
      {copied ? <Check size={15} /> : <Clipboard size={15} />}
      {copied ? "已复制" : label}
    </button>
  );
}

export function ClearButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="button ghost" type="button" onClick={onClick}>
      <RotateCcw size={15} />
      清空
    </button>
  );
}

export function Editor({
  label,
  value,
  onChange,
  readOnly,
  placeholder,
  status,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  status?: React.ReactNode;
}) {
  return (
    <section className="editor-card">
      <div className="editor-label">
        <span>{label}</span>
        {status}
      </div>
      <textarea
        aria-label={label}
        className="code-editor"
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        readOnly={readOnly}
        placeholder={placeholder}
        spellCheck={false}
      />
    </section>
  );
}
