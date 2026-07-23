import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { TIMEZONE_OPTIONS, getTimezoneLabel } from "@/utils/timezone";
import { useFixedMenuStyle } from "@/hooks/useFixedMenuStyle";

function TimezoneSelect({ id, label, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuStyle = useFixedMenuStyle(open, triggerRef);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return TIMEZONE_OPTIONS;

    return TIMEZONE_OPTIONS.filter(
      (tz) =>
        tz.label.toLowerCase().includes(query) ||
        tz.value.toLowerCase().includes(query),
    );
  }, [search]);

  useEffect(() => {
    const handleClick = (event) => {
      const inTrigger = rootRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inTrigger && !inMenu) setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="field">
      {label && (
        <label className="label" htmlFor={id}>
          {label}
        </label>
      )}

      <div className="dropdown" ref={rootRef}>
        <button
          id={id}
          type="button"
          ref={triggerRef}
          className="btn btn-outline dropdown-trigger"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>{getTimezoneLabel(value)}</span>
          <ChevronsUpDown />
        </button>

        {open &&
          menuStyle &&
          createPortal(
            <div
              className="dropdown-menu dropdown-menu-fixed"
              ref={menuRef}
              style={menuStyle}
            >
              <div className="dropdown-search-wrap">
                <Search className="dropdown-search-icon" />
                <input
                  className="input dropdown-search"
                  placeholder="Search timezone..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  autoFocus
                />
              </div>
              <ul className="dropdown-list">
                {filtered.length === 0 && (
                  <li className="dropdown-empty">No timezones found.</li>
                )}
                {filtered.map((tz) => {
                  const selected = tz.value === value;
                  return (
                    <li key={tz.value}>
                      <button
                        type="button"
                        className={
                          selected
                            ? "dropdown-item dropdown-item-start selected"
                            : "dropdown-item dropdown-item-start"
                        }
                        onClick={() => {
                          onChange(tz.value);
                          setOpen(false);
                          setSearch("");
                        }}
                      >
                        <Check className="check" />
                        <span>{tz.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>,
            document.body,
          )}
      </div>
    </div>
  );
}

export default TimezoneSelect;
