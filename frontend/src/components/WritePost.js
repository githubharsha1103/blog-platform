import React, { useState, useEffect, useRef } from 'react';
import { X, Bold, Italic, Link, ImageIcon, Code, List } from 'lucide-react';

function WritePost({ onClose, onSubmit, isLoading, post = null }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [tags, setTags] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  // Populate fields when editing
  useEffect(() => {
    if (post) {
      setTitle(post.title || '');
      setContent(post.content || '');
      setIsPublic(post.is_public !== false); // Default to true if not specified
      setTags(post.tags ? post.tags.join(', ') : '');
    }
  }, [post]);

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) {
      alert('Please fill in title and content');
      return;
    }
    onSubmit({
      title: title.trim(),
      content: content.trim(),
      is_public: isPublic,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      ...(post && { id: post.id }) // Include post ID when editing
    });
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/upload-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      const imageUrl = data.image_url;

      // Insert image markdown at cursor position or end of content
      const textarea = document.querySelector('textarea');
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const imageMarkdown = `![Image](${imageUrl})`;
      const newContent = content.substring(0, start) + imageMarkdown + content.substring(end);
      setContent(newContent);

      // Reset file input
      event.target.value = '';

    } catch (error) {
      console.error('Image upload error:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleImageButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in backdrop-blur-md">
      <div className="glass-card backdrop-blur-2xl bg-white/90 dark:bg-black/60 border border-white/40 dark:border-white/10 max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-up shadow-3xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-white/20 dark:border-white/10 bg-white/80 dark:bg-black/40 z-10 animate-fade-in-down backdrop-blur-xl">
          <h2 className="text-3xl font-display font-bold text-neutral-900 dark:text-neutral-50">
            {post ? 'Edit Post' : 'Create New Post'}
          </h2>
          <button
            onClick={onClose}
            className="btn-icon"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-neutral-900 dark:text-neutral-50 mb-2">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's on your mind?"
              className="input-base text-lg font-bold"
            />
          </div>

          {/* Rich Editor Toolbar */}
          <div className="flex items-center gap-1 p-2 bg-neutral-100 dark:bg-neutral-700 rounded-lg flex-wrap">
            <button className="btn-icon" title="Bold">
              <Bold size={18} />
            </button>
            <button className="btn-icon" title="Italic">
              <Italic size={18} />
            </button>
            <button className="btn-icon" title="Link">
              <Link size={18} />
            </button>
            <button
              className="btn-icon relative"
              title="Image"
              onClick={handleImageButtonClick}
              disabled={isUploadingImage}
            >
              <ImageIcon size={18} />
              {isUploadingImage && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              )}
            </button>
            <button className="btn-icon" title="Code">
              <Code size={18} />
            </button>
            <button className="btn-icon" title="List">
              <List size={18} />
            </button>
          </div>

          {/* Hidden file input for image upload */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            style={{ display: 'none' }}
          />

          {/* Content */}
          <div>
            <label className="block text-sm font-semibold text-neutral-900 dark:text-neutral-50 mb-2">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your story... (Markdown supported)"
              className="input-base resize-none h-64 font-mono text-sm"
            />
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
              💡 Tip: Use Markdown for formatting
            </p>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-semibold text-neutral-900 dark:text-neutral-50 mb-2">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="react, javascript, web development"
              className="input-base"
            />
          </div>

          {/* Visibility */}
          <div className="bg-neutral-100 dark:bg-neutral-700/50 rounded-lg p-4">
            <h4 className="font-semibold text-neutral-900 dark:text-neutral-50 mb-3">
              Visibility
            </h4>
            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  checked={isPublic}
                  onChange={() => setIsPublic(true)}
                  className="w-4 h-4"
                />
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-50">Public</p>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Anyone can read your post
                  </p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  checked={!isPublic}
                  onChange={() => setIsPublic(false)}
                  className="w-4 h-4"
                />
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-50">Private</p>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Only you can see this post
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 p-6 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (post ? 'Updating...' : 'Publishing...') : (post ? 'Update Post' : 'Publish Post')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default WritePost;
