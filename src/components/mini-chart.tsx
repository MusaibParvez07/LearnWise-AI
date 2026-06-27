import { weeklyAnalytics } from "@/data/learning-data";

export function MiniChart() {
  return (
    <div className="grid h-56 grid-cols-7 items-end gap-3 rounded-md border bg-card p-4">
      {weeklyAnalytics.map((day) => (
        <div key={day.day} className="flex h-full flex-col justify-end gap-2">
          <div className="relative flex flex-1 items-end justify-center">
            <div className="w-full max-w-8 rounded-t-md bg-primary/85 transition-all duration-500" style={{ height: `${day.focus}%` }} title={`${day.focus}% focus`} />
            <div className="absolute bottom-0 w-3 rounded-t-md bg-destructive/65" style={{ height: `${day.overload}%` }} title={`${day.overload}% overload`} />
          </div>
          <span className="text-center text-xs text-muted-foreground">{day.day}</span>
        </div>
      ))}
    </div>
  );
}
