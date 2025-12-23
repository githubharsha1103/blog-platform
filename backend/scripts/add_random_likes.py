#!/usr/bin/env python3
import os
import sys
import random

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app, db
from app.models.post import Post
from app.models.post_meta import PostMeta

def add_random_likes():
    with app.app_context():
        db.create_all()
        
        posts = Post.query.all()
        if not posts:
            print('No posts found')
            return
        
        # For each post, add random likes (0-500)
        for post in posts:
            meta = PostMeta.query.filter_by(post_id=post.id).first()
            if meta:
                # Add random likes between 0 and 500
                random_likes = random.randint(0, 500)
                meta.likes = random_likes
        
        db.session.commit()
        print(f'Added random likes to {len(posts)} posts')

if __name__ == '__main__':
    add_random_likes()
