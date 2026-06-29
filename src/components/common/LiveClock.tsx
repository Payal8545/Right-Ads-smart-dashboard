import { useEffect, useState } from 'react';

export default function LiveClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const date = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-navy-card/60 border border-border">
      <div className="w-2 h-2 rounded-full bg-accent-teal animate-pulse-dot" />
      <div className="text-right">
        <p className="font-mono text-sm text-accent-teal tracking-wide">{time}</p>
        <p className="text-text-secondary text-[11px]">{date}</p>
      </div>
    </div>
  );
}
