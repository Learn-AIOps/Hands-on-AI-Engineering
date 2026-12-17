import React, { useId, useState } from "react";
import { Boxes, RotateCcw, Check, X } from "lucide-react";

const probabilities = [62, 25, 13];
const variants = [
  [
    "Encoder-only",
    "Classification",
    ["Drinkware"],
    "The encoder reads all three tokens together to predict a category.",
  ],
  [
    "Decoder-only",
    "Next token",
    ["300", "500", "hot"],
    "The decoder reads the prefix and predicts the next token, one step at a time.",
  ],
  [
    "Encoder–decoder",
    "Title",
    ["Red mug"],
    "The encoder reads the source. The decoder uses that context to write a title.",
  ],
];

function Stack({ x, encoder }) {
  const color = encoder ? "var(--embedding)" : "var(--accent)";
  const fill = "color-mix(in srgb, " + color + " 18%, var(--paper))";
  return (
    <g transform={`translate(${x} 77)`}>
      {[3, 2, 1, 0].map((i) => (
        <g
          key={i}
          transform={`translate(0 ${i * 19})`}
          stroke={color}
          strokeLinejoin="round"
        >
          <path d="M-74 0 L0 30 74 0 V9 L0 40 -74 9Z" fill={fill} />
          <path
            d="M0 30 V40 M-74 0 L0 -30 74 0 0 30Z"
            fill={i === 0 ? color : fill}
          />
          {i === 0 && (
            <g stroke={fill} opacity=".55">
              {[-2, -1, 0, 1, 2].map((n) => (
                <path
                  key={n}
                  d={`M${-37 + n * 12.3} ${-15 - n * 5} l74 30 M${37 + n * 12.3} ${-15 + n * 5} l-74 30`}
                />
              ))}
            </g>
          )}
        </g>
      ))}
      <text y="124" className="model" fill={color}>
        {encoder ? "Encoder" : "Decoder"}
      </text>
    </g>
  );
}

export function Architecture() {
  const [mode, setMode] = useState(1);
  const [name, output, words, caption] = variants[mode];
  const dual = mode === 2;
  const arrow = useId();
  return (
    <figure className="explorer">
      <div className="expTitle">
        <Boxes size={18} /> Architecture explorer
      </div>
      <div className="modes">
        {variants.map(([label], i) => (
          <button
            key={label}
            aria-pressed={i === mode}
            onClick={() => setMode(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 660 222"
        role="img"
        aria-label={
          name +
          " diagram. " +
          caption +
          " Illustrative output: " +
          words
            .map((w, i) => (mode === 1 ? w + " " + probabilities[i] + "%" : w))
            .join(", ")
        }
      >
        <defs>
          <marker
            id={arrow}
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3 0 6" fill="var(--quiet)" />
          </marker>
        </defs>
        <text x="79" y="28">
          Input tokens
        </text>
        <text x="573" y="28">
          {output}
        </text>
        <g fill="none" stroke="var(--quiet)" strokeWidth="1.4">
          <path d="M128 74 H142 Q150 74 150 82 V152 Q150 160 142 160 H128" />
          <path
            d={dual ? "M128 117 H164" : "M128 117 H240"}
            markerEnd={`url(#${arrow})`}
          />
          {dual && <path d="M318 117 H339" markerEnd={`url(#${arrow})`} />}
          <path
            d={dual ? "M494 117 H511" : "M405 117 H494"}
            markerEnd={`url(#${arrow})`}
          />
        </g>
        {["red", "mug", "holds"].map((word, i) => (
          <g key={word} transform={`translate(79 ${74 + 43 * i})`}>
            <rect
              x="-49"
              y="-16"
              width="98"
              height="32"
              rx="7"
              fill="var(--paper)"
              stroke="var(--data)"
            />
            <text y="5" className="token">
              {word}
            </text>
          </g>
        ))}
        {mode !== 1 && <Stack x={dual ? 241 : 330} encoder />}
        {mode !== 0 && <Stack x={dual ? 418 : 330} />}
        {words.map((word, i) => {
          const y = mode === 1 ? 74 + i * 43 : 117;
          return (
            <g key={word} transform={`translate(573 ${y})`}>
              <rect
                x="-56"
                width="112"
                height="32"
                y="-16"
                rx="7"
                fill={i ? "var(--paper)" : "var(--tint)"}
                stroke={i ? "var(--edge)" : "var(--output)"}
              />
              <text y="5" className="token" x={mode === 1 ? -22 : 0}>
                {word}
              </text>
              {mode === 1 && (
                <text y="5" x="29" className="percent">
                  {probabilities[i]}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="expMobile">
        {[
          "red · mug · holds",
          name,
          words
            .map((w, i) =>
              mode === 1 ? w + "\u00a0" + probabilities[i] + "%" : w,
            )
            .join(" / "),
        ].map((x) => (
          <div key={x}>{x}</div>
        ))}
      </div>
      <figcaption aria-live="polite">
        {caption} <small>Illustrative output</small>
      </figcaption>
    </figure>
  );
}

export function Mask() {
  const [value, setValue] = useState(12);
  const [causal, setCausal] = useState(true);
  const words = ["red", "mug", "holds"];
  return (
    <div className="exercise mask">
      <div className="matrix">
        <div className="choices">
          {["Full", "Causal"].map((label, i) => (
            <button
              key={label}
              aria-pressed={causal === Boolean(i)}
              onClick={() => setCausal(Boolean(i))}
            >
              {label}
            </button>
          ))}
        </div>
        <table aria-label="Allowed keys for each query">
          <thead>
            <tr>
              <th>↓ →</th>
              {words.map((w) => (
                <th key={w} scope="col">
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {words.map((w, r) => (
              <tr key={w}>
                <th scope="row">{w}</th>
                {words.map((word, c) => {
                  const hidden = causal && c > r;
                  return (
                    <td
                      key={word}
                      className={hidden ? "hiddenKey" : ""}
                      aria-label={hidden ? "Hidden" : "Visible"}
                    >
                      {hidden ? "—" : "✓"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <small>✓ Visible　 ·　 — Hidden</small>
      </div>
      <div className="try">
        <div className="label">Try it</div>
        <p>Switch between masks. Which values can “mug” use?</p>
        <div className="line">
          <b>Last value · {value}</b>
          <button
            className="icon"
            aria-label="Reset last value"
            onClick={() => setValue(12)}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <input
          aria-label="Last value"
          type="range"
          min="12"
          max="120"
          step="3"
          value={value}
          onChange={(e) => setValue(+e.target.value)}
        />
        <output aria-live="polite">
          At “mug”
          <br />
          {causal
            ? "(2 + 4) ÷ 2 = 3"
            : `(2 + 4 + ${value}) ÷ 3 = ${(value + 6) / 3}`}
        </output>
      </div>
    </div>
  );
}

export function Quiz() {
  const [choice, setChoice] = useState();
  return (
    <div className="exercise quiz">
      <b>At “mug”, which tokens can a causal decoder read?</b>
      {["Only “mug”", "“red” and “mug”", "All three tokens"].map((label, i) => (
        <button
          key={label}
          aria-pressed={choice === i}
          onClick={() => setChoice(i)}
        >
          {label}
          {choice === i && (i === 1 ? <Check size={17} /> : <X size={17} />)}
        </button>
      ))}
      {choice !== undefined && (
        <div role="status">
          {choice === 1
            ? "Correct. The current token and its left context are visible."
            : "Try again. Include the current position and hide future positions."}
        </div>
      )}
    </div>
  );
}
