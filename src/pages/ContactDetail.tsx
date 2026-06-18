import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MessageCircle,
  CheckCircle,
  Edit3,
  Trash2,
  Calendar,
  Clock,
  AlertTriangle,
  X,
  Copy,
  Check,
  Star,
  User,
  FileText,
  Hash,
  MapPin,
} from 'lucide-react';
import { BusinessCard } from '@/components/BusinessCard';
import { TagBadge } from '@/components/TagBadge';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';
import type { Contact, BusinessCard as BusinessCardType, Tag } from '@/types';

const importanceConfig = {
  high: { label: '重要', color: '#ff5722', bgColor: '#fff5f2' },
  normal: { label: '普通', color: '#6366f1', bgColor: '#eef2ff' },
  low: { label: '一般', color: '#6b7280', bgColor: '#f3f4f6' },
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays}天前`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}个月前`;
  return `${Math.floor(diffDays / 365)}年前`;
}

function formatFullDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getWechatUsername(card: BusinessCardType): string | null {
  const wechat = card.socialAccounts.find((acc) => acc.platform === 'wechat');
  return wechat?.username || null;
}

export default function ContactDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, cards, tags, deleteContact, markContacted, init } = useAppStore();
  const [contact, setContact] = useState<Contact | null>(null);
  const [card, setCard] = useState<BusinessCardType | null>(null);
  const [contactTags, setContactTags] = useState<Tag[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
        const matchedTags = tags.filter((t) => foundContact.tags.includes(t.id));
        setContactTags(matchedTags);
      }
    }
  }, [id, contacts, cards, tags]);

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const handleCall = () => {
    if (card?.phone) {
      window.location.href = `tel:${card.phone}`;
    }
  };

  const handleEmail = () => {
    if (card?.email) {
      window.location.href = `mailto:${card.email}`;
    }
  };

  const handleCopyWechat = () => {
    const wechat = getWechatUsername(card!);
    if (wechat) {
      handleCopy(wechat, 'wechat');
    }
  };

  const handleMarkContacted = () => {
    if (contact) {
      markContacted(contact.id);
      setContact((prev) =>
        prev ? { ...prev, lastContactedAt: new Date().toISOString() } : null
      );
    }
  };

  const handleDelete = () => {
    if (contact) {
      deleteContact(contact.id);
      navigate('/contacts');
    }
  };

  const handleEdit = () => {
    if (contact) {
      navigate(`/contact/edit/${contact.id}`);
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

  const importance = importanceConfig[contact.importance];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 md:pt-16 pb-20 md:pb-8">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20 md:top-16">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/contacts')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </motion.button>
              <div>
                <h1 className="text-xl font-bold text-indigo-900">人脉详情</h1>
                <p className="text-sm text-gray-500">{card.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleEdit}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors"
              >
                <Edit3 size={16} />
                <span className="hidden sm:inline">编辑</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-xl font-medium flex items-center gap-2 hover:bg-red-50 transition-colors"
              >
                <Trash2 size={16} />
                <span className="hidden sm:inline">删除</span>
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-5 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-2 space-y-6"
          >
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <User size={16} className="text-indigo-600" />
                </span>
                名片信息
              </h2>
              <div className="flex justify-center py-4">
                <BusinessCard card={card} size="large" flippable={true} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-coral-100 rounded-lg flex items-center justify-center">
                  <Hash size={16} className="text-coral-500" />
                </span>
                快速操作
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCall}
                  disabled={!card.phone}
                  className={cn(
                    'p-4 rounded-xl flex flex-col items-center gap-2 transition-all',
                    card.phone
                      ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 hover:from-indigo-100 hover:to-indigo-200 text-indigo-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  <Phone size={24} />
                  <span className="text-sm font-medium">拨打电话</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEmail}
                  disabled={!card.email}
                  className={cn(
                    'p-4 rounded-xl flex flex-col items-center gap-2 transition-all',
                    card.email
                      ? 'bg-gradient-to-br from-coral-50 to-coral-100 hover:from-coral-100 hover:to-coral-200 text-coral-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  <Mail size={24} />
                  <span className="text-sm font-medium">发送邮件</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCopyWechat}
                  disabled={!getWechatUsername(card)}
                  className={cn(
                    'p-4 rounded-xl flex flex-col items-center gap-2 transition-all',
                    getWechatUsername(card)
                      ? 'bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 text-green-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  {copiedField === 'wechat' ? (
                    <Check size={24} />
                  ) : (
                    <Copy size={24} />
                  )}
                  <span className="text-sm font-medium">
                    {copiedField === 'wechat' ? '已复制' : '复制微信'}
                  </span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleMarkContacted}
                  className="p-4 rounded-xl flex flex-col items-center gap-2 bg-gradient-to-br from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 text-amber-700 transition-all"
                >
                  <CheckCircle size={24} />
                  <span className="text-sm font-medium">标记已联系</span>
                </motion.button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Calendar size={16} className="text-amber-600" />
                </span>
                联系记录
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User size={18} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">添加时间</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatFullDate(contact.addedAt)}
                    </p>
                    <p className="text-xs text-indigo-600 font-medium mt-1">
                      {formatDate(contact.addedAt)}添加
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-coral-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Clock size={18} className="text-coral-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">上次联系</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {contact.lastContactedAt
                        ? formatFullDate(contact.lastContactedAt)
                        : '暂无记录'}
                    </p>
                    <p
                      className={cn(
                        'text-xs font-medium mt-1',
                        contact.lastContactedAt &&
                        new Date().getTime() -
                          new Date(contact.lastContactedAt).getTime() >
                          30 * 24 * 60 * 60 * 1000
                          ? 'text-coral-500'
                          : 'text-gray-500'
                      )}
                    >
                      {contact.lastContactedAt
                        ? formatDate(contact.lastContactedAt)
                        : '从未联系'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-3 space-y-6"
          >
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-indigo-900 flex items-center gap-2">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <FileText size={16} className="text-indigo-600" />
                  </span>
                  备注信息
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleEdit}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  <Edit3 size={14} />
                  编辑
                </motion.button>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-indigo-50 to-transparent rounded-xl border border-indigo-100">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={14} className="text-indigo-600" />
                    <span className="text-sm font-semibold text-indigo-900">
                      认识场合
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {contact.notes.meetingContext || '暂无记录'}
                  </p>
                </div>

                <div className="p-4 bg-gradient-to-r from-coral-50 to-transparent rounded-xl border border-coral-100">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageCircle size={14} className="text-coral-500" />
                    <span className="text-sm font-semibold text-indigo-900">
                      交流内容
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {contact.notes.conversation || '暂无记录'}
                  </p>
                </div>

                <div className="p-4 bg-gradient-to-r from-amber-50 to-transparent rounded-xl border border-amber-100">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText size={14} className="text-amber-600" />
                    <span className="text-sm font-semibold text-indigo-900">
                      自定义备注
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {contact.notes.customNotes || '暂无记录'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Hash size={16} className="text-purple-600" />
                </span>
                标签
              </h2>
              {contactTags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence>
                    {contactTags.map((tag) => (
                      <TagBadge
                        key={tag.id}
                        tag={tag}
                        size="md"
                        removable={false}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="text-center py-6 text-gray-400">
                  <Hash size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">暂无标签</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleEdit}
                    className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    添加标签
                  </motion.button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Star size={16} className="text-amber-500" />
                </span>
                重要程度
              </h2>
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: importance.bgColor,
                    color: importance.color,
                  }}
                >
                  {contact.importance === 'high' ? (
                    <Star size={18} fill="currentColor" />
                  ) : contact.importance === 'normal' ? (
                    <Star size={18} />
                  ) : (
                    <Star size={18} className="opacity-50" />
                  )}
                  <span className="font-medium">{importance.label}</span>
                </div>
                <div className="flex gap-1">
                  {['high', 'normal', 'low'].map((level) => (
                    <div
                      key={level}
                      className={cn(
                        'w-3 h-3 rounded-full transition-all',
                        (level === 'high' && contact.importance === 'high') ||
                        (level === 'normal' &&
                          (contact.importance === 'high' ||
                            contact.importance === 'normal')) ||
                        level === 'low'
                          ? 'opacity-100'
                          : 'opacity-30'
                      )}
                      style={{
                        backgroundColor: importanceConfig[
                          level as keyof typeof importanceConfig
                        ].color,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Phone size={16} className="text-green-600" />
                </span>
                联系方式
              </h2>
              <div className="space-y-3">
                {card.phone && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Phone size={18} className="text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">电话</p>
                        <p className="text-sm font-medium text-gray-800">
                          {card.phone}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleCopy(card.phone!, 'phone')}
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      {copiedField === 'phone' ? (
                        <Check size={16} className="text-green-600" />
                      ) : (
                        <Copy size={16} className="text-gray-400" />
                      )}
                    </motion.button>
                  </div>
                )}

                {card.email && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-coral-100 rounded-full flex items-center justify-center">
                        <Mail size={18} className="text-coral-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">邮箱</p>
                        <p className="text-sm font-medium text-gray-800">
                          {card.email}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleCopy(card.email!, 'email')}
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      {copiedField === 'email' ? (
                        <Check size={16} className="text-green-600" />
                      ) : (
                        <Copy size={16} className="text-gray-400" />
                      )}
                    </motion.button>
                  </div>
                )}

                {card.address && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                        <MapPin size={18} className="text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">地址</p>
                        <p className="text-sm font-medium text-gray-800">
                          {card.address}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleCopy(card.address!, 'address')}
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      {copiedField === 'address' ? (
                        <Check size={16} className="text-green-600" />
                      ) : (
                        <Copy size={16} className="text-gray-400" />
                      )}
                    </motion.button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertTriangle size={20} className="text-red-500" />
                  </div>
                  确认删除
                </h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
              <p className="text-gray-600 mb-6">
                确定要删除 <span className="font-semibold text-gray-900">{card.name}</span>{' '}
                这个人脉吗？此操作不可撤销。
              </p>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  取消
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDelete}
                  className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
                >
                  确认删除
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
