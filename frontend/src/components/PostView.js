import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Bookmark, Share2, ArrowLeft, Calendar, Clock, Flame, User, Plus, Check } from 'lucide-react';

function PostView({ postId, onBack, token, currentUsername, onFollow, onUnfollow, onLike, onDislike, onBookmark, onUnbookmark }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      setLoading(true);

      // Prepare headers - only include Authorization if token exists
      const headers = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`http://127.0.0.1:5000/posts/${postId}`, { headers });

      if (!response.ok) {
        throw new Error('Post not found');
      }

      const postData = await response.json();
      setPost(postData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

  const handleLike = () => {
    const updateLikes = (delta) => {
      setPost(prev => ({ ...prev, likes: Math.max(0, (prev.likes || 0) + delta) }));
    };

    if (isLiked) {
      onDislike(post.id, updateLikes);
    } else {
      onLike(post.id, updateLikes);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50 mb-4">
            Post Not Found
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6">
            The post you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <button
            onClick={onBack}
            className="btn-primary flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            Back to Feed
          </button>
        </div>
      </div>
    );
  }

  const authorInitial = post.author?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-50 transition-colors mb-4"
          >
            <ArrowLeft size={18} />
            Back to Feed
          </button>
        </div>
      </div>

      {/* Post Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Post Header */}
        <header className="mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4 flex-1">
              {/* Author Avatar */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                {authorInitial}
              </div>

              {/* Author Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <h3 className="font-semibold text-xl text-neutral-900 dark:text-neutral-50">
                    {post.author}
                  </h3>
                  {post.is_following && (
                    <span className="badge-secondary text-sm">Following</span>
                  )}
                </div>
                <p className="text-neutral-500 dark:text-neutral-400">
                  @{post.author?.toLowerCase()}
                </p>
              </div>
            </div>

            {/* Follow Button - Only show for non-own posts */}
            {post.author !== currentUsername && (
              <div className="flex-shrink-0">
                <button
                  onClick={async () => {
                    setIsFollowLoading(true);
                    if (post.is_following) {
                      await onUnfollow(post.author);
                      setPost(prev => ({ ...prev, is_following: false }));
                    } else {
                      await onFollow(post.author);
                      setPost(prev => ({ ...prev, is_following: true }));
                    }
                    setIsFollowLoading(false);
                  }}
                  disabled={isFollowLoading}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 ${
                    post.is_following
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800'
                      : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                  } ${isFollowLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {post.is_following ? (
                    <>
                      <Check size={18} />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      <span>{isFollowLoading ? 'Following...' : 'Follow'}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Post Title */}
          <h1 className="text-4xl lg:text-5xl font-title font-bold text-neutral-900 dark:text-neutral-50 mb-6 leading-tight">
            {post.title}
          </h1>

          {/* Post Meta */}
          <div className="flex items-center gap-6 text-neutral-500 dark:text-neutral-400 mb-6 flex-wrap">
            <span className="flex items-center gap-2">
              <Calendar size={16} />
              {formatDate(post.created_at)}
            </span>
            <span className="flex items-center gap-2">
              <Clock size={16} />
              {Math.ceil(post.content?.split(/\s+/).length / 200) || 1} min read
            </span>
            <span className="flex items-center gap-2">
              <Flame size={16} />
              {post.likes || 0} likes
            </span>
          </div>

          {/* Visibility Badge */}
          <div className="mb-6">
            <span className={`badge text-sm flex items-center gap-1 w-fit ${
              post.is_public
                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200'
            }`}>
              {post.is_public ? (
                <>
                  <User size={14} />
                  Public
                </>
              ) : (
                <>
                  <User size={14} />
                  Private
                </>
              )}
            </span>
          </div>
        </header>

        {/* Post Content */}
        <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
          <div className="bg-white dark:bg-neutral-800 rounded-lg p-8 shadow-sm border border-neutral-200 dark:border-neutral-700">
            <div className="whitespace-pre-wrap text-neutral-800 dark:text-neutral-200 leading-relaxed">
              {post.content}
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {['React', 'JavaScript', 'Web Development'].map((tag) => (
              <span key={tag} className="badge-neutral text-sm cursor-pointer hover:opacity-80 transition-opacity">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Engagement Section */}
        <div className="flex items-center justify-between pt-8 border-t border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-110 ${
                isLiked
                  ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                  : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700'
              }`}
            >
              <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} className="transition-all duration-200" />
              <span className="text-lg font-medium">{post.likes || 0}</span>
            </button>

            <button className="flex items-center gap-3 px-4 py-3 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-105">
              <MessageCircle size={20} className="transition-all duration-200" />
              <span className="text-lg font-medium">0</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleBookmark}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-110 ${
                isSaved
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
                  : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700'
              }`}
              title={isSaved ? 'Remove bookmark' : 'Bookmark post'}
            >
              <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} className="transition-all duration-200" />
            </button>

            <button className="flex items-center gap-3 px-4 py-3 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-all duration-300 smooth-hover transform hover:scale-105">
              <Share2 size={20} className="transition-all duration-200" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export default PostView;