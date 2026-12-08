import React from 'react';
import { UserRole } from '../types';
import { Menu, PlusCircle, Bell, Shield, User } from 'lucide-react';

interface TopNavProps {
  currentTab: string;
  userRole: UserRole;
  unreadNotificationsCount: number;
  onOpenMobileMenu: () => void;
  onOpenNotifications: () => void;
  onOpenNewAuditModal: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentTab,
  userRole,
  unreadNotificationsCount,
  onOpenMobileMenu,
  onOpenNotifications,
  onOpenNewAuditModal
}) => {
  const getTabTitle = () => {
    switch (currentTab) {
      case 'dashboard':
        return 'Kurum İçi Denetim ve Gösterge Paneli';
      case 'audit-matrix':
        return 'Saha Denetim ve Ziyaret Matrisi';
      case 'difs':
        return 'Düzeltici İyileştirici Faaliyet (DİF) Yönetimi';
      case 'questions':
        return 'SKS Soru Bankası ve Standart Parametreleri';
      case 'commission':
        return 'Denetim Heyeti ve SMS/Mail Bildirim Sistemi';
      case 'architecture':
        return 'Teknik Mimari, KVKK ve Veri Tabanı';
      default:
        return 'SKS Kalite Yönetimi';
    }
  };

  const getRoleLabel = () => {
    switch (userRole) {
      case 'ADMIN':
        return 'Kalite Direktörü (Admin)';
      case 'AUDITOR':
        return 'İç Denetçi';
      case 'DEPARTMENT_HEAD':
        return 'Bölüm Sorumlusu';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 h-14 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 md:hidden rounded-lg hover:bg-slate-100"
          aria-label="Menüyü Aç"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
          {getTabTitle()}
        </h2>
      </div>

      {/* Right: Quick Action, Notification, User Role Badge */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenNewAuditModal}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold text-xs shadow-2xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Yeni Denetim</span>
        </button>

        {/* Notifications Icon */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Bildirim Günlüğü"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sky-600 rounded-full" />
          )}
        </button>

        {/* Active Role Indicator */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-[11px] text-slate-700 font-medium">
          <Shield className="w-3.5 h-3.5 text-sky-600" />
          <span>{getRoleLabel()}</span>
        </div>
      </div>
    </header>
  );
};
