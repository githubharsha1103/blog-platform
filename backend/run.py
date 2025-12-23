from flask import Flask, send_from_directory
from flask_cors import CORS
from app.extensions import db
from flask_jwt_extended import JWTManager
from app.models.post import Post
from app.routes.post_routes import post_bp


app = Flask(__name__)
CORS(app)

# ======================
# JWT CONFIGURATION
# ======================
app.config["JWT_SECRET_KEY"] = "super-secret-key"
jwt = JWTManager(app)

# ======================
# DATABASE CONFIGURATION
# ======================
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# ======================
# IMPORT MODELS & ROUTES
# ======================
from app.models.user import User
from app.models.post_meta import PostMeta
from app.models.user_meta import UserMeta
from app.models.follow import Follow
from app.models.bookmark import Bookmark
from app.routes.auth_routes import auth_bp
from app.routes.admin_routes import admin_bp
from app.routes.trending_routes import trending_bp
from app.routes.bookmark_routes import bookmark_bp

app.register_blueprint(auth_bp)
app.register_blueprint(post_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(trending_bp)

# Serve uploaded images
@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory('uploads', filename)
app.register_blueprint(bookmark_bp)


# ======================
# TEST ROUTE
# ======================
@app.route("/")
def home():
    return {"message": "Blog API running with JWT authentication"}

# ======================
# RUN APPLICATION
# ======================
if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=False, use_reloader=False)

