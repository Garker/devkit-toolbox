import type { LucideIcon } from "lucide-react";

export type ToolCategory = "数据处理" | "代码工具" | "HTTP 工具" | "正则工具";

export type ToolId =
  | "json-format"
  | "json-escape"
  | "code-format"
  | "keyboard-map"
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
