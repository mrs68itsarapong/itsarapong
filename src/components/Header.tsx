import { useState } from 'react';
import { Menu, X, LogOut, UserCheck } from 'lucide-react';
import { Member } from '../types/mentalHealth';

export type AppView = 'assessment' | 'history' | 'dashboard' | 'sheets' | 'auth' | 'result';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  currentMember: Member | null;
  onLogoutMember: () => void;
  isSheetsConnected: boolean;
}

export function Header({
  activeView,
  onNavigate,
  currentMember,
  onLogoutMember,
  isSheetsConnected,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'assessment', label: 'แบบประเมิน' },
    { id: 'history', label: 'ประวัติรายบุคคล' },
    { id: 'dashboard', label: 'แดชบอร์ดสถิติ' },
    { id: 'sheets', label: isSheetsConnected ? 'Google Sheets (เชื่อมต่อแล้ว)' : 'Google Sheets' },
  ];

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick(currentMember ? 'assessment' : 'auth')}
          className="text-lg font-bold tracking-tight text-[#111C19] whitespace-nowrap shrink-0 hover:text-teal-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700 rounded"
        >
          MindCheck ST-15
        </button>

        {/* Zone 2: 4 single-line navigation links */}
        <nav aria-label="เมนูหลัก" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (activeView === 'result' && item.id === 'assessment');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-teal-800 border-teal-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {currentMember ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-600 whitespace-nowrap flex items-center gap-1.5 font-mono-num">
                <UserCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                {currentMember.guest_code}
                {currentMember.nickname ? ` · ${currentMember.nickname}` : ''}
              </span>
              <button
                type="button"
                onClick={onLogoutMember}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                ออกจากระบบ
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('auth')}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              เข้าสู่ระบบ / สมัครสมาชิก
            </button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8E5] bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (activeView === 'result' && item.id === 'assessment');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-slate-100">
            {currentMember ? (
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="text-xs text-slate-600 font-mono-num truncate">
                  {currentMember.guest_code}
                  {currentMember.nickname ? ` · ${currentMember.nickname}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogoutMember();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 min-h-[40px]"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('auth')}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg min-h-[44px]"
              >
                เข้าสู่ระบบ / สมัครสมาชิก
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
