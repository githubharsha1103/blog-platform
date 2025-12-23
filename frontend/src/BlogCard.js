import { useState } from "react";

function BlogCard({ 
  post, 
  isOwnPost, 
  onDelete, 
  onToggleVisibility, 
  showActions,
  onLike,
  onDislike,
  onAddComment,
  onDeleteComment,
  onFollow,
  onUnfollow,
  currentUsername
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  
  // Calculate reading time (rough estimate: 200 words per minute)
  const wordCount = post.content?.split(/\s+/).length || 0;
  const readingTime = Math.ceil(wordCount / 200);
  
  // Format date - show relative time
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

  // Get excerpt (first 150 characters)
  const excerpt = post.content?.substring(0, 150) + (post.content?.length > 150 ? '...' : '');

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(post.id, commentText);
      setCommentText("");
    }
  };

  return (
    <div className="blog-card">
      <div className="blog-card-header">
        <div>
          <h3>{post.title}</h3>
          <div className="blog-author-info">
            <span className="author-badge">@{post.author}</span>
          </div>
        </div>
        {isOwnPost && showActions && (
          <div className="card-actions">
            <button 
              className="icon-button delete-btn"
              onClick={() => onDelete(post.id)}
              title="Delete post"
            >
              🗑️
            </button>
            <button 
              className="icon-button visibility-btn"
              onClick={() => onToggleVisibility(post.id, post.is_public)}
              title={post.is_public ? "Make private" : "Make public"}
            >
              {post.is_public ? '🌍' : '🔒'}
            </button>
          </div>
        )}

        {!isOwnPost && (
          <div className="card-actions">
            {post.is_following ? (
              <button className="icon-button" onClick={() => onUnfollow(post.author)} title="Unfollow">
                ➖ Unfollow
              </button>
            ) : (
              <button className="icon-button" onClick={() => onFollow(post.author)} title="Follow">
                ➕ Follow
              </button>
            )}
          </div>
        )}
      </div>

      <div className="blog-meta">
        <span>📅 {formatDate(post.created_at)}</span>
        <span>⏱️ {readingTime} min read</span>
        {isOwnPost && (
          <span className={`visibility-badge ${post.is_public ? 'public' : 'private'}`}>
            {post.is_public ? '🌍 Public' : '🔒 Private'}
          </span>
        )}
      </div>

      <p className="blog-excerpt">{excerpt}</p>

      {/* Engagement Section */}
      <div className="blog-engagement">
        <div className="engagement-actions">
          <button 
            className="engagement-button"
            onClick={() => onLike(post.id)}
          >
            👍 {post.likes || 0}
          </button>
          <button 
            className="engagement-button"
            onClick={() => onDislike(post.id)}
          >
            👎 {post.dislikes || 0}
          </button>
          <button 
            className="engagement-button"
            onClick={() => setShowComments(!showComments)}
          >
            💬 {post.comments?.length || 0}
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="comments-section">
          <div className="comments-header">
            <h4>Comments ({post.comments?.length || 0})</h4>
          </div>

          {/* Add Comment Form */}
          <div className="add-comment">
            <textarea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows="3"
            />
            <button 
              className="button"
              onClick={handleAddComment}
              disabled={!commentText.trim()}
            >
              Post Comment
            </button>
          </div>

          {/* Comments List */}
          <div className="comments-list">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((comment) => (
                <div key={comment.id} className="comment">
                  <div className="comment-header">
                    <span className="comment-author">@{comment.author}</span>
                    <span className="comment-time">{formatDate(comment.created_at)}</span>
                    {(isOwnPost || currentUsername === comment.author) && (
                      <button
                        className="icon-button delete-comment-btn"
                        onClick={() => onDeleteComment(post.id, comment.id)}
                        title="Delete comment"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              ))
            ) : (
              <p className="no-comments">No comments yet. Be the first to comment!</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BlogCard;
