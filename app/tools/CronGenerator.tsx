"use client";

import { CheckCircle2, Clock3 } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, ToolHeader } from "./shared";

type CronFields = {
  minute: string;
  hour: string;
  day: string;
  month: string;
  weekday: string;
};

const fieldDefinitions: { key: keyof CronFields; label: string; hint: string; placeholder: string }[] = [
  { key: "minute", label: "分钟", hint: "0–59", placeholder: "0" },
  { key: "hour", label: "小时", hint: "0–23", placeholder: "9" },
  { key: "day", label: "日期", hint: "1–31", placeholder: "*" },
  { key: "month", label: "月份", hint: "1–12", placeholder: "*" },
  { key: "weekday", label: "星期", hint: "0–6", placeholder: "1-5" },
];

const presets: { name: string; description: string; fields: CronFields }[] = [
  { name: "每 5 分钟", description: "全天每隔 5 分钟运行", fields: { minute: "*/5", hour: "*", day: "*", month: "*", weekday: "*" } },
  { name: "每小时", description: "每个整点运行", fields: { minute: "0", hour: "*", day: "*", month: "*", weekday: "*" } },
  { name: "每天 09:00", description: "每天上午 9 点运行", fields: { minute: "0", hour: "9", day: "*", month: "*", weekday: "*" } },
  { name: "工作日 09:00", description: "周一至周五上午 9 点运行", fields: { minute: "0", hour: "9", day: "*", month: "*", weekday: "1-5" } },
  { name: "每月 1 日", description: "每月 1 日零点运行", fields: { minute: "0", hour: "0", day: "1", month: "*", weekday: "*" } },
  { name: "每周一", description: "每周一上午 9 点运行", fields: { minute: "0", hour: "9", day: "*", month: "*", weekday: "1" } },
];

function describe(fields: CronFields) {
  const expression = Object.values(fields).join(" ");
  const preset = presets.find((item) => Object.values(item.fields).join(" ") === expression);
  if (preset) return preset.description;

  const minute = fields.minute === "*" ? "每分钟" : fields.minute.startsWith("*/") ? `每 ${fields.minute.slice(2)} 分钟` : `第 ${fields.minute} 分钟`;
  const hour = fields.hour === "*" ? "每小时" : `在 ${fields.hour.padStart(2, "0")} 时`;
  const day = fields.day === "*" ? "每天" : `每月 ${fields.day} 日`;
  const month = fields.month === "*" ? "每月" : `${fields.month} 月`;
  const weekday = fields.weekday === "*" ? "" : `，星期字段为 ${fields.weekday}`;
  return `${month}${day}，${hour}${minute}运行${weekday}`;
}

export function CronGenerator() {
  const [fields, setFields] = useState<CronFields>(presets[3].fields);
  const expression = useMemo(() => Object.values(fields).join(" "), [fields]);
  const valid = Object.values(fields).every((value) => value.trim() && /^[\d*/,\-]+$/.test(value.trim()));

  function update(key: keyof CronFields, value: string) {
    setFields((current) => ({ ...current, [key]: value.trim() }));
  }

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="时间工具 / CRON" title="Cron 表达式生成器" description="通过常用模板或五段式字段快速组合 Cron 表达式，适用于 Linux crontab 和多数任务调度器。" />
      <section className="cron-output-card">
        <div>
          <span>生成的表达式</span>
          <code>{expression}</code>
          <p>{valid ? describe(fields) : "请补全字段，并只使用数字、*、/、- 和逗号。"}</p>
        </div>
        <CopyButton text={valid ? expression : ""} label="复制表达式" />
      </section>
      <div className="cron-layout">
        <section className="cron-builder-card">
          <div className="section-heading">
            <div><span>自定义</span><h2>设置执行时间</h2></div>
            {valid && <span className="valid-mark"><CheckCircle2 size={15} />表达式有效</span>}
          </div>
          <div className="cron-fields">
            {fieldDefinitions.map((field) => (
              <label key={field.key}>
                <span>{field.label}<small>{field.hint}</small></span>
                <input
                  aria-label={`Cron ${field.label}`}
                  value={fields[field.key]}
                  onChange={(event) => update(field.key, event.target.value)}
                  placeholder={field.placeholder}
                />
              </label>
            ))}
          </div>
          <div className="cron-legend">
            <span><code>*</code> 任意值</span>
            <span><code>,</code> 多个值</span>
            <span><code>-</code> 范围</span>
            <span><code>/</code> 间隔</span>
          </div>
        </section>
        <section className="preset-card">
          <div className="section-heading"><div><span>模板</span><h2>常用计划</h2></div><Clock3 size={18} /></div>
          <div className="preset-list">
            {presets.map((preset) => {
              const active = Object.values(preset.fields).join(" ") === expression;
              return (
                <button className={active ? "active" : ""} type="button" key={preset.name} onClick={() => setFields(preset.fields)}>
                  <span><strong>{preset.name}</strong><small>{preset.description}</small></span>
                  <code>{Object.values(preset.fields).join(" ")}</code>
                </button>
              );
            })}
          </div>
        </section>
      </div>
      <div className="cron-order">
        {fieldDefinitions.map((field, index) => <span key={field.key}><strong>{index + 1}</strong>{field.label}</span>)}
      </div>
    </div>
  );
}
