import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDisplayDate, fromISO, isISODate, toISO } from "@/lib/study";

const FIRST_MONTH = new Date(2000, 0, 1);
const LAST_MONTH = new Date(2100, 11, 1);

interface DateFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  today: string;
  invalid?: boolean;
  describedBy?: string;
}

/** A date control with the app's own calendar: tapping a day sets it straight away, on every device. */
export function DateField({ value, onChange, label, today, invalid = false, describedBy }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = isISODate(value) ? fromISO(value) : undefined;
  const todayDate = isISODate(today) ? fromISO(today) : undefined;
  const shownMonth = selected ?? todayDate;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="field flex items-center justify-between gap-2 text-left" aria-label={selected ? `${label}: ${formatDisplayDate(value)}` : label} aria-describedby={describedBy} {...(invalid ? { style: { borderColor: "var(--destructive)" } } : {})} data-value={value}>
          <span className={selected ? "truncate" : "truncate text-muted-foreground"}>{selected ? formatDisplayDate(value) : "Choose a date"}</span>
          <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          required
          captionLayout="dropdown"
          startMonth={FIRST_MONTH}
          endMonth={LAST_MONTH}
          selected={selected}
          {...(shownMonth ? { defaultMonth: shownMonth } : {})}
          {...(todayDate ? { today: todayDate } : {})}
          onSelect={(day) => {
            onChange(toISO(day));
            setOpen(false);
          }}
          className="pointer-events-auto p-3"
        />
      </PopoverContent>
    </Popover>
  );
}
