import React, { useEffect, useState } from 'react';
import { Mail, Users, TrendingUp } from 'lucide-react';

function RightSidebar({ username, token, refreshTrigger }) {
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [popularTopics, setPopularTopics] = useState([]);
  const [userStats, setUserStats] = useState({ posts: 0, followers: 0, following: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch trending posts
        const postsRes = await fetch('http://127.0.0.1:5000/trending/posts');
        if (postsRes.ok) {
          const data = await postsRes.json();
          setTrendingPosts(data.posts || []);
        }

        // Fetch trending topics
        const topicsRes = await fetch('http://127.0.0.1:5000/trending/topics');
        if (topicsRes.ok) {
          const data = await topicsRes.json();
          setPopularTopics(data.topics || []);
        }

        // Fetch user stats if authenticated
        if (token) {
           const userRes = await fetch('http://127.0.0.1:5000/user', {
             headers: { Authorization: `Bearer ${token}` }
           });

           if (userRes.ok) {
             const userData = await userRes.json();
             const statsRes = await fetch(`http://127.0.0.1:5000/trending/user/${userData.id}/stats`, {
               headers: { Authorization: `Bearer ${token}` }
             });
             if (statsRes.ok) {
               const stats = await statsRes.json();
               setUserStats({
                 posts: stats.posts,
                 followers: stats.followers,
                 following: stats.following
               });
             }
           }
         }
      } catch (err) {
        console.error('Error fetching sidebar data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, refreshTrigger]);

  // Dummy users to follow
  const suggestedUsers = [
    { id: 1, name: 'Emma Wilson', role: 'Designer' },
    { id: 2, name: 'James Brown', role: 'Full Stack Dev' },
    { id: 3, name: 'Lisa Anderson', role: 'Product Manager' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-80 gap-6 pb-8 animate-fade-in">
      {/* Profile Summary Card */}
      <div className="glass-card backdrop-blur-lg bg-white/50 dark:bg-black/30 border border-white/30 dark:border-white/10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
            {username.charAt(0).toUpperCase()}
          </div>
          <h3 className="font-bold text-lg text-neutral-900 dark:text-neutral-50">{username}</h3>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">@{username.toLowerCase()}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 py-4 border-y border-neutral-200 dark:border-neutral-700">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{userStats.posts}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Posts</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{userStats.followers}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Followers</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{userStats.following}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Following</p>
          </div>
        </div>

        <button className="w-full btn-primary mt-4">
          Edit Profile
        </button>
      </div>

      {/* Newsletter Subscribe Card */}
      <div className="glass-card backdrop-blur-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-300/30 dark:border-blue-400/20 animate-fade-in-up transition-all duration-500" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-start gap-3 mb-3">
          <Mail className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-bold text-neutral-900 dark:text-neutral-50">Newsletter</h4>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Stay updated with latest posts</p>
          </div>
        </div>
        <input
          type="email"
          placeholder="Your email"
          className="input-base w-full mb-3"
        />
        <button className="w-full btn-primary text-sm">
          Subscribe
        </button>
      </div>

      {/* Trending Posts */}
      <div className="glass-card backdrop-blur-lg bg-white/50 dark:bg-black/30 border border-white/30 dark:border-white/10 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={20} className="text-red-500" />
          <h3 className="font-bold text-neutral-900 dark:text-neutral-50">Trending Now</h3>
        </div>

        <div className="space-y-4">
          {trendingPosts.length === 0 ? (
            <p className="text-sm text-neutral-500">No trending posts yet</p>
          ) : (
            trendingPosts.map((post, idx) => (
              <div
                key={post.id}
                className="pb-4 last:pb-0 border-b border-neutral-200 dark:border-neutral-700 last:border-0 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 p-2 rounded cursor-pointer transition-colors"
              >
                <div className="flex items-start gap-2">
                  <span className="font-bold text-primary-600 dark:text-primary-400 text-lg">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-neutral-900 dark:text-neutral-50 line-clamp-2">
                      {post.title}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                      by {post.author} • {post.likes} likes
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Popular Tags */}
      <div className="glass-card backdrop-blur-lg bg-white/50 dark:bg-black/30 border border-white/30 dark:border-white/10 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <h3 className="font-bold text-neutral-900 dark:text-neutral-50 mb-4">Popular Topics</h3>
        <div className="flex flex-wrap gap-2">
          {popularTopics.length === 0 ? (
            <p className="text-xs text-neutral-500">No topics yet</p>
          ) : (
            popularTopics.map((topic) => (
              <button
                key={topic.name}
                className="badge-neutral hover:opacity-80 transition-opacity text-xs cursor-pointer"
              >
                #{topic.name}
                <span className="ml-1 text-neutral-500">({topic.posts})</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Who to Follow */}
      <div className="glass-card backdrop-blur-lg bg-white/50 dark:bg-black/30 border border-white/30 dark:border-white/10 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <div className="flex items-center gap-2 mb-4">
          <Users size={20} className="text-secondary-600 dark:text-secondary-400" />
          <h3 className="font-bold text-neutral-900 dark:text-neutral-50">Who to Follow</h3>
        </div>

        <div className="space-y-3">
          {suggestedUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm text-neutral-900 dark:text-neutral-50">
                  {user.name}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {user.role}
                </p>
              </div>
              <button className="btn-primary text-xs py-1 px-3">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Links */}
      <div className="text-center text-xs text-neutral-500 dark:text-neutral-400 space-y-1">
        <div className="flex justify-center gap-4 flex-wrap">
          <button type="button" className="hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors font-medium">About</button>
          <button type="button" className="hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors font-medium">Privacy</button>
          <button type="button" className="hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors font-medium">Terms</button>
        </div>
        <p>© 2025 BlogHub. All rights reserved.</p>
      </div>
    </aside>
  );
}

export default RightSidebar;
