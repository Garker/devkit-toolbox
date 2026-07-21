"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ToolHeader } from "./shared";

const statuses = [
  [100, "Continue", "继续发送请求正文", "信息"], [101, "Switching Protocols", "服务器同意切换协议", "信息"],
  [200, "OK", "请求成功", "成功"], [201, "Created", "资源创建成功", "成功"], [202, "Accepted", "请求已接受，尚未处理完成", "成功"], [204, "No Content", "成功但没有响应正文", "成功"],
  [301, "Moved Permanently", "资源已永久移动", "重定向"], [302, "Found", "资源临时位于其他地址", "重定向"], [304, "Not Modified", "缓存仍然有效", "重定向"], [307, "Temporary Redirect", "临时重定向并保留请求方法", "重定向"], [308, "Permanent Redirect", "永久重定向并保留请求方法", "重定向"],
  [400, "Bad Request", "请求语法或参数错误", "客户端错误"], [401, "Unauthorized", "需要身份认证", "客户端错误"], [403, "Forbidden", "服务器拒绝访问", "客户端错误"], [404, "Not Found", "请求的资源不存在", "客户端错误"], [405, "Method Not Allowed", "请求方法不被允许", "客户端错误"], [408, "Request Timeout", "服务器等待请求超时", "客户端错误"], [409, "Conflict", "请求与资源当前状态冲突", "客户端错误"], [413, "Content Too Large", "请求内容超过限制", "客户端错误"], [415, "Unsupported Media Type", "不支持请求的媒体类型", "客户端错误"], [422, "Unprocessable Content", "语法正确但语义无法处理", "客户端错误"], [429, "Too Many Requests", "请求频率超过限制", "客户端错误"],
  [500, "Internal Server Error", "服务器内部发生未知错误", "服务端错误"], [501, "Not Implemented", "服务器不支持所需功能", "服务端错误"], [502, "Bad Gateway", "网关收到无效上游响应", "服务端错误"], [503, "Service Unavailable", "服务暂时不可用", "服务端错误"], [504, "Gateway Timeout", "网关等待上游超时", "服务端错误"],
] as const;

export function HttpStatus() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("全部");
  const groups = ["全部", "信息", "成功", "重定向", "客户端错误", "服务端错误"];
  const filtered = useMemo(() => statuses.filter(([code, title, description, category]) => {
    const matchesGroup = group === "全部" || category === group;
    const text = `${code} ${title} ${description}`.toLowerCase();
    return matchesGroup && text.includes(query.trim().toLowerCase());
  }), [query, group]);

  return (
    <div className="tool-view">
      <ToolHeader eyebrow="HTTP 工具 / STATUS" title="HTTP 状态查询" description="按状态码、英文名称或中文含义快速查找常见 HTTP 响应。" />
      <div className="status-controls">
        <label className="search-field wide"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索 404、timeout、未找到…" /></label>
        <div className="filter-tabs">{groups.map((item) => <button className={group === item ? "active" : ""} key={item} onClick={() => setGroup(item)} type="button">{item}</button>)}</div>
      </div>
      <div className="status-list">
        {filtered.map(([code, title, description, category]) => (
          <article className={`status-row status-${String(code)[0]}`} key={code}>
            <strong>{code}</strong><div><h2>{title}</h2><p>{description}</p></div><span>{category}</span>
          </article>
        ))}
      </div>
      {!filtered.length && <div className="empty-state">没有找到匹配的状态码</div>}
    </div>
  );
}
