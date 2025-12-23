import React, { useState } from 'react';
import { ChevronDown, Home, Bookmark, MessageCircle, PenTool, Sparkles, Tag, BookOpen, Rss } from 'lucide-react';

function Sidebar({ currentView, onNavigate }) {
  const [expandCategories, setExpandCategories] = useState(true);

  const mainItems = [
    { id: 'feed', label: 'Home', icon: Home, color: 'text-blue-500' },
    { id: 'explore', label: 'Explore', icon: Sparkles, color: 'text-purple-500' },
    { id: 'saved', label: 'Bookmarks', icon: Bookmark, color: 'text-amber-500' },
  ];

  const categories = [
    { id: 'tech', label: 'Technology', color: 'bg-blue-100 dark:bg-blue-900' },
    { id: 'design', label: 'Design', color: 'bg-purple-100 dark:bg-purple-900' },
    { id: 'business', label: 'Business', color: 'bg-green-100 dark:bg-green-900' },
    { id: 'writing', label: 'Writing', color: 'bg-pink-100 dark:bg-pink-900' },
    { id: 'tutorial', label: 'Tutorial', color: 'bg-orange-100 dark:bg-orange-900' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 glass backdrop-blur-xl bg-white/40 dark:bg-black/30 border-r border-white/20 dark:border-white/10 h-screen sticky top-16 overflow-y-auto animate-fade-in-left shadow-2xl">
      <div className="p-6 space-y-6">
        {/* Write Button */}
        <button
          onClick={() => onNavigate('write')}
          className="w-full btn-primary flex items-center justify-center gap-2 shadow-glow-sm hover:shadow-glow-md transition-all duration-300 transform hover:-translate-y-0.5"
        >
          <PenTool size={18} />
          Write a Post
        </button>

        {/* Main Navigation */}
        <nav className="space-y-2">
          {mainItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 font-semibold ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 dark:from-blue-900 dark:to-blue-800 dark:text-blue-200 shadow-soft'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700 hover:translate-x-1'
                } smooth-hover group`}
              >
                <Icon size={20} className={isActive ? item.color : 'text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-200'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="h-px bg-neutral-200 dark:bg-neutral-700"></div>

        {/* Categories */}
        <div>
          <button
            onClick={() => setExpandCategories(!expandCategories)}
            className="flex items-center justify-between w-full px-4 py-2 font-semibold text-neutral-900 dark:text-neutral-50 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              <Tag size={18} />
              <span>Categories</span>
            </div>
            <ChevronDown
              size={18}
              className={`transition-transform duration-200 ${expandCategories ? 'rotate-180' : ''}`}
            />
          </button>

          {expandCategories && (
            <div className="mt-3 space-y-2 animate-slide-in">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-2">
                  <button
                    onClick={() => onNavigate(`category-${cat.id}`)}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-left ${
                      currentView === `category-${cat.id}`
                        ? `${cat.color} text-neutral-900 dark:text-neutral-50`
                        : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                  <a
                    href={`http://localhost:5000/feed/rss?topic=${cat.label}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
                    title={`RSS feed for ${cat.label}`}
                  >
                    <Rss size={14} />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-neutral-200 dark:bg-neutral-700"></div>

        {/* Info Box */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-2 mb-2">
            <BookOpen size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <h4 className="font-semibold text-neutral-900 dark:text-neutral-50">
              New to BlogHub?
            </h4>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
            Share your stories and connect with writers who inspire you.
          </p>
          <button
            onClick={() => onNavigate('write')}
            className="w-full btn-secondary text-sm"
          >
            Get Started
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
