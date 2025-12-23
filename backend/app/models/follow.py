from app.extensions import db
from datetime import datetime


class Follow(db.Model):
    __tablename__ = "follows"

    id = db.Column(db.Integer, primary_key=True)
    follower_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    following_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Prevent a user from following themselves
    __table_args__ = (
        db.CheckConstraint('follower_id != following_id', name='no_self_follow'),
        db.UniqueConstraint('follower_id', 'following_id', name='unique_follow'),
    )

    def __repr__(self):
        return f"<Follow {self.follower_id} -> {self.following_id}>"
