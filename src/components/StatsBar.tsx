import { FileText, Tag, TrendingUp } from 'lucide-react';
import { useNotesStore } from '../store/useNotesStore';

export default function StatsBar() {
  const notes = useNotesStore((s) => s.notes);
  const allTags = useNotesStore((s) => s.allTags);

  const totalNotes = notes.length;
  const totalTags = allTags().length;
  const thisWeek = notes.filter((n) => {
    const d = new Date(n.created_at);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  }).length;

  if (totalNotes === 0) return null;

  const stats = [
    { icon: <FileText className="w-3.5 h-3.5" />, label: 'Notes', value: totalNotes },
    { icon: <Tag className="w-3.5 h-3.5" />, label: 'Tags', value: totalTags },
    { icon: <TrendingUp className="w-3.5 h-3.5" />, label: 'This week', value: thisWeek },
  ];

  return (
    <div className="px-6 py-2 border-b border-surface-border bg-surface/50">
      <div className="max-w-3xl mx-auto flex items-center gap-6">
        {stats.map(({ icon, label, value }) => (
          <div key={label} className="flex items-center gap-2 text-text-muted">
            {icon}
            <span className="text-xs font-mono">
              <span className="text-text-primary font-semibold">{value}</span> {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
