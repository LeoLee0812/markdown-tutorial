"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MarkdownView from "./MarkdownView";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onReset: () => void;
};

// 工具栏按钮：wrap 表示包裹选中文字，line 表示在行首插入
type ToolAction =
  | { kind: "wrap"; before: string; after: string; placeholder: string }
  | { kind: "line"; prefix: string; placeholder: string }
  | { kind: "insert"; text: string };

const tools: { label: string; title: string; action: ToolAction }[] = [
  { label: "H1", title: "一级标题", action: { kind: "line", prefix: "# ", placeholder: "标题" } },
  { label: "H2", title: "二级标题", action: { kind: "line", prefix: "## ", placeholder: "标题" } },
  { label: "H3", title: "三级标题", action: { kind: "line", prefix: "### ", placeholder: "标题" } },
  { label: "B", title: "加粗 **文字**", action: { kind: "wrap", before: "**", after: "**", placeholder: "加粗文字" } },
  { label: "I", title: "斜体 *文字*", action: { kind: "wrap", before: "*", after: "*", placeholder: "斜体文字" } },
  { label: "S", title: "删除线 ~~文字~~", action: { kind: "wrap", before: "~~", after: "~~", placeholder: "删除线" } },
  { label: "`", title: "行内代码", action: { kind: "wrap", before: "`", after: "`", placeholder: "code" } },
  { label: "≡", title: "无序列表", action: { kind: "line", prefix: "- ", placeholder: "列表项" } },
  { label: "1.", title: "有序列表", action: { kind: "line", prefix: "1. ", placeholder: "列表项" } },
  { label: "☑", title: "任务清单", action: { kind: "line", prefix: "- [ ] ", placeholder: "待办事项" } },
  { label: "❝", title: "引用", action: { kind: "line", prefix: "> ", placeholder: "引用内容" } },
  { label: "🔗", title: "链接", action: { kind: "wrap", before: "[", after: "](https://)", placeholder: "链接文字" } },
  { label: "🖼", title: "图片", action: { kind: "wrap", before: "![", after: "](https://)", placeholder: "图片描述" } },
  { label: "{}", title: "代码块", action: { kind: "insert", text: "\n```js\nconsole.log(1);\n```\n" } },
  { label: "▦", title: "表格", action: { kind: "insert", text: "\n| 列一 | 列二 |\n| --- | --- |\n| a | b |\n" } },
  { label: "—", title: "分割线", action: { kind: "insert", text: "\n\n---\n\n" } },
];

export default function Playground({ value, onChange, onReset }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"split" | "edit" | "preview">("split");

  const lineCount = value.split("\n").length;

  // 行号栏跟随文本域滚动
  const syncScroll = useCallback(() => {
    if (gutterRef.current && taRef.current) {
      gutterRef.current.scrollTop = taRef.current.scrollTop;
    }
  }, []);

  const applyTool = (action: ToolAction) => {
    const ta = taRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = value.slice(start, end);
    let next = value;
    let caret = end;

    if (action.kind === "wrap") {
      const text = selected || action.placeholder;
      next = value.slice(0, start) + action.before + text + action.after + value.slice(end);
      caret = start + action.before.length + text.length;
    } else if (action.kind === "line") {
      // 找到当前行（或选区覆盖的每一行）行首，逐行加前缀
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = value.indexOf("\n", end) === -1 ? value.length : value.indexOf("\n", end);
      const block = value.slice(lineStart, lineEnd) || action.placeholder;
      const prefixed = block
        .split("\n")
        .map((l) => action.prefix + l)
        .join("\n");
      next = value.slice(0, lineStart) + prefixed + value.slice(lineEnd);
      caret = lineStart + prefixed.length;
    } else {
      next = value.slice(0, start) + action.text + value.slice(end);
      caret = start + action.text.length;
    }

    onChange(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(caret, caret);
    });
  };

  // Tab 键插入两个空格而不是跳走焦点
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const s = ta.selectionStart;
      const next = value.slice(0, s) + "  " + value.slice(ta.selectionEnd);
      onChange(next);
      requestAnimationFrame(() => ta.setSelectionRange(s + 2, s + 2));
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <div className="pg">
      <div className="pg-toolbar">
        <div className="pg-tools">
          {tools.map((t) => (
            <button key={t.label} type="button" title={t.title} onClick={() => applyTool(t.action)} className="tool-btn">
              {t.label}
            </button>
          ))}
        </div>
        <div className="pg-actions">
          <div className="seg">
            {(["split", "edit", "preview"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={"seg-btn" + (view === v ? " is-on" : "")}
              >
                {v === "split" ? "双栏" : v === "edit" ? "只看源码" : "只看效果"}
              </button>
            ))}
          </div>
          <button type="button" className="ghost-btn" onClick={copy}>
            {copied ? "已复制 ✓" : "复制"}
          </button>
          <button type="button" className="ghost-btn" onClick={onReset}>
            重置
          </button>
        </div>
      </div>

      <div className={"pg-panes view-" + view}>
        <div className="pane pane-edit">
          <div className="pane-title">Markdown 源码 · 随便改</div>
          <div className="editor-wrap">
            <div className="gutter" ref={gutterRef} aria-hidden>
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={taRef}
              className="editor"
              value={value}
              spellCheck={false}
              onChange={(e) => onChange(e.target.value)}
              onScroll={syncScroll}
              onKeyDown={onKeyDown}
            />
          </div>
        </div>
        <div className="pane pane-preview">
          <div className="pane-title">实时渲染效果</div>
          <div className="preview-scroll">
            <MarkdownView source={value} />
          </div>
        </div>
      </div>
    </div>
  );
}
