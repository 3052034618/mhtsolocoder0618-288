import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, Globe, MapPin, MessageCircle, Briefcase, Github, Twitter, AtSign } from 'lucide-react';
import type { BusinessCard as BusinessCardType } from '@/types';

interface BusinessCardProps {
  card: BusinessCardType;
  size?: 'small' | 'medium' | 'large';
  flippable?: boolean;
}

const socialIcons: Record<string, typeof MessageCircle> = {
  wechat: MessageCircle,
  linkedin: Briefcase,
  github: Github,
  twitter: Twitter,
  weibo: AtSign,
};

export function BusinessCard({ card, size = 'medium', flippable = true }: BusinessCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const sizeClasses = {
    small: 'w-64 h-40',
    medium: 'w-80 h-48',
    large: 'w-[420px] h-[250px]',
  };

  const textSizes = {
    small: { name: 'text-lg', title: 'text-xs', company: 'text-xs', detail: 'text-xs' },
    medium: { name: 'text-xl', title: 'text-sm', company: 'text-sm', detail: 'text-xs' },
    large: { name: 'text-2xl', title: 'text-base', company: 'text-base', detail: 'text-sm' },
  };

  const handleFlip = () => {
    if (flippable) {
      setIsFlipped(!isFlipped);
    }
  };

  const renderFront = () => (
    <div
      className="absolute inset-0 rounded-xl p-6 flex flex-col justify-between backface-hidden"
      style={{ backgroundColor: card.colorScheme.background }}
    >
      <div>
        <motion.h3
          className={`font-bold ${textSizes[size].name}`}
          style={{ color: card.colorScheme.text, fontFamily: "'Playfair Display', serif" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {card.name}
        </motion.h3>
        <motion.p
          className={`${textSizes[size].title} mt-1`}
          style={{ color: card.colorScheme.primary }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          {card.title}
        </motion.p>
        <motion.p
          className={`${textSizes[size].company} font-medium`}
          style={{ color: card.colorScheme.text, opacity: 0.8 }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          {card.company}
        </motion.p>
        {card.industry && size !== 'small' && (
          <motion.p
            className="text-xs mt-1 px-2 py-0.5 rounded-full inline-block"
            style={{ backgroundColor: `${card.colorScheme.primary}15`, color: card.colorScheme.primary }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            {card.industry}
          </motion.p>
        )}
      </div>
      
      {size !== 'small' && (
        <motion.div
          className="flex gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          {card.socialAccounts.slice(0, 3).map((account, index) => {
            const Icon = socialIcons[account.platform] || MessageCircle;
            return (
              <div
                key={account.platform}
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${card.colorScheme.primary}15` }}
              >
                <Icon size={14} style={{ color: card.colorScheme.primary }} />
              </div>
            );
          })}
        </motion.div>
      )}

      <div
        className="absolute bottom-0 left-0 right-0 h-1 rounded-b-xl"
        style={{ backgroundColor: card.colorScheme.primary }}
      />
    </div>
  );

  const renderBack = () => (
    <div
      className="absolute inset-0 rounded-xl p-5 flex flex-col justify-center backface-hidden rotate-y-180"
      style={{ backgroundColor: card.colorScheme.primary }}
    >
      <div className="space-y-2">
        {card.phone && (
          <div className="flex items-center gap-2 text-white">
            <Phone size={14} />
            <span className={textSizes[size].detail}>{card.phone}</span>
          </div>
        )}
        {card.email && (
          <div className="flex items-center gap-2 text-white">
            <Mail size={14} />
            <span className={textSizes[size].detail}>{card.email}</span>
          </div>
        )}
        {card.website && (
          <div className="flex items-center gap-2 text-white">
            <Globe size={14} />
            <span className={textSizes[size].detail}>{card.website}</span>
          </div>
        )}
        {card.address && (
          <div className="flex items-center gap-2 text-white">
            <MapPin size={14} />
            <span className={textSizes[size].detail}>{card.address}</span>
          </div>
        )}
      </div>

      {card.socialAccounts.length > 0 && size !== 'small' && (
        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="flex flex-wrap gap-2">
            {card.socialAccounts.map((account) => {
              const Icon = socialIcons[account.platform] || MessageCircle;
              return (
                <div
                  key={account.platform}
                  className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded text-white"
                >
                  <Icon size={12} />
                  <span className="text-xs">{account.username}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      className={`${sizeClasses[size]} relative cursor-pointer perspective-1000`}
      onClick={handleFlip}
      whileHover={flippable ? { scale: 1.02 } : undefined}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="relative w-full h-full preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      >
        {renderFront()}
        {renderBack()}
      </motion.div>
      
      {flippable && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-400">
          点击翻转
        </div>
      )}
    </motion.div>
  );
}
