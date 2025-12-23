# Icon System - Quick Reference Guide

## Component Map

### Navbar Navigation
```
Home        → lucide-react: Home
My Posts    → lucide-react: BookOpen
Explore     → lucide-react: Compass
Messages    → lucide-react: MessageCircle
Logo        → Custom Logo component with SVG pen icon
Theme       → Sun / Moon
Notifications → Bell
User Menu   → User / Settings / BarChart3 / LogOut
```

### Sidebar
```
Write Button        → PenTool
Categories Toggle   → Tag + ChevronDown
Info Box Icon       → BookOpen
Main Nav
  ├── Home          → Home
  ├── Explore       → Sparkles
  ├── Bookmarks     → Bookmark
  └── Messages      → MessageCircle
```

### Blog Card
```
Public/Private    → Eye / EyeOff
Posted Date       → Calendar
Reading Time      → Clock
Trending Badge    → Flame
Like Button       → Heart (filled when liked)
Comment Count     → MessageCircle
Comment Button    → MessageCircle
Bookmark Button   → Bookmark (filled when saved)
Share Button      → Share2
More Options      → MoreHorizontal
Delete Action     → Trash2
Follow/Unfollow   → Users + X or Check
Visibility Badge  → Eye/EyeOff + text
```

### Right Sidebar
```
Newsletter        → Mail
Trending Posts    → TrendingUp
Follow Users      → Users
Stats Icon        → N/A (numbers only)
```

### Login/Register Pages
Already using proper icons (no emoji changes needed)

## Icon Sizing Standards

| Location | Size | Stroke Width |
|----------|------|--------------|
| Navbar | 18px | 1.5px |
| Sidebar | 20px | 1.5px |
| Blog Card Meta | 14px | 1.5px |
| Blog Card Buttons | 18px | 1.5px |
| Right Sidebar | 20px | 1.5px |
| Logo | 20px | 1.5px |

## Color States

### Default (Inactive)
- Text Color: `text-neutral-500` or `text-neutral-600`
- Background: Transparent
- Stroke: `currentColor`

### Hover
- Scale: `hover:scale-110`
- Duration: `200ms`
- Transition: All properties

### Active
- Text Color: `text-blue-600` (primary)
- Background: `bg-blue-100` (subtle)
- Fill: `fill="currentColor"` (for icons only)
- Border: Bottom border or background highlight

### Filled Icons
- Used ONLY for active states
- Example: Liked heart is filled, unliked heart is outlined
- Example: Saved bookmark is filled, unsaved is outlined

## Import Pattern

```javascript
// Import specific icons from lucide-react
import { Home, BookOpen, Compass, MessageCircle } from 'lucide-react';

// Import icon system utilities
import { navIcons, IconComponent, getNavIcon } from './Icons';

// Use in component
const Icon = navIcons.home;
<Icon size={18} fill={isActive ? 'currentColor' : 'none'} />
```

## Logo Usage

```javascript
import Logo from './components/Logo';

// Desktop (shows icon + text)
<Logo variant="full" />

// Mobile (icon only)
<Logo variant="icon" />

// Text only
<Logo variant="text" />
```

## Accessibility

All interactive icons include:
- `aria-label` attribute
- Proper semantic meaning
- Clear hover/active states
- Keyboard navigation support
- Screen reader compatible

Example:
```jsx
<button aria-label="Like post">
  <Heart size={18} />
</button>
```

## Animation Pattern

Default smooth animation for all icons:
```javascript
className="transition-all duration-200"
```

Hover scale effect for interactive icons:
```javascript
className="hover:scale-110 transition-all duration-200"
```

## Dark Mode

All icons automatically work in dark mode because they use:
- `currentColor` for inheriting text color
- Tailwind dark: prefixes for text colors
- Proper contrast ratios maintained

Example:
```jsx
<span className="text-neutral-500 dark:text-neutral-400">
  <Calendar size={14} />
</span>
```

## Common Patterns

### Navigation Item with Active State
```jsx
{navItems.map((item) => {
  const Icon = item.icon;
  const isActive = currentView === item.view;
  return (
    <button className={isActive ? 'bg-blue-100' : ''}>
      <Icon 
        size={18}
        fill={isActive ? 'currentColor' : 'none'}
        className="transition-all"
      />
      {item.label}
    </button>
  );
})}
```

### Blog Interaction Button
```jsx
<button className="hover:scale-110 transition-all duration-200">
  <Heart 
    size={18}
    fill={isLiked ? 'currentColor' : 'none'}
    className={isLiked ? 'text-red-500' : 'text-neutral-500'}
  />
</button>
```

### Meta Information
```jsx
<span className="flex items-center gap-1 text-sm text-neutral-500">
  <Calendar size={14} />
  {formatDate(date)}
</span>
```

## Customization

To change icon for a feature:

1. Find the icon in Icons.js
2. Replace with new lucide-react icon
3. Adjust size if needed (use iconStyles reference)
4. Test in component

Example:
```javascript
// In Icons.js
export const navIcons = {
  home: Home,           // Change this line
  myPosts: BookOpen,
  explore: Compass,
  messages: MessageCircle,
};
```

## Browser Support

All lucide-react icons are SVG-based and work in:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

No polyfills needed.

## Performance

Icon system is:
- ✅ Zero bundle size increase (lucide-react already installed)
- ✅ Lazy loaded (tree-shakeable)
- ✅ Optimized SVG rendering
- ✅ No animation performance issues

---

**Last Updated:** December 20, 2025
**System Status:** ✅ Production Ready
