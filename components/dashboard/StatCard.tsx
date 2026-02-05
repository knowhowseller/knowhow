interface StatCardProps {
  title: string;
  description?: string;
  value: string;
  subValue?: string;
}

export default function StatCard({ title, description, value, subValue }: StatCardProps) {
  return (
    <div className="card space-y-1">
      <p className="text-xs font-semibold text-slate-500">{title}</p>
      <p className="text-lg font-semibold">{value}</p>
      {subValue && <p className="text-xs text-slate-500">{subValue}</p>}
      {description && <p className="text-xs text-slate-400">{description}</p>}
    </div>
  );
}
