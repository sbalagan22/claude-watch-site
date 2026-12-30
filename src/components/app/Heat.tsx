/** The usage calendar. Its days fill in from the oldest to today. */
export function Heat({ weeks, shown }: { weeks: number; shown: boolean }) {
  return (
    <div className="heat" data-shown={shown} style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: weeks * 7 }, (_, i) => {
        const week = Math.floor(i / 7), day = i % 7;
        // Made up, but the same on every visit: busy midweek, quiet at weekends.
        const noise = (week * 37 + day * 61 + week * day * 13) % 10;
        const level = day > 4 ? (noise > 7 ? 1 : 0) : Math.min(4, Math.floor((noise + week / weeks * 4) / 2.6));
        const future = week === weeks - 1 && day > 1;
        return <i key={i} data-level={future ? "none" : level} data-now={week === weeks - 1 && day === 1} style={{ transitionDelay: `${week * 22 + day * 14}ms` }} />;
      })}
    </div>
  );
}
