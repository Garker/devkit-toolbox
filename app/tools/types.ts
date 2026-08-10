import type { LucideIcon } from "lucide-react";

export type ToolCategory =
  | "数据处理"
  | "编码转换"
  | "代码工具"
  | "时间工具"
  | "HTTP 工具"
  | "正则工具";

export type ToolId =
  | "json-format"
  | "json-escape"
  | "json-typescript"
  | "json-zod"
  | "base64"
  | "url-encode"
  | "unicode"
  | "code-format"
  | "mermaid-flowchart"
  | "keyboard-map"
  | "timestamp"
  | "cron"
  | "public-ip"
  | "browser-fingerprint"
  | "http-status"
  | "regex-library"
  | "regex-tester";

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortName: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  keywords: string[];
}
