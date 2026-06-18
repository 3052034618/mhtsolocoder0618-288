import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Mail,
  Globe,
  MapPin,
  MessageCircle,
  Briefcase,
  Github,
  Twitter,
  AtSign,
  UserPlus,
  Check,
  Copy,
  ExternalLink,
  X,
  AlertCircle,
  RefreshCw,
  User,
  Clock,
  Hash,
  Tag,
  FileText,
  Users,
  ArrowLeft,
} from 'lucide-react';
import { BusinessCard } from '@/components/BusinessCard';
import { TagBadge } from '@/components/TagBadge';
import { useAppStore } from '@/store';
import type { BusinessCard as BusinessCardType, ContactNotes, Tag as TagType } from '@/types';
import { cn } from '@/lib/utils';

const socialIcons: Record<string, typeof MessageCircle> = {
  wechat: MessageCircle,
  linkedin: Briefcase,
  github: Github,
  twitter: Twitter,
  weibo: AtSign,
};

const socialLabels: Record<string, string> = {
  wechat: '微信',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  twitter: 'Twitter',
  weibo: '微博',
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function AddContactModal({
  isOpen,
  onClose,
  onConfirm,
  tags,
  cardName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (notes: ContactNotes, tags: string[]) => void;
  tags: TagType[];
  cardName: string;
}) {
  const [meetingContext, setMeetingContext] = useState('');
  const [conversation, setConversation] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleSubmit = () => {
    onConfirm(
      {
        meetingContext: meetingContext.trim() || undefined,
        conversation: conversation.trim() || undefined,
        customNotes: customNotes.trim() || undefined,
      },
      selectedTags
    );
    setMeetingContext('');
    setConversation('');
    setCustomNotes('');
    setSelectedTags([]);
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] p-6">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserPlus size={24} />
                添加到人脉库
              </h3>
              <p className="text-white/70 mt-1">
                将 <span className="font-semibold text-white">{cardName}</span> 添加到您的人脉库
              </p>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              <div className="space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] mb-2">
                    <Hash size={16} />
                    添加标签
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => toggleTag(tag.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                          selectedTags.includes(tag.id)
                            ? 'text-white shadow-md'
                            : 'hover:opacity-80'
                        )}
                        style={{
                          backgroundColor: selectedTags.includes(tag.id)
                            ? tag.color
                            : `${tag.color}15`,
                          color: selectedTags.includes(tag.id) ? 'white' : tag.color,
                        }}
                      >
                        {tag.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-gray-100" />

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] mb-2">
                    <Users size={16} />
                    认识场景
                  </label>
                  <textarea
                    value={meetingContext}
                    onChange={(e) => setMeetingContext(e.target.value)}
                    placeholder="例如：2024年8月北京创投峰会"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] outline-none resize-none transition-all"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] mb-2">
                    <MessageCircle size={16} />
                    交流内容
                  </label>
                  <textarea
                    value={conversation}
                    onChange={(e) => setConversation(e.target.value)}
                    placeholder="记录你们的谈话要点..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] outline-none resize-none transition-all"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] mb-2">
                    <FileText size={16} />
                    备注
                  </label>
                  <textarea
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="其他需要记录的信息..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] outline-none resize-none transition-all"
                    rows={2}
                  />
                </div>
              </div>
            </div>

            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-[#1E3A5F]/30 transition-all"
              >
                确认添加
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function VersionUpdateBanner({
  card,
  contactVersion,
  onUpdate,
}: {
  card: BusinessCardType;
  contactVersion: number;
  onUpdate: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-[#FF7F50] to-[#FF6B3D] rounded-2xl p-5 shadow-lg shadow-[#FF7F50]/20"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <RefreshCw size={24} className="text-white" />
        </div>
        <div className="flex-1">
          <h4 className="text-white font-bold text-lg flex items-center gap-2">
            <AlertCircle size={18} />
            名片有更新
          </h4>
          <p className="text-white/90 mt-1">
            {card.name} 的名片已从 v{contactVersion} 更新到 v{card.version}
          </p>
          <p className="text-white/70 text-sm mt-1">
            更新时间：{formatDate(card.updatedAt)}
          </p>
        </div>
        <button
          onClick={onUpdate}
          className="px-5 py-2.5 bg-white text-[#FF7F50] rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
        >
          <RefreshCw size={16} />
          更新
        </button>
      </div>
    </motion.div>
  );
}

export default function CardView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    contacts,
    tags,
    getCardWithVersionCheck,
    addContact,
    markContacted,
  } = useAppStore();

  const [card, setCard] = useState<BusinessCardType | null>(null);
  const [existingContact, setExistingContact] = useState(
    contacts.find((c) => c.cardId === id)
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasUpdate, setHasUpdate] = useState(false);

  useEffect(() => {
    if (id) {
      const cardData = getCardWithVersionCheck(id);
      setCard(cardData);
      setLoading(false);

      const contact = contacts.find((c) => c.cardId === id);
      setExistingContact(contact);

      if (contact && cardData && cardData.version > contact.cardVersion) {
        setHasUpdate(true);
      }
    }
  }, [id, getCardWithVersionCheck, contacts]);

  const handleAddContact = (notes: ContactNotes, selectedTags: string[]) => {
    if (!card) return;
    addContact(card.id, notes, selectedTags);
    setIsModalOpen(false);
    setExistingContact(contacts.find((c) => c.cardId === card.id));
  };

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(type);
      setTimeout(() => setCopySuccess(null), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const handleCall = (phone: string) => {
    if (existingContact) {
      markContacted(existingContact.id);
    }
    window.location.href = `tel:${phone}`;
  };

  const handleEmail = (email: string) => {
    if (existingContact) {
      markContacted(existingContact.id);
    }
    window.location.href = `mailto:${email}`;
  };

  const handleViewContactDetail = () => {
    if (existingContact) {
      navigate(`/contact/${existingContact.id}`);
    }
  };

  const handleUpdateVersion = () => {
    if (card) {
      const updatedCard = getCardWithVersionCheck(card.id);
      if (updatedCard) {
        setCard(updatedCard);
        setHasUpdate(false);
        const contact = contacts.find((c) => c.cardId === card.id);
        setExistingContact(contact);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1E3A5F] via-[#2D5A8A] to-[#1E3A5F] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-white/30 border-t-[#FF7F50] rounded-full" />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1E3A5F] via-[#2D5A8A] to-[#1E3A5F] flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-[#1E3A5F]/10 flex items-center justify-center">
            <AlertCircle size={40} className="text-[#1E3A5F]" />
          </div>
          <h2 className="text-2xl font-bold text-[#1E3A5F] mb-3">名片不存在</h2>
          <p className="text-gray-500 mb-8">
            您访问的名片可能已被删除或链接无效
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-8 py-3 bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const wechatAccount = card.socialAccounts.find((a) => a.platform === 'wechat');

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A5F] via-[#2D5A8A] to-[#1E3A5F] md:pt-20 md:pb-8 py-24">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#FF7F50] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-[#1E3A5F] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-white/70 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
          <span>返回</span>
        </motion.button>

        {hasUpdate && existingContact && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <VersionUpdateBanner
              card={card}
              contactVersion={existingContact.cardVersion}
              onUpdate={handleUpdateVersion}
            />
          </motion.div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full lg:w-auto flex flex-col items-center"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
              <div className="mb-8">
                <BusinessCard card={card} size="large" flippable={true} />
              </div>

              {existingContact ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500/20 text-green-400 rounded-xl font-semibold">
                    <Check size={20} />
                    已添加到人脉库
                  </div>
                  <button
                    onClick={handleViewContactDetail}
                    className="w-full py-3 bg-white text-[#1E3A5F] rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <User size={18} />
                    查看人脉详情
                  </button>
                </div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsModalOpen(true)}
                  className="w-full py-3 bg-gradient-to-r from-[#FF7F50] to-[#FF6B3D] text-white rounded-xl font-semibold shadow-lg shadow-[#FF7F50]/30 hover:shadow-[#FF7F50]/50 transition-all flex items-center justify-center gap-2"
                >
                  <UserPlus size={18} />
                  添加到人脉库
                </motion.button>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-6 w-full max-w-[420px]"
            >
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-[#FF7F50]" />
                  名片信息
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/60 flex items-center gap-2">
                      <Hash size={14} />
                      版本号
                    </span>
                    <span className="text-white font-medium">v{card.version}</span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/60 flex items-center gap-2">
                      <Clock size={14} />
                      最后更新
                    </span>
                    <span className="text-white font-medium">
                      {formatDate(card.updatedAt)}
                    </span>
                  </div>
                  {card.industry && (
                    <>
                      <div className="h-px bg-white/10" />
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-white/60">行业</span>
                        <span className="text-white font-medium">{card.industry}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full flex-1 space-y-6"
          >
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] p-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Phone size={24} />
                  联系方式
                </h3>
                <p className="text-white/70 mt-1">快速联系 {card.name}</p>
              </div>

              <div className="p-6 space-y-4">
                {card.phone && (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleCall(card.phone!)}
                    className="w-full flex items-center gap-4 p-4 bg-[#1E3A5F]/5 hover:bg-[#1E3A5F]/10 rounded-xl transition-all group"
                  >
                    <div className="w-12 h-12 bg-[#1E3A5F] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Phone size={22} className="text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm text-gray-500">电话</div>
                      <div className="font-semibold text-[#1E3A5F]">{card.phone}</div>
                    </div>
                    <ExternalLink size={18} className="text-gray-400" />
                  </motion.button>
                )}

                {card.email && (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleEmail(card.email!)}
                    className="w-full flex items-center gap-4 p-4 bg-[#1E3A5F]/5 hover:bg-[#1E3A5F]/10 rounded-xl transition-all group"
                  >
                    <div className="w-12 h-12 bg-[#FF7F50] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Mail size={22} className="text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm text-gray-500">邮箱</div>
                      <div className="font-semibold text-[#1E3A5F]">{card.email}</div>
                    </div>
                    <ExternalLink size={18} className="text-gray-400" />
                  </motion.button>
                )}

                {wechatAccount && (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleCopy(wechatAccount.username, 'wechat')}
                    className="w-full flex items-center gap-4 p-4 bg-[#1E3A5F]/5 hover:bg-[#1E3A5F]/10 rounded-xl transition-all group"
                  >
                    <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <MessageCircle size={22} className="text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm text-gray-500">微信</div>
                      <div className="font-semibold text-[#1E3A5F]">{wechatAccount.username}</div>
                    </div>
                    {copySuccess === 'wechat' ? (
                      <div className="flex items-center gap-1 text-green-500 font-medium">
                        <Check size={18} />
                        已复制
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-[#FF7F50] font-medium">
                        <Copy size={18} />
                        复制
                      </div>
                    )}
                  </motion.button>
                )}

                {card.website && (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => window.open(card.website, '_blank')}
                    className="w-full flex items-center gap-4 p-4 bg-[#1E3A5F]/5 hover:bg-[#1E3A5F]/10 rounded-xl transition-all group"
                  >
                    <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Globe size={22} className="text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm text-gray-500">网站</div>
                      <div className="font-semibold text-[#1E3A5F] truncate">{card.website}</div>
                    </div>
                    <ExternalLink size={18} className="text-gray-400" />
                  </motion.button>
                )}

                {card.address && (
                  <div className="flex items-center gap-4 p-4 bg-[#1E3A5F]/5 rounded-xl">
                    <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center">
                      <MapPin size={22} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-500">地址</div>
                      <div className="font-semibold text-[#1E3A5F]">{card.address}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {card.socialAccounts.length > 0 && (
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-[#FF7F50] to-[#FF6B3D] p-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <AtSign size={24} />
                    社交账号
                  </h3>
                  <p className="text-white/70 mt-1">在社交媒体上关注 {card.name}</p>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {card.socialAccounts.map((account) => {
                      const Icon = socialIcons[account.platform] || MessageCircle;
                      return (
                        <motion.a
                          key={account.platform}
                          href={account.url || '#'}
                          target={account.url ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-3 p-4 bg-gray-50 hover:bg-[#FF7F50]/5 rounded-xl transition-all group"
                        >
                          <div className="w-10 h-10 bg-[#1E3A5F] rounded-lg flex items-center justify-center group-hover:bg-[#FF7F50] transition-colors">
                            <Icon size={20} className="text-white" />
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">
                              {socialLabels[account.platform] || account.platform}
                            </div>
                            <div className="font-medium text-[#1E3A5F] truncate max-w-[150px]">
                              {account.username}
                            </div>
                          </div>
                          {account.url && (
                            <ExternalLink size={14} className="ml-auto text-gray-400" />
                          )}
                        </motion.a>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {existingContact && existingContact.tags.length > 0 && (
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] p-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Tag size={24} />
                    标签
                  </h3>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap gap-2">
                    {existingContact.tags.map((tagId) => {
                      const tag = tags.find((t) => t.id === tagId);
                      if (!tag) return null;
                      return (
                        <TagBadge
                          key={tagId}
                          tag={tag}
                          size="md"
                          removable={false}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {existingContact && existingContact.notes && (
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-[#2D5A8A] to-[#1E3A5F] p-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FileText size={24} />
                    备注信息
                  </h3>
                </div>
                <div className="p-6 space-y-4">
                  {existingContact.notes.meetingContext && (
                    <div className="p-4 bg-[#1E3A5F]/5 rounded-xl">
                      <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                        <Users size={14} />
                        认识场景
                      </div>
                      <div className="text-[#1E3A5F]">{existingContact.notes.meetingContext}</div>
                    </div>
                  )}
                  {existingContact.notes.conversation && (
                    <div className="p-4 bg-[#FF7F50]/5 rounded-xl">
                      <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                        <MessageCircle size={14} />
                        交流内容
                      </div>
                      <div className="text-[#1E3A5F]">{existingContact.notes.conversation}</div>
                    </div>
                  )}
                  {existingContact.notes.customNotes && (
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                        <FileText size={14} />
                        备注
                      </div>
                      <div className="text-[#1E3A5F]">{existingContact.notes.customNotes}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <AddContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAddContact}
        tags={tags}
        cardName={card.name}
      />
    </div>
  );
}
