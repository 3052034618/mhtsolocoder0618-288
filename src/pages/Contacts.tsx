import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  X,
  Users,
  Building2,
  Factory,
  Tag,
  Plus,
  ChevronDown,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import { ContactCard } from '@/components/ContactCard';
import { TagBadge } from '@/components/TagBadge';
import { useAppStore } from '@/store';
import { INDUSTRIES } from '@/utils/constants';
import type { Contact } from '@/types';
import { cn } from '@/lib/utils';

interface Filters {
  search: string;
  company: string;
  industry: string;
  tags: string[];
}

export default function Contacts() {
  const navigate = useNavigate();
  const { contacts, cards, tags, loading, init, filterContacts } = useAppStore();
  const [filters, setFilters] = useState<Filters>({
    search: '',
    company: '',
    industry: '',
    tags: [],
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      init();
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [init]);

  const uniqueCompanies = useMemo(() => {
    const companies = new Set<string>();
    contacts.forEach((contact) => {
      const card = cards[contact.cardId];
      if (card?.company) {
        companies.add(card.company);
      }
    });
    return Array.from(companies).sort();
  }, [contacts, cards]);

  const filteredContacts = useMemo(() => {
    return filterContacts({
      search: filters.search || undefined,
      company: filters.company || undefined,
      industry: filters.industry || undefined,
      tags: filters.tags.length > 0 ? filters.tags : undefined,
    });
  }, [filterContacts, filters]);

  const updateFilter = (key: keyof Filters, value: string | string[]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const toggleTag = (tagId: string) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((t) => t !== tagId)
        : [...prev.tags, tagId],
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      company: '',
      industry: '',
      tags: [],
    });
  };

  const hasActiveFilters = filters.search || filters.company || filters.industry || filters.tags.length > 0;

  const handleCardClick = (contact: Contact) => {
    navigate(`/contact/${contact.id}`);
  };

  const activeFilterCount = [
    filters.company ? 1 : 0,
    filters.industry ? 1 : 0,
    filters.tags.length,
  ].reduce((a, b) => a + b, 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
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

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"
          />
          <p className="text-indigo-600 font-medium">加载人脉数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50 md:pt-16 pb-20 md:pb-8">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20 md:top-16">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-indigo-900 flex items-center gap-2">
                <Users className="text-indigo-600" />
                人脉库
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                共 {filteredContacts.length} 位人脉
                {hasActiveFilters && (
                  <span className="text-coral-500 ml-2">
                    (已筛选，总计 {contacts.length} 位)
                  </span>
                )}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/scan')}
              className="px-5 py-2.5 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-coral-500/30 hover:shadow-coral-500/40 transition-all"
            >
              <UserPlus size={18} />
              <span className="hidden sm:inline">添加人脉</span>
              <Plus size={18} className="sm:hidden" />
            </motion.button>
          </div>

          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={20} />
            </div>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="搜索姓名、公司、职位..."
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
            />
            {filters.search && (
              <button
                onClick={() => updateFilter('search', '')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 mt-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all',
                showFilters || activeFilterCount > 0
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <Filter size={18} />
              <span>筛选</span>
              {activeFilterCount > 0 && (
                <span className="bg-coral-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                size={16}
                className={cn('transition-transform', showFilters && 'rotate-180')}
              />
            </motion.button>

            {hasActiveFilters && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={clearFilters}
                className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium flex items-center gap-1 transition-colors"
              >
                <X size={16} />
                清除筛选
              </motion.button>
            )}
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4 mt-4 border-t border-gray-100 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Building2 size={16} className="text-indigo-600" />
                      公司
                    </label>
                    <select
                      value={filters.company}
                      onChange={(e) => updateFilter('company', e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                    >
                      <option value="">全部公司</option>
                      {uniqueCompanies.map((company) => (
                        <option key={company} value={company}>
                          {company}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Factory size={16} className="text-indigo-600" />
                      行业
                    </label>
                    <select
                      value={filters.industry}
                      onChange={(e) => updateFilter('industry', e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                    >
                      <option value="">全部行业</option>
                      {INDUSTRIES.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Tag size={16} className="text-indigo-600" />
                      标签
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => {
                        const isSelected = filters.tags.includes(tag.id);
                        return (
                          <motion.button
                            key={tag.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => toggleTag(tag.id)}
                            className={cn(
                              'px-3 py-1.5 rounded-full text-sm font-medium transition-all',
                              isSelected && 'ring-2 ring-offset-1',
                              !isSelected && 'hover:opacity-80'
                            )}
                            style={{
                              backgroundColor: isSelected ? tag.color : `${tag.color}15`,
                              color: isSelected ? '#fff' : tag.color,
                              ...(isSelected && { boxShadow: `0 0 0 2px ${tag.color}` }),
                            }}
                          >
                            {tag.name}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {filters.tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100"
            >
              <span className="text-sm text-gray-500 flex items-center gap-1">
                <Tag size={14} />
                已选标签：
              </span>
              {filters.tags.map((tagId) => {
                const tag = tags.find((t) => t.id === tagId);
                if (!tag) return null;
                return (
                  <TagBadge
                    key={tagId}
                    tag={tag}
                    size="sm"
                    onRemove={() => toggleTag(tagId)}
                  />
                );
              })}
            </motion.div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {filteredContacts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-coral-100 rounded-full flex items-center justify-center mb-6">
              {hasActiveFilters ? (
                <Filter size={40} className="text-indigo-400" />
              ) : (
                <Users size={40} className="text-indigo-400" />
              )}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              {hasActiveFilters ? '没有找到匹配的人脉' : '还没有添加人脉'}
            </h3>
            <p className="text-gray-500 text-center max-w-md mb-6">
              {hasActiveFilters
                ? '试试调整筛选条件或搜索关键词'
                : '通过扫一扫功能添加您的第一位人脉，开启高效人脉管理'}
            </p>
            {!hasActiveFilters && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/scan')}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transition-all"
              >
                <Sparkles size={18} />
                去添加人脉
              </motion.button>
            )}
            {hasActiveFilters && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={clearFilters}
                className="px-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-coral-500/30 hover:shadow-coral-500/40 transition-all"
              >
                <X size={18} />
                清除所有筛选
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredContacts.map((contact) => (
              <motion.div key={contact.id} variants={itemVariants}>
                <ContactCard
                  contact={contact}
                  onClick={() => handleCardClick(contact)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      {filteredContacts.length > 0 && (
        <div className="fixed bottom-20 md:bottom-8 right-6 z-30">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/scan')}
            className="w-14 h-14 bg-gradient-to-br from-coral-500 to-coral-600 rounded-full shadow-xl shadow-coral-500/40 flex items-center justify-center text-white hover:shadow-coral-500/50 transition-all"
          >
            <Plus size={28} />
          </motion.button>
        </div>
      )}
    </div>
  );
}
