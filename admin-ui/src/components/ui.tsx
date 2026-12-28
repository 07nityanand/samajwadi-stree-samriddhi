import { useEffect, useRef, useState, type ReactNode } from "react";

export const Loading = () => <div className="state" role="status"><span className="spinner" /> Loading…</div>;
export const Empty = ({ text = "No data matches these filters." }: { text?: string }) => <div className="state">{text}</div>;
export const ErrorBox = ({ message }: { message: string }) => (message ? <div className="error" role="alert">{message}</div> : null);

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose}>
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}

interface Option { value: string; label: string }

export function SearchSelect({ value, options, onChange, placeholder }: {
  value: string; options: Option[]; onChange: (v: string) => void; placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find((o) => o.value === value)?.label ?? "";
  const matches = options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  const pick = (v: string) => { onChange(v); setOpen(false); (document.activeElement as HTMLElement | null)?.blur(); };
  return (
    <div className="combo">
      <input role="combobox" aria-expanded={open} aria-label={placeholder} placeholder={placeholder}
        value={open ? query : selected}
        onFocus={() => { setOpen(true); setQuery(""); }}
        onBlur={() => setOpen(false)}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && open && matches.length) { e.preventDefault(); pick(matches[0].value); }
          if (e.key === "Escape") setOpen(false);
        }} />
      {open && (
        <ul role="listbox">
          <li role="option" aria-selected={!value} onMouseDown={(e) => { e.preventDefault(); pick(""); }}><em>All</em></li>
          {matches.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}
              onMouseDown={(e) => { e.preventDefault(); pick(o.value); }}>{o.label}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
