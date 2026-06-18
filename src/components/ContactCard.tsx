import { motion } from 'framer-motion';
import { Phone, Mail, MessageCircle, Clock, Star, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Contact } from '@/types';
import { useAppStore } from '@/store';
import { TagBadge } from './TagBadge';

interface ContactCardProps {
  contact: Contact;
  onClick?: () => void;
  onContact?: () => void;
  className?: string;
}

function formatLastContact(dateStr?: string): string {
  if (!dateStr) return '从未联系';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays} 天前`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} 周前`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} 个月前`;
  return `${Math.floor(diffDays / 365)} 年前`;
}

export function ContactCard({ contact, onClick, onContact, className }: ContactCardProps) {
  const { cards, tags, markContacted } = useAppStore();
  const card = cards[contact.cardId];

  if (!card) return null;

  const contactTags = tags.filter((t) => contact.tags.includes(t.id));
  const importanceColors = {
    high: 'bg-amber-100 text-amber-600',
    normal: 'bg-gray-100 text-gray-600',
    low: 'bg-blue-100 text-blue-600',
  };

  const handleQuickAction = (action: 'phone' | 'email' | 'message', e: React.MouseEvent) => {
    e.stopPropagation();
    if (action === 'phone' && card.phone) {
      window.location.href = `tel:${card.phone}`;
      markContacted(contact.id);
    } else if (action === 'email' && card.email) {
      window.location.href = `mailto:${card.email}`;
      markContacted(contact.id);
    } else if (action === 'message') {
      onContact?.();
    }
  };

  return (
    <motion.div
      className={cn(
        'bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer',
        'hover:shadow-md hover:border-gray-200 transition-all',
        className
      )}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
            {card.name.charAt(0)}
          </div>
          {contact.importance === 'high' && (
            <div className="absolute -top-1 -right-1">
              <Star size={14} className="text-amber-500 fill-amber-500" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 truncate">{card.name}</h3>
            <span
              className={cn(
                'text-xs px-2 py-0.5 rounded-full font-medium',
                importanceColors[contact.importance]
              )}
            >
              {contact.importance === 'high' ? '重要' : contact.importance === 'low' ? '一般' : '普通'}
            </span>
          </div>

          <p className="text-sm text-gray-600 mt-0.5 truncate">{card.title}</p>
          <p className="text-sm text-gray-500 truncate">{card.company}</p>

          {contactTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {contactTags.slice(0, 3).map((tag) => (
                <TagBadge key={tag.id} tag={tag} size="sm" removable={false} />
              ))}
              {contactTags.length > 3 && (
                <span className="text-xs text-gray-400 px-1.5 py-0.5">+{contactTags.length - 3}</span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
            <Clock size={12} />
            <span>上次联系：{formatLastContact(contact.lastContactedAt)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1">
          {card.phone && (
            <button
              onClick={(e) => handleQuickAction('phone', e)}
              className="w-8 h-8 rounded-full bg-gray-50 hover:bg-green-50 flex items-center justify-center text-gray-500 hover:text-green-600 transition-colors"
              aria-label="拨打电话"
            >
              <Phone size={16} />
            </button>
          )}
          {card.email && (
            <button
              onClick={(e) => handleQuickAction('email', e)}
              className="w-8 h-8 rounded-full bg-gray-50 hover:bg-blue-50 flex items-center justify-center text-gray-500 hover:text-blue-600 transition-colors"
              aria-label="发送邮件"
            >
              <Mail size={16} />
            </button>
          )}
          <button
            onClick={(e) => handleQuickAction('message', e)}
            className="w-8 h-8 rounded-full bg-gray-50 hover:bg-indigo-50 flex items-center justify-center text-gray-500 hover:text-indigo-600 transition-colors"
            aria-label="发送消息"
          >
            <MessageCircle size={16} />
          </button>
        </div>

        <button
          onClick={(e) => e.stopPropagation()}
          className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="更多操作"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </motion.div>
  );
}
