import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';

function AdminPanel({ token }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // Fetch all users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:5000/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Error fetching users', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch posts by selected user
  const fetchUserPosts = async (userId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/users/${userId}/posts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserPosts(data.posts || []);
      } else {
        setUserPosts([]);
      }
    } catch (err) {
      console.error('Error fetching user posts', err);
      setUserPosts([]);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleViewUserContent = (user) => {
    setSelectedUser(user);
    fetchUserPosts(user.id);
    setEditingPost(null);
  };

  const handleBackToUsers = () => {
    setSelectedUser(null);
    setUserPosts([]);
    setEditingPost(null);
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        if (selectedUser) {
          fetchUserPosts(selectedUser.id);
        }
      } else {
        alert('Failed to delete post');
      }
    } catch (err) {
      alert('Failed to delete post');
    }
  };

  const handleEditPost = (post) => {
    setEditingPost(post.id);
    setEditTitle(post.title);
    setEditContent(post.content);
  };

  const handleSavePost = async (postId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: editTitle, content: editContent })
      });
      if (res.ok) {
        fetchUserPosts(selectedUser.id);
        setEditingPost(null);
      } else {
        alert('Failed to save post');
      }
    } catch (err) {
      alert('Failed to save post');
    }
  };

  const handleRestrictUser = async (userId) => {
    if (!window.confirm('Restrict this user?')) return;
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/users/${userId}/restrict`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ restricted: true })
      });
      if (res.ok) {
        fetchUsers();
        if (selectedUser?.id === userId) {
          setSelectedUser({ ...selectedUser, restricted: true });
        }
      } else {
        alert('Failed to restrict user');
      }
    } catch (err) {
      alert('Failed to restrict user');
    }
  };

  const handleRemoveRestriction = async (userId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/users/${userId}/restrict`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ restricted: false })
      });
      if (res.ok) {
        fetchUsers();
        if (selectedUser?.id === userId) {
          setSelectedUser({ ...selectedUser, restricted: false });
        }
      } else {
        alert('Failed to remove restriction');
      }
    } catch (err) {
      alert('Failed to remove restriction');
    }
  };

  const handlePromoteUser = async (userId) => {
    if (!window.confirm('Make this user an admin?')) return;
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: 'admin' })
      });
      if (res.ok) {
        fetchUsers();
        if (selectedUser?.id === userId) {
          setSelectedUser({ ...selectedUser, role: 'admin' });
        }
      } else {
        alert('Failed to promote user');
      }
    } catch (err) {
      alert('Failed to promote user');
    }
  };

  const handleDemoteUser = async (userId) => {
    if (!window.confirm('Revoke admin privileges from this user?')) return;
    try {
      const res = await fetch(`http://127.0.0.1:5000/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: 'user' })
      });
      if (res.ok) {
        fetchUsers();
        if (selectedUser?.id === userId) {
          setSelectedUser({ ...selectedUser, role: 'user' });
        }
      } else {
        alert('Failed to demote user');
      }
    } catch (err) {
      alert('Failed to demote user');
    }
  };

  if (loading) return <div className="p-8">Loading admin data...</div>;

  // Users List View
  if (!selectedUser) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-6">Admin Dashboard</h2>

        <section>
          <h3 className="text-xl font-semibold mb-4">Users</h3>
          {users.length === 0 ? (
            <div className="p-4 bg-white/60 rounded">No users found</div>
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-4 bg-white/40 hover:bg-white/60 rounded transition-colors border border-neutral-200/50"
                >
                  <div>
                    <div className="font-semibold">{u.username}</div>
                    <div className="text-sm text-neutral-600">{u.email}</div>
                    <div className="text-xs text-neutral-500 mt-1">Role: <span className="font-medium">{u.role}</span></div>
                    {u.restricted && <div className="text-xs text-red-600 mt-1">🔒 Restricted</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleViewUserContent(u)} className="btn-secondary text-sm">Content</button>
                    {u.role !== 'admin' ? (
                      <button onClick={(e) => { e.stopPropagation(); handlePromoteUser(u.id); }} className="btn-primary text-sm">Make Admin</button>
                    ) : (
                      <button onClick={(e) => { e.stopPropagation(); handleDemoteUser(u.id); }} className="btn-secondary text-sm">Revoke Admin</button>
                    )}
                    {!u.restricted ? (
                      <button onClick={(e) => { e.stopPropagation(); handleRestrictUser(u.id); }} className="btn-danger text-sm">Restrict</button>
                    ) : (
                      <button onClick={(e) => { e.stopPropagation(); handleRemoveRestriction(u.id); }} className="btn-primary text-sm">Unrestrict</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }


  // User Posts View
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <button
        onClick={handleBackToUsers}
        className="flex items-center gap-2 mb-6 text-blue-600 hover:text-blue-700 font-semibold"
      >
        <ChevronLeft size={20} />
        Back to Users
      </button>

      <div className="mb-6">
        <h2 className="text-3xl font-bold">{selectedUser.username}'s Content</h2>
        <p className="text-neutral-600">{selectedUser.email} - Content Management</p>
      </div>

      {userPosts.length === 0 ? (
        <div className="p-6 bg-white/60 rounded text-center">
          <p>This user has no posts.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {userPosts.map((post) => (
            <div key={post.id} className="p-6 bg-white/40 rounded border border-neutral-200/50">
              {editingPost === post.id ? (
                // Edit Mode
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Post title"
                    className="w-full input-base"
                  />
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    placeholder="Post content"
                    rows="4"
                    className="w-full input-base"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSavePost(post.id)}
                      className="btn-primary"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingPost(null)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  <h3 className="text-lg font-semibold mb-2">{post.title}</h3>
                  <p className="text-neutral-700 mb-3">{post.content}</p>
                  <div className="text-xs text-neutral-500 mb-4">
                    <span className="inline-block mr-4">Topic: <span className="font-medium">{post.topic || 'General'}</span></span>
                    <span className="inline-block">Likes: <span className="font-medium">{post.likes || 0}</span></span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditPost(post)}
                      className="btn-secondary text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="btn-danger text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;

