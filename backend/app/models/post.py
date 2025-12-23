from app.extensions import db

class Post(db.Model):
    __tablename__ = "posts"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    # image_url = db.Column(db.String(500), nullable=True)  # Temporarily commented out
    is_public = db.Column(db.Boolean, default=True)

    # link post to user
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    user = db.relationship("User", backref="posts")


    def __repr__(self):
        return f"<Post {self.title}>"
