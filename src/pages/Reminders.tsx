import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Phone,
  Mail,
  CheckCircle,
  User,
  Building2,
  Briefcase,
  Clock,
  Calendar,
  AlertTriangle,
  Settings,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '@/store';
import type { Contact, BusinessCard } from '@/types';
import { cn } from '@/lib/utils';

const DAYS_OPTIONS = [7, 15, 30, 60];

function calculateDaysSince(lastContactedAt?: string, addedAt?: string): number {
  const lastContact = lastContactedAt ? new Date(lastContactedAt) : new Date(addedAt || Date.now());
  const now = new Date();
  return Math.floor((now.getTime() - lastContact.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateString?: string): string {
  if (!dateString) return '未记录';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

interface ReminderCardProps {
  contact: Contact;
  card: BusinessCard | undefined;
  daysSince: number;
  onMarkContacted: (id: string) => void;
  onViewDetail: (id: string) => void;
}

function ReminderCard({ contact, card, daysSince, onMarkContacted, onViewDetail }: ReminderCardProps) {
  const isImportant = contact.importance === 'high';
  const isUrgent = daysSince >= 60;

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (card?.phone) {
      window.location.href = `tel:${card.phone}`;
    }
  };

  const handleEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (card?.email) {
      window.location.href = `mailto:${card.email}`;
    }
  };

  const handleMarkContacted = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkContacted(contact.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'relative bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer group',
        'border-2 transition-all duration-300',
        isImportant
          ? 'border-coral-400 hover:border-coral-500 hover:shadow-coral-200/50 hover:shadow-xl'
          : 'border-transparent hover:border-indigo-200 hover:shadow-xl'
      )}
      onClick={() => onViewDetail(contact.id)}
    >
      {isImportant && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-coral-500/5 to-transparent" />
          <motion.div
            animate={{
              scale: [1, 1.02, 1],
              opacity: [0.3, 0.1, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-coral-400/10 rounded-2xl"
          />
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="relative flex-shrink-0">
            <div
              className={cn(
                'w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg',
                isImportant
                  ? 'bg-gradient-to-br from-coral-500 to-coral-600'
                  : 'bg-gradient-to-br from-indigo-500 to-indigo-600'
              )}
            >
              {card?.name?.charAt(0) || <User size={24} />}
            </div>
            {isImportant && (
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.6, 0, 0.6],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute inset-0 rounded-2xl border-2 border-coral-400"
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-gray-900 truncate">
                    {card?.name || '未知姓名'}
                  </h3>
                  {isImportant && (
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-coral-500 to-coral-600 text-white text-xs font-bold rounded-full shadow-md"
                    >
                      <AlertTriangle size={10} />
                      重要
                    </motion.span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-gray-500 mt-1">
                  <Building2 size={14} />
                  <span className="text-sm truncate">{card?.company || '-'}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500 mt-0.5">
                  <Briefcase size={14} />
                  <span className="text-sm truncate">{card?.title || '-'}</span>
                </div>
              </div>
              <ChevronRight
                size={20}
                className="text-gray-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium text-sm',
                  isUrgent
                    ? 'bg-coral-100 text-coral-700'
                    : daysSince >= 30
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-indigo-100 text-indigo-700'
                )}
              >
                <Clock size={14} />
                <span>
                  未联系 <span className="font-bold">{daysSince}</span> 天
                </span>
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Calendar size={14} />
                <span>上次：{formatDate(contact.lastContactedAt || contact.addedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCall}
            disabled={!card?.phone}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all',
              card?.phone
                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-md hover:shadow-lg hover:shadow-indigo-200/50'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            )}
          >
            <Phone size={16} />
            拨打电话
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleEmail}
            disabled={!card?.email}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all',
              card?.email
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md hover:shadow-lg hover:shadow-purple-200/50'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            )}
          >
            <Mail size={16} />
            发送邮件
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleMarkContacted}
            className="flex-shrink-0 p-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl shadow-md hover:shadow-lg hover:shadow-green-200/50 transition-all"
            title="标记已联系"
          >
            <CheckCircle size={20} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function Reminders() {
  const navigate = useNavigate();
  const {
    cards,
    reminderSettings,
    loading,
    init,
    updateReminderSettings,
    markContacted,
    getContactsNeedingFollowUp,
  } = useAppStore();

  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState({
    daysThreshold: 30,
    onlyImportant: false,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      init();
      setLocalSettings({
        daysThreshold: reminderSettings.daysThreshold,
        onlyImportant: reminderSettings.onlyImportant,
      });
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [init, reminderSettings.daysThreshold, reminderSettings.onlyImportant]);

  useEffect(() => {
    updateReminderSettings(localSettings);
  }, [localSettings, updateReminderSettings]);

  const reminders = useMemo(() => {
    return getContactsNeedingFollowUp()
      .map((contact) => {
        const card = cards[contact.cardId];
        const daysSince = calculateDaysSince(contact.lastContactedAt, contact.addedAt);
        return { contact, card, daysSince };
      })
      .sort((a, b) => {
        if (a.contact.importance !== b.contact.importance) {
          return a.contact.importance === 'high' ? -1 : 1;
        }
        return b.daysSince - a.daysSince;
      });
  }, [getContactsNeedingFollowUp, cards]);

  const importantCount = useMemo(
    () => reminders.filter((r) => r.contact.importance === 'high').length,
    [reminders]
  );

  const urgentCount = useMemo(
    () => reminders.filter((r) => r.daysSince >= 60).length,
    [reminders]
  );

  const handleMarkContacted = (contactId: string) => {
    markContacted(contactId);
  };

  const handleViewDetail = (contactId: string) => {
    navigate(`/contact/${contactId}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"
          />
          <p className="text-indigo-600 font-medium">加载提醒中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 md:pt-16 pb-20 md:pb-8">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20 md:top-16">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-indigo-900 flex items-center gap-2">
                <Bell className="text-indigo-600" />
                人脉提醒
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                及时维护重要人脉关系，不让关系淡化
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                'px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all',
                showSettings
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <Settings size={18} />
              <span className="hidden sm:inline">设置</span>
            </motion.button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-4 text-white shadow-lg shadow-indigo-200/50"
            >
              <div className="text-3xl font-bold">{reminders.length}</div>
              <div className="text-sm text-indigo-100 mt-1">待联系</div>
            </motion.div>
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-gradient-to-br from-coral-500 to-coral-600 rounded-2xl p-4 text-white shadow-lg shadow-coral-200/50"
            >
              <div className="text-3xl font-bold">{importantCount}</div>
              <div className="text-sm text-coral-100 mt-1">重要人脉</div>
            </motion.div>
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-white shadow-lg shadow-orange-200/50"
            >
              <div className="text-3xl font-bold">{urgentCount}</div>
              <div className="text-sm text-orange-100 mt-1">超60天</div>
            </motion.div>
          </div>

          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-gray-100">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        提醒周期
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {DAYS_OPTIONS.map((days) => (
                          <motion.button
                            key={days}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              setLocalSettings((prev) => ({
                                ...prev,
                                daysThreshold: days,
                              }))
                            }
                            className={cn(
                              'py-2.5 rounded-xl font-medium text-sm transition-all',
                              localSettings.daysThreshold === days
                                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            )}
                          >
                            {days}天
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-2">
                      <div>
                        <div className="text-sm font-medium text-gray-700">
                          只提醒重要人脉
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          仅显示标记为"重要"的人脉提醒
                        </div>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setLocalSettings((prev) => ({
                            ...prev,
                            onlyImportant: !prev.onlyImportant,
                          }))
                        }
                        className={cn(
                          'relative w-12 h-7 rounded-full transition-colors duration-300',
                          localSettings.onlyImportant
                            ? 'bg-gradient-to-r from-indigo-500 to-indigo-600'
                            : 'bg-gray-300'
                        )}
                      >
                        <motion.div
                          animate={{
                            x: localSettings.onlyImportant ? 22 : 2,
                          }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                        />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {reminders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <div className="w-28 h-28 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mb-6">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <CheckCircle size={56} className="text-green-500" />
              </motion.div>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">太棒了！</h3>
            <p className="text-gray-500 text-center max-w-md mb-6">
              您的人脉关系维护得很好，当前没有需要联系的提醒
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/contacts')}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transition-all"
            >
              <Sparkles size={18} />
              查看人脉库
            </motion.button>
          </motion.div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                共 {reminders.length} 位人脉需要联系
                {localSettings.onlyImportant && '（仅显示重要人脉）'}
              </p>
            </div>
            <AnimatePresence mode="popLayout">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-4"
              >
                {reminders.map(({ contact, card, daysSince }) => (
                  <ReminderCard
                    key={contact.id}
                    contact={contact}
                    card={card}
                    daysSince={daysSince}
                    onMarkContacted={handleMarkContacted}
                    onViewDetail={handleViewDetail}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </main>
    </div>
  );
}
