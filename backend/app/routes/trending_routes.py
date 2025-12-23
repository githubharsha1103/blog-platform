from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.post import Post
from app.models.post_meta import PostMeta
from app.models.user import User
from app.models.follow import Follow
from app.extensions import db
from sqlalchemy import func

trending_bp = Blueprint("trending", __name__, url_prefix="/trending")


@trending_bp.route("/topics", methods=["GET"])
def get_trending_topics():
    """Get trending topics based on post count and likes."""
    result = db.session.query(
        PostMeta.topic,
        func.count(PostMeta.id).label('post_count'),
        func.sum(PostMeta.likes).label('total_likes')
    ).group_by(PostMeta.topic).order_by(
        func.count(PostMeta.id).desc()
    ).limit(10).all()

    topics = []
    for topic, count, likes in result:
        topics.append({
            'name': topic or 'General',
            'posts': count,
            'likes': likes or 0
        })

    return jsonify({'topics': topics}), 200


@trending_bp.route("/posts", methods=["GET"])
def get_trending_posts():
    """Get trending posts sorted by likes."""
    posts = db.session.query(Post, PostMeta).outerjoin(
        PostMeta, Post.id == PostMeta.post_id
    ).order_by(PostMeta.likes.desc()).limit(10).all()

    result = []
    for post, meta in posts:
        result.append({
            'id': post.id,
            'title': post.title,
            'author': post.user.username if post.user else 'Unknown',
            'likes': meta.likes if meta else 0,
            'topic': meta.topic if meta else 'General'
        })

    return jsonify({'posts': result}), 200


@trending_bp.route("/user/<int:user_id>/stats", methods=["GET"])
@jwt_required()
def get_user_stats(user_id):
    """Get user stats: posts, followers, following."""
    user = User.query.get(user_id)
    if not user:
        return jsonify({'message': 'User not found'}), 404

    posts_count = Post.query.filter_by(user_id=user_id).count()
    followers_count = Follow.query.filter_by(following_id=user_id).count()
    following_count = Follow.query.filter_by(follower_id=user_id).count()

    return jsonify({
        'id': user.id,
        'username': user.username,
        'posts': posts_count,
        'followers': followers_count,
        'following': following_count
    }), 200
