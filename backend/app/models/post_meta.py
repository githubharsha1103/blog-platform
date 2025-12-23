from app.extensions import db
from datetime import datetime


class PostMeta(db.Model):
    __tablename__ = "post_meta"

    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("posts.id"), unique=True, nullable=False)
    likes = db.Column(db.Integer, default=0)
    topic = db.Column(db.String(120), default="General")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<PostMeta post_id={self.post_id} likes={self.likes} topic={self.topic}>"
