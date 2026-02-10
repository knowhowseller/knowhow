interface ListCardProps {
  title: string;
  items: { id: string; label: string; value?: string }[];
  emptyMessage: string;
}

export default function ListCard({ title, items, emptyMessage }: ListCardProps) {
  return (
    <div className="card space-y-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="space-y-1 text-sm">
        {items.length === 0 && <li className="text-slate-500">{emptyMessage}</li>}
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between">
            <span>{item.label}</span>
            {item.value && <span className="text-xs text-slate-500">{item.value}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
