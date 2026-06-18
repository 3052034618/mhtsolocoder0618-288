import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import {
  User,
  Briefcase,
  Building2,
  Factory,
  Phone,
  Mail,
  MapPin,
  Globe,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Check,
  Palette,
  Layout,
  ArrowLeft,
  MessageCircle,
  Github,
  Twitter,
  AtSign,
} from 'lucide-react';
import { BusinessCard } from '@/components/BusinessCard';
import { useAppStore } from '@/store';
import { COLOR_SCHEMES, CARD_TEMPLATES, INDUSTRIES, SOCIAL_PLATFORMS } from '@/utils/constants';
import type { SocialAccount, BusinessCard as BusinessCardType, ColorScheme } from '@/types';

const steps = [
  { id: 1, title: '基本信息', icon: User },
  { id: 2, title: '联系方式', icon: Phone },
  { id: 3, title: '社交账号', icon: MessageCircle },
  { id: 4, title: '模板选择', icon: Layout },
];

const socialIcons: Record<string, typeof MessageCircle> = {
  wechat: MessageCircle,
  linkedin: Briefcase,
  github: Github,
  twitter: Twitter,
  weibo: AtSign,
};

interface FormData {
  name: string;
  title: string;
  company: string;
  industry: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  socialAccounts: SocialAccount[];
  templateId: string;
  colorScheme: ColorScheme;
}

const initialFormData: FormData = {
  name: '',
  title: '',
  company: '',
  industry: '',
  phone: '',
  email: '',
  address: '',
  website: '',
  socialAccounts: [],
  templateId: 'classic',
  colorScheme: COLOR_SCHEMES[0],
};

export default function CardCreate() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const { myCard, createCard, updateCard, user } = useAppStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditMode && myCard) {
      setFormData({
        name: myCard.name,
        title: myCard.title,
        company: myCard.company,
        industry: myCard.industry || '',
        phone: myCard.phone || '',
        email: myCard.email || '',
        address: myCard.address || '',
        website: myCard.website || '',
        socialAccounts: myCard.socialAccounts,
        templateId: myCard.templateId,
        colorScheme: myCard.colorScheme,
      });
    }
  }, [isEditMode, myCard]);

  const updateFormField = (field: keyof FormData, value: string | SocialAccount[] | ColorScheme) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const addSocialAccount = () => {
    const newAccount: SocialAccount = {
      platform: 'wechat',
      username: '',
    };
    updateFormField('socialAccounts', [...formData.socialAccounts, newAccount]);
  };

  const removeSocialAccount = (index: number) => {
    const newAccounts = formData.socialAccounts.filter((_, i) => i !== index);
    updateFormField('socialAccounts', newAccounts);
  };

  const updateSocialAccount = (index: number, field: keyof SocialAccount, value: string) => {
    const newAccounts = [...formData.socialAccounts];
    newAccounts[index] = { ...newAccounts[index], [field]: value };
    updateFormField('socialAccounts', newAccounts);
  };

  const validateCurrentStep = () => {
    const newErrors: Record<string, string> = {};
    
    switch (currentStep) {
      case 1:
        if (!formData.name.trim()) newErrors.name = '请输入姓名';
        if (!formData.title.trim()) newErrors.title = '请输入职位';
        if (!formData.company.trim()) newErrors.company = '请输入公司名称';
        break;
      case 2:
        if (!formData.phone.trim()) newErrors.phone = '请输入电话号码';
        if (!formData.email.trim()) newErrors.email = '请输入邮箱地址';
        break;
      case 3:
        break;
      case 4:
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (currentStep < 4) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = () => {
    if (!validateCurrentStep()) return;

    const cardData = {
      name: formData.name,
      title: formData.title,
      company: formData.company,
      industry: formData.industry || undefined,
      phone: formData.phone || undefined,
      email: formData.email || undefined,
      address: formData.address || undefined,
      website: formData.website || undefined,
      socialAccounts: formData.socialAccounts.filter((acc) => acc.username.trim()),
      templateId: formData.templateId,
      colorScheme: formData.colorScheme,
    };

    if (isEditMode && myCard) {
      updateCard(cardData);
    } else {
      createCard(cardData);
    }

    navigate('/card/mine');
  };

  const previewCard: BusinessCardType = {
    id: 'preview',
    userId: user?.id || '',
    name: formData.name || '您的姓名',
    title: formData.title || '您的职位',
    company: formData.company || '公司名称',
    industry: formData.industry || undefined,
    phone: formData.phone || undefined,
    email: formData.email || undefined,
    address: formData.address || undefined,
    website: formData.website || undefined,
    socialAccounts: formData.socialAccounts.filter((acc) => acc.username.trim()),
    templateId: formData.templateId,
    colorScheme: formData.colorScheme,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center flex-1">
          <motion.div
            className="flex items-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                step.id < currentStep
                  ? 'bg-coral-500 text-white'
                  : step.id === currentStep
                  ? 'bg-indigo-900 text-white ring-4 ring-indigo-100'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {step.id < currentStep ? (
                <Check size={20} />
              ) : (
                <step.icon size={20} />
              )}
            </div>
            <span
              className={`ml-3 text-sm font-medium hidden sm:block ${
                step.id <= currentStep ? 'text-indigo-900' : 'text-gray-400'
              }`}
            >
              {step.title}
            </span>
          </motion.div>
          {index < steps.length - 1 && (
            <div className="flex-1 mx-2">
              <div
                className={`h-1 rounded-full transition-all duration-500 ${
                  step.id < currentStep ? 'bg-coral-500' : 'bg-gray-200'
                }`}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-indigo-900 mb-2">基本信息</h2>
        <p className="text-gray-500">填写您的个人基本信息，这些将显示在名片正面</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <User size={16} className="inline mr-2 text-indigo-900" />
            姓名 <span className="text-coral-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => updateFormField('name', e.target.value)}
            placeholder="请输入您的姓名"
            className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none ${
              errors.name
                ? 'border-coral-500 focus:border-coral-500'
                : 'border-gray-200 focus:border-indigo-900'
            }`}
          />
          {errors.name && <p className="mt-1 text-sm text-coral-500">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Briefcase size={16} className="inline mr-2 text-indigo-900" />
            职位 <span className="text-coral-500">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="请输入您的职位"
            className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none ${
              errors.title
                ? 'border-coral-500 focus:border-coral-500'
                : 'border-gray-200 focus:border-indigo-900'
            }`}
          />
          {errors.title && <p className="mt-1 text-sm text-coral-500">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Building2 size={16} className="inline mr-2 text-indigo-900" />
            公司 <span className="text-coral-500">*</span>
          </label>
          <input
            type="text"
            value={formData.company}
            onChange={(e) => updateFormField('company', e.target.value)}
            placeholder="请输入公司名称"
            className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none ${
              errors.company
                ? 'border-coral-500 focus:border-coral-500'
                : 'border-gray-200 focus:border-indigo-900'
            }`}
          />
          {errors.company && <p className="mt-1 text-sm text-coral-500">{errors.company}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Factory size={16} className="inline mr-2 text-indigo-900" />
            行业
          </label>
          <select
            value={formData.industry}
            onChange={(e) => updateFormField('industry', e.target.value)}
            className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-900 transition-all duration-200 focus:outline-none bg-white"
          >
            <option value="">请选择行业</option>
            {INDUSTRIES.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-indigo-900 mb-2">联系方式</h2>
        <p className="text-gray-500">填写您的联系方式，这些将显示在名片背面</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Phone size={16} className="inline mr-2 text-indigo-900" />
            电话 <span className="text-coral-500">*</span>
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => updateFormField('phone', e.target.value)}
            placeholder="请输入电话号码"
            className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none ${
              errors.phone
                ? 'border-coral-500 focus:border-coral-500'
                : 'border-gray-200 focus:border-indigo-900'
            }`}
          />
          {errors.phone && <p className="mt-1 text-sm text-coral-500">{errors.phone}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Mail size={16} className="inline mr-2 text-indigo-900" />
            邮箱 <span className="text-coral-500">*</span>
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => updateFormField('email', e.target.value)}
            placeholder="请输入邮箱地址"
            className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none ${
              errors.email
                ? 'border-coral-500 focus:border-coral-500'
                : 'border-gray-200 focus:border-indigo-900'
            }`}
          />
          {errors.email && <p className="mt-1 text-sm text-coral-500">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin size={16} className="inline mr-2 text-indigo-900" />
            地址
          </label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => updateFormField('address', e.target.value)}
            placeholder="请输入办公地址"
            className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-900 transition-all duration-200 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Globe size={16} className="inline mr-2 text-indigo-900" />
            网站
          </label>
          <input
            type="url"
            value={formData.website}
            onChange={(e) => updateFormField('website', e.target.value)}
            placeholder="请输入个人或公司网站"
            className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-900 transition-all duration-200 focus:outline-none"
          />
        </div>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-indigo-900 mb-2">社交账号</h2>
        <p className="text-gray-500">添加您的社交媒体账号，让联系人更多了解您</p>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {formData.socialAccounts.map((account, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="flex gap-3 items-start overflow-hidden"
            >
              <div className="flex-1 grid grid-cols-2 gap-3">
                <div>
                  <select
                    value={account.platform}
                    onChange={(e) => updateSocialAccount(index, 'platform', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-900 transition-all duration-200 focus:outline-none bg-white"
                  >
                    {SOCIAL_PLATFORMS.map((platform) => (
                      <option key={platform.value} value={platform.value}>
                        {platform.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {(() => {
                      const Icon = socialIcons[account.platform] || MessageCircle;
                      return <Icon size={18} />;
                    })()}
                  </div>
                  <input
                    type="text"
                    value={account.username}
                    onChange={(e) => updateSocialAccount(index, 'username', e.target.value)}
                    placeholder="用户名/账号"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-900 transition-all duration-200 focus:outline-none"
                  />
                </div>
              </div>
              <button
                onClick={() => removeSocialAccount(index)}
                className="p-3 rounded-lg text-gray-400 hover:text-coral-500 hover:bg-coral-50 transition-all duration-200"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={addSocialAccount}
          className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-indigo-900 hover:text-indigo-900 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          添加社交账号
        </motion.button>

        {formData.socialAccounts.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-gray-400 text-center py-4"
          >
            暂未添加社交账号，点击上方按钮添加
          </motion.p>
        )}
      </div>
    </motion.div>
  );

  const renderStep4 = () => (
    <motion.div
      key="step4"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-indigo-900 mb-2">模板与配色</h2>
        <p className="text-gray-500">选择您喜欢的名片模板和配色方案</p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Layout size={16} className="inline mr-2 text-indigo-900" />
            选择模板
          </label>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {CARD_TEMPLATES.map((template) => {
              const isSelected = formData.templateId === template.id;
              return (
                <motion.button
                  key={template.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => updateFormField('templateId', template.id)}
                  className={`relative flex-shrink-0 w-40 p-4 rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-indigo-900 bg-indigo-50 ring-4 ring-indigo-100'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div
                    className={`w-full h-24 rounded-lg mb-3 flex items-center justify-center ${
                      isSelected ? 'bg-indigo-900' : 'bg-gray-100'
                    }`}
                  >
                    <Layout
                      size={32}
                      className={isSelected ? 'text-white' : 'text-gray-400'}
                    />
                  </div>
                  <p
                    className={`font-medium text-sm ${
                      isSelected ? 'text-indigo-900' : 'text-gray-700'
                    }`}
                  >
                    {template.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                    {template.description}
                  </p>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-6 h-6 bg-coral-500 rounded-full flex items-center justify-center"
                    >
                      <Check size={14} className="text-white" />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Palette size={16} className="inline mr-2 text-indigo-900" />
            配色方案
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {COLOR_SCHEMES.map((scheme, index) => {
              const isSelected = formData.colorScheme.primary === scheme.primary;
              return (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => updateFormField('colorScheme', scheme)}
                  className={`relative aspect-square rounded-xl transition-all duration-200 ${
                    isSelected ? 'ring-4 ring-indigo-900 ring-offset-2' : ''
                  }`}
                  style={{ backgroundColor: scheme.background }}
                >
                  <div
                    className="absolute top-2 left-2 w-6 h-6 rounded-full"
                    style={{ backgroundColor: scheme.primary }}
                  />
                  <div
                    className="absolute bottom-2 right-2 w-4 h-4 rounded-full"
                    style={{ backgroundColor: scheme.accent }}
                  />
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="w-8 h-8 bg-coral-500 rounded-full flex items-center justify-center shadow-lg">
                        <Check size={18} className="text-white" />
                      </div>
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-coral-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors mr-4"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-indigo-900">
            {isEditMode ? '编辑名片' : '创建名片'}
          </h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {renderStepIndicator()}

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {renderCurrentStep()}
            </AnimatePresence>

            <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePrev}
                disabled={currentStep === 1}
                className={`px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-all duration-200 ${
                  currentStep === 1
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronLeft size={20} />
                上一步
              </motion.button>

              {currentStep < 4 ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNext}
                  className="px-8 py-3 bg-indigo-900 text-white rounded-lg font-medium flex items-center gap-2 hover:bg-indigo-800 transition-colors"
                >
                  下一步
                  <ChevronRight size={20} />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="px-8 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-lg font-medium flex items-center gap-2 hover:from-coral-600 hover:to-coral-700 transition-all shadow-lg shadow-coral-500/30"
                >
                  <Check size={20} />
                  {isEditMode ? '保存修改' : '创建名片'}
                </motion.button>
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-24 h-fit">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-xl p-6 sm:p-8"
            >
              <h3 className="text-lg font-bold text-indigo-900 mb-6 flex items-center gap-2">
                <Layout size={20} />
                实时预览
              </h3>
              <div className="flex justify-center py-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                <BusinessCard card={previewCard} size="large" />
              </div>
              <p className="text-center text-sm text-gray-400 mt-4">
                点击名片可翻转查看背面
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-indigo-900 to-indigo-800 rounded-2xl p-6 mt-6 text-white"
            >
              <h4 className="font-bold mb-3">💡 温馨提示</h4>
              <ul className="text-sm space-y-2 text-indigo-200">
                <li>• 带 * 的字段为必填项</li>
                <li>• 名片创建后可以随时修改</li>
                <li>• 建议填写真实信息方便联系</li>
                <li>• 配色方案可以随时更换</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </main>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
    </div>
  );
}
