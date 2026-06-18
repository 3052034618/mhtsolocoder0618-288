import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Phone, Lock, User, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store';
import { initializeMockData } from '@/utils/mockData';
import { cn } from '@/lib/utils';

type FormMode = 'login' | 'register';

interface FormErrors {
  account?: string;
  password?: string;
  name?: string;
  confirmPassword?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<FormMode>('login');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [localError, setLocalError] = useState<string | null>(null);

  const { login, register, loading, error, myCard, user, init } = useAppStore();

  useEffect(() => {
    if (user) {
      if (myCard) {
        navigate('/card/mine');
      } else {
        navigate('/card/create');
      }
    }
  }, [user, myCard, navigate]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateAccount = (value: string): string | undefined => {
    if (!value.trim()) {
      return '请输入邮箱或手机号';
    }
    if (!validateEmail(value) && !validatePhone(value)) {
      return '请输入有效的邮箱或手机号';
    }
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) {
      return '请输入密码';
    }
    if (value.length < 6) {
      return '密码长度至少6位';
    }
    return undefined;
  };

  const validateName = (value: string): string | undefined => {
    if (!value.trim()) {
      return '请输入姓名';
    }
    if (value.trim().length < 2) {
      return '姓名至少2个字符';
    }
    return undefined;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    newErrors.account = validateAccount(account);
    newErrors.password = validatePassword(password);

    if (mode === 'register') {
      newErrors.name = validateName(name);
      if (password !== confirmPassword) {
        newErrors.confirmPassword = '两次输入的密码不一致';
      } else if (!confirmPassword) {
        newErrors.confirmPassword = '请确认密码';
      }
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some((err) => err !== undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!validateForm()) {
      return;
    }

    initializeMockData('user-1');

    let success: boolean;

    if (mode === 'login') {
      success = await login(account, password);
      if (success) {
        init();
        const currentUser = useAppStore.getState().user;
        const userCard = useAppStore.getState().myCard;
        if (currentUser) {
          if (userCard) {
            navigate('/card/mine');
          } else {
            navigate('/card/create');
          }
        }
      }
    } else {
      success = await register(account, password, name);
      if (success) {
        navigate('/card/create');
      }
    }

    if (!success && error) {
      setLocalError(error);
    }
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setErrors({});
    setLocalError(null);
    setAccount('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  const inputVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.4,
        ease: 'easeOut',
      },
    }),
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-indigo-950">
      <div
        className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950"
        style={{
          backgroundSize: '400% 400%',
          animation: 'gradient 15s ease infinite',
        }}
      />

      <div className="absolute top-0 left-0 w-96 h-96 bg-coral-500/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse-slow" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-500/30 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 animate-pulse-slow" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-coral-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-float" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/30 rounded-full"
            initial={{
              x: `${Math.random() * 100}%`,
              y: `${Math.random() * 100}%`,
              opacity: 0.3,
            }}
            animate={{
              y: [null, `${Math.random() * -20 - 10}%`],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-coral-400 to-coral-600 rounded-2xl shadow-lg shadow-coral-500/30 mb-4"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-playfair text-4xl md:text-5xl font-bold text-white mb-2 tracking-wide"
            >
              数字名片
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-indigo-200/80 text-sm"
            >
              连接每一次精彩相遇
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl shadow-indigo-950/50"
          >
            <div className="flex bg-white/10 rounded-2xl p-1 mb-8">
              <button
                type="button"
                onClick={() => mode === 'register' && toggleMode()}
                className={cn(
                  'flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300',
                  mode === 'login'
                    ? 'bg-gradient-to-r from-coral-500 to-coral-600 text-white shadow-lg shadow-coral-500/30'
                    : 'text-indigo-200 hover:text-white'
                )}
              >
                登录
              </button>
              <button
                type="button"
                onClick={() => mode === 'login' && toggleMode()}
                className={cn(
                  'flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300',
                  mode === 'register'
                    ? 'bg-gradient-to-r from-coral-500 to-coral-600 text-white shadow-lg shadow-coral-500/30'
                    : 'text-indigo-200 hover:text-white'
                )}
              >
                注册
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === 'login' ? 20 : -20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <AnimatePresence>
                  {localError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-coral-500/20 border border-coral-500/30 text-coral-200 px-4 py-3 rounded-xl text-sm"
                    >
                      {localError}
                    </motion.div>
                  )}
                </AnimatePresence>

                {mode === 'register' && (
                  <motion.div
                    custom={0}
                    initial="hidden"
                    animate="visible"
                    variants={inputVariants}
                  >
                    <label className="block text-indigo-100 text-sm font-medium mb-2">
                      姓名
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300/50" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors({ ...errors, name: validateName(e.target.value) });
                          }
                        }}
                        placeholder="请输入您的姓名"
                        className={cn(
                          'w-full pl-12 pr-4 py-3.5 bg-white/5 border rounded-xl text-white placeholder-indigo-300/40 focus:outline-none focus:ring-2 transition-all duration-300',
                          errors.name
                            ? 'border-coral-500/50 focus:ring-coral-500/30'
                            : 'border-white/10 focus:border-coral-500/50 focus:ring-coral-500/20'
                        )}
                      />
                    </div>
                    {errors.name && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 text-sm text-coral-400"
                      >
                        {errors.name}
                      </motion.p>
                    )}
                  </motion.div>
                )}

                <motion.div
                  custom={mode === 'register' ? 1 : 0}
                  initial="hidden"
                  animate="visible"
                  variants={inputVariants}
                >
                  <label className="block text-indigo-100 text-sm font-medium mb-2">
                    邮箱 / 手机号
                  </label>
                  <div className="relative">
                    {account.includes('@') ? (
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300/50" />
                    ) : (
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300/50" />
                    )}
                    <input
                      type="text"
                      value={account}
                      onChange={(e) => {
                        setAccount(e.target.value);
                        if (errors.account) {
                          setErrors({ ...errors, account: validateAccount(e.target.value) });
                        }
                      }}
                      placeholder="请输入邮箱或手机号"
                      className={cn(
                        'w-full pl-12 pr-4 py-3.5 bg-white/5 border rounded-xl text-white placeholder-indigo-300/40 focus:outline-none focus:ring-2 transition-all duration-300',
                        errors.account
                          ? 'border-coral-500/50 focus:ring-coral-500/30'
                          : 'border-white/10 focus:border-coral-500/50 focus:ring-coral-500/20'
                      )}
                    />
                  </div>
                  {errors.account && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 text-sm text-coral-400"
                    >
                      {errors.account}
                    </motion.p>
                  )}
                </motion.div>

                <motion.div
                  custom={mode === 'register' ? 2 : 1}
                  initial="hidden"
                  animate="visible"
                  variants={inputVariants}
                >
                  <label className="block text-indigo-100 text-sm font-medium mb-2">
                    密码
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300/50" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) {
                          setErrors({ ...errors, password: validatePassword(e.target.value) });
                        }
                      }}
                      placeholder="请输入密码"
                      className={cn(
                        'w-full pl-12 pr-12 py-3.5 bg-white/5 border rounded-xl text-white placeholder-indigo-300/40 focus:outline-none focus:ring-2 transition-all duration-300',
                        errors.password
                          ? 'border-coral-500/50 focus:ring-coral-500/30'
                          : 'border-white/10 focus:border-coral-500/50 focus:ring-coral-500/20'
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-300/50 hover:text-indigo-200 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 text-sm text-coral-400"
                    >
                      {errors.password}
                    </motion.p>
                  )}
                </motion.div>

                {mode === 'register' && (
                  <motion.div
                    custom={3}
                    initial="hidden"
                    animate="visible"
                    variants={inputVariants}
                  >
                    <label className="block text-indigo-100 text-sm font-medium mb-2">
                      确认密码
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300/50" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (errors.confirmPassword) {
                            setErrors({
                              ...errors,
                              confirmPassword:
                                password !== e.target.value
                                  ? '两次输入的密码不一致'
                                  : undefined,
                            });
                          }
                        }}
                        placeholder="请再次输入密码"
                        className={cn(
                          'w-full pl-12 pr-4 py-3.5 bg-white/5 border rounded-xl text-white placeholder-indigo-300/40 focus:outline-none focus:ring-2 transition-all duration-300',
                          errors.confirmPassword
                            ? 'border-coral-500/50 focus:ring-coral-500/30'
                            : 'border-white/10 focus:border-coral-500/50 focus:ring-coral-500/20'
                        )}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 text-sm text-coral-400"
                      >
                        {errors.confirmPassword}
                      </motion.p>
                    )}
                  </motion.div>
                )}

                <motion.div
                  custom={mode === 'register' ? 4 : 2}
                  initial="hidden"
                  animate="visible"
                  variants={inputVariants}
                >
                  <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                      'w-full py-4 px-6 bg-gradient-to-r from-coral-500 to-coral-600 hover:from-coral-600 hover:to-coral-700 text-white font-semibold rounded-xl shadow-lg shadow-coral-500/30 hover:shadow-coral-500/40 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none',
                      loading && 'animate-pulse'
                    )}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin h-5 w-5"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                        处理中...
                      </span>
                    ) : mode === 'login' ? (
                      '登录'
                    ) : (
                      '注册'
                    )}
                  </button>
                </motion.div>
              </motion.form>
            </AnimatePresence>

            <div className="mt-8 text-center">
              <p className="text-indigo-200/60 text-sm">
                {mode === 'login' ? '还没有账号？' : '已有账号？'}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="ml-1 text-coral-400 hover:text-coral-300 font-medium transition-colors"
                >
                  {mode === 'login' ? '立即注册' : '立即登录'}
                </button>
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-6 text-center"
          >
            <p className="text-indigo-300/40 text-xs">
              测试账号：zhangwei@example.com / 任意密码
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
