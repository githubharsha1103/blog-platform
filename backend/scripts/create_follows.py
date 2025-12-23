#!/usr/bin/env python3
import os
import sys
import random

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app, db
from app.models.user import User
from app.models.follow import Follow

def create_follow_relationships():
    with app.app_context():
        db.create_all()  # Ensure all tables exist
        # Get all users
        users = User.query.all()
        if not users:
            print('No users found')
            return

        # Create random follow relationships
        for user in users:
            # Each user follows 3-7 other random users
            follow_count = random.randint(3, 7)
            candidates = [u for u in users if u.id != user.id]
            
            if candidates:
                to_follow = random.sample(candidates, min(follow_count, len(candidates)))
                
                for target in to_follow:
                    existing = Follow.query.filter_by(
                        follower_id=user.id,
                        following_id=target.id
                    ).first()
                    
                    if not existing:
                        follow = Follow(follower_id=user.id, following_id=target.id)
                        db.session.add(follow)
        
        db.session.commit()
        total_follows = Follow.query.count()
        print(f'Total follow relationships created: {total_follows}')

if __name__ == '__main__':
    create_follow_relationships()
