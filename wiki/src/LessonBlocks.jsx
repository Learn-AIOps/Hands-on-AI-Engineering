import React, { useRef } from "react";
import Prism from "prismjs";
import "prismjs/components/prism-python";
import { Lightbulb, TriangleAlert } from "lucide-react";

function tokens(parts) {
  if (typeof parts === "string") return parts;
  if (Array.isArray(parts))
    return parts.map((part, i) => (
      <React.Fragment key={i}>{tokens(part)}</React.Fragment>
    ));
  return (
    <span className={"syntax-" + parts.type}>{tokens(parts.content)}</span>
  );
}

export function Code({ children, Copy }) {
  const ref = useRef(null);
  const { className = "", children: source } = children.props;
  const language = className.replace("language-", "");
  const grammar =
    Object.hasOwn(Prism.languages, language) && Prism.languages[language];
  return (
    <div className="code">
      <div className="line">
        {language === "python" ? "Python" : language || "Code"}
        <Copy value={() => ref.current.textContent} label="Copy code" />
      </div>
      <pre ref={ref} tabIndex={0}>
        <code>
          {grammar ? tokens(Prism.tokenize(source, grammar)) : source}
        </code>
      </pre>
    </div>
  );
}

export function Callout({ children, node }) {
  const text = node.children.find((c) => c.tagName === "p")?.children[0]?.value;
  const marker = text?.match(/^\[!(TIP|WARNING)\]\s*/);
  if (!marker) return <blockquote>{children}</blockquote>;
  const warning = marker[1] === "WARNING";
  const Icon = warning ? TriangleAlert : Lightbulb;
  return (
    <aside className={warning ? "callout warning" : "callout"}>
      <strong>
        <Icon size={16} />
        {warning ? "Common mistake" : "Engineering insight"}
      </strong>
      {React.Children.map(children, (p) => {
        if (p?.type === undefined) return p;
        const parts = React.Children.toArray(p.props.children);
        if (typeof parts[0] !== "string" || !parts[0].startsWith(marker[0]))
          return p;
        parts[0] = parts[0].slice(marker[0].length);
        return React.cloneElement(p, {}, parts);
      })}
    </aside>
  );
}
