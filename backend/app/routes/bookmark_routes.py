from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.bookmark import Bookmark
from app.models.post import Post
from app.models.post_meta import PostMeta

bookmark_bp = Blueprint("bookmarks", __name__, url_prefix="/bookmarks")


@bookmark_bp.route("/posts/<int:post_id>/bookmark", methods=["POST"])
@jwt_required()
def bookmark_post(post_id):
    """Bookmark a post."""
    user_id = int(get_jwt_identity())

    # Check if post exists
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"message": "Post not found"}), 404

    # Check if already bookmarked
    existing = Bookmark.query.filter_by(user_id=user_id, post_id=post_id).first()
    if existing:
        return jsonify({"message": "Post already bookmarked"}), 400

    bookmark = Bookmark(user_id=user_id, post_id=post_id)
    db.session.add(bookmark)
    db.session.commit()

    return jsonify({"message": "Post bookmarked"}), 201


@bookmark_bp.route("/posts/<int:post_id>/unbookmark", methods=["POST"])
@jwt_required()
def unbookmark_post(post_id):
    """Remove bookmark from a post."""
    user_id = int(get_jwt_identity())

    bookmark = Bookmark.query.filter_by(user_id=user_id, post_id=post_id).first()
    if not bookmark:
        return jsonify({"message": "Bookmark not found"}), 404

    db.session.delete(bookmark)
    db.session.commit()

    return jsonify({"message": "Bookmark removed"}), 200


@bookmark_bp.route("/my-bookmarks", methods=["GET"])
@jwt_required()
def get_bookmarked_posts():
    """Get all posts bookmarked by the current user."""
    user_id = int(get_jwt_identity())

    bookmarks = Bookmark.query.filter_by(user_id=user_id).all()
    post_ids = [b.post_id for b in bookmarks]

    if not post_ids:
        return jsonify({"posts": []}), 200

    # Get posts with their metadata
    posts = db.session.query(Post, PostMeta).outerjoin(
        PostMeta, Post.id == PostMeta.post_id
    ).filter(Post.id.in_(post_ids)).all()

    result = []
    for post, meta in posts:
        result.append({
            "id": post.id,
            "title": post.title,
            "content": post.content,
            "author": post.user.username if post.user else "Unknown",
            "is_public": True,  # Assuming bookmarked posts are public
            "likes": meta.likes if meta else 0,
            "topic": meta.topic if meta else "General",
            "user_id": post.user_id,
            "is_following": False,  # This would need additional logic
        })

    return jsonify({"posts": result}), 200