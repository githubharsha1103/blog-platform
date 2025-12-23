import { useEffect, useState, useCallback } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import RightSidebar from "./components/RightSidebar";
import BlogCard from "./components/BlogCard";
import WritePost from "./components/WritePost";
import AdminPanel from "./components/AdminPanel";
import PostView from "./components/PostView";
import Profile from "./components/Profile";

function Posts({ onLogout }) {
  const [posts, setPosts] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [currentView, setCurrentView] = useState("feed");
  const [currentPostId, setCurrentPostId] = useState(null);
  const [username, setUsername] = useState("");
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [followRefreshTrigger, setFollowRefreshTrigger] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");


  const token = localStorage.getItem("token");

  // Get current user info
  useEffect(() => {
    const getUserInfo = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/user", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setUsername(data.username || "User");
      } catch (err) {
        console.log("Could not fetch user info");
      }
    };
    if (token) getUserInfo();
  }, [token]);

  // Fetch posts based on current view
  const fetchPosts = useCallback(async () => {
    try {
      let url = "http://127.0.0.1:5000/posts";
      const headers = { Authorization: `Bearer ${token}` };

      if (currentView === "mine") {
        url = "http://127.0.0.1:5000/my-posts";
      } else if (currentView === "saved") {
        url = "http://127.0.0.1:5000/bookmarks/my-bookmarks";
      } else if (currentView.startsWith("category-")) {
        // Extract category from view (e.g., "category-tech" -> "Technology")
        const categoryId = currentView.replace("category-", "");
        const categoryMap = {
          'tech': 'Technology',
          'design': 'Design',
          'business': 'Business',
          'writing': 'Writing',
          'tutorial': 'Tutorial'
        };
        const topic = categoryMap[categoryId];
        if (topic) {
          url = `http://127.0.0.1:5000/posts?topic=${encodeURIComponent(topic)}`;
        }
      }

      // Add search query to URL if present (only for feed view)
      if (searchQuery.trim() && currentView === "feed") {
        const separator = url.includes('?') ? '&' : '?';
        url += `${separator}search=${encodeURIComponent(searchQuery.trim())}`;
      }

      // For public posts route, don't require authentication
      const requestHeaders = currentView === "feed" && !token ? {} : headers;

      const res = await fetch(url, { headers: requestHeaders });
      const data = await res.json();
      const postsList = data.posts || data;

      if (currentView === "mine") {
        setMyPosts(postsList);
      } else if (currentView === "saved") {
        setSavedPosts(postsList);
      } else {
        setPosts(postsList);
      }
    } catch (err) {
      console.log("Error fetching posts:", err);
    }
  }, [currentView, token, searchQuery]);

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentView, token, searchQuery]);

  // Create or edit a post
  const createPost = async (postData) => {
    setIsCreatingPost(true);
    try {
      const isEditing = postData.id;
      const method = isEditing ? "PATCH" : "POST";
      const url = isEditing ? `http://127.0.0.1:5000/posts/${postData.id}` : "http://127.0.0.1:5000/posts";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: postData.title,
          content: postData.content,
          is_public: postData.is_public
        })
      });

      if (res.ok) {
        setShowWriteModal(false);
        setEditingPost(null);
        fetchPosts();
      } else {
        alert(`Error ${isEditing ? 'updating' : 'creating'} post`);
      }
    } catch (err) {
      alert(`Error ${postData.id ? 'updating' : 'creating'} post`);
    } finally {
      setIsCreatingPost(false);
    }
  };

  // Handle editing a post
  const handleEditPost = (post) => {
    setEditingPost(post);
    setShowWriteModal(true);
  };

  // Delete a post
  const deletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) {
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/posts/${postId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        fetchPosts();
      } else {
        alert("Error deleting post");
      }
    } catch (err) {
      alert("Error deleting post");
    }
  };

  // Toggle post visibility
  const toggleVisibility = async (postId, currentPublic) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/posts/${postId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_public: !currentPublic })
      });

      if (res.ok) {
        fetchPosts();
      } else {
        alert("Error updating post visibility");
      }
    } catch (err) {
      alert("Error updating post visibility");
    }
  };

  // Follow user - immediately update UI
  const followUser = async (usernameToFollow) => {
    // Immediately update posts to show as following
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.author === usernameToFollow
          ? { ...post, is_following: true }
          : post
      )
    );

    // Trigger Messages refresh immediately
    setFollowRefreshTrigger(prev => prev + 1);

    // Make API call in background
    try {
      const res = await fetch(`http://127.0.0.1:5000/users/${usernameToFollow}/follow`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        // Revert if failed
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post.author === usernameToFollow
              ? { ...post, is_following: false }
              : post
          )
        );
      }
    } catch (err) {
      console.log("Error following user");
      // Revert on error
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.author === usernameToFollow
            ? { ...post, is_following: false }
            : post
        )
      );
    }
  };

  // Unfollow user - immediately update UI
  const unfollowUser = async (usernameToUnfollow) => {
    // Immediately update posts to show as unfollowing
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.author === usernameToUnfollow
          ? { ...post, is_following: false }
          : post
      )
    );

    // Trigger Messages refresh immediately
    setFollowRefreshTrigger(prev => prev + 1);

    // Make API call in background
    try {
      const res = await fetch(`http://127.0.0.1:5000/users/${usernameToUnfollow}/unfollow`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        // Revert if failed
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post.author === usernameToUnfollow
              ? { ...post, is_following: true }
              : post
          )
        );
      }
    } catch (err) {
      console.log("Error unfollowing user");
      // Revert on error
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.author === usernameToUnfollow
            ? { ...post, is_following: true }
            : post
        )
      );
    }
  };

  // Like post
  const likePost = async (postId, updateLikesCallback) => {
    // Immediately update likes count
    const updateLikes = (posts) =>
      posts.map(post =>
        post.id === postId
          ? { ...post, likes: (post.likes || 0) + 1 }
          : post
      );

    setPosts(prevPosts => updateLikes(prevPosts));
    setMyPosts(prevPosts => updateLikes(prevPosts));
    setSavedPosts(prevPosts => updateLikes(prevPosts));

    // Call optional callback for single post updates (like in PostView)
    if (updateLikesCallback) {
      updateLikesCallback(1); // delta = 1 for like
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/posts/${postId}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        // Revert on failure
        const revertLikes = (posts) =>
          posts.map(post =>
            post.id === postId
              ? { ...post, likes: Math.max(0, (post.likes || 0) - 1) }
              : post
          );

        setPosts(prevPosts => revertLikes(prevPosts));
        setMyPosts(prevPosts => revertLikes(prevPosts));
        setSavedPosts(prevPosts => revertLikes(prevPosts));

        // Revert callback
        if (updateLikesCallback) {
          updateLikesCallback(-1); // delta = -1 for revert
        }
      }
    } catch (err) {
      console.log("Error liking post");
      // Revert on error
      const revertLikes = (posts) =>
        posts.map(post =>
          post.id === postId
            ? { ...post, likes: Math.max(0, (post.likes || 0) - 1) }
            : post
        );

      setPosts(prevPosts => revertLikes(prevPosts));
      setMyPosts(prevPosts => revertLikes(prevPosts));
      setSavedPosts(prevPosts => revertLikes(prevPosts));

      // Revert callback
      if (updateLikesCallback) {
        updateLikesCallback(-1); // delta = -1 for revert
      }
    }
  };

  // Dislike post
  const dislikePost = async (postId, updateLikesCallback) => {
    // Immediately update likes count
    const updateLikes = (posts) =>
      posts.map(post =>
        post.id === postId
          ? { ...post, likes: Math.max(0, (post.likes || 0) - 1) }
          : post
      );

    setPosts(prevPosts => updateLikes(prevPosts));
    setMyPosts(prevPosts => updateLikes(prevPosts));
    setSavedPosts(prevPosts => updateLikes(prevPosts));

    // Call optional callback for single post updates (like in PostView)
    if (updateLikesCallback) {
      updateLikesCallback(-1); // delta = -1 for dislike
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/posts/${postId}/dislike`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        // Revert on failure
        const revertLikes = (posts) =>
          posts.map(post =>
            post.id === postId
              ? { ...post, likes: (post.likes || 0) + 1 }
              : post
          );

        setPosts(prevPosts => revertLikes(prevPosts));
        setMyPosts(prevPosts => revertLikes(prevPosts));
        setSavedPosts(prevPosts => revertLikes(prevPosts));

        // Revert callback
        if (updateLikesCallback) {
          updateLikesCallback(1); // delta = 1 for revert
        }
      }
    } catch (err) {
      console.log("Error disliking post");
      // Revert on error
      const revertLikes = (posts) =>
        posts.map(post =>
          post.id === postId
            ? { ...post, likes: (post.likes || 0) + 1 }
            : post
        );

      setPosts(prevPosts => revertLikes(prevPosts));
      setMyPosts(prevPosts => revertLikes(prevPosts));
      setSavedPosts(prevPosts => revertLikes(prevPosts));

      // Revert callback
      if (updateLikesCallback) {
        updateLikesCallback(1); // delta = 1 for revert
      }
    }
  };

  // Add comment
  const addComment = async (postId, commentText) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: commentText })
      });

      if (res.ok) {
        fetchPosts();
      } else {
        alert("Error adding comment");
      }
    } catch (err) {
      alert("Error adding comment");
    }
  };

  // Delete comment
  const deleteComment = async (postId, commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/posts/${postId}/comments/${commentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        fetchPosts();
      } else {
        alert("Error deleting comment");
      }
    } catch (err) {
      alert("Error deleting comment");
    }
  };

  // Bookmark post
  const bookmarkPost = async (postId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/bookmarks/posts/${postId}/bookmark`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        // Refresh saved posts if we're on the saved view
        if (currentView === "saved") {
          fetchPosts();
        }
      } else {
        alert("Error bookmarking post");
      }
    } catch (err) {
      alert("Error bookmarking post");
    }
  };

  // Unbookmark post
  const unbookmarkPost = async (postId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/bookmarks/posts/${postId}/unbookmark`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        // Refresh saved posts if we're on the saved view
        if (currentView === "saved") {
          fetchPosts();
        }
      } else {
        alert("Error removing bookmark");
      }
    } catch (err) {
      alert("Error removing bookmark");
    }
  };

  // Handle navigation
  const handleNavigate = (view) => {
    if (view === "write") {
      setShowWriteModal(true);
    } else {
      setCurrentView(view);
      setCurrentPostId(null); // Clear post view when navigating
    }
  };

  // Handle viewing a single post
  const handleViewPost = (postId) => {
    setCurrentPostId(postId);
  };

  // Handle going back from post view
  const handleBackFromPost = () => {
    setCurrentPostId(null);
  };


  // Handle search
  const handleSearch = (query) => {
    setSearchQuery(query.trim());
    // Reset to feed view when searching
    if (currentView !== "feed") {
      setCurrentView("feed");
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout();
  };

  // Get display posts based on current view
  let displayPosts = [];
  if (currentView === "mine") {
    displayPosts = myPosts;
  } else if (currentView === "saved") {
    displayPosts = savedPosts;
  } else if (currentView === "explore") {
    displayPosts = posts.slice().sort((a, b) => (b.likes || 0) - (a.likes || 0));
  } else if (currentView.startsWith("category-")) {
    displayPosts = posts; // Category-filtered posts are stored in posts state
    console.log(`Category view: ${currentView}, displaying ${displayPosts.length} posts`);
  } else {
    displayPosts = posts;
  }


  // Post View
  if (currentPostId) {
    return (
      <PostView
        postId={currentPostId}
        onBack={handleBackFromPost}
        token={token}
        currentUsername={username}
        onFollow={followUser}
        onUnfollow={unfollowUser}
        onLike={likePost}
        onDislike={dislikePost}
        onBookmark={bookmarkPost}
        onUnbookmark={unbookmarkPost}
      />
    );
  }

  // Profile view
  if (currentView === "profile") {
    return (
      <Profile
        onBack={() => setCurrentView("feed")}
        token={token}
      />
    );
  }

  // Admin / Dashboard view
  if (currentView === "dashboard") {
    return (
      <>
        <Navbar
          username={username}
          onLogout={handleLogout}
          onNavigate={handleNavigate}
          currentView={currentView}
          searchQuery={searchQuery}
          onSearch={handleSearch}
        />
        <div className="bg-neutral-50 dark:bg-neutral-900 min-h-screen">
          <AdminPanel token={token} />
        </div>
      </>
    );
  }

  return (
    <div className="bg-neutral-50 dark:bg-neutral-900 min-h-screen">
      <Navbar
        username={username}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        currentView={currentView}
      />

      <div className="flex relative">
        {/* Animated background elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-floating"></div>
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-floating" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-pink-500/5 rounded-full blur-3xl animate-smooth-pulse"></div>
        </div>

        <Sidebar currentView={currentView} onNavigate={handleNavigate} />

        {/* Main Content */}
        <main className="flex-1 min-h-screen relative z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Posts Feed - 2 columns on large screen, 1 on others */}
            <div className="lg:col-span-2 space-y-6">
              {/* Feed Header */}
              <div className="animate-fade-in-up">
                <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent mb-2 underline-accent animate-gradient-flow bg-gradient-animated">
                  {currentView === "mine"
                    ? "My Stories"
                    : currentView === "saved"
                    ? "Saved Posts"
                    : currentView === "explore"
                    ? "Trending Now"
                    : currentView.startsWith("category-")
                    ? (() => {
                        const categoryId = currentView.replace("category-", "");
                        const categoryNames = {
                          'tech': 'Technology',
                          'design': 'Design',
                          'business': 'Business',
                          'writing': 'Writing',
                          'tutorial': 'Tutorial'
                        };
                        return categoryNames[categoryId] || "Category";
                      })()
                    : "Your Feed"}
                </h1>
                <p className="text-neutral-600 dark:text-neutral-300 text-lg font-medium transition-smooth">
                  {displayPosts.length} {displayPosts.length === 1 ? "post" : "posts"} found
                </p>
              </div>

              {/* Posts List */}
              {displayPosts.length > 0 ? (
                displayPosts.map((post) => (
                  <BlogCard
                    key={post.id}
                    post={post}
                    isOwnPost={post.author === username}
                    onClick={() => handleViewPost(post.id)}
                    onDelete={deletePost}
                    onToggleVisibility={toggleVisibility}
                    onEdit={handleEditPost}
                    hideVisibilityToggle={currentView === "mine" || currentView === "feed"}
                    hideThreeDotsMenu={currentView === "feed"}
                    hideVisibilityInMenu={currentView === "mine"}
                    onLike={likePost}
                    onDislike={dislikePost}
                    onAddComment={addComment}
                    onDeleteComment={deleteComment}
                    onFollow={followUser}
                    onUnfollow={unfollowUser}
                    onBookmark={bookmarkPost}
                    onUnbookmark={unbookmarkPost}
                    currentUsername={username}
                    showActions={post.author === username}
                    isAuthenticated={!!token}
                  />
                ))
              ) : (
                <div className="card p-12 text-center animate-fade-in-up">
                  <p className="text-2xl mb-2">
                    {currentView === "mine" ? "📭" : currentView === "saved" ? "🔖" : currentView.startsWith("category-") ? "📂" : "📪"}
                  </p>
                  <h3 className="text-2xl font-title font-bold text-neutral-900 dark:text-neutral-50 mb-2">
                    {currentView === "mine"
                      ? "No stories yet"
                      : currentView === "saved"
                      ? "No saved posts yet"
                      : currentView.startsWith("category-")
                      ? (() => {
                          const categoryId = currentView.replace("category-", "");
                          const categoryNames = {
                            'tech': 'Technology',
                            'design': 'Design',
                            'business': 'Business',
                            'writing': 'Writing',
                            'tutorial': 'Tutorial'
                          };
                          return `No ${categoryNames[categoryId] || "category"} posts yet`;
                        })()
                      : "No posts available"}
                  </h3>
                  <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                    {currentView === "mine"
                      ? "Start writing your first blog post to share your thoughts!"
                      : currentView === "saved"
                      ? "Bookmark posts you want to read later by clicking the bookmark icon!"
                      : currentView.startsWith("category-")
                      ? "Check back later for posts in this category."
                      : "Check back later for new posts from the community."}
                  </p>
                  {currentView === "mine" && (
                    <button
                      onClick={() => handleNavigate("write")}
                      className="btn-primary mt-4"
                    >
                      Write Your First Post
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <RightSidebar username={username} token={token} refreshTrigger={followRefreshTrigger} />
          </div>
        </main>
      </div>

      {/* Write Post Modal */}
      {showWriteModal && (
        <WritePost
          onClose={() => {
            setShowWriteModal(false);
            setEditingPost(null);
          }}
          onSubmit={createPost}
          isLoading={isCreatingPost}
          post={editingPost}
        />
      )}
    </div>
  );
}

export default Posts;
