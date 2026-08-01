"use client";

import { useEffect, useMemo, useState } from "react";
import { lessons, cheatsheet } from "@/lib/lessons";
import MarkdownView from "@/components/MarkdownView";
import Playground from "@/components/Playground";

const STORAGE_KEY = "md-tutorial:drafts";
const THEME_KEY = "md-tutorial:theme";

export default function Home() {
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  const lesson = lessons[index];
  const value = drafts[lesson.id] ?? lesson.starter;

  // 首次进入：恢复草稿、进度与主题
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setDrafts(JSON.parse(raw));
      const savedIndex = Number(localStorage.getItem("md-tutorial:index"));
      if (Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < lessons.length) {
        setIndex(savedIndex);
      }
      const t = localStorage.getItem(THEME_KEY);
      if (t === "light" || t === "dark") setTheme(t);
      else if (window.matchMedia("(prefers-color-scheme: light)").matches) setTheme("light");
    } catch {
      /* localStorage 不可用时忽略 */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (loaded) localStorage.setItem(THEME_KEY, theme);
  }, [theme, loaded]);

  useEffect(() => {
    if (loaded) localStorage.setItem("md-tutorial:index", String(index));
  }, [index, loaded]);

  const update = (v: string) => {
    setDrafts((prev) => {
      const next = { ...prev, [lesson.id]: v };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* 超出容量时忽略 */
      }
      return next;
    });
  };

  const reset = () => update(lesson.starter);

  // 只有亲手动过这一节的编辑器，挑战才开始判定——否则初始示例会直接把所有勾打满
  const touched = drafts[lesson.id] !== undefined;
  const results = useMemo(
    () => lesson.challenges.map((c) => touched && c.check(value)),
    [lesson, value, touched]
  );
  const doneCount = results.filter(Boolean).length;
  const allDone = doneCount === lesson.challenges.length;

  // 每节的完成情况（用于侧栏打勾）
  const lessonDone = useMemo(
    () =>
      lessons.map((l) => {
        const src = drafts[l.id];
        return src !== undefined && l.challenges.every((c) => c.check(src));
      }),
    [drafts]
  );
  const finished = lessonDone.filter(Boolean).length;

  const go = (i: number) => {
    setIndex(Math.max(0, Math.min(lessons.length - 1, i)));
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="menu-btn" onClick={() => setMenuOpen((v) => !v)} aria-label="目录">
          ☰
        </button>
        <div className="brand">
          <span className="brand-mark">M↓</span>
          <span className="brand-text">Markdown 语法教学</span>
        </div>
        <div className="progress">
          <div className="progress-bar">
            <span style={{ width: `${(finished / lessons.length) * 100}%` }} />
          </div>
          <span className="progress-text">
            {finished}/{lessons.length} 节已完成
          </span>
        </div>
        <div className="topbar-actions">
          <button className="ghost-btn" onClick={() => setShowSheet(true)}>
            速查表
          </button>
          <button className="ghost-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? "☀️ 浅色" : "🌙 深色"}
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className={"sidebar" + (menuOpen ? " is-open" : "")}>
          <div className="sidebar-title">课程目录</div>
          <ol className="lesson-list">
            {lessons.map((l, i) => (
              <li key={l.id}>
                <button className={"lesson-item" + (i === index ? " is-active" : "")} onClick={() => go(i)}>
                  <span className={"dot" + (lessonDone[i] ? " is-done" : "")}>{lessonDone[i] ? "✓" : i + 1}</span>
                  <span className="lesson-name">
                    <strong>{l.title}</strong>
                    <em>{l.subtitle}</em>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="sidebar-foot">进度和你写的内容会自动存在本机浏览器里，关掉页面也不会丢。</p>
        </aside>

        <main className="main">
          <div className="lesson-head">
            <span className="lesson-no">
              第 {index + 1} 节 / 共 {lessons.length} 节
            </span>
            <h1>{lesson.title}</h1>
            <p>{lesson.subtitle}</p>
          </div>

          <section className="card guide-card">
            <MarkdownView source={lesson.guide} />
          </section>

          <section className="card">
            <div className="card-head">
              <h2>动手演练场</h2>
              <span className="hint">左边改，右边立刻变。想不起语法就点上面的工具栏按钮。</span>
            </div>
            <Playground value={value} onChange={update} onReset={reset} />
          </section>

          <section className={"card challenge-card" + (allDone ? " is-done" : "")}>
            <div className="card-head">
              <h2>小挑战 {allDone ? "🎉 全部完成" : `（${doneCount}/${lesson.challenges.length}）`}</h2>
              <span className="hint">
                {touched ? "在上面的编辑器里写出对应语法，这里会自动打勾" : "先去上面的编辑器动手改一改，这里就开始判定了"}
              </span>
            </div>
            <ul className="challenge-list">
              {lesson.challenges.map((c, i) => (
                <li key={c.label} className={results[i] ? "ok" : ""}>
                  <span className="check">{results[i] ? "✓" : ""}</span>
                  {c.label}
                </li>
              ))}
            </ul>
          </section>

          <nav className="pager">
            <button className="ghost-btn" onClick={() => go(index - 1)} disabled={index === 0}>
              ← 上一节
            </button>
            <button className="primary-btn" onClick={() => go(index + 1)} disabled={index === lessons.length - 1}>
              {index === lessons.length - 1 ? "已经是最后一节" : "下一节 →"}
            </button>
          </nav>

          <footer className="foot">用 Next.js 写的 Markdown 语法教学站 · 渲染遵循 GitHub Flavored Markdown</footer>
        </main>
      </div>

      {showSheet && (
        <div className="modal" onClick={() => setShowSheet(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Markdown 语法速查表</h2>
              <button className="ghost-btn" onClick={() => setShowSheet(false)}>
                关闭
              </button>
            </div>
            <div className="sheet-grid">
              {cheatsheet.map((g) => (
                <div key={g.group} className="sheet-group">
                  <h3>{g.group}</h3>
                  <table>
                    <tbody>
                      {g.items.map(([syntax, desc]) => (
                        <tr key={syntax}>
                          <td>
                            <code>{syntax}</code>
                          </td>
                          <td>{desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
    </div>
  );
}
