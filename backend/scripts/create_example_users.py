#!/usr/bin/env python3
import os
import sys

# Make backend package importable
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app
from app.extensions import db
from app.models.user import User
from werkzeug.security import generate_password_hash


def create_users(count=10, base='user', domain='example.com', password='1234'):
    with app.app_context():
        db.create_all()  # Ensure all tables exist
        created = []
        for i in range(1, count + 1):
            username = f"{base}{i}"
            email = f"{username}@{domain}"

            if User.query.filter_by(email=email).first():
                print(f"{email} already exists, skipping")
                continue

            user = User(
                username=username,
                email=email,
                password=generate_password_hash(password)
            )
            db.session.add(user)
            created.append((username, email))

        if created:
            db.session.commit()

        for u, e in created:
            print(f"Created user: {u} <{e}> with password: {password}")

        if not created:
            print("No new users were created.")


if __name__ == '__main__':
    # defaults: 10 users user1..user10@example.com password 1234
    create_users()
