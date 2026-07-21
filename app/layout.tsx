import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const baseUrl = new URL(`${protocol}://${host}`);
  const imageUrl = new URL("/og.png", baseUrl).toString();

  return {
    metadataBase: baseUrl,
    title: {
      default: "DevKit — 开发者工具集",
      template: "%s · DevKit",
    },
    description: "快速、可靠、注重隐私的在线开发者工具集。",
    openGraph: {
      title: "DevKit — 开发者工具集",
      description: "JSON、代码格式化、HTTP 与正则工具，一个页面全部搞定。",
      type: "website",
      images: [{ url: imageUrl, width: 1680, height: 945, alt: "DevKit 开发者工具集" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "DevKit — 开发者工具集",
      description: "JSON、代码格式化、HTTP 与正则工具，一个页面全部搞定。",
      images: [imageUrl],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
