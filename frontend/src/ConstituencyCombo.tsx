import { useEffect, useMemo, useRef, useState } from "react";
import { constituencyOptions, VALID_CONSTITUENCIES } from "./constituencies";
import type { Lang } from "./i18n";
import { t } from "./i18n";

type Props = {
  lang: Lang;
  value: string;
  invalid?: boolean;
  onChange: (value: string) => void;
};

export function ConstituencyCombo({ lang, value, invalid, onChange }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? constituencyOptions.filter((c) => c.search.includes(q)) : constituencyOptions;
  }, [query]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const select = (c: (typeof constituencyOptions)[number]) => {
    onChange(c.value);
    setQuery("");
    setOpen(false);
    setActive(-1);
  };

  const filterForOpen = VALID_CONSTITUENCIES.has(value.trim()) ? "" : value;

  return (
    <div className="combo" id="constituencyCombo" ref={wrapRef}>
      <input
        id="constituency"
        name="constituency"
        className={"combo-input" + (invalid ? " invalid" : "")}
        type="text"
        placeholder={t(lang, "ph_const")}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls="constituencyList"
        aria-autocomplete="list"
        required
        value={open && query !== "" ? query : open && !VALID_CONSTITUENCIES.has(value) ? value : value}
        onFocus={() => {
          setQuery(filterForOpen);
          setOpen(true);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open) setOpen(true);
            if (matches.length) setActive((a) => (a + 1) % matches.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (matches.length) setActive((a) => (a - 1 + matches.length) % matches.length);
          } else if (e.key === "Enter" && open) {
            if (active >= 0 && matches[active]) {
              e.preventDefault();
              select(matches[active]);
            } else if (matches.length === 1) {
              e.preventDefault();
              select(matches[0]);
            }
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      <button
        type="button"
        className="combo-toggle"
        id="constituencyToggle"
        aria-label={lang === "en" ? "Open constituency list" : "विधानसभा सूची खोलें"}
        onClick={() => {
          if (open) setOpen(false);
          else {
            setQuery("");
            setOpen(true);
          }
        }}
      >
        ▾
      </button>
      <ul className={"combo-list" + (open ? " open" : "")} id="constituencyList" role="listbox">
        {!matches.length ? (
          <li className="combo-empty">{t(lang, "no_const")}</li>
        ) : (
          matches.map((c, idx) => (
            <li
              key={c.value}
              className={"combo-item" + (idx === active ? " active" : "")}
              role="option"
              onMouseDown={(e) => {
                e.preventDefault();
                select(c);
              }}
            >
              <span>{lang === "en" && c.en ? `${c.n}. ${c.en}` : `${c.n}. ${c.hi}`}</span>
              {(lang === "en" ? c.hi : c.en) ? (
                <span className="en">({lang === "en" ? c.hi : c.en})</span>
              ) : null}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
