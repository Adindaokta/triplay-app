import React, { useState } from 'react';
export type UserRole = 'guest' | 'user' | 'admin' | 'superadmin';
import { LogIn, Menu, X } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  selectedCategory: 'hiking' | 'trekking' | 'camping' | null;
  setSelectedCategory: (cat: 'hiking' | 'trekking' | 'camping' | null) => void;
  userRole: UserRole;
  currentUser: { name: string; email: string };
  userAvatar?: string;
  ordersCount: number;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
  onOpenRepoInfo?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  setSelectedCategory,
  userRole,
  currentUser,
  userAvatar,
  ordersCount,
  onOpenLogin,
  onOpenRegister,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'destinations', label: 'Adventure' },
    { id: 'services', label: 'Services' },
    ...(userRole === 'user'
      ? [
          { id: 'user_dashboard', label: 'Dashboard Saya' },
          { id: 'orders', label: `Riwayat Pesanan (${ordersCount})` }
        ]
      : []),
    ...(userRole === 'admin' || userRole === 'superadmin'
      ? [{ id: 'admin_panel', label: 'Admin Panel' }]
      : [])
  ];

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    if (tab !== 'destinations') setSelectedCategory(null);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-black/85 border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* LOGO */}
        <button
          onClick={() => handleNavigate('home')}
          className="flex items-center gap-3 group text-left"
        >
          <div className="w-11 h-11 bg-emerald-600 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-lg shadow-emerald-900/40 group-hover:scale-105 transition">
            T
          </div>
          <div>
            <div className="text-white font-extrabold text-xl tracking-tight leading-none group-hover:text-emerald-400 transition">
              Triplay<span className="text-emerald-400">.</span>
            </div>
            <div className="text-emerald-400/80 text-xs font-medium tracking-wider uppercase mt-1">
              Nature Healing
            </div>
          </div>
        </button>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavigate(link.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                currentTab === link.id
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-neutral-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* RIGHT SIDE: AUTHENTICATION */}
        <div className="hidden sm:flex items-center gap-3">
          {userRole === 'guest' ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xs transition"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span>Login</span>
              </button>
              <button
                onClick={onOpenRegister}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-950"
              >
                Register
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-neutral-900 border border-white/15 hover:border-emerald-500/40 transition"
                aria-label="User profile menu"
              >
                <div className="w-9 h-9 rounded-full bg-emerald-600 overflow-hidden flex items-center justify-center font-black text-white text-sm uppercase ring-2 ring-emerald-500/40">
                  {userAvatar ? (
                    <img src={userAvatar} alt={currentUser.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}</span>
                  )}
                </div>
                <div className="text-left text-xs">
                  <div className="text-white font-bold leading-tight truncate max-w-[110px]">
                    {currentUser.name || 'user'}
                  </div>
                  <div className="text-neutral-400 text-[10px] mt-0.5">
                    {userRole}
                  </div>
                </div>
                <span className="text-neutral-400 text-xs ml-1">▾</span>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-neutral-950 border border-white/10 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02]">
                    <div className="text-sm font-bold text-white truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-xs text-neutral-400 truncate mt-1">
                      {currentUser.email}
                    </div>
                  </div>

                  <div className="py-1.5">
                    <button
                      onClick={() => handleNavigate('user_dashboard')}
                      className="w-full flex items-center gap-3 px-5 py-3 text-sm text-emerald-300 hover:bg-emerald-600/10 transition text-left font-semibold"
                    >
                      <span>🧭</span>
                      <span>Dashboard & Profil</span>
                    </button>

                    <button
                      onClick={() => handleNavigate('user_dashboard')}
                      className="w-full flex items-center gap-3 px-5 py-3 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition text-left"
                    >
                      <span>⚙️</span>
                      <span>Setting Profile & Data Diri</span>
                    </button>

                    <button
                      onClick={() => handleNavigate('orders')}
                      className="w-full flex items-center gap-3 px-5 py-3 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition text-left"
                    >
                      <span>📦</span>
                      <span>Riwayat Pesanan</span>
                    </button>

                    {(userRole === 'admin' || userRole === 'superadmin') && (
                      <button
                        onClick={() => handleNavigate('admin_panel')}
                        className="w-full flex items-center gap-3 px-5 py-3 text-sm text-emerald-400 hover:bg-white/10 transition text-left font-bold"
                      >
                        <span>🛡️</span>
                        <span>Admin Panel ({userRole})</span>
                      </button>
                    )}

                    <div className="border-t border-white/10 mt-1 pt-1">
                      <button
                        onClick={() => {
                          onLogout();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3 text-sm text-red-400 hover:bg-red-500/10 transition text-left font-bold"
                      >
                        <span>🚪</span>
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MOBILE CONTROLS */}
        <div className="flex md:hidden items-center gap-2">
          {userRole === 'guest' && (
            <button
              onClick={onOpenLogin}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
            >
              Login
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-neutral-950/95 backdrop-blur-xl px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavigate(link.id)}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition ${
                currentTab === link.id
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-neutral-200 hover:bg-white/5'
              }`}
            >
              {link.label}
            </button>
          ))}

          {userRole === 'guest' ? (
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="py-2.5 rounded-xl bg-white/10 text-white font-bold text-xs"
              >
                Login
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenRegister();
                }}
                className="py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
              >
                Register
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <button
                onClick={() => handleNavigate('user_dashboard')}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-neutral-300 hover:bg-white/5"
              >
                ⚙️ Setting Profile & Data Diri
              </button>
              <button
                onClick={() => handleNavigate('orders')}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-neutral-300 hover:bg-white/5"
              >
                📦 Riwayat Pesanan ({ordersCount})
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-red-400 hover:bg-red-500/10"
              >
                🚪 Logout ({currentUser.name || userRole})
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
