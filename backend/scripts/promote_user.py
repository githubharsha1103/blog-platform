#!/usr/bin/env python3
import argparse
import os
import sys

# Ensure backend/ is on sys.path so we can import run and app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app
from app.extensions import db
from app.models.user import User


def promote(email, role='admin'):
    with app.app_context():
        user = User.query.filter_by(email=email).first()
        if not user:
            print(f"No user found with email {email}")
            return 1

        old = user.role
        user.role = role
        db.session.commit()
        print(f"Updated user {user.email}: role {old} -> {user.role}")
        return 0


def main():
    parser = argparse.ArgumentParser(description='Promote/demote a user by email')
    parser.add_argument('email', help='Email of the user to update')
    parser.add_argument('--role', choices=['user', 'admin'], default='admin', help='Role to set')
    args = parser.parse_args()
    return promote(args.email, args.role)


if __name__ == '__main__':
    raise SystemExit(main())
