import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  X,
  MapPin,
  MessageCircle,
  FileText,
  Hash,
  Star,
  User,
  Check,
} from 'lucide-react';
import { BusinessCard } from '@/components/BusinessCard';
import { TagBadge } from '@/components/TagBadge';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';
import type { Contact, BusinessCard as BusinessCardType, ContactNotes, Tag } from '@/types';

const importanceConfig: Record<'high' | 'normal' | 'low', { label: string; color: string; bgColor: string }> = {
  high: { label: '重要', color: '#ff5722', bgColor: '#fff5f2' },
  normal: { label: '普通', color: '#6366f1', bgColor: '#eef2ff' },
  low: { label: '一般', color: '#6b7280', bgColor: '#f3f4f6' },
};

const importanceOptions = ['high', 'normal', 'low'] as const;

export default function ContactEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, cards, tags, updateContact, init } = useAppStore();
  const [contact, setContact] = useState<Contact | null>(null);
  const [card, setCard] = useState<BusinessCardType | null>(null);
  const [formData, setFormData] = useState<{
    notes: ContactNotes;
    tags: string[];
    importance: 'high' | 'normal' | 'low';
  }>({
    notes: {
      meetingContext: '',
      conversation: '',
      customNotes: '',
    },
    tags: [],
    importance: 'normal',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showNewTagInput, setShowNewTagInput] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      init();
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [init]);

  useEffect(() => {
    if (id && contacts.length > 0) {
      const foundContact = contacts.find((c) => c.id === id);
      if (foundContact) {
        setContact(foundContact);
        const foundCard = cards[foundContact.cardId];
        if (foundCard) {
          setCard(foundCard);
        }
        setFormData({
          notes: { ...foundContact.notes },
          tags: [...foundContact.tags],
          importance: foundContact.importance,
        });
      }
    }
  }, [id, contacts, cards]);

  const handleNoteChange = (field: keyof ContactNotes, value: string) => {
    setFormData((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [field]: value,
      },
    }));
  };

  const handleTagToggle = (tagId: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((t) => t !== tagId)
        : [...prev.tags, tagId],
    }));
  };

  const handleImportanceChange = (value: 'high' | 'normal' | 'low') => {
    setFormData((prev) => ({
      ...prev,
      importance: value,
    }));
  };

  const handleSave = async () => {
    if (!contact) return;

    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    updateContact(contact.id, {
      notes: formData.notes,
      tags: formData.tags,
      importance: formData.importance,
    });

    setIsSaving(false);
    navigate(`/contact/${contact.id}`);
  };

  const handleCancel = () => {
    if (contact) {
      navigate(`/contact/${contact.id}`);
    } else {
      navigate('/contacts');
    }
  };

  const handleAddNewTag = () => {
    if (newTagName.trim()) {
      const colors = ['#6366f1', '#ff5722', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const newTag: Tag = {
        id: `tag-${Date.now()}`,
        name: newTagName.trim(),
        color: randomColor,
        isSystem: false,
      };
      tags.push(newTag);
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.id],
      }));
      setNewTagName('');
      setShowNewTagInput(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"
          />
          <p className="text-indigo-600 font-medium">加载中...</p>
        </div>
      </div>
    );
  }

  if (!contact || !card) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">人脉不存在</h2>
          <p className="text-gray-500 mb-6">该人脉可能已被删除或不存在</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/contacts')}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium"
          >
            返回人脉库
          </motion.button>
        </div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 md:pt-16 pb-28 md:pb-8">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20 md:top-16">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleCancel}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </motion.button>
              <div>
                <h1 className="text-xl font-bold text-indigo-900">编辑人脉</h1>
                <p className="text-sm text-gray-500">{card.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-200 transition-colors"
              >
                <X size={16} />
                <span className="hidden sm:inline">取消</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium flex items-center gap-2 hover:from-indigo-700 hover:to-indigo-800 transition-all disabled:opacity-70"
              >
                {isSaving ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <Save size={16} />
                )}
                <span className="hidden sm:inline">保存</span>
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <User size={16} className="text-indigo-600" />
              </span>
              名片信息
            </h2>
            <div className="flex justify-center py-4">
              <BusinessCard card={card} size="large" flippable={true} />
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h2 className="text-lg font-semibold text-indigo-900 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <FileText size={16} className="text-indigo-600" />
              </span>
              备注信息
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <MapPin size={16} className="text-indigo-600" />
                  认识场合
                </label>
                <textarea
                  value={formData.notes.meetingContext || ''}
                  onChange={(e) => handleNoteChange('meetingContext', e.target.value)}
                  placeholder="例如：2024年8月15日 北京创投峰会"
                  rows={2}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <MessageCircle size={16} className="text-coral-500" />
                  交流内容
                </label>
                <textarea
                  value={formData.notes.conversation || ''}
                  onChange={(e) => handleNoteChange('conversation', e.target.value)}
                  placeholder="记录你们交流的内容、共同兴趣、合作机会等..."
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <FileText size={16} className="text-amber-600" />
                  自定义备注
                </label>
                <textarea
                  value={formData.notes.customNotes || ''}
                  onChange={(e) => handleNoteChange('customNotes', e.target.value)}
                  placeholder="其他需要记录的信息..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all resize-none"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-indigo-900 flex items-center gap-2">
                <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Hash size={16} className="text-purple-600" />
                </span>
                标签
              </h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNewTagInput(!showNewTagInput)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + 新建标签
              </motion.button>
            </div>

            {showNewTagInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 flex gap-2"
              >
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="输入标签名称"
                  className="flex-1 px-4 py-2 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddNewTag()}
                  autoFocus
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddNewTag}
                  disabled={!newTagName.trim()}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  <Check size={16} />
                </motion.button>
              </motion.div>
            )}

            <div className="space-y-3">
              <p className="text-sm text-gray-500">选择标签（可多选）：</p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const isSelected = formData.tags.includes(tag.id);
                  return (
                    <motion.button
                      key={tag.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleTagToggle(tag.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1',
                        isSelected && 'ring-2 ring-offset-1'
                      )}
                      style={{
                        backgroundColor: isSelected ? tag.color : `${tag.color}15`,
                        color: isSelected ? '#fff' : tag.color,
                        ...(isSelected && { boxShadow: `0 0 0 2px ${tag.color}` }),
                      }}
                    >
                      {isSelected && <Check size={14} />}
                      {tag.name}
                    </motion.button>
                  );
                })}
              </div>
              {formData.tags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-3 border-t border-gray-100"
                >
                  <p className="text-xs text-gray-500 mb-2">已选择的标签：</p>
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tagId) => {
                      const tag = tags.find((t) => t.id === tagId);
                      if (!tag) return null;
                      return (
                        <TagBadge
                          key={tagId}
                          tag={tag}
                          size="sm"
                          onRemove={() => handleTagToggle(tagId)}
                        />
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                <Star size={16} className="text-amber-500" />
              </span>
              重要程度
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {importanceOptions.map((value) => {
                const option = importanceConfig[value];
                const isSelected = formData.importance === value;
                return (
                  <motion.button
                    key={value}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleImportanceChange(value)}
                    className={cn(
                      'p-4 rounded-xl flex flex-col items-center gap-2 transition-all border-2',
                      isSelected
                        ? 'border-current shadow-md'
                        : 'border-transparent hover:border-gray-200'
                    )}
                    style={{
                      backgroundColor: isSelected ? option.bgColor : '#f9fafb',
                      color: isSelected ? option.color : '#6b7280',
                    }}
                  >
                    {value === 'high' ? (
                      <Star size={24} fill="currentColor" />
                    ) : value === 'normal' ? (
                      <Star size={24} />
                    ) : (
                      <Star size={24} className="opacity-50" />
                    )}
                    <span className="font-medium">{option.label}</span>
                    <div className="flex gap-1">
                      {['high', 'normal', 'low'].map((level) => (
                        <div
                          key={level}
                          className={cn(
                            'w-2 h-2 rounded-full transition-all',
                            (level === 'high' && value === 'high') ||
                            (level === 'normal' &&
                              (value === 'high' || value === 'normal')) ||
                            level === 'low'
                              ? 'opacity-100'
                              : 'opacity-30'
                          )}
                          style={{
                            backgroundColor: importanceConfig[level].color,
                          }}
                        />
                      ))}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-gray-200 p-4 z-20">
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCancel}
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
          >
            <X size={18} />
            取消
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:from-indigo-700 hover:to-indigo-800 transition-all disabled:opacity-70"
          >
            {isSaving ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <Save size={18} />
            )}
            保存
          </motion.button>
        </div>
      </div>
    </div>
  );
}
