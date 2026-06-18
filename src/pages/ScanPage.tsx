import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Scan,
  Flashlight,
  FlashlightOff,
  Image,
  Clipboard,
  ArrowLeft,
  X,
  Check,
  Loader2,
  History,
  User,
  Building2,
  Link as LinkIcon,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';
import type { BusinessCard } from '@/types';

interface ScanHistoryItem {
  cardId: string;
  card: BusinessCard;
  scannedAt: string;
}

export default function ScanPage() {
  const navigate = useNavigate();
  const { cards, contacts, addContact, parseCardIdFromUrl, getCardWithVersionCheck } = useAppStore();
  const [flashOn, setFlashOn] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [isScanning, setIsScanning] = useState(true);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [scannedCard, setScannedCard] = useState<BusinessCard | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('scan_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        const historyWithCards = parsed
          .map((item: { cardId: string; scannedAt: string }) => {
            const card = cards[item.cardId] || getCardWithVersionCheck(item.cardId);
            return card ? { ...item, card } : null;
          })
          .filter(Boolean) as ScanHistoryItem[];
        setScanHistory(historyWithCards);
      } catch (e) {
        console.error('Failed to parse scan history:', e);
      }
    }
  }, [cards, getCardWithVersionCheck]);

  useEffect(() => {
    if (isScanning && !scanSuccess) {
      const timer = setTimeout(() => {
        const mockCardIds = ['card-2', 'card-3', 'card-4', 'card-5'];
        const randomCardId = mockCardIds[Math.floor(Math.random() * mockCardIds.length)];
        const card = cards[randomCardId] || getCardWithVersionCheck(randomCardId);
        if (card) {
          handleScanSuccess(card);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isScanning, scanSuccess, cards, getCardWithVersionCheck]);

  const handleScanSuccess = (card: BusinessCard) => {
    setIsScanning(false);
    setScanSuccess(true);
    setScannedCard(card);
  };

  const saveToHistory = (card: BusinessCard) => {
    const newHistoryItem: ScanHistoryItem = {
      cardId: card.id,
      card,
      scannedAt: new Date().toISOString(),
    };

    const filteredHistory = scanHistory.filter((h) => h.cardId !== card.id);
    const updatedHistory = [newHistoryItem, ...filteredHistory].slice(0, 10);
    setScanHistory(updatedHistory);

    localStorage.setItem(
      'scan_history',
      JSON.stringify(
        updatedHistory.map((h) => ({ cardId: h.cardId, scannedAt: h.scannedAt }))
      )
    );
  };

  const handleAddContact = () => {
    if (!scannedCard) return;

    setIsProcessing(true);
    setTimeout(() => {
      const success = addContact(scannedCard.id);
      if (success) {
        saveToHistory(scannedCard);
        setIsProcessing(false);
        navigate(`/card/view/${scannedCard.id}`);
      } else {
        setIsProcessing(false);
        setDuplicateWarning(true);
      }
    }, 800);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setManualInput(text);
      setError(null);
    } catch {
      setError('无法访问剪贴板，请手动粘贴');
    }
  };

  const handleManualSubmit = () => {
    if (!manualInput.trim()) {
      setError('请输入名片ID或链接');
      return;
    }

    let cardId = manualInput.trim();
    if (cardId.startsWith('http')) {
      const parsedId = parseCardIdFromUrl(cardId);
      if (!parsedId) {
        setError('无法识别链接，请检查链接格式');
        return;
      }
      cardId = parsedId;
    }

    const card = cards[cardId] || getCardWithVersionCheck(cardId);
    if (!card) {
      setError('未找到该名片，请检查ID是否正确');
      return;
    }

    setError(null);
    handleScanSuccess(card);
  };

  const handleAlbumImport = () => {
    setIsScanning(false);
    setTimeout(() => {
      const mockCardIds = ['card-6', 'card-7', 'card-8'];
      const randomCardId = mockCardIds[Math.floor(Math.random() * mockCardIds.length)];
      const card = cards[randomCardId] || getCardWithVersionCheck(randomCardId);
      if (card) {
        handleScanSuccess(card);
      }
    }, 1500);
  };

  const resetScan = () => {
    setIsScanning(true);
    setScanSuccess(false);
    setScannedCard(null);
    setShowManualInput(false);
    setManualInput('');
    setError(null);
    setDuplicateWarning(false);
  };

  const formatScanTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="min-h-screen bg-black md:pt-16">
      <header className="absolute top-0 left-0 right-0 z-30 p-4 md:top-16">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-black/30 backdrop-blur-sm rounded-xl text-white hover:bg-black/50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-white font-semibold text-lg">扫一扫</h1>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 bg-black/30 backdrop-blur-sm rounded-xl text-white hover:bg-black/50 transition-colors relative"
          >
            <History className="w-5 h-5" />
            {scanHistory.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-coral-500 text-white text-xs rounded-full flex items-center justify-center">
                {scanHistory.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="relative h-screen">
        {!showManualInput && !scanSuccess && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div
                className={cn(
                  'w-72 h-72 relative overflow-hidden rounded-3xl',
                  flashOn && 'bg-white/10'
                )}
                style={{
                  background: flashOn
                    ? 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-64 h-64">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500 rounded-tl-xl" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-coral-500 rounded-tr-xl" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-coral-500 rounded-bl-xl" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500 rounded-br-xl" />

                    <motion.div
                      initial={{ y: 0 }}
                      animate={{ y: '100%' }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent"
                      style={{
                        boxShadow: '0 0 20px rgba(99, 102, 241, 0.5), 0 0 40px rgba(99, 102, 241, 0.3)',
                      }}
                    />

                    <div className="absolute inset-8 border border-white/10 rounded-2xl" />
                  </div>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
              </div>

              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <p className="text-white/70 text-sm flex items-center gap-2">
                  <Scan className="w-4 h-4" />
                  将名片二维码放入框内
                </p>
              </div>
            </div>
          </div>
        )}

        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              className="absolute inset-0 bg-gray-900 z-40 overflow-y-auto"
            >
              <div className="max-w-2xl mx-auto px-4 pt-20 pb-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <History className="text-indigo-400" />
                    扫描历史
                  </h2>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-2 bg-white/10 rounded-xl text-white hover:bg-white/20 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {scanHistory.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <History className="w-10 h-10 text-white/40" />
                    </div>
                    <p className="text-white/60">暂无扫描历史</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scanHistory.map((item) => (
                      <motion.div
                        key={item.cardId}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setShowHistory(false);
                          handleScanSuccess(item.card);
                        }}
                        className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:bg-white/15 transition-colors"
                      >
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
                          {item.card.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-medium truncate">
                            {item.card.name}
                          </h3>
                          <div className="flex items-center gap-3 mt-1 text-white/60 text-sm">
                            {item.card.title && (
                              <span className="truncate">{item.card.title}</span>
                            )}
                            {item.card.company && (
                              <span className="flex items-center gap-1 truncate">
                                <Building2 className="w-3 h-3 flex-shrink-0" />
                                {item.card.company}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-white/40 text-xs whitespace-nowrap">
                          {formatScanTime(item.scannedAt)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showManualInput && !scanSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute inset-0 bg-gray-900 z-40 flex items-center justify-center p-4"
            >
              <div className="max-w-md w-full">
                <div className="bg-white rounded-3xl p-8">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <LinkIcon className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">手动输入</h2>
                    <p className="text-gray-500 mt-1">输入名片ID或分享链接</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="relative">
                        <input
                          type="text"
                          value={manualInput}
                          onChange={(e) => {
                            setManualInput(e.target.value);
                            setError(null);
                          }}
                          placeholder="名片ID 或 https://..."
                          className="w-full px-4 py-4 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all text-center text-lg"
                        />
                        <button
                          onClick={handlePaste}
                          className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-indigo-100 text-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors flex items-center gap-1"
                        >
                          <Clipboard className="w-4 h-4" />
                          粘贴
                        </button>
                      </div>
                      {error && (
                        <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleManualSubmit}
                        className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30"
                      >
                        <Sparkles className="w-5 h-5" />
                        识别名片
                      </motion.button>

                      <button
                        onClick={() => {
                          setShowManualInput(false);
                          setError(null);
                          setManualInput('');
                        }}
                        className="w-full py-3 text-gray-500 hover:text-gray-700 font-medium transition-colors"
                      >
                        返回扫码
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {scanSuccess && scannedCard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="max-w-md w-full"
              >
                <div className="bg-white rounded-3xl overflow-hidden shadow-2xl">
                  {(() => {
                    const alreadyInContacts = contacts.some((c) => c.cardId === scannedCard.id);
                    return (
                      <div className={`p-6 text-center ${alreadyInContacts ? 'bg-gradient-to-br from-amber-400 to-orange-500' : 'bg-gradient-to-br from-green-400 to-emerald-500'}`}>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', delay: 0.2 }}
                          className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4"
                        >
                          {alreadyInContacts ? (
                            <AlertCircle className="w-10 h-10 text-white" />
                          ) : (
                            <Check className="w-10 h-10 text-white" />
                          )}
                        </motion.div>
                        <h2 className="text-2xl font-bold text-white">
                          {alreadyInContacts ? '已在人脉库中' : '扫描成功'}
                        </h2>
                        <p className="text-white/80 mt-1">
                          {alreadyInContacts ? '该联系人已添加过' : '已识别名片信息'}
                        </p>
                      </div>
                    );
                  })()}

                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
                        {scannedCard.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">
                          {scannedCard.name}
                        </h3>
                        <p className="text-gray-500">{scannedCard.title}</p>
                        <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {scannedCard.company}
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-4 mb-6 space-y-2">
                      {scannedCard.phone && (
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-gray-400 w-16">电话</span>
                          <span className="text-gray-700">{scannedCard.phone}</span>
                        </div>
                      )}
                      {scannedCard.email && (
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-gray-400 w-16">邮箱</span>
                          <span className="text-gray-700 truncate">
                            {scannedCard.email}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      {duplicateWarning && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3"
                        >
                          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <AlertCircle className="w-4 h-4 text-amber-600" />
                          </div>
                          <div>
                            <p className="text-amber-800 font-medium text-sm">已在人脉库中</p>
                            <p className="text-amber-600 text-xs mt-1">该联系人已在您的人脉库中，无需重复添加</p>
                            <button
                              onClick={() => navigate(`/card/view/${scannedCard!.id}`)}
                              className="mt-2 text-xs text-amber-700 underline hover:text-amber-900 transition-colors"
                            >
                              查看人脉详情 →
                            </button>
                          </div>
                        </motion.div>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAddContact}
                        disabled={isProcessing || duplicateWarning}
                        className="w-full py-4 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg shadow-coral-500/30 disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            添加中...
                          </>
                        ) : (
                          <>
                            <User className="w-5 h-5" />
                            添加到人脉库
                          </>
                        )}
                      </motion.button>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => navigate(`/card/view/${scannedCard.id}`)}
                          className="py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                        >
                          查看详情
                        </button>
                        <button
                          onClick={resetScan}
                          className="py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                        >
                          继续扫描
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showManualInput && !scanSuccess && !showHistory && (
          <div className="absolute bottom-0 left-0 right-0 p-6 pb-20 md:pb-8">
            <div className="max-w-md mx-auto">
              <div className="flex items-center justify-center gap-4 mb-6">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setFlashOn(!flashOn)}
                  className={cn(
                    'w-14 h-14 rounded-full flex items-center justify-center transition-all',
                    flashOn
                      ? 'bg-yellow-400 text-white shadow-lg shadow-yellow-400/50'
                      : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
                  )}
                >
                  {flashOn ? <Flashlight className="w-6 h-6" /> : <FlashlightOff className="w-6 h-6" />}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleAlbumImport}
                  className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all"
                >
                  <Image className="w-6 h-6" />
                </motion.button>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowManualInput(true)}
                className="w-full py-4 bg-white/10 backdrop-blur-sm text-white rounded-2xl font-medium flex items-center justify-center gap-2 hover:bg-white/20 transition-all border border-white/20"
              >
                <LinkIcon className="w-5 h-5" />
                手动输入名片ID/链接
              </motion.button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
