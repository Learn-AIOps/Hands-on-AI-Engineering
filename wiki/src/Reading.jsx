import React, { useEffect, useRef, useState } from "react";
import { BookOpenText, Monitor, Moon, Sun, X } from "lucide-react";

const defaults = {
  theme: "light",
  face: "sans",
  size: 17,
  spacing: 1.7,
  width: 780,
  code: 14,
  focus: false,
  reduced: false,
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem("ai.reading"));
    if (!saved && localStorage.getItem("ai.dark") === "true")
      return { ...defaults, theme: "dark" };
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

export function useReading() {
  const [settings, set] = useState(loadSettings);
  const [systemDark, setSystemDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const changed = () => setSystemDark(media.matches);
    media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("ai.reading", JSON.stringify(settings));
    } catch {}
  }, [settings]);
  const dark =
    settings.theme === "system" ? systemDark : settings.theme === "dark";
  const style = {
    "--prose": "var(--" + settings.face + ")",
    "--text-size": settings.size + "px",
    "--spacing": settings.spacing,
    "--measure": settings.width + "px",
    "--code-size": settings.code + "px",
  };
  return { settings, set, dark, style };
}

function Options({ legend, choices, value, change }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="choices">
        {choices.map(([id, label, Icon]) => (
          <button
            type="button"
            key={id}
            aria-pressed={value === id}
            onClick={() => change(id)}
          >
            {Icon && <Icon size={15} />}
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Preferences({ settings, set, close }) {
  const panel = useRef(null);
  useEffect(() => {
    const dialog = panel.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const update = (key) => (value) => set((prev) => ({ ...prev, [key]: value }));
  return (
    <dialog
      ref={panel}
      className="preferences"
      aria-label="Reading preferences"
      onCancel={close}
      onClick={(e) => {
        if (e.target === panel.current) close();
      }}
    >
      <div className="settings">
        <div className="line">
          <strong>
            <BookOpenText size={19} /> Reading preferences
          </strong>
          <button
            className="icon"
            aria-label="Close preferences"
            onClick={close}
          >
            <X />
          </button>
        </div>
        <Options
          legend="Theme"
          choices={[
            ["light", "Field Guide", Sun],
            ["dark", "Night Shift", Moon],
            ["system", "System", Monitor],
          ]}
          value={settings.theme}
          change={update("theme")}
        />
        <Options
          legend="Reading font"
          choices={[
            ["sans", "Inter"],
            ["serif", "Source Serif 4"],
          ]}
          value={settings.face}
          change={update("face")}
        />
        {[
          ["size", "Text size", 16, 22, 1, "px"],
          ["spacing", "Line height", 1.5, 2, 0.1, ""],
          ["width", "Max width", 600, 900, 20, "px"],
          ["code", "Code size", 13, 19, 1, "px"],
        ].map(([key, label, min, max, step, unit]) => (
          <label className="range" key={key}>
            {label}
            <input
              aria-label={label}
              type="range"
              min={min}
              max={max}
              step={step}
              value={settings[key]}
              onChange={(e) => update(key)(e.target.valueAsNumber)}
            />
            <span>
              {settings[key]}
              {unit}
            </span>
          </label>
        ))}
        {["focus", "reduced"].map((key, i) => (
          <label key={key} className="line option">
            {i ? "Reduce motion" : "Focus mode"}
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(e) => update(key)(e.target.checked)}
            />
          </label>
        ))}
        <div className="line prefsFooter">
          <button onClick={() => set(defaults)}>Reset defaults</button>
          <button className="finish" onClick={close}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}
