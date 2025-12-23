from app.extensions import db


class UserMeta(db.Model):
    __tablename__ = "user_meta"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    followers_count = db.Column(db.Integer, default=0)

    def __repr__(self):
        return f"<UserMeta user_id={self.user_id} followers={self.followers_count}>"
