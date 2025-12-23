#!/usr/bin/env python3
import os
import sys

# Make backend package importable
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app
from app.extensions import db
from app.models.user import User
from werkzeug.security import generate_password_hash


def create_admin():
    with app.app_context():
        db.create_all()  # Ensure all tables exist

        username = "admin1"
        email = "admin1@example.com"
        password = "1234"

        # Check if user already exists
        if User.query.filter_by(username=username).first():
            print(f"User {username} already exists")
            return

        # Create the admin user
        user = User(
            username=username,
            email=email,
            password=generate_password_hash(password),
            role='admin'  # Set role to admin directly
        )
        db.session.add(user)
        db.session.commit()

        print(f"Created admin user: {username} <{email}> with password: {password}")


if __name__ == '__main__':
    create_admin()