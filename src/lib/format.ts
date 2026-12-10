const TZ = "Asia/Manila";

export function eventDateParts(iso: string) {
  const d = new Date(iso);
  return {
    month: new Intl.DateTimeFormat("en-PH", { month: "short", timeZone: TZ }).format(d).toUpperCase(),
    day: new Intl.DateTimeFormat("en-PH", { day: "2-digit", timeZone: TZ }).format(d),
  };
}

export function formatEventDate(startsAt: string, endsAt: string | null) {
  const fmt = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: TZ });
  const start = fmt.format(new Date(startsAt));
  if (!endsAt) return start;
  const end = fmt.format(new Date(endsAt));
  return start === end ? start : `${start} – ${end}`;
}
