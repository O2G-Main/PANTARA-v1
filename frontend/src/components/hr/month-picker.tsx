"use client";

import { useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, monthLabel } from "@/lib/calendar";
import { validCalendarMonth } from "@/lib/task-calendar";
import { useDemo } from "@/lib/demo/store";

export function MonthPicker({ value, onChange, label = "Bulan penilaian" }: { label?: string; value: string; onChange: (month: string) => void }) {
  const id = useId();
  const { today } = useDemo();
  const selected = validCalendarMonth(value) ? value : today.slice(0, 7);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const [cursor, setCursor] = useState(selected);
  const year = Number(cursor.slice(0, 4));
  const move = (month: string, focus = true) => { if (validCalendarMonth(month)) { moved.current = focus; setCursor(month); } };
  const pick = (month: string) => { onChange(month); panel.current?.hidePopover(); trigger.current?.focus(); };
  return <div className="field"><span className="field-label" id={`${id}-label`}>{label}</span>
    <button ref={trigger} type="button" className="input date-trigger" popoverTarget={id} aria-haspopup="dialog" aria-labelledby={`${id}-label ${id}-value`} onClick={() => move(selected, false)}>
      <span id={`${id}-value`}>{monthLabel(selected + "-01")}</span><CalendarDays size={16} aria-hidden="true" /></button>
    <div ref={panel} id={id} popover="auto" role="dialog" aria-label="Pilih bulan" className="date-pop" onToggle={event => {
      const el = panel.current, button = trigger.current;
      if (!button || !el || event.newState !== "open") return;
      let box = button.getBoundingClientRect();
      if (box.bottom + 6 + el.offsetHeight > innerHeight - 16) { button.scrollIntoView({ block: "center", behavior: "instant" }); box = button.getBoundingClientRect(); }
      el.style.left = Math.max(8, Math.min(box.left, innerWidth - el.offsetWidth - 8)) + "px";
      el.style.top = Math.max(8, Math.min(box.bottom + 6, innerHeight - el.offsetHeight - 8)) + "px";
      el.querySelector<HTMLButtonElement>(`[data-month="${selected}"]`)?.focus({ preventScroll: true });
    }}>
      <div className="date-head"><strong aria-live="polite">{year}</strong><span>{[-1, 1].map(step => <button key={step} type="button" className="icon-button subtle" disabled={step < 0 ? year <= 1000 : year >= 9999} aria-label={step < 0 ? "Tahun sebelumnya" : "Tahun berikutnya"} onClick={() => move(addMonths(cursor + "-01", step * 12).slice(0, 7), false)}>{step < 0 ? <ChevronLeft size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}</button>)}</span></div>
      <div className="hr-month-grid" role="group" aria-label={`Bulan pada tahun ${year}`}>{Array.from({ length: 12 }, (_, index) => {
        const month = year + "-" + String(index + 1).padStart(2, "0");
        return <button key={month} data-month={month} type="button" aria-pressed={month === selected} tabIndex={month === cursor ? 0 : -1}
          ref={element => { if (element && moved.current && month === cursor) { moved.current = false; element.focus({ preventScroll: true }); } }}
          onKeyDown={event => {
            const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 } as Record<string, number>)[event.key];
            const target = event.key === "Home" ? `${year}-01` : event.key === "End" ? `${year}-12` : step !== undefined ? addMonths(month + "-01", step).slice(0, 7) : null;
            if (target) { event.preventDefault(); move(target); }
          }} onClick={() => pick(month)}>{monthLabel(month + "-01").split(" ")[0]}</button>;
      })}</div>
      <div className="date-foot"><button type="button" className="text-link" onClick={() => pick(today.slice(0, 7))}>Bulan ini</button></div>
    </div></div>;
}
