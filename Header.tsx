import { User } from '../types';
import { LogOut, LayoutDashboard, LogIn, Menu, X, Landmark, GraduationCap, Sun, Moon } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUser: User | null;
  onLogout: () => void;
  onOpenPortal: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Header({
  currentTab,
  setCurrentTab,
  currentUser,
  onLogout,
  onOpenPortal,
  isDarkMode,
  onToggleDarkMode
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'events', label: 'Events' },
    { id: 'leadership', label: 'Our Leadership' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'constitution', label: 'Constitution' },
    { id: 'forum', label: 'Forum Board' },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-glass border-b border-gray-100 shadow-xs" id="chapter-main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo Section */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNavClick('home')}>
            {/* Custom SVG logo representing Equity landmark logo combined with MMUST academic cap */}
            <div className="relative flex-shrink-0 w-11 h-11 bg-equity-brown rounded-lg flex items-center justify-center text-white shadow-md">
              <Landmark className="w-6 h-6 text-equity-amber" />
              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-equity-amber rounded-full flex items-center justify-center shadow-xs">
                <GraduationCap className="w-3.5 h-3.5 text-equity-brown" />
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="font-heading font-bold text-lg leading-tight tracking-tight text-equity-brown">
                MMUST ELC
              </span>
              <span className="text-[10px] font-mono tracking-wider font-semibold text-equity-amber uppercase">
                Equity Leaders Chapter
              </span>
            </div>
          </div>

          {/* Desktop Navigation Menu (hidden on mobile & table: lg models) */}
          <nav className="hidden lg:flex items-center space-x-1" id="desktop-navbar">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-equity-brown text-white shadow-xs'
                      : 'text-gray-600 hover:text-equity-brown hover:bg-orange-50/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* CTA & User Status Controls */}
          <div className="hidden lg:flex items-center space-x-3">
            <button
              id="theme-toggle-desktop"
              onClick={onToggleDarkMode}
              className="p-2.5 rounded-xl bg-orange-50/50 hover:bg-orange-100/50 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition duration-200"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5 text-equity-amber" /> : <Moon className="w-4.5 h-4.5 text-equity-brown" />}
            </button>

            {currentUser ? (
              <div className="flex items-center space-x-3 bg-orange-50/60 px-3 py-1.5 rounded-xl border border-orange-100">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-gray-800 line-clamp-1 max-w-[120px]">
                    {currentUser.fullName}
                  </span>
                  <span className="text-[9px] font-mono font-medium text-equity-amber">
                    {currentUser.role === 'admin' ? 'Admin / Leader' : 'EGF Scholar'}
                  </span>
                </div>
                
                <button
                  id="header-go-dashboard"
                  onClick={() => handleNavClick('dashboard')}
                  title="Go to Dashboard"
                  className="p-1.5 rounded-lg bg-equity-brown text-white hover:bg-amber-700 transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                </button>
                
                <button
                  id="header-logout-btn"
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="header-login-cta"
                onClick={onOpenPortal}
                className="flex items-center space-x-2 bg-equity-brown hover:bg-amber-900 text-white font-medium text-sm px-5 py-2.5 rounded-xl transition duration-200 transform active:scale-95 shadow-md hover:shadow-lg"
              >
                <LogIn className="w-4 h-4 text-equity-amber" />
                <span>Portal Login</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button (visible on mobile + tablet: hidden only on large lg: screens) */}
          <div className="flex lg:hidden items-center space-x-2">
            <button
              id="theme-toggle-mobile"
              onClick={onToggleDarkMode}
              className="p-2.5 rounded-lg text-gray-500 hover:text-equity-brown dark:text-gray-300 transition duration-200"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-equity-amber" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-600 hover:text-equity-brown p-2 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dynamic Navigation Drawer */}
      {mobileMenuOpen && (
        <div id="mobile-navigation-drawer" className="lg:hidden bg-white border-t border-gray-100 transition duration-300">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left px-4 py-3 rounded-xl text-base font-medium ${
                    isActive
                      ? 'bg-equity-brown text-white'
                      : 'text-gray-600 hover:text-equity-brown hover:bg-orange-50/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            
            <div className="border-t border-gray-100 pt-4 mt-2 px-4">
              {currentUser ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{currentUser.fullName}</p>
                      <p className="text-xs text-equity-amber font-mono">{currentUser.scholarCode}</p>
                    </div>
                    <span className="text-xs bg-orange-100 text-equity-brown px-2 py-1 rounded-md font-semibold">
                      {currentUser.role.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleNavClick('dashboard')}
                      className="flex items-center justify-center space-x-2 bg-orange-50 text-equity-brown hover:bg-orange-100 py-2.5 rounded-xl text-sm font-medium"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Dashboard</span>
                    </button>
                    <button
                      onClick={() => {
                        onLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-center space-x-2 bg-red-50 text-red-600 hover:bg-red-100 py-2.5 rounded-xl text-sm font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    onOpenPortal();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center space-x-2 w-full bg-equity-brown text-white hover:bg-amber-950 py-3 rounded-xl font-medium"
                >
                  <LogIn className="w-4 h-4 text-equity-amber" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
