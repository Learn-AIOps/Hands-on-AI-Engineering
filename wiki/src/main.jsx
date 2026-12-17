import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenText,
  Minimize2,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Copy as CopyIcon,
  Github,
  Layers,
  ListTree,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  CircleCheck,
  ChartNoAxesColumn,
  SquareTerminal,
  Link2,
  FolderOpen,
  GraduationCap,
  CornerDownLeft,
} from "lucide-react";
import { parseCourse, series, search } from "./course.js";
import { Architecture, Mask, Quiz } from "./Experiments.jsx";
import { Preferences, useReading } from "./Reading.jsx";
import { Code, Callout } from "./LessonBlocks.jsx";
import "./tokens.css";
import "./style.css";

const items = parseCourse(
  import.meta.glob("../content/*.md", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
);
const href = (id) => "#/" + id;
const route = () => location.hash.slice(2) || "01";
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const repo = "https://github.com/Learn-AIOps/Hands-on-AI-Engineering";

function useSaved(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, set];
}

function Copy({ value, label }) {
  const [state, set] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value());
      set("Copied");
    } catch {
      set("Copy unavailable");
    }
    setTimeout(() => set(""), 1700);
  }
  return (
    <button className="icon" onClick={copy} aria-label={label} title={label}>
      {state ? (
        <span role="status">{state}</span>
      ) : label === "Copy link" ? (
        <Link2 />
      ) : (
        <CopyIcon />
      )}
    </button>
  );
}

const components = {
  p({ children }) {
    if (children === "::architecture::") return <Architecture />;
    if (children === "::mask::") return <Mask />;
    if (children === "::quiz::") return <Quiz />;
    return <p>{children}</p>;
  },
  h2: ({ children }) => <h2 id={slug(children)}>{children}</h2>,
  pre: ({ children }) => <Code Copy={Copy}>{children}</Code>,
  blockquote: Callout,
  table: ({ children }) => (
    <div className="tableWrap" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
};

function SearchBox({ close }) {
  const [query, setQuery] = useState("");
  const [selected, select] = useState(0);
  const results = search(items, query);
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
    ref.current.querySelector("input").focus();
  }, []);
  useEffect(() => {
    ref.current
      .querySelector(".highlight")
      ?.scrollIntoView({ block: "nearest" });
  }, [selected, query]);
  function key(e) {
    if (e.key === "Enter" && results[selected]) {
      location.hash = href(results[selected].id);
      close();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      select(
        Math.max(
          0,
          Math.min(
            results.length - 1,
            selected + (e.key === "ArrowDown" ? 1 : -1),
          ),
        ),
      );
    }
  }
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label="Search tutorials"
    >
      <div className="searchField">
        <Search />
        <input
          placeholder="Search tutorials and projects…"
          aria-label="Search tutorials and projects"
          onKeyDown={key}
          onChange={(e) => {
            setQuery(e.target.value);
            select(0);
          }}
        />
        <button className="icon" onClick={close} aria-label="Close search">
          <X />
        </button>
      </div>
      <div className="results">
        <div role="status" className="label">
          {query ? results.length + " results" : "All tutorials and projects"}
        </div>
        {results.map((item, i) => (
          <a
            key={item.id}
            href={href(item.id)}
            className={i === selected ? "highlight" : ""}
            onClick={close}
          >
            <span className="num">{item.id}</span>
            <div>
              {item.title}
              <small>{series[item.group]}</small>
            </div>
            {i === selected && <CornerDownLeft size={16} />}
          </a>
        ))}
        {!results.length && (
          <p>Try a topic like “LoRA”, “Bedrock” or “attention”.</p>
        )}
      </div>
    </dialog>
  );
}

function Sidebar({ page, current, done, saved, close }) {
  const [open, setOpen] = useState([current?.group ?? 0]);
  const active = useRef(null);
  useEffect(() => {
    if (current)
      setOpen((prev) =>
        prev.includes(current.group) ? prev : [...prev, current.group],
      );
  }, [current]);
  useEffect(() => {
    active.current?.scrollIntoView({ block: "nearest" });
  }, [current, open]);
  return (
    <>
      <nav
        aria-label="Learning path"
        onClick={(e) => {
          if (e.target.closest("a")) close();
        }}
      >
        <a
          className="sideLink"
          aria-current={page === "overview" ? "page" : undefined}
          href="#/overview"
        >
          <ListTree />
          Course overview
        </a>
        <a
          className="sideLink"
          aria-current={page === "bookmarks" ? "page" : undefined}
          href="#/bookmarks"
        >
          <Bookmark />
          Bookmarks<span>{saved.length}</span>
        </a>
        <div className="label">Curriculum</div>
        {series.map((name, g) => (
          <section key={name}>
            <button
              className="series"
              aria-expanded={open.includes(g)}
              onClick={() => setOpen(toggle(open, g))}
            >
              {g === 4 ? <GraduationCap size={17} /> : <Layers size={16} />}
              {name}
              {open.includes(g) ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>
            {open.includes(g) &&
              items
                .filter((t) => t.group === g)
                .map((t) => (
                  <a
                    key={t.id}
                    ref={page === t.id ? active : null}
                    className="lesson"
                    aria-current={page === t.id ? "page" : undefined}
                    href={href(t.id)}
                  >
                    <span className="num">
                      {done.includes(t.id) ? <CircleCheck size={15} /> : t.id}
                    </span>
                    {t.title}
                  </a>
                ))}
          </section>
        ))}
      </nav>
      <div className="progress">
        <div className="line">
          Course progress{" "}
          <span>{done.filter((id) => !id.startsWith("A")).length} / 40</span>
        </div>
        <progress
          aria-label="Course progress"
          max="40"
          value={done.filter((id) => !id.startsWith("A")).length}
        />
      </div>
    </>
  );
}

function Index({ savedOnly, saved, done }) {
  const list = items.filter((t) => !savedOnly || saved.includes(t.id));
  return (
    <article className="index">
      <h1>{savedOnly ? "Bookmarks" : "Course overview"}</h1>
      {savedOnly ? (
        <p>
          {list.length
            ? "Your saved reading list on this device."
            : "Use the bookmark icon on any tutorial to save it here."}
        </p>
      ) : (
        <>
          <p>
            Build a small language model, adapt larger models, then measure and
            deploy an AI service. Explore 40 tutorials and 12 advanced projects.
          </p>
          <p>
            Start with basic Python, Git, matrix operations and a working
            understanding of training and validation. You can do the first
            exercise in your browser.
          </p>
          <p>
            Tutorial 01 is interactive. The remaining entries are course
            outlines with selected AWS exercises.
          </p>
        </>
      )}
      {!list.length && <a href="#/01">Open the first tutorial →</a>}
      {series.map((name, g) => {
        const group = list.filter((t) => t.group === g);
        return (
          group.length > 0 && (
            <section key={name}>
              <h2>{name}</h2>
              {group.map((t) => (
                <a key={t.id} href={href(t.id)}>
                  <span className="num">{t.id}</span>
                  {t.title}
                  {done.includes(t.id) && <CircleCheck size={16} />}
                  <ChevronRight size={16} />
                </a>
              ))}
            </section>
          )
        );
      })}
    </article>
  );
}

function Contents({ item }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    function scroll() {
      const current = item.headings.filter(
        (h) =>
          document.getElementById(slug(h))?.getBoundingClientRect().top < 150,
      );
      setActive(current.at(-1) ?? item.headings[0]);
    }
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, [item]);
  return (
    <aside className="contents">
      <div className="label">On this page</div>
      {item.headings.map((h) => (
        <button
          key={h}
          className={active === h ? "here" : ""}
          onClick={() => document.getElementById(slug(h)).scrollIntoView()}
        >
          {h}
        </button>
      ))}
      <div className="more">
        <div className="label">Related reading</div>
        {items
          .filter((t) => t.group === item.group && t.id !== item.id)
          .sort((a, b) => {
            const weight = (t) =>
              item.body.includes(href(t.id))
                ? 0
                : Math.abs(items.indexOf(t) - items.indexOf(item));
            return weight(a) - weight(b);
          })
          .slice(0, 3)
          .map((t) => (
            <a key={t.id} href={href(t.id)}>
              <BookOpen size={15} />
              {t.title}
            </a>
          ))}
      </div>
    </aside>
  );
}

function Article({ item, done, saved, complete, bookmark }) {
  const pos = items.indexOf(item);
  const project = item.group === 4;
  return (
    <>
      <article>
        <div className="breadcrumb">
          <a href="#/overview" aria-label="Course overview">
            <BookOpen size={17} />
          </a>
          <ChevronRight size={14} />
          <span>{series[item.group]}</span>
          <ChevronRight size={14} />
          <strong>
            {project ? "Project" : "Tutorial"} {item.id}
          </strong>
          <div className="actions">
            <button
              className="icon"
              aria-pressed={saved}
              aria-label={saved ? "Remove bookmark" : "Bookmark this page"}
              title={saved ? "Remove bookmark" : "Bookmark this page"}
              onClick={bookmark}
            >
              <Bookmark fill={saved ? "currentColor" : "none"} />
            </button>
            <Copy value={() => location.href} label="Copy link" />
          </div>
        </div>
        <h1>{item.title}</h1>
        <div className="meta">
          {item.interactive ? (
            <>
              <span>
                <Clock3 />
                60 min
              </span>
              <span>
                <ChartNoAxesColumn />
                Foundations
              </span>
              <span>
                <SquareTerminal />
                PyTorch
              </span>
            </>
          ) : (
            <>
              <span>
                <FolderOpen />
                {project ? "Project brief" : "Tutorial outline"}
              </span>
              {item.body.includes("## AWS") && (
                <span>
                  <SquareTerminal />
                  AWS exercise
                </span>
              )}
            </>
          )}
        </div>
        <Markdown remarkPlugins={[remarkGfm]} components={components}>
          {item.body}
        </Markdown>
        <button className="finish" aria-pressed={done} onClick={complete}>
          <Check size={18} />
          {done ? "Completed" : "Mark as complete"}
        </button>
        <footer>
          {pos > 0 && (
            <a href={href(items[pos - 1].id)}>
              <ArrowLeft size={16} />
              {items[pos - 1].title}
            </a>
          )}
          {pos < items.length - 1 && (
            <a className="next" href={href(items[pos + 1].id)}>
              {items[pos + 1].title}
              <ArrowRight size={16} />
            </a>
          )}
        </footer>
      </article>
      <Contents item={item} />
    </>
  );
}

const toggle = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

function App() {
  const [page, setPage] = useState(route);
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const { settings, set, dark, style } = useReading();
  const [reading, setReading] = useState(false);
  const trigger = useRef(null);
  function closePreferences() {
    setReading(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  const [done, setDone] = useSaved("ai.done", []);
  const [saved, setSaved] = useSaved("ai.bookmarks", []);
  const item = items.find((t) => t.id === page);
  const close = () => setMenu(false);
  useEffect(() => {
    function change() {
      setPage(route());
      close();
      window.scrollTo(0, 0);
    }
    function keys(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog[open]")) setSearching(true);
      }
      if (e.key === "Escape") close();
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    document.title =
      (item?.title ??
        (page === "bookmarks" ? "Bookmarks" : "Course overview")) +
      " · Hands-on AI Engineering";
  }, [page, item]);
  return (
    <div
      className={[
        "app",
        dark && "dark",
        settings.focus && "focus",
        settings.reduced && "reduced",
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      <header>
        <button
          className="icon mobile"
          onClick={() => setMenu(!menu)}
          aria-label="Toggle curriculum"
          aria-expanded={menu}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <a className="brand" href="#/01" onClick={close}>
          <span>
            <Layers strokeWidth={2.3} />
          </span>
          Hands-on AI Engineering
        </a>
        <button
          className="search"
          onClick={() => {
            close();
            setSearching(true);
          }}
          aria-label="Search tutorials"
        >
          <Search size={18} />
          <span>Search tutorials…</span>
          <kbd>{/Mac/.test(navigator.platform) ? "⌘" : "Ctrl"} K</kbd>
        </button>
        <div className="tools">
          {settings.focus && (
            <button
              className="icon exitFocus"
              aria-label="Exit focus mode"
              title="Exit focus mode"
              onClick={() => set({ ...settings, focus: false })}
            >
              <Minimize2 />
            </button>
          )}
          <button
            ref={trigger}
            className="readerBtn"
            aria-label="Reading preferences"
            aria-haspopup="dialog"
            title="Reading preferences"
            onClick={() => {
              close();
              setReading(true);
            }}
          >
            <BookOpenText size={18} />
            <span>Reading</span>
          </button>
          <a
            className="icon github"
            href={repo}
            aria-label="Course on GitHub"
            title="Course on GitHub"
          >
            <Github />
          </a>
          <button
            className="icon toggleTheme"
            aria-label={dark ? "Light mode" : "Dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
            onClick={() => set({ ...settings, theme: dark ? "light" : "dark" })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {menu && (
        <button
          className="shade"
          aria-label="Close curriculum"
          onClick={close}
        />
      )}
      <aside className={"sidebar " + (menu ? "opened" : "")}>
        <Sidebar {...{ page, current: item, done, saved, close }} />
      </aside>
      <main key={page}>
        {item ? (
          <Article
            item={item}
            done={done.includes(page)}
            saved={saved.includes(page)}
            complete={() => setDone(toggle(done, page))}
            bookmark={() => setSaved(toggle(saved, page))}
          />
        ) : (
          <Index savedOnly={page === "bookmarks"} saved={saved} done={done} />
        )}
      </main>
      {reading && (
        <Preferences settings={settings} set={set} close={closePreferences} />
      )}
      {searching && <SearchBox close={() => setSearching(false)} />}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
