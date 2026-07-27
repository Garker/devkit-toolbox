import type { Metadata } from "next";
import { DeveloperToolbox } from "./components/DeveloperToolbox";

export const metadata: Metadata = {
  title: "DevKit — 开发者工具集",
  description: "JSON、Base64、URL、Unicode、时间戳、Cron、代码、HTTP 与正则工具，一个页面全部搞定。",
};

export default function Home() {
  return <DeveloperToolbox />;
}
