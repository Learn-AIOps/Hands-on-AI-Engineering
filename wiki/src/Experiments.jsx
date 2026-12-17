import React, { useState } from "react";
import { Boxes, RotateCcw, Check, X } from "lucide-react";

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
  const color = encoder ? "#b4a1ff" : "#5de5c6";
  const fill = encoder ? "#46387e" : "#09665e";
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
          words.join(", ")
        }
      >
        <defs>
          <marker
            id="arrow"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3 0 6" fill="#92b9cb" />
          </marker>
        </defs>
        <text x="79" y="28">
          Input tokens
        </text>
        <text x="573" y="28">
          {output}
        </text>
        <g fill="none" stroke="#92b9cb" strokeWidth="1.4">
          <path d="M128 74 H142 Q150 74 150 82 V152 Q150 160 142 160 H128" />
          <path
            d={dual ? "M128 117 H164" : "M128 117 H240"}
            markerEnd="url(#arrow)"
          />
          {dual && <path d="M318 117 H339" markerEnd="url(#arrow)" />}
          <path
            d={dual ? "M494 117 H511" : "M405 117 H494"}
            markerEnd="url(#arrow)"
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
              fill="#243145"
              stroke="#485872"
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
                fill={i ? "#243145" : "#133c3c"}
                stroke={i ? "#485872" : "#50dabc"}
              />
              <text y="5" className="token" x={mode === 1 ? -22 : 0}>
                {word}
              </text>
              {mode === 1 && (
                <text y="5" x="29" className="percent">
                  {[62, 25, 13][i]}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="expMobile">
        {["red · mug · holds", name, words.join(" / ")].map((x) => (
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
  return (
    <div className="exercise">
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
      <div className="line" aria-live="polite">
        <span>
          Encoder mean <b>{(value + 6) / 3}</b>
        </span>
        <span>
          Causal mean <b>3</b>
        </span>
      </div>
    </div>
  );
}

export function Quiz() {
  const [choice, setChoice] = useState();
  return (
    <div className="exercise">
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
