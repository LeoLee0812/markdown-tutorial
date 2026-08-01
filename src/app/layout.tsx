import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Markdown 语法教学 · 边写边看的互动教程",
  description:
    "从标题、加粗斜体到表格代码块，10 节课学会 Markdown。左边写语法，右边实时渲染，每节还有自动判定的小挑战。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
