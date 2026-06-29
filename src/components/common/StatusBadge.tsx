interface StatusBadgeProps {
  status: string;
}

const statusStyles: Record<string, string> = {
  Connected: 'bg-accent-teal/15 text-accent-teal border-accent-teal/30',
  'Not Connected': 'bg-accent-red/15 text-accent-red border-accent-red/30',
  'Follow Up': 'bg-accent-blue/15 text-accent-blue border-accent-blue/30',
  'Not Interested': 'bg-accent-red/15 text-accent-red border-accent-red/30',
  'Not Called': 'bg-text-secondary/15 text-text-secondary border-text-secondary/30',
  Waiting: 'bg-accent-blue/15 text-accent-blue border-accent-blue/30',
  Meeting: 'bg-accent-teal/15 text-accent-teal border-accent-teal/30',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyles[status] ?? 'bg-text-secondary/15 text-text-secondary border-text-secondary/30';

  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {status}
    </span>
  );
}
