import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import dayjs from "dayjs";
import { useFixedMenuStyle } from "@/hooks/useFixedMenuStyle";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function buildCalendarDays(monthDate) {
  const startOfMonth = monthDate.startOf("month");
  const startDay = startOfMonth.day();
  const gridStart = startOfMonth.subtract(startDay, "day");

  return Array.from({ length: 42 }, (_, index) => {
    const current = gridStart.add(index, "day");
    return {
      key: current.format("YYYY-MM-DD"),
      date: current.format("YYYY-MM-DD"),
      day: current.date(),
      inCurrentMonth: current.month() === monthDate.month(),
      isToday: current.isSame(dayjs(), "day"),
    };
  });
}

function DateTimeFields({ label, date, time, onDateChange, onTimeChange }) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() =>
    date ? dayjs(date) : dayjs(),
  );
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuStyle = useFixedMenuStyle(open, triggerRef, {
    matchWidth: false,
    menuWidth: 300,
  });

  useEffect(() => {
    if (date) setViewMonth(dayjs(date));
  }, [date]);

  useEffect(() => {
    const handleClick = (event) => {
      const inTrigger = rootRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inTrigger && !inMenu) setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const days = useMemo(() => buildCalendarDays(viewMonth), [viewMonth]);

  const displayDate = date ? dayjs(date).format("MMMM D, YYYY") : "Pick a date";

  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="datetime-row">
        <div className="date-picker" ref={rootRef}>
          <button
            type="button"
            ref={triggerRef}
            className={
              date
                ? "btn btn-outline date-trigger"
                : "btn btn-outline date-trigger placeholder"
            }
            onClick={() => setOpen((prev) => !prev)}
          >
            <CalendarIcon />
            <span>{displayDate}</span>
          </button>

          {open &&
            menuStyle &&
            createPortal(
              <div
                className="calendar-popover calendar-popover-fixed"
                ref={menuRef}
                style={menuStyle}
              >
                <div className="calendar-header">
                  <button
                    type="button"
                    className="calendar-nav"
                    onClick={() =>
                      setViewMonth((prev) => prev.subtract(1, "month"))
                    }
                    aria-label="Previous month"
                  >
                    <ChevronLeft />
                  </button>
                  <span className="calendar-title">
                    {viewMonth.format("MMMM YYYY")}
                  </span>
                  <button
                    type="button"
                    className="calendar-nav"
                    onClick={() => setViewMonth((prev) => prev.add(1, "month"))}
                    aria-label="Next month"
                  >
                    <ChevronRight />
                  </button>
                </div>

                <div className="calendar-weekdays">
                  {WEEKDAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                <div className="calendar-grid">
                  {days.map((day) => {
                    const selected = date === day.date;
                    const classNames = ["calendar-day"];

                    if (!day.inCurrentMonth) classNames.push("outside");
                    if (day.isToday && !selected) classNames.push("today");
                    if (selected) classNames.push("selected");

                    return (
                      <button
                        key={day.key}
                        type="button"
                        className={classNames.join(" ")}
                        onClick={() => {
                          onDateChange(day.date);
                          setOpen(false);
                        }}
                      >
                        {day.day}
                      </button>
                    );
                  })}
                </div>
              </div>,
              document.body,
            )}
        </div>

        <div className="time-field">
          <Clock className="time-icon" />
          <input
            type="time"
            className="input input-time"
            value={time || "09:00"}
            onChange={(event) => onTimeChange(event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default DateTimeFields;
