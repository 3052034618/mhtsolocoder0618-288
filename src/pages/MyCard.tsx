import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Edit3, Scan, Share2, Clock, Hash, Plus, Sparkles } from 'lucide-react';
import { BusinessCard } from '@/components/BusinessCard';
import { QRCodeDisplay } from '@/components/QRCodeDisplay';
import { useAppStore } from '@/store';

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MyCard() {
  const navigate = useNavigate();
  const { myCard, generateCardShareUrl } = useAppStore();

  const handleShare = async () => {
    if (!myCard) return;
    const shareUrl = generateCardShareUrl(myCard.id);
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${myCard.name}的数字名片`,
          text: `${myCard.name} - ${myCard.title} @ ${myCard.company}`,
          url: shareUrl,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      alert('名片链接已复制到剪贴板');
    }
  };

  if (!myCard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1E3A5F] via-[#2D5A8A] to-[#1E3A5F] flex items-center justify-center p-4 md:pt-20 md:pb-8">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 bg-[#FF7F50] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-[#1E3A5F] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#FF7F50] rounded-full mix-blend-multiply filter blur-3xl opacity-10" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-md w-full"
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/30">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1E3A5F] to-[#2D5A8A] flex items-center justify-center shadow-lg">
                <Sparkles size={36} className="text-[#FF7F50]" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1E3A5F] mb-3">
              还没有创建名片
            </h2>
            <p className="text-gray-500 text-center mb-8">
              创建您的专属数字名片，轻松分享联系方式，让商务社交更高效
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-4 p-4 bg-[#1E3A5F]/5 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-[#1E3A5F]/10 flex items-center justify-center">
                  <Edit3 size={20} className="text-[#1E3A5F]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#1E3A5F]">个性化定制</h3>
                  <p className="text-sm text-gray-500">自定义设计风格和配色方案</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-[#FF7F50]/5 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-[#FF7F50]/10 flex items-center justify-center">
                  <Share2 size={20} className="text-[#FF7F50]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#1E3A5F]">一键分享</h3>
                  <p className="text-sm text-gray-500">二维码、链接、社交媒体多渠道分享</p>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/card/create')}
              className="w-full py-4 bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] hover:from-[#2D5A8A] hover:to-[#1E3A5F] text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#1E3A5F]/30 transition-all duration-300"
            >
              <Plus size={20} />
              创建我的名片
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  const shareUrl = generateCardShareUrl(myCard.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A5F] via-[#2D5A8A] to-[#1E3A5F] md:pt-20 md:pb-8 py-24">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#FF7F50] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-[#1E3A5F] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-[#FF7F50] rounded-full mix-blend-multiply filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            我的数字名片
          </h1>
          <p className="text-white/60">
            展示您的专业形象，轻松分享联系方式
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full lg:w-auto flex flex-col items-center"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
              <div className="mb-8">
                <BusinessCard card={myCard} size="large" flippable={true} />
              </div>

              <div className="flex flex-wrap gap-3 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(`/card/edit/${myCard.id}`)}
                  className="flex items-center gap-2 px-6 py-3 bg-white text-[#1E3A5F] rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Edit3 size={18} />
                  编辑名片
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/scan')}
                  className="flex items-center gap-2 px-6 py-3 bg-[#FF7F50] hover:bg-[#FF6B3D] text-white rounded-xl font-semibold shadow-lg shadow-[#FF7F50]/30 hover:shadow-[#FF7F50]/50 transition-all duration-300"
                >
                  <Scan size={18} />
                  扫一扫
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleShare}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#1E3A5F] to-[#2D5A8A] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 border border-white/20"
                >
                  <Share2 size={18} />
                  分享名片
                </motion.button>
              </div>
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
                    <span className="text-white font-medium">v{myCard.version}</span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/60 flex items-center gap-2">
                      <Clock size={14} />
                      最后更新
                    </span>
                    <span className="text-white font-medium">
                      {formatDate(myCard.updatedAt)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full lg:w-auto flex flex-col items-center"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
              <h3 className="text-white font-semibold mb-6 text-center text-lg">
                扫码查看我的名片
              </h3>
              <QRCodeDisplay
                value={shareUrl}
                size={200}
                showLogo={true}
                title={`${myCard.name}的数字名片`}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-6 w-full max-w-[280px]"
            >
              <div className="bg-gradient-to-r from-[#FF7F50]/20 to-[#FF7F50]/10 backdrop-blur-xl rounded-2xl p-5 border border-[#FF7F50]/30">
                <h4 className="text-[#FF7F50] font-semibold mb-2 flex items-center gap-2">
                  <Sparkles size={16} />
                  分享小贴士
                </h4>
                <p className="text-white/70 text-sm">
                  对方扫描二维码即可查看您的名片并添加到通讯录，也可以直接分享链接到微信、LinkedIn等平台。
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
