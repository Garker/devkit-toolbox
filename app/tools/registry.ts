import {
  Braces,
  Code2,
  Fingerprint,
  Globe2,
  Keyboard,
  ListChecks,
  Regex,
  ShieldCheck,
  Unplug,
} from "lucide-react";
import type { ToolCategory, ToolDefinition } from "./types";

export const categoryOrder: ToolCategory[] = [
  "数据处理",
  "代码工具",
  "HTTP 工具",
  "正则工具",
];

export const tools: ToolDefinition[] = [
  {
    id: "json-format",
    name: "JSON 格式化",
    shortName: "JSON 格式化",
    description: "格式化、压缩并校验 JSON 数据",
    category: "数据处理",
    icon: Braces,
    keywords: ["json", "format", "minify", "校验"],
  },
  {
    id: "json-escape",
    name: "JSON 转义",
    shortName: "JSON 转义",
    description: "转义或还原字符串中的特殊字符",
    category: "数据处理",
    icon: Unplug,
    keywords: ["escape", "unescape", "string", "转义"],
  },
  {
    id: "code-format",
    name: "代码格式化",
    shortName: "代码格式化",
    description: "格式化 HTML、JavaScript、CSS 与 Python",
    category: "代码工具",
    icon: Code2,
    keywords: ["html", "javascript", "css", "python", "prettier"],
  },
  {
    id: "keyboard-map",
    name: "键盘映射",
    shortName: "键盘映射",
    description: "捕获按键并查看键盘事件映射",
    category: "代码工具",
    icon: Keyboard,
    keywords: ["keyboard", "key", "code", "keycode", "快捷键", "键盘", "键位"],
  },
  {
    id: "public-ip",
    name: "公网 IP 地址",
    shortName: "公网 IP",
    description: "查看当前网络对外暴露的 IP 地址",
    category: "HTTP 工具",
    icon: Globe2,
    keywords: ["ip", "network", "公网", "网络"],
  },
  {
    id: "browser-fingerprint",
    name: "浏览器指纹",
    shortName: "浏览器指纹",
    description: "在本地查看浏览器环境与匿名指纹",
    category: "HTTP 工具",
    icon: Fingerprint,
    keywords: ["fingerprint", "browser", "ua", "浏览器"],
  },
  {
    id: "http-status",
    name: "HTTP 状态查询",
    shortName: "HTTP 状态查询",
    description: "快速查找状态码的含义与使用场景",
    category: "HTTP 工具",
    icon: ShieldCheck,
    keywords: ["http", "status", "404", "状态码"],
  },
  {
    id: "regex-library",
    name: "常用正则大全",
    shortName: "常用正则大全",
    description: "常见业务场景正则表达式速查",
    category: "正则工具",
    icon: ListChecks,
    keywords: ["regex", "pattern", "手机号", "邮箱"],
  },
  {
    id: "regex-tester",
    name: "正则校验",
    shortName: "正则校验",
    description: "实时测试表达式并查看匹配结果",
    category: "正则工具",
    icon: Regex,
    keywords: ["regex", "test", "match", "校验"],
  },
];

export const toolsByCategory = categoryOrder.map((category) => ({
  category,
  tools: tools.filter((tool) => tool.category === category),
}));
