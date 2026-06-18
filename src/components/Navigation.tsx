import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Users, Bell, Import, Scan, LogOut, User } from 'lucide-react';
import { useAppStore } from '@/store';

const navItems = [
  { path: '/card/mine', icon: CreditCard, label: '我的名片' },
  { path: '/contacts', icon: Users, label: '人脉库' },
  { path: '/reminders', icon: Bell, label: '提醒' },
  { path: '/import', icon: Import, label: '导入' },
  { path: '/scan', icon: Scan, label: '扫码' },
];

export function Navigation() {
  const location = useLocation();
  const { user, myCard, logout, notifications } = useAppStore();

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!user) return null;

  const isAuthPage = location.pathname === '/' || location.pathname.startsWith('/card/create');

  if (isAuthPage) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">名</span>
            </div>
            <span className="font-bold text-lg hidden md:block" style={{ fontFamily: "'Playfair Display', serif" }}>
              BizCard
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `relative px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon size={18} />
                    <span>{item.label}</span>
                    {item.path === '/reminders' && unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute inset-0 bg-indigo-50 rounded-lg -z-10"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                {myCard ? (
                  <span className="text-white text-sm font-medium">{myCard.name.charAt(0)}</span>
                ) : (
                  <User size={16} className="text-white" />
                )}
              </div>
              <span className="text-sm font-medium text-gray-700">
                {myCard?.name || user.email}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="退出登录"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div className="md:hidden flex items-center justify-around py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-colors relative ${
                  isActive ? 'text-indigo-600' : 'text-gray-500'
                }`
              }
            >
              <item.icon size={20} />
              <span className="text-xs">{item.label}</span>
              {item.path === '/reminders' && unreadCount > 0 && (
                <span className="absolute -top-1 right-2 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
