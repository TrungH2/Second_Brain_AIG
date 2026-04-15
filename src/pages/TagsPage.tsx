import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Tag, Hash } from 'lucide-react';
import { useNotesStore } from '../store/useNotesStore';

export default function TagsPage() {
  const allTags = useNotesStore((s) => s.allTags);
  const setSelectedTag = useNotesStore((s) => s.setSelectedTag);
  const navigate = useNavigate();

  const tags = allTags();
  const maxCount = Math.max(...tags.map((t) => t.count), 1);

  const handleTagClick = (tag: string) => {
    setSelectedTag(tag);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Back button */}
        <button
          id="btn-back-from-tags"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary text-sm mb-6 group transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Dashboard
        </button>

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Tag className="w-5 h-5 text-accent" />
            <h1 className="text-2xl font-display text-text-primary">All Tags</h1>
          </div>
          <p className="text-text-secondary text-sm">
            {tags.length} tags across all your notes
          </p>
        </div>

        {tags.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-wrap gap-3"
          >
            {tags.map((item, index) => {
              const size = 0.7 + (item.count / maxCount) * 0.6;
              const opacity = 0.5 + (item.count / maxCount) * 0.5;

              return (
                <motion.button
                  key={item.tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03 }}
                  onClick={() => handleTagClick(item.tag)}
                  className="group flex items-center gap-1.5 px-4 py-2 bg-surface border border-surface-border rounded-xl hover:border-accent/30 hover:bg-accent/5 transition-all duration-200"
                  style={{ fontSize: `${size}rem` }}
                >
                  <Hash className="w-3.5 h-3.5 text-accent" style={{ opacity }} />
                  <span className="text-text-primary group-hover:text-accent transition-colors font-mono">
                    {item.tag}
                  </span>
                  <span className="text-text-muted text-xs ml-1">
                    {item.count}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          <div className="text-center py-16">
            <p className="text-text-muted text-sm">No tags yet. Save some notes to see tags here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
