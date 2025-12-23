import React, { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Bookmark, Share2, Trash2, Eye, EyeOff, Flame, Calendar, Clock, X, Users, Plus, Check, MoreHorizontal } from 'lucide-react';

function BlogCard({
  post,
  isOwnPost,
  onClick,
  onDelete,
  onToggleVisibility,
  onEdit,
  showActions,
  hideVisibilityToggle = false,
  hideThreeDotsMenu = false,
  hideVisibilityInMenu = false,
  onLike,
  onDislike,
  onAddComment,
  onDeleteComment,
  onFollow,
  onUnfollow,
  onBookmark,
  onUnbookmark,
  currentUsername,
  isAuthenticated = false
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [showFollowSuccess, setShowFollowSuccess] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Calculate reading time
  const wordCount = post.content?.split(/\s+/).length || 0;
  const readingTime = Math.ceil(wordCount / 200);

  // Format date - relative time
  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get excerpt
  const excerpt = post.content?.substring(0, 150) + (post.content?.length > 150 ? '...' : '');

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(post.id, commentText);
      setCommentText('');
    }
  };

  const handleLike = () => {
    if (isLiked) {
      onDislike(post.id);
    } else {
      onLike(post.id);
    }
    setIsLiked(!isLiked);
  };

  const handleBookmark = async () => {
    if (isSaved) {
      await onUnbookmark(post.id);
      setIsSaved(false);
    } else {
      await onBookmark(post.id);
      setIsSaved(true);
    }
  };

  const authorInitial = post.author?.charAt(0).toUpperCase() || 'U';

  return (
    <article
      className="glass-card backdrop-blur-lg bg-white/50 dark:bg-black/30 border border-white/30 dark:border-white/10 hover:shadow-3xl animate-fade-in-up transition-all duration-500 transform hover:-translate-y-1 group cursor-pointer"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Author Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {authorInitial}
          </div>

          {/* Author Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-neutral-900 dark:text-neutral-50">
                {post.author}
              </h4>
              {post.is_following && (
                <span className="badge-secondary text-xs">Following</span>
              )}
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              @{post.author?.toLowerCase()}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Follow Button - Show for non-own posts */}
          {!isOwnPost && (
            <div className="relative">
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  setIsFollowLoading(true);
                  if (post.is_following) {
                    await onUnfollow(post.author);
                  } else {
                    await onFollow(post.author);
                    // Show success animation only when following
                    setShowFollowSuccess(true);
                    setTimeout(() => setShowFollowSuccess(false), 2000);
                  }
                  setIsFollowLoading(false);
                }}
                disabled={isFollowLoading}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 hover:scale-105 ${
                  post.is_following
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800'
                    : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                } ${isFollowLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                title={post.is_following ? 'Unfollow' : 'Follow'}
              >
                {post.is_following ? (
                  <>
                    <Check size={16} />
                    <span className="text-sm">Following</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    <span className="text-sm">{isFollowLoading ? 'Following...' : 'Follow'}</span>
                  </>
                )}
              </button>

              {/* Success Animation - Tick Mark */}
              {showFollowSuccess && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="animate-bounce-scale">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                      <Check size={16} className="text-white" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* More Options Menu - Only show for own posts and when not hidden */}
          {isOwnPost && !hideThreeDotsMenu && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-all duration-200 hover:scale-105"
                title="More options"
              >
                <MoreHorizontal size={18} />
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-neutral-800 rounded-lg shadow-hover border border-neutral-200 dark:border-neutral-700 animate-fade-in z-10">
                  <div className="py-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(post);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 flex items-center gap-3 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                    >
                      <svg size={18} className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Edit Post</span>
                    </button>
                    {!hideVisibilityInMenu && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleVisibility(post.id, post.is_public);
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 flex items-center gap-3 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                      >
                        {post.is_public ? (
                          <>
                            <EyeOff size={18} />
                            <span>Make Private</span>
                          </>
                        ) : (
                          <>
                            <Eye size={18} />
                            <span>Make Public</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Visibility Badge */}
      {isOwnPost && (
        <div className="mb-3">
          <span className={`badge text-xs flex items-center gap-1 w-fit ${
            post.is_public
              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200'
          }`}>
            {post.is_public ? (
              <>
                <Eye size={12} />
                Public
              </>
            ) : (
              <>
                <EyeOff size={12} />
                Private
              </>
            )}
          </span>
        </div>
      )}

      {/* Title */}
      <h3 className="text-2xl font-title font-bold text-neutral-900 dark:text-neutral-50 mb-3 line-clamp-2 group-hover:gradient-text transition-all duration-300 cursor-pointer smooth-hover">
        {post.title}
      </h3>

      {/* Meta Info */}
      <div className="flex items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400 mb-3 flex-wrap">
        <span className="flex items-center gap-1">
          <Calendar size={14} />
          {formatDate(post.created_at)}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={14} />
          {readingTime} min read
        </span>
        {Math.random() > 0.5 && (
          <span className="flex items-center gap-1 text-red-500">
            <Flame size={14} />
            Trending
          </span>
        )}
      </div>

      {/* Excerpt */}
      <p className="text-neutral-700 dark:text-neutral-300 mb-4 line-clamp-2">
        {excerpt}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {['React', 'JavaScript', 'Web Development'].map((tag) => (
          <span key={tag} className="badge-neutral text-xs cursor-pointer hover:opacity-80 transition-opacity">
            #{tag}
          </span>
        ))}
      </div>

      {/* Engagement Section */}
      <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
            disabled={!isAuthenticated}
            title={isAuthenticated ? 'Like post' : 'Login to like posts'}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 smooth-hover transform ${
              isAuthenticated ? 'hover:scale-110' : 'cursor-not-allowed opacity-50'
            } ${
              isLiked
                ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700'
            }`}
          >
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} className="transition-all duration-200" />
            <span className="text-sm font-medium">{post.likes || 0}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowComments(!showComments);
            }}
            className="flex items-center gap-2 px-3 py-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-105"
          >
            <MessageCircle size={18} className="transition-all duration-200" />
            <span className="text-sm font-medium">{post.comments?.length || 0}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Visibility Toggle Button - Only for own posts and when not hidden */}
          {isOwnPost && !hideVisibilityToggle && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleVisibility(post.id, post.is_public);
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-110 ${
                post.is_public
                  ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-800/30'
                  : 'text-green-600 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-800/30'
              }`}
              title={post.is_public ? 'Make Private' : 'Make Public'}
            >
              {post.is_public ? (
                <EyeOff size={18} className="transition-all duration-200" />
              ) : (
                <Eye size={18} className="transition-all duration-200" />
              )}
              <span className="text-sm font-medium">
                {post.is_public ? 'Make Private' : 'Make Public'}
              </span>
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleBookmark();
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-110 ${
              isSaved
                ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
                : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700'
            }`}
            title={isSaved ? 'Remove bookmark' : 'Bookmark post'}
          >
            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} className="transition-all duration-200" />
          </button>
          <button
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 px-3 py-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-105"
          >
            <Share2 size={18} className="transition-all duration-200" />
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-700 animate-slide-in">
          <h4 className="font-semibold text-neutral-900 dark:text-neutral-50 mb-4">
            Comments ({post.comments?.length || 0})
          </h4>

          {/* Add Comment */}
          <div className="mb-6">
            <textarea
              placeholder="Share your thoughts..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="input-base mb-3 resize-none"
              rows="3"
            />
            <button
              onClick={handleAddComment}
              disabled={!commentText.trim()}
              className="btn-primary"
            >
              Post Comment
            </button>
          </div>

          {/* Comments List */}
          <div className="space-y-4">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((comment) => (
                <div key={comment.id} className="bg-neutral-50 dark:bg-neutral-700/50 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-neutral-900 dark:text-neutral-50">
                        @{comment.author}
                      </p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        {formatDate(comment.created_at)}
                      </p>
                    </div>
                    {(isOwnPost || currentUsername === comment.author) && (
                      <button
                        onClick={() => onDeleteComment(post.id, comment.id)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                        title="Delete comment"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300">{comment.text}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-neutral-500 dark:text-neutral-400 py-4">
                No comments yet. Be the first to share your thoughts!
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default BlogCard;
