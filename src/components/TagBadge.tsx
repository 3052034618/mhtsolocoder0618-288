import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tag } from '@/types';
import { useAppStore } from '@/store';

interface TagBadgeProps {
  tag: Tag;
  onRemove?: (tagId: string) => void;
  size?: 'sm' | 'md';
  removable?: boolean;
}

export function TagBadge({ tag, onRemove, size = 'md', removable = true }: TagBadgeProps) {
  const removeTag = useAppStore((state) => state.removeTag);

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  const handleRemove = () => {
    if (tag.isSystem) return;
    if (onRemove) {
      onRemove(tag.id);
    } else {
      removeTag(tag.id);
    }
  };

  return (
    <motion.span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium',
        sizeClasses[size]
      )}
      style={{
        backgroundColor: `${tag.color}15`,
        color: tag.color,
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      whileHover={{ scale: 1.05 }}
    >
      <span className="truncate max-w-[120px]">{tag.name}</span>
      {removable && !tag.isSystem && (
        <button
          onClick={handleRemove}
          className="hover:bg-black/10 rounded-full p-0.5 transition-colors"
          aria-label={`删除标签 ${tag.name}`}
        >
          <X size={size === 'sm' ? 12 : 14} />
        </button>
      )}
    </motion.span>
  );
}
