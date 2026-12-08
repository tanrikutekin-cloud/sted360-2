import React from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  ClipboardCheck,
  AlertTriangle,
  BookOpen,
  Users,
  ShieldCheck,
  PlusCircle,
  Bell,
  Building2,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  unreadNotificationsCount: number;
  onOpenNotifications: () => void;
  onOpenNewAuditModal: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  userRole,
  onChangeRole,
  unreadNotificationsCount,
  onOpenNotifications,
  onOpenNewAuditModal,
  isMobileOpen,
  onCloseMobile
}) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Özet istatistikler ve raporlar'
    },
    {
      id: 'audit-matrix',
      label: 'Denetim Matrisi',
      icon: ClipboardCheck,
      description: 'Saha denetimi ve puanlama'
    },
    {
      id: 'difs',
      label: 'DİF Takip Masası',
      icon: AlertTriangle,
      description: 'Düzeltici faaliyetler'
    },
    {
      id: 'questions',
      label: 'Soru Bankası',
      icon: BookOpen,
      description: 'SKS ve standart soruları'
    },
    {
      id: 'commission',
      label: 'Komisyon & Bildirim',
      icon: Users,
      description: 'Heyet ve SMS/E-posta'
    },
    {
      id: 'architecture',
      label: 'Sistem & KVKK',
      icon: ShieldCheck,
      description: 'Veri tabanı ve güvenlik'
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Zone */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-sm">
              SKS
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight block">
                KaliteDenetim
              </span>
              <span className="text-[10px] text-slate-400 font-medium block -mt-0.5">
                Sağlık Kurumu SKS v6
              </span>
            </div>
          </div>
        </div>

        {/* Primary Action Button: YENİ DENETİM BAŞLAT */}
        <div className="p-4 border-b border-slate-800/80">
          <button
            onClick={() => {
              onOpenNewAuditModal();
              onCloseMobile();
            }}
            className="w-full py-2.5 px-3.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer group"
          >
            <PlusCircle className="w-4 h-4 text-sky-200 group-hover:scale-110 transition-transform" />
            <span>Yeni Denetim Başlat</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Menü
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left cursor-pointer group ${
                  isActive
                    ? 'bg-sky-600/15 text-sky-400 font-semibold border-l-2 border-sky-500'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-sky-400" />}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions & Role Switcher */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 space-y-3">
          {/* Notification Button */}
          <button
            onClick={onOpenNotifications}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-xs text-slate-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-400" />
              <span>SMS & E-Posta</span>
            </div>
            {unreadNotificationsCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-sky-600 text-white rounded-full">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Active Role Selector */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 px-1">
              Aktif Kullanıcı Rolü
            </div>
            <div className="grid grid-cols-3 gap-1 bg-slate-800 p-1 rounded-lg text-[10px]">
              <button
                onClick={() => onChangeRole('ADMIN')}
                className={`py-1 rounded font-semibold text-center transition-colors cursor-pointer ${
                  userRole === 'ADMIN'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Kalite Direktörü & Admin"
              >
                Admin
              </button>
              <button
                onClick={() => onChangeRole('AUDITOR')}
                className={`py-1 rounded font-semibold text-center transition-colors cursor-pointer ${
                  userRole === 'AUDITOR'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="İç Denetçi"
              >
                Denetçi
              </button>
              <button
                onClick={() => onChangeRole('DEPARTMENT_HEAD')}
                className={`py-1 rounded font-semibold text-center transition-colors cursor-pointer ${
                  userRole === 'DEPARTMENT_HEAD'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Bölüm Sorumlusu"
              >
                Sorumlu
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
