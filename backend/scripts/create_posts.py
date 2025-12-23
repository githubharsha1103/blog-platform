#!/usr/bin/env python3
import os
import sys
import random
from datetime import datetime, timedelta

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app
from app.extensions import db
from app.models.user import User
from app.models.post import Post
from app.models.post_meta import PostMeta
from app.models.user_meta import UserMeta


SAMPLE_TOPICS = [
    'Technology', 'Design', 'Business', 'Writing', 'Tutorial', 'Health', 'Travel', 'Food', 'Science', 'Finance'
]

SAMPLE_TITLES = {
    'Technology': [
        'Understanding Web Performance in 2025',
        'Building Accessible Components',
        'Modern JS Tooling: What to Use'
    ],
    'Design': [
        'Design Systems for Startups',
        'Micro-interactions that Delight',
        'Typography Tips for Readability'
    ],
    'Business': [
        'How to Launch with a Minimal Team',
        'SaaS Pricing Strategies',
        'Customer Interviews: A Playbook'
    ],
    'Writing': [
        'Finding Your Voice as a Blogger',
        'Outline First: Faster Writing',
        'Editing Tips to Improve Clarity'
    ],
    'Tutorial': [
        'Deploying a Flask App to Production',
        'Intro to Tailwind for Beginners',
        'Unit Testing with Pytest'
    ],
    'Health': [
        'Small Habits That Improve Focus',
        'Nutrition Basics for Busy People'
    ],
    'Travel': [
        'A Weekend Guide to Kyoto',
        'Packing Light: Essentials Only'
    ],
    'Food': [
        '5 Easy Weeknight Dinners',
        'Sourdough for Beginners'
    ],
    'Science': [
        'CRISPR Explained',
        'The Future of Renewable Energy'
    ],
    'Finance': [
        'Personal Budgeting Made Simple',
        'Investing Basics for Beginners'
    ]
}


def random_content(topic):
    return (
        f"This is a detailed post about {topic}. "
        "It covers practical tips, illustrative examples, and references to further reading. "
        "Thanks for reading — hope you found it helpful."
    )


def create_posts_per_user(posts_per_user=3):
    with app.app_context():
        db.create_all()  # Ensure all tables exist
        users = User.query.filter(User.email.like('%@example.com')).all()
        if not users:
            print('No example users found. Run create_example_users.py first.')
            return

        for u in users:
            # set a random followers_count
            um = UserMeta.query.filter_by(user_id=u.id).first()
            if not um:
                um = UserMeta(user_id=u.id, followers_count=random.randint(0, 2000))
                db.session.add(um)
            else:
                um.followers_count = random.randint(0, 2000)

            for i in range(posts_per_user):
                topic = random.choice(SAMPLE_TOPICS)
                title = random.choice(SAMPLE_TITLES.get(topic, [f'{topic} Insights']))
                content = random_content(topic)
                # spread created_at across recent days
                created_at = datetime.utcnow() - timedelta(days=random.randint(0, 90))

                post = Post(title=title, content=content, user_id=u.id)
                db.session.add(post)
                db.session.flush()  # get id

                likes = random.randint(0, 1000)
                meta = PostMeta(post_id=post.id, likes=likes, topic=topic, created_at=created_at)
                db.session.add(meta)

        db.session.commit()
        print('Created posts and metadata for example users.')


if __name__ == '__main__':
    create_posts_per_user(posts_per_user=3)
