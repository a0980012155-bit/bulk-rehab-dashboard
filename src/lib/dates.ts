import { endOfWeek, format, startOfWeek, subDays } from "date-fns";

export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");

export const parseDateOnly = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const weekBounds = (date: Date) => ({
  start: startOfWeek(date, { weekStartsOn: 1 }),
  end: endOfWeek(date, { weekStartsOn: 1 })
});

export const lastNDaysStart = (days: number, from = new Date()) => subDays(from, days - 1);
