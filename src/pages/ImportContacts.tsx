import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Import,
  Check,
  CheckCircle2,
  Users,
  Phone,
  Building2,
  Mail,
  Shield,
  ArrowLeft,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { phoneContactStorage, generateId, cardStorage, contactStorage } from '@/utils/storage';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';
import type { PhoneContact, BusinessCard } from '@/types';

export default function ImportContacts() {
  const navigate = useNavigate();
  const { user, contacts, addContact, init } = useAppStore();
  const [phoneContacts, setPhoneContacts] = useState<PhoneContact[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [hasPermission, setHasPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importComplete, setImportComplete] = useState(false);
  const [importStats, setImportStats] = useState({ success: 0, failed: 0 });

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const requestPermission = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const contactsFromStorage = phoneContactStorage.getAll();
    const cards = useAppStore.getState().cards;
    const existingContactCardIds = new Set(useAppStore.getState().contacts.map((c) => c.cardId));

    const enrichedContacts = contactsFromStorage.map((pc) => {
      const matchedCard = Object.values(cards).find(
        (card) =>
          (pc.phone && card.phone === pc.phone) ||
          (pc.email && card.email === pc.email) ||
          (pc.name === card.name && pc.company === card.company)
      );
      const isMatched = matchedCard ? existingContactCardIds.has(matchedCard.id) : false;
      return {
        ...pc,
        isMatched,
        matchedContactId: matchedCard?.id,
      };
    });
    setPhoneContacts(enrichedContacts);
    setHasPermission(true);
    setIsLoading(false);
  };

  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return phoneContacts;
    const query = searchQuery.toLowerCase();
    return phoneContacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(query) ||
        (contact.phone && contact.phone.includes(query)) ||
        (contact.company && contact.company.toLowerCase().includes(query))
    );
  }, [phoneContacts, searchQuery]);

  const matchedCount = useMemo(
    () => phoneContacts.filter((c) => c.isMatched).length,
    [phoneContacts]
  );

  const importableCount = useMemo(
    () => phoneContacts.filter((c) => !c.isMatched).length,
    [phoneContacts]
  );

  const selectableContacts = useMemo(
    () => filteredContacts.filter((c) => !c.isMatched),
    [filteredContacts]
  );

  const allSelectableSelected = useMemo(() => {
    return selectableContacts.length > 0 && selectableContacts.every((c) => selectedIds.has(c.id));
  }, [selectableContacts, selectedIds]);

  const toggleSelectAll = () => {
    if (allSelectableSelected) {
      setSelectedIds(new Set());
    } else {
      const newSelected = new Set(selectedIds);
      selectableContacts.forEach((c) => newSelected.add(c.id));
      setSelectedIds(newSelected);
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const importContacts = async () => {
    if (!user || selectedIds.size === 0) return;

    setIsImporting(true);
    setImportProgress(0);
    setImportStats({ success: 0, failed: 0 });

    const toImport = phoneContacts.filter((c) => selectedIds.has(c.id) && !c.isMatched);
    const total = toImport.length;
    let success = 0;
    let failed = 0;
    let duplicate = 0;

    for (let i = 0; i < toImport.length; i++) {
      const contact = toImport[i];
      try {
        const cards = useAppStore.getState().cards;
        const existingCard = Object.values(cards).find(
          (card) =>
            (contact.phone && card.phone === contact.phone) ||
            (contact.email && card.email === contact.email) ||
            (contact.name === card.name && contact.company === card.company)
        );

        if (existingCard) {
          const addResult = addContact(existingCard.id);
          if (!addResult) {
            duplicate++;
          } else {
            success++;
          }
        } else {
          const now = new Date().toISOString();

          const newCard: BusinessCard = {
            id: generateId(),
            userId: generateId(),
            name: contact.name,
            title: '',
            company: contact.company || '',
            phone: contact.phone,
            email: contact.email,
            address: '',
            website: '',
            socialAccounts: [],
            templateId: 'modern',
            colorScheme: {
              primary: '#6366f1',
              secondary: '#818cf8',
              background: '#ffffff',
              text: '#1e293b',
              accent: '#ff5722',
            },
            version: 1,
            createdAt: now,
            updatedAt: now,
          };

          cardStorage.save(newCard);

          const newContact = {
            id: generateId(),
            ownerId: user.id,
            cardId: newCard.id,
            cardVersion: 1,
            notes: { meetingContext: '', conversation: '', customNotes: '' },
            tags: [],
            importance: 'normal' as const,
            lastContactedAt: now,
            addedAt: now,
            updatedAt: now,
          };

          contactStorage.save(newContact);
          success++;
        }
      } catch (error) {
        console.error('Import error:', error);
        failed++;
      }

      setImportProgress(Math.round(((i + 1) / total) * 100));
      setImportStats({ success, failed });

      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    init();

    const updatedContacts = phoneContacts.map((c) => {
      if (selectedIds.has(c.id)) {
        return { ...c, isMatched: true };
      }
      return c;
    });
    setPhoneContacts(updatedContacts);
    phoneContactStorage.save(updatedContacts);

    setIsImporting(false);
    setImportComplete(true);
    setSelectedIds(new Set());
  };

  const resetImport = () => {
    setImportComplete(false);
    setImportProgress(0);
  };

  if (isLoading && !hasPermission) {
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

  if (!hasPermission) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 flex items-center justify-center p-4 md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-center">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Shield className="w-10 h-10 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">通讯录权限</h2>
            <p className="text-indigo-200">我们需要访问您的通讯录</p>
          </div>

          <div className="p-8">
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">智能匹配</h3>
                  <p className="text-sm text-gray-500">自动识别已在人脉库中的联系人</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-coral-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-coral-500" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">批量导入</h3>
                  <p className="text-sm text-gray-500">一键将通讯录联系人导入人脉库</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">隐私保护</h3>
                  <p className="text-sm text-gray-500">您的数据仅保存在本地，不会上传</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={requestPermission}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transition-all"
              >
                <Shield className="w-5 h-5" />
                允许访问通讯录
              </motion.button>

              <button
                onClick={() => navigate(-1)}
                className="w-full py-3.5 text-gray-500 hover:text-gray-700 font-medium transition-colors"
              >
                暂不允许
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 md:pt-16 pb-32 md:pb-8">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20 md:top-16">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-indigo-900 flex items-center gap-2">
                <Import className="text-indigo-600" />
                导入通讯录
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                共 {phoneContacts.length} 位联系人
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">已匹配</span>
              </div>
              <p className="text-2xl font-bold text-green-600">{matchedCount}</p>
              <p className="text-xs text-green-600/70">位已在人脉库中</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              className="bg-gradient-to-br from-coral-50 to-orange-50 border border-coral-100 rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-coral-500" />
                <span className="text-sm text-coral-600 font-medium">可导入</span>
              </div>
              <p className="text-2xl font-bold text-coral-500">{importableCount}</p>
              <p className="text-xs text-coral-500/70">位新联系人</p>
            </motion.div>
          </div>

          <div className="relative mb-4">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索姓名、电话、公司..."
              className="w-full pl-12 pr-10 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allSelectableSelected}
                onChange={toggleSelectAll}
                disabled={selectableContacts.length === 0 || isImporting}
                className="w-5 h-5 text-indigo-600 border-2 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2"
              />
              <span className="font-medium text-gray-700">
                {selectableContacts.length > 0
                  ? `全选 (${selectedIds.size}/${selectableContacts.length})`
                  : '没有可选择的联系人'}
              </span>
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
            />
          </div>
        ) : filteredContacts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-coral-100 rounded-full flex items-center justify-center mb-6">
              <Search className="w-10 h-10 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">没有找到匹配的联系人</h3>
            <p className="text-gray-500 text-center max-w-md">
              试试调整搜索关键词
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredContacts.map((contact, index) => (
                <motion.div
                  key={contact.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.03 }}
                  className={cn(
                    'bg-white rounded-2xl border-2 transition-all overflow-hidden',
                    contact.isMatched
                      ? 'border-green-100 bg-green-50/50'
                      : selectedIds.has(contact.id)
                      ? 'border-indigo-500 shadow-lg shadow-indigo-500/20'
                      : 'border-gray-100 hover:border-indigo-200 hover:shadow-md'
                  )}
                >
                  <div className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div
                          className={cn(
                            'w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg',
                            contact.isMatched
                              ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                              : 'bg-gradient-to-br from-indigo-500 to-indigo-600'
                          )}
                        >
                          {contact.name.charAt(0)}
                        </div>
                        {contact.isMatched && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-800 truncate">
                            {contact.name}
                          </h3>
                          {contact.isMatched && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                              已匹配
                            </span>
                          )}
                        </div>

                        <div className="mt-1.5 space-y-1">
                          {contact.phone && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Phone className="w-3.5 h-3.5" />
                              <span>{contact.phone}</span>
                            </div>
                          )}
                          {contact.company && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>{contact.company}</span>
                            </div>
                          )}
                          {contact.email && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Mail className="w-3.5 h-3.5" />
                              <span className="truncate">{contact.email}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        {!contact.isMatched && (
                          <label className="cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(contact.id)}
                              onChange={() => toggleSelect(contact.id)}
                              disabled={isImporting}
                              className="w-5 h-5 text-indigo-600 border-2 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {selectedIds.size > 0 && !importComplete && (
        <div className="fixed bottom-20 md:bottom-8 left-0 right-0 z-30 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">已选择</p>
                  <p className="text-lg font-bold text-indigo-600">
                    {selectedIds.size} 位联系人
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={importContacts}
                  disabled={isImporting}
                  className="px-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-coral-500/30 hover:shadow-coral-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      导入中 {importProgress}%
                    </>
                  ) : (
                    <>
                      <Import className="w-5 h-5" />
                      导入选中
                    </>
                  )}
                </motion.button>
              </div>

              {isImporting && (
                <div className="mt-4">
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${importProgress}%` }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-coral-500 rounded-full transition-all duration-300"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    成功 {importStats.success} / 失败 {importStats.failed}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {importComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">导入完成</h3>
              <p className="text-gray-500 mb-6">
                成功导入 <span className="text-green-600 font-bold">{importStats.success}</span> 位联系人
                {importStats.failed > 0 && (
                  <span>，失败 <span className="text-red-500 font-bold">{importStats.failed}</span> 位</span>
                )}
              </p>
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/contacts')}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-500/30"
                >
                  查看人脉库
                </motion.button>
                <button
                  onClick={resetImport}
                  className="w-full py-3 text-gray-500 hover:text-gray-700 font-medium transition-colors"
                >
                  继续导入
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
