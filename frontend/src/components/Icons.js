import React from 'react';
import {
  Home,
  BookOpen,
  Compass,
  MessageCircle,
  Clock,
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  Eye,
  Trash2,
  MoreHorizontal,
  TrendingUp,
  Users,
  Mail,
  Sparkles,
  Tag,
  Flame,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

/**
 * Icon configuration system for consistent icon usage across the app
 * All icons are from Lucide React for professional, scalable SVG icons
 */

// Navigation Icons
export const navIcons = {
  home: Home,
  myPosts: BookOpen,
  explore: Compass,
};

// Blog interaction icons
export const blogIcons = {
  clock: Clock,
  views: Eye,
  like: Heart,
  comment: MessageSquare,
  bookmark: Bookmark,
  share: Share2,
  delete: Trash2,
  more: MoreHorizontal,
  trending: Flame,
  follow: CheckCircle,
};

// Sidebar icons
export const sidebarIcons = {
  home: Home,
  explore: Sparkles,
  bookmarks: Bookmark,
  categories: Tag,
};

// Right sidebar icons
export const rightSidebarIcons = {
  trending: TrendingUp,
  users: Users,
  newsletter: Mail,
};

// Status icons
export const statusIcons = {
  success: CheckCircle,
  alert: AlertCircle,
};

/**
 * Icon Component Wrapper
 * Provides consistent styling and hover animations for all icons
 */
export const IconComponent = ({
  icon: IconComponent,
  size = 20,
  className = '',
  animated = true,
  filled = false,
  color = 'currentColor',
  ...props
}) => {
  const baseClassName = animated
    ? 'transition-all duration-200 hover:scale-110'
    : '';

  return (
    <IconComponent
      size={size}
      className={`${baseClassName} ${className}`}
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={1.5}
      {...props}
    />
  );
};

/**
 * Icon with Label Component
 * Used for navigation items and buttons with labels
 */
export const IconWithLabel = ({
  icon: IconComponent,
  label,
  size = 18,
  animated = true,
  isActive = false,
  color,
  ...props
}) => {
  return (
    <div className="flex items-center gap-2">
      <IconComponent
        size={size}
        className={`
          ${animated ? 'transition-all duration-200' : ''}
          ${isActive ? color || 'text-blue-600' : 'text-neutral-500'}
        `}
        fill={isActive ? color || 'currentColor' : 'none'}
        strokeWidth={1.5}
        {...props}
      />
      <span>{label}</span>
    </div>
  );
};

/**
 * Get appropriate icon for navigation view
 */
export const getNavIcon = (view) => {
  switch (view) {
    case 'feed':
      return navIcons.home;
    case 'mine':
      return navIcons.myPosts;
    case 'explore':
      return navIcons.explore;
    default:
      return navIcons.home;
  }
};

/**
 * Get navigation label with appropriate styling
 */
export const getNavLabel = (view) => {
  switch (view) {
    case 'feed':
      return 'Your Feed';
    case 'mine':
      return 'My Stories';
    case 'explore':
      return 'Explore';
    default:
      return 'Home';
  }
};

/**
 * Style configuration for icons in different contexts
 */
export const iconStyles = {
  navbar: {
    size: 18,
    activeColor: 'text-blue-600 dark:text-blue-400',
    inactiveColor: 'text-neutral-600 dark:text-neutral-400',
  },
  sidebar: {
    size: 20,
    activeColor: 'text-blue-600 dark:text-blue-400',
    inactiveColor: 'text-neutral-500 dark:text-neutral-500',
  },
  blogCard: {
    size: 18,
    activeColor: 'text-red-500',
    inactiveColor: 'text-neutral-500 dark:text-neutral-400',
  },
  rightSidebar: {
    size: 20,
    color: 'text-blue-600 dark:text-blue-400',
  },
};

/**
 * Default export with all icon utilities
 */
const IconUtils = {
  navIcons,
  blogIcons,
  sidebarIcons,
  rightSidebarIcons,
  statusIcons,
  IconComponent,
  IconWithLabel,
  getNavIcon,
  getNavLabel,
  iconStyles,
};

export default IconUtils;
