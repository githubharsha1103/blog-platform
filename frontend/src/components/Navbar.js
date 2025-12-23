import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, LogOut, Settings, BarChart3, User, Menu, X, Moon, Sun, X as CloseIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import Logo from './Logo';
import { navIcons } from './Icons';

function Navbar({ username, onLogout, onNavigate, currentView, searchQuery, onSearch }) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || '');
  const menuRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  const { isDark, toggleTheme } = useTheme();

  // Update local search query when prop changes
  useEffect(() => {
    setLocalSearchQuery(searchQuery || '');
  }, [searchQuery]);

  // Debounced search function
  const debouncedSearch = (query) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      if (onSearch) {
        onSearch(query);
      }
    }, 300); // 300ms delay
  };

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { label: 'Home', view: 'feed', icon: navIcons.home },
    { label: 'My Posts', view: 'mine', icon: navIcons.myPosts },
    { label: 'Explore', view: 'explore', icon: navIcons.explore },
  ];

  return (
    <nav className="glass-nav backdrop-blur-2xl bg-white/50 dark:bg-black/40 border-b border-white/20 dark:border-white/10 shadow-2xl animate-fade-in-down">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden btn-icon"
              >
                {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
            <Logo variant="full" />
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => onNavigate(item.view)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 relative group flex items-center gap-2 ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700'
                  } smooth-hover`}
                  aria-label={item.label}
                >
                  <IconComponent 
                    size={18} 
                    className="transition-all duration-200"
                    fill={isActive ? 'currentColor' : 'none'}
                    strokeWidth={1.5}
                  />
                  {item.label}
                  {/* Underline animation on hover */}
                  {!isActive && (
                    <span className="absolute bottom-1 left-4 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-transparent group-hover:w-8 transition-all duration-300"></span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            {/* Search (desktop) */}
            <div className="hidden md:flex items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={localSearchQuery}
                  onChange={(e) => {
                    const value = e.target.value;
                    setLocalSearchQuery(value);
                    debouncedSearch(value);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      if (searchTimeoutRef.current) {
                        clearTimeout(searchTimeoutRef.current);
                      }
                      if (onSearch) {
                        onSearch(localSearchQuery);
                      }
                    }
                  }}
                  className="input-base w-48 pl-10 pr-8 py-2"
                />
                <Search className="absolute left-3 top-2.5 text-neutral-400" size={18} />
                {localSearchQuery && (
                  <button
                    onClick={() => {
                      setLocalSearchQuery('');
                      if (onSearch) {
                        onSearch('');
                      }
                    }}
                    className="absolute right-2 top-2.5 text-neutral-400 hover:text-neutral-600"
                    title="Clear search"
                  >
                    <CloseIcon size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="btn-icon"
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>


            {/* User Menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold hover:shadow-card transition-all duration-200"
                title={username}
              >
                {username.charAt(0).toUpperCase()}
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-neutral-800 rounded-lg shadow-hover border border-neutral-200 dark:border-neutral-700 animate-fade-in">
                  <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-700">
                    <p className="font-semibold text-neutral-900 dark:text-neutral-50">{username}</p>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">@{username.toLowerCase()}</p>
                  </div>
                  
                  <div className="py-2">
                    <button
                      onClick={() => {
                        onNavigate('profile');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 flex items-center gap-3 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                    >
                      <User size={18} />
                      <span>Profile</span>
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('dashboard');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 flex items-center gap-3 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                    >
                      <BarChart3 size={18} />
                      <span>Dashboard</span>
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('settings');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 flex items-center gap-3 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                    >
                      <Settings size={18} />
                      <span>Settings</span>
                    </button>
                  </div>

                  <div className="border-t border-neutral-200 dark:border-neutral-700 py-2">
                    <button
                      onClick={() => {
                        onLogout();
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 flex items-center gap-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
                    >
                      <LogOut size={18} />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="lg:hidden pb-4 space-y-2 border-t border-neutral-200 dark:border-neutral-700">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => {
                  onNavigate(item.view);
                  setShowMobileMenu(false);
                }}
                className={`w-full px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                  currentView === item.view
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700'
                }`}
                aria-label={item.label}
              >
                <item.icon size={18} fill={currentView === item.view ? 'currentColor' : 'none'} strokeWidth={1.5} />
                {item.label}
              </button>
            ))}
            <div className="px-2 pt-2">
              <input
                type="text"
                placeholder="Search posts..."
                className="input-base w-full"
              />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
