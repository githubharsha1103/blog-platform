from flask import Blueprint, request, jsonify, Response
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.exceptions import HTTPException
from werkzeug.utils import secure_filename
import os
from datetime import datetime
from app.models.post import Post
from app.models.post_meta import PostMeta
from app.models.follow import Follow
from app.models.user import User
from app.extensions import db

post_bp = Blueprint("posts", __name__)

# Ensure uploads directory exists
UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ============================
# CREATE A POST
# ============================
@post_bp.route("/posts", methods=["POST"])
@jwt_required()
def create_post():
    data = request.get_json(force=True)

    title = data.get("title")
    content = data.get("content")
    topic = data.get("topic") or data.get("category") or "General"

    if not title or not content:
        return jsonify({"message": "Title and content required"}), 400

    user_id = int(get_jwt_identity())

    post = Post(
        title=title,
        content=content,
        user_id=user_id
    )

    db.session.add(post)
    db.session.commit()

    # create metadata row
    meta = PostMeta(post_id=post.id, likes=0, topic=topic)
    db.session.add(meta)
    db.session.commit()

    return jsonify({"message": "Post created successfully"}), 201


# ============================
# GET ALL POSTS (BLOG FEED)
# ============================
@post_bp.route("/posts", methods=["GET"])
def get_posts():
    # Try to get the current user if authenticated, otherwise None
    user_id = None
    try:
        user_id = int(get_jwt_identity())
    except:
        pass

    # Get topic filter and search query from query parameters
    topic_filter = request.args.get('topic')
    search_query = request.args.get('search')

    # Base query - only show public posts
    query = Post.query.filter(Post.is_public.is_(True))

    # Apply search filter if provided
    if search_query:
        search_term = f"%{search_query}%"
        query = query.filter(
            db.or_(
                Post.title.ilike(search_term),
                Post.content.ilike(search_term),
                Post.user.has(User.username.ilike(search_term))
            )
        )

    # Apply topic filter if provided
    if topic_filter:
        query = query.join(PostMeta).filter(PostMeta.topic == topic_filter)

    posts = query.order_by(Post.id.desc()).all()

    result = []
    for post in posts:
        meta = PostMeta.query.filter_by(post_id=post.id).first()

        # Check if current user is following the post author (only if authenticated)
        is_following = False
        if user_id:
            is_following = Follow.query.filter_by(
                follower_id=user_id,
                following_id=post.user_id
            ).first() is not None

        result.append({
            "id": post.id,
            "title": post.title,
            "content": post.content,
            "author": post.user.username,
            "likes": meta.likes if meta else 0,
            "topic": meta.topic if meta else "General",
            "user_id": post.user_id,
            "is_following": is_following
        })

    return jsonify({"posts": result}), 200


# ============================
# GET LOGGED-IN USER POSTS
# ============================
@post_bp.route("/my-posts", methods=["GET"])
@jwt_required()
def my_posts():
    user_id = int(get_jwt_identity())
    posts = Post.query.filter_by(user_id=user_id).order_by(Post.id.desc()).all()

    result = []
    for post in posts:
        meta = PostMeta.query.filter_by(post_id=post.id).first()
        result.append({
            "id": post.id,
            "title": post.title,
            "content": post.content,
            "author": post.user.username,  # Include author field
            "likes": meta.likes if meta else 0,
            "topic": meta.topic if meta else "General",
            "user_id": post.user_id,
            "is_public": post.is_public
        })

    return jsonify({"posts": result}), 200


# ============================
# GET SINGLE POST BY ID
# ============================
@post_bp.route("/posts/<int:post_id>", methods=["GET"])
def get_single_post(post_id):
    post = Post.query.get(post_id)

    if not post:
        return jsonify({"message": "Post not found"}), 404

    # Try to get the current user if authenticated, otherwise None
    user_id = None
    try:
        user_id = int(get_jwt_identity())
    except:
        pass

    meta = PostMeta.query.filter_by(post_id=post.id).first()

    # Check if current user is following the post author (only if authenticated)
    is_following = False
    if user_id:
        is_following = Follow.query.filter_by(
            follower_id=user_id,
            following_id=post.user_id
        ).first() is not None

    result = {
        "id": post.id,
        "title": post.title,
        "content": post.content,
        "author": post.user.username,
        "likes": meta.likes if meta else 0,
        "topic": meta.topic if meta else "General",
        "user_id": post.user_id,
        "is_public": post.is_public,
        "is_following": is_following,
        "created_at": post.created_at.isoformat() if hasattr(post, 'created_at') else None
    }

    return jsonify(result), 200


# ============================
# UPDATE A POST (OWNER ONLY)
# ============================
@post_bp.route("/posts/<int:post_id>", methods=["PUT", "PATCH"])
@jwt_required()
def update_post(post_id):
    data = request.get_json(force=True)

    title = data.get("title")
    content = data.get("content")
    topic = data.get("topic")
    is_public = data.get("is_public")

    post = Post.query.get(post_id)

    if not post:
        return jsonify({"message": "Post not found"}), 404

    user_id = int(get_jwt_identity())

    # only owner can update
    if post.user_id != user_id:
        return jsonify({"message": "Unauthorized"}), 403

    # Handle visibility update (PATCH request)
    if is_public is not None:
        post.is_public = bool(is_public)
        db.session.commit()
        return jsonify({"message": "Post visibility updated successfully"}), 200

    # Handle full post update (PUT request)
    post.title = title or post.title
    post.content = content or post.content

    # update metadata topic if provided
    if topic is not None:
        meta = PostMeta.query.filter_by(post_id=post.id).first()
        if not meta:
            meta = PostMeta(post_id=post.id, topic=topic, likes=0)
            db.session.add(meta)
        else:
            meta.topic = topic

    db.session.commit()

    return jsonify({"message": "Post updated successfully"}), 200


# ============================
# DELETE A POST (OWNER ONLY)
# ============================
@post_bp.route("/posts/<int:post_id>", methods=["DELETE"])
@jwt_required()
def delete_post(post_id):
    post = Post.query.get(post_id)

    if not post:
        return jsonify({"message": "Post not found"}), 404

    user_id = int(get_jwt_identity())

    # only owner can delete
    if post.user_id != user_id:
        return jsonify({"message": "Unauthorized"}), 403

    db.session.delete(post)
    # delete metadata as well
    meta = PostMeta.query.filter_by(post_id=post_id).first()
    if meta:
        db.session.delete(meta)
    db.session.commit()

    return jsonify({"message": "Post deleted successfully"}), 200



@post_bp.route("/posts/<int:post_id>/like", methods=["POST"])
@jwt_required()
def like_post(post_id):
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"message": "Post not found"}), 404

    meta = PostMeta.query.filter_by(post_id=post_id).first()
    if not meta:
        meta = PostMeta(post_id=post_id, likes=1)
        db.session.add(meta)
    else:
        meta.likes = (meta.likes or 0) + 1
    db.session.commit()
    return jsonify({"message": "Liked", "likes": meta.likes}), 200


@post_bp.route("/posts/<int:post_id>/dislike", methods=["POST"])
@jwt_required()
def dislike_post(post_id):
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"message": "Post not found"}), 404

    meta = PostMeta.query.filter_by(post_id=post_id).first()
    if not meta:
        return jsonify({"message": "No likes to remove"}), 400
    meta.likes = max(0, (meta.likes or 0) - 1)
    db.session.commit()
    return jsonify({"message": "Disliked", "likes": meta.likes}), 200


# ============================
# UPLOAD IMAGE
# ============================
@post_bp.route("/upload-image", methods=["POST"])
@jwt_required()
def upload_image():
    if 'image' not in request.files:
        return jsonify({"message": "No image file provided"}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({"message": "No image selected"}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Add timestamp to avoid filename conflicts
        import time
        timestamp = str(int(time.time()))
        filename = f"{timestamp}_{filename}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        # Return the URL path for the image
        image_url = f"/uploads/{filename}"
        return jsonify({"image_url": image_url}), 200

    return jsonify({"message": "Invalid file type"}), 400


# ============================
# RSS FEED
# ============================
@post_bp.route("/feed/rss", methods=["GET"])
def rss_feed():
    # Get topic filter from query parameters
    topic_filter = request.args.get('topic')

    # Base query - only show public posts
    query = Post.query.filter(Post.is_public.is_(True)).join(PostMeta)

    # Apply topic filter if provided
    if topic_filter:
        query = query.filter(PostMeta.topic == topic_filter)

    posts = query.order_by(PostMeta.created_at.desc()).limit(20).all()

    # Generate RSS XML
    rss_items = []
    for post in posts:
        meta = PostMeta.query.filter_by(post_id=post.id).first()
        pub_date = meta.created_at if meta else datetime.utcnow()

        # Create a brief description (first 200 characters of content)
        description = post.content[:200] + "..." if len(post.content) > 200 else post.content

        # Escape HTML entities in description
        description = description.replace("&", "&").replace("<", "<").replace(">", ">")

        item = f"""
    <item>
      <title>{post.title.replace("&", "&").replace("<", "<").replace(">", ">")}</title>
      <description>{description}</description>
      <link>http://localhost:3000/posts/{post.id}</link>
      <guid>http://localhost:3000/posts/{post.id}</guid>
      <author>{post.user.username}@localhost</author>
      <pubDate>{pub_date.strftime('%a, %d %b %Y %H:%M:%S GMT')}</pubDate>
      <category>{meta.topic if meta else "General"}</category>
    </item>"""

        rss_items.append(item)

    rss_content = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog Platform{f" - {topic_filter}" if topic_filter else ""}</title>
    <description>Latest posts{f" in {topic_filter}" if topic_filter else ""} from our blog platform</description>
    <link>http://localhost:3000{f"?topic={topic_filter}" if topic_filter else ""}</link>
    <atom:link href="{request.url}" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <lastBuildDate>{datetime.utcnow().strftime('%a, %d %b %Y %H:%M:%S GMT')}</lastBuildDate>
    <generator>Blog Platform RSS Generator</generator>
    {''.join(rss_items)}
  </channel>
</rss>"""

    return Response(rss_content, mimetype='application/rss+xml')
